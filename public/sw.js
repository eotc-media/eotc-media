// EOTC Media service worker: makes the site installable as an app, shows
// reading plan reminders, and keeps copies of a few pages so they work with no
// connection:
//
// - the liturgy (/liturgy): every section and anaphora is in that one page;
// - the solo quiz (/quiz): the questions themselves are kept by the page;
// - the Bible reader: one copy of the page answers every chapter address
//   offline, and the page shows the chapter in the address from the Bible text
//   kept on the device (see components/bible/BibleReaderOffline.tsx).
//
// Each copy is saved with the files it loads (scripts, styles, fonts,
// pictures). Every other page is always the live site; with no connection it
// shows a short offline page that links to what is saved.

const PAGES_CACHE = "pages-offline-v1"
const BIBLE_DATA_CACHE = "bible-data-v1"
const LITURGY_PATH = "/liturgy"
const QUIZ_PATH = "/quiz"
const BIBLE_SHELL = "/__offline/bible-shell"
const BIBLE_CHAPTER = /^\/bible\/([a-z]+)\/([A-Za-z0-9]+)\/(\d+)\/(\d+)\/?$/
// How long to wait for the network before showing a saved copy, so a weak
// connection in church does not leave the page blank.
const NETWORK_WAIT_MS = 4000
// A copy saved this recently is not fetched again. The Bible page is the same
// for every chapter, so its copy is refreshed less often.
const RESAVE_GAP_MS = { [LITURGY_PATH]: 60 * 1000, [QUIZ_PATH]: 60 * 1000, [BIBLE_SHELL]: 6 * 60 * 60 * 1000 }

self.addEventListener("install", () => self.skipWaiting())
self.addEventListener("activate", (event) =>
  event.waitUntil(
    caches
      .keys()
      .then((names) =>
        Promise.all(
          names
            .filter((n) => n.startsWith("liturgy-offline-") || (n.startsWith("pages-offline-") && n !== PAGES_CACHE))
            .map((n) => caches.delete(n)),
        ),
      )
      .then(() => self.clients.claim()),
  ),
)

// ── Which requests are handled ───────────────────────────

// Files a saved page may need that are worth keeping. /_next/ files are tied
// to one build; the rest are plain files in public/.
function isAsset(pathname) {
  return (
    pathname.startsWith("/_next/static/") ||
    pathname.startsWith("/_next/image") ||
    pathname.startsWith("/images/") ||
    pathname.startsWith("/icons/") ||
    pathname === "/manifest.json" ||
    pathname === "/favicon.ico" ||
    pathname === "/icon.png" ||
    pathname === "/apple-icon.png"
  )
}

function sameOriginAsset(url) {
  try {
    const u = new URL(url, self.location.origin)
    if (u.origin !== self.location.origin || !isAsset(u.pathname)) return null
    return u.pathname + u.search
  } catch {
    return null
  }
}

// The saved page that answers an address, if any.
function pageKeyFor(pathname) {
  if (pathname === LITURGY_PATH) return LITURGY_PATH
  if (pathname === QUIZ_PATH) return QUIZ_PATH
  if (BIBLE_CHAPTER.test(pathname)) return BIBLE_SHELL
  return null
}

self.addEventListener("fetch", (event) => {
  const req = event.request
  if (req.method !== "GET") return
  const url = new URL(req.url)
  if (url.origin !== self.location.origin) return

  if (req.mode === "navigate") {
    const key = pageKeyFor(url.pathname)
    if (key) event.respondWith(savedPageNavigation(event, key, url))
    else event.respondWith(fetch(req).catch(() => offlinePage(url.pathname)))
    return
  }
  if (url.pathname.startsWith("/_next/static/")) {
    // Build files never change under one name, so a saved copy is always right.
    event.respondWith(savedFirst(event))
    return
  }
  if (isAsset(url.pathname)) event.respondWith(networkFirst(event))
})

async function savedFirst(event) {
  const cache = await caches.open(PAGES_CACHE)
  const hit = await cache.match(event.request)
  if (hit) return hit
  const res = await fetch(event.request)
  keepIfForSavedPage(event, res)
  return res
}

async function networkFirst(event) {
  try {
    const res = await fetch(event.request)
    keepIfForSavedPage(event, res)
    return res
  } catch (err) {
    const hit = await (await caches.open(PAGES_CACHE)).match(event.request, { ignoreVary: true })
    if (hit) return hit
    throw err
  }
}

// A file a saved page loads later on (a picture, a script loaded on demand) is
// kept as it arrives, so it is there offline too.
function keepIfForSavedPage(event, res) {
  if (!res || !res.ok || res.type !== "basic" || !event.clientId) return
  const copy = res.clone()
  event.waitUntil(
    self.clients
      .get(event.clientId)
      .then((client) => {
        if (!client || !pageKeyFor(new URL(client.url).pathname)) return
        return caches.open(PAGES_CACHE).then((cache) => cache.put(event.request, copy))
      })
      .catch(() => {}),
  )
}

// ── Saved pages ──────────────────────────────────────────

async function savedPage(key) {
  const cache = await caches.open(PAGES_CACHE)
  return cache.match(key, { ignoreSearch: true, ignoreVary: true })
}

function savedAt(res) {
  return res ? Number(res.headers.get("X-Saved-At")) || 0 : 0
}

// Whether the saved copy can show this address. For the Bible that needs the
// chapter's text on the device too.
async function canShowOffline(key, url) {
  if (key !== BIBLE_SHELL) return true
  const m = url.pathname.match(BIBLE_CHAPTER)
  const data = await caches.open(BIBLE_DATA_CACHE)
  return !!(await data.match(`/__offline/bible/${m[1]}/${m[2]}/${m[3]}/${m[4]}`))
}

async function savedPageNavigation(event, key, url) {
  const saved = await savedPage(key)
  const stale = Date.now() - savedAt(saved) >= RESAVE_GAP_MS[key]
  const network = fetch(event.request).then((res) => {
    if (res.ok && res.type === "basic" && stale) {
      event.waitUntil(savePage(key, url.pathname, res.clone(), []).catch(() => {}))
    }
    return res
  })
  event.waitUntil(network.catch(() => {}))

  if (!saved) return network.catch(() => offlinePage(url.pathname))
  if (!(await canShowOffline(key, url))) {
    // Only the network can show this one; the page explains if it fails.
    return network.catch(() => saved)
  }

  // With a usable saved copy, the live page wins if it arrives in time.
  let timer
  const slow = new Promise((resolve) => {
    timer = setTimeout(() => resolve(null), NETWORK_WAIT_MS)
  })
  const res = await Promise.race([network.catch(() => null), slow])
  clearTimeout(timer)
  return res || saved
}

let saving = null

// Save a page under `key` with every file it loads. The saved copy is only
// replaced once all of its scripts and styles are in hand, so a failed save
// never leaves a page that cannot run. Saves run one at a time.
function savePage(key, source, htmlResponse, extraUrls) {
  const run = (saving || Promise.resolve()).catch(() => {}).then(() => doSave(key, source, htmlResponse, extraUrls))
  saving = run
  run.finally(() => {
    if (saving === run) saving = null
  }).catch(() => {})
  return run
}

const manifestKey = (key) => "/__offline/manifest" + key

async function doSave(key, source, htmlResponse, extraUrls) {
  const html = await htmlResponse.text()
  const cache = await caches.open(PAGES_CACHE)

  const wanted = new Set(assetsInHtml(html))
  const optional = new Set()
  for (const u of extraUrls) {
    const p = sameOriginAsset(u)
    if (p && !wanted.has(p)) optional.add(p)
  }

  const toStore = []
  const queue = [...wanted].map((p) => [p, true]).concat([...optional].map((p) => [p, false]))
  const seen = new Set(queue.map(([p]) => p))
  while (queue.length) {
    const batch = queue.splice(0, 6)
    await Promise.all(
      batch.map(async ([path, required]) => {
        if (path.startsWith("/_next/static/") && (await cache.match(path))) return
        let res
        try {
          res = await fetch(path, { credentials: "same-origin" })
        } catch {
          res = null
        }
        if (!res || !res.ok) {
          if (required && isBuildFile(path)) throw new Error("could not save " + path)
          return
        }
        if (path.split("?")[0].endsWith(".css")) {
          const css = await res.text()
          for (const ref of urlsInCss(css, path)) {
            if (!seen.has(ref)) {
              seen.add(ref)
              queue.push([ref, required])
            }
          }
          res = new Response(css, { status: res.status, headers: res.headers })
        }
        toStore.push([path, res])
      }),
    )
  }

  await Promise.all(toStore.map(([path, res]) => cache.put(path, res)))
  await cache.put(
    manifestKey(key),
    new Response(JSON.stringify([...seen]), { headers: { "Content-Type": "application/json" } }),
  )
  await cache.put(
    key,
    new Response(html, {
      status: 200,
      headers: { "Content-Type": "text/html; charset=utf-8", "X-Saved-At": String(Date.now()), "X-Source": source },
    }),
  )

  // Drop build files that no saved page uses any more. Pictures and icons stay.
  const keep = new Set()
  for (const k of [LITURGY_PATH, QUIZ_PATH, BIBLE_SHELL]) {
    const m = await cache.match(manifestKey(k))
    if (!m) continue
    for (const p of await m.json()) keep.add(new URL(p, self.location.origin).href)
  }
  for (const req of await cache.keys()) {
    const u = new URL(req.url)
    if (u.pathname.startsWith("/_next/") && !keep.has(u.href)) await cache.delete(req)
  }
}

function isBuildFile(path) {
  return path.startsWith("/_next/static/") && /\.(js|css)(\?|$)/.test(path)
}

function assetsInHtml(html) {
  const found = new Set()
  const add = (raw) => {
    const p = sameOriginAsset(raw.replace(/&amp;/g, "&"))
    if (p) found.add(p)
  }
  // Script, style and font files, whether in tags or in the page's data.
  for (const m of html.matchAll(/\/_next\/static\/[^"'\s\\<>()]+/g)) add(m[0])
  for (const m of html.matchAll(/["'](static\/(?:chunks|css|media)\/[^"'\s\\<>()]+)/g)) add("/_next/" + m[1])
  // Icons and pictures named in the page's own tags.
  for (const m of html.matchAll(/(?:src|href)="(\/[^"]+)"/g)) add(m[1])
  return found
}

function urlsInCss(css, cssPath) {
  const base = new URL(cssPath, self.location.origin)
  const found = []
  for (const m of css.matchAll(/url\(\s*["']?([^"')]+)["']?\s*\)/g)) {
    if (m[1].startsWith("data:")) continue
    const p = sameOriginAsset(new URL(m[1], base).href)
    if (p) found.push(p)
  }
  return found
}

// A page asks for a copy of itself to be kept each time it opens, passing the
// files it has loaded so far. The answer lets it say that it is saved.
self.addEventListener("message", (event) => {
  const data = event.data
  if (!data) return
  let key, source
  if (data.type === "save-page") {
    key = data.key
    source = typeof data.source === "string" ? data.source : data.key
    const ok =
      key === LITURGY_PATH || key === QUIZ_PATH
        ? source === key
        : key === BIBLE_SHELL && typeof source === "string" && BIBLE_CHAPTER.test(source)
    if (!ok) return
  } else if (data.type === "save-liturgy") {
    // Sent by pages from before "save-page".
    key = source = LITURGY_PATH
  } else {
    return
  }
  const extra = Array.isArray(data.urls) ? data.urls.filter((u) => typeof u === "string") : []
  const reply = (ok) => {
    if (!event.source) return
    event.source.postMessage({ type: "page-saved", key, ok })
    if (data.type === "save-liturgy") event.source.postMessage({ type: "liturgy-saved", ok })
  }
  event.waitUntil(saveFromPage(key, source, extra).then(() => reply(true), () => reply(false)))
})

async function saveFromPage(key, source, extra) {
  if (saving) await saving.catch(() => {})
  const saved = await savedPage(key)
  if (saved && Date.now() - savedAt(saved) < RESAVE_GAP_MS[key]) {
    // Saved recently: only add the files the page named.
    const cache = await caches.open(PAGES_CACHE)
    await Promise.all(
      extra.map(async (u) => {
        const p = sameOriginAsset(u)
        if (!p || (await cache.match(p))) return
        try {
          const res = await fetch(p, { credentials: "same-origin" })
          if (res.ok) await cache.put(p, res)
        } catch {}
      }),
    )
    return
  }
  const res = await fetch(source, { credentials: "same-origin", cache: "no-store" })
  if (!res.ok) throw new Error(source + " " + res.status)
  await savePage(key, source, res, extra)
}

// ── Offline page for everything else ─────────────────────

async function offlinePage(pathname) {
  const [liturgy, bible, quiz] = await Promise.all([savedPage(LITURGY_PATH), savedPage(BIBLE_SHELL), savedPage(QUIZ_PATH)])
  const links = []
  if (liturgy) links.push(`<a href="${LITURGY_PATH}">ቅዳሴ · Liturgy</a>`)
  if (bible) {
    const src = bible.headers.get("X-Source") || ""
    if (BIBLE_CHAPTER.test(src)) links.push(`<a href="${src}">መጽሐፍ ቅዱስ · Bible</a>`)
  }
  if (quiz) links.push(`<a href="${QUIZ_PATH}">ጥያቄዎች · Quiz</a>`)
  const rooms = pathname.startsWith("/quiz/rooms")
  const message = rooms
    ? "የቡድን ጥያቄ ክፍሎች ኢንተርኔት ያስፈልጋቸዋል።<br>Quiz rooms with other players need a connection."
    : links.length
      ? "እነዚህ በዚህ መሣሪያ ላይ ተቀምጠዋል።<br>These are saved on this device."
      : "This page needs a connection."
  const html = `<!DOCTYPE html>
<html lang="am"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>EOTC Media · Offline</title>
<style>
body{font-family:system-ui,-apple-system,"Noto Sans Ethiopic",sans-serif;margin:0;min-height:100vh;display:flex;align-items:center;justify-content:center;background:#fff;color:#0f172a;text-align:center;padding:24px;box-sizing:border-box}
h1{font-size:20px;margin:0 0 8px}p{color:#64748b;margin:0 0 24px;line-height:1.5}
nav{display:flex;flex-direction:column;gap:10px;align-items:center}
a{display:inline-block;min-width:200px;background:#2563eb;color:#fff;text-decoration:none;padding:12px 20px;border-radius:12px;font-weight:600}
</style></head><body><main>
<h1>ከመስመር ውጭ ነዎት · You're offline</h1>
<p>${message}</p>
<nav>${links.join("\n")}</nav>
</main></body></html>`
  return new Response(html, { status: 200, headers: { "Content-Type": "text/html; charset=utf-8" } })
}

// ── Reading plan reminders ───────────────────────────────

self.addEventListener("push", (event) => {
  let data = {}
  try { data = event.data ? event.data.json() : {} } catch { data = { body: event.data && event.data.text() } }
  event.waitUntil(
    self.registration.showNotification(data.title || "EOTC Media", {
      body: data.body || "",
      icon: "/icons/icon-192x192.png",
      badge: "/icons/icon-192x192.png",
      tag: data.tag,
      data: { url: data.url || "/" },
    }),
  )
})

self.addEventListener("notificationclick", (event) => {
  event.notification.close()
  const url = new URL((event.notification.data && event.notification.data.url) || "/", self.location.origin).href
  event.waitUntil(
    self.clients.matchAll({ type: "window", includeUncontrolled: true }).then((windows) => {
      const open = windows.find((w) => w.url.startsWith(self.location.origin))
      if (open) return open.focus().then((w) => w.navigate(url))
      return self.clients.openWindow(url)
    }),
  )
})
