// EOTC Media service worker: makes the site installable as an app, shows
// reading plan reminders, and keeps a copy of the liturgy (Kidase) page so it
// can be followed during the service with no connection.
//
// Only the liturgy is saved. Every other page is always the live site; with no
// connection they show a short offline page that links to the saved liturgy.
//
// The liturgy page (/liturgy) carries every section and anaphora in one load,
// and switching between them from the menu happens in the browser, so saving
// that page plus the files it loads (scripts, styles, fonts, pictures) is
// enough for the whole liturgy to work offline.

const LITURGY_CACHE = "liturgy-offline-v1"
const LITURGY_PATH = "/liturgy"
// How long to wait for the network before showing the saved liturgy, so a weak
// connection in church does not leave the page blank.
const NETWORK_WAIT_MS = 4000
// A fresh copy fetched this recently is not fetched again.
const RESAVE_GAP_MS = 60 * 1000

self.addEventListener("install", () => self.skipWaiting())
self.addEventListener("activate", (event) =>
  event.waitUntil(
    caches
      .keys()
      .then((names) =>
        Promise.all(
          names.filter((n) => n.startsWith("liturgy-offline-") && n !== LITURGY_CACHE).map((n) => caches.delete(n)),
        ),
      )
      .then(() => self.clients.claim()),
  ),
)

// ── Which requests are handled ───────────────────────────

// Files the liturgy page may need that are worth keeping. /_next/ files are
// tied to one build; the rest are plain files in public/.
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

self.addEventListener("fetch", (event) => {
  const req = event.request
  if (req.method !== "GET") return
  const url = new URL(req.url)
  if (url.origin !== self.location.origin) return

  if (req.mode === "navigate") {
    if (url.pathname === LITURGY_PATH) event.respondWith(liturgyPage(event))
    else event.respondWith(fetch(req).catch(() => offlinePage()))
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
  const cache = await caches.open(LITURGY_CACHE)
  const hit = await cache.match(event.request)
  if (hit) return hit
  const res = await fetch(event.request)
  keepIfForLiturgy(event, res)
  return res
}

async function networkFirst(event) {
  try {
    const res = await fetch(event.request)
    keepIfForLiturgy(event, res)
    return res
  } catch (err) {
    const hit = await (await caches.open(LITURGY_CACHE)).match(event.request, { ignoreVary: true })
    if (hit) return hit
    throw err
  }
}

// A file the liturgy page loads later on (a picture, a script loaded on demand)
// is kept as it arrives, so it is there offline too.
function keepIfForLiturgy(event, res) {
  if (!res || !res.ok || res.type !== "basic" || !event.clientId) return
  const copy = res.clone()
  event.waitUntil(
    self.clients
      .get(event.clientId)
      .then((client) => {
        if (!client || new URL(client.url).pathname !== LITURGY_PATH) return
        return caches.open(LITURGY_CACHE).then((cache) => cache.put(event.request, copy))
      })
      .catch(() => {}),
  )
}

// ── The liturgy page ─────────────────────────────────────

async function savedLiturgy() {
  const cache = await caches.open(LITURGY_CACHE)
  return cache.match(LITURGY_PATH, { ignoreSearch: true, ignoreVary: true })
}

async function liturgyPage(event) {
  const network = fetch(event.request).then((res) => {
    if (res.ok && res.type === "basic") event.waitUntil(saveLiturgy(res.clone(), []).catch(() => {}))
    return res
  })
  event.waitUntil(network.catch(() => {}))

  const saved = await savedLiturgy()
  if (!saved) return network.catch(() => offlinePage())

  // With a saved copy, the live page wins if it arrives in time.
  let timer
  const slow = new Promise((resolve) => {
    timer = setTimeout(() => resolve(null), NETWORK_WAIT_MS)
  })
  const res = await Promise.race([network.catch(() => null), slow])
  clearTimeout(timer)
  return res || saved
}

let saving = null

// Save the given liturgy page and every file it loads. The saved copy is only
// replaced once all of its scripts and styles are in hand, so a failed save
// never leaves a page that cannot run. Saves run one at a time.
function saveLiturgy(htmlResponse, extraUrls) {
  const run = (saving || Promise.resolve()).catch(() => {}).then(() => doSave(htmlResponse, extraUrls))
  saving = run
  run.finally(() => {
    if (saving === run) saving = null
  }).catch(() => {})
  return run
}

async function doSave(htmlResponse, extraUrls) {
  const html = await htmlResponse.text()
  const cache = await caches.open(LITURGY_CACHE)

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
    LITURGY_PATH,
    new Response(html, {
      status: 200,
      headers: { "Content-Type": "text/html; charset=utf-8", "X-Saved-At": String(Date.now()) },
    }),
  )

  // Drop build files that the new copy no longer uses. Pictures and icons stay.
  const keep = new Set([...seen].map((p) => new URL(p, self.location.origin).href))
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

// The liturgy page asks for a copy to be kept each time it opens, passing the
// files it has loaded so far. The answer lets it say that it is saved.
self.addEventListener("message", (event) => {
  const data = event.data
  if (!data || data.type !== "save-liturgy") return
  const extra = Array.isArray(data.urls) ? data.urls.filter((u) => typeof u === "string") : []
  const reply = (ok) => event.source && event.source.postMessage({ type: "liturgy-saved", ok })
  event.waitUntil(saveFromPage(extra).then(() => reply(true), () => reply(false)))
})

async function saveFromPage(extra) {
  if (saving) await saving.catch(() => {})
  const saved = await savedLiturgy()
  const savedAt = saved ? Number(saved.headers.get("X-Saved-At")) || 0 : 0
  if (saved && Date.now() - savedAt < RESAVE_GAP_MS) {
    // Just saved when the page was opened: only add the files the page named.
    const cache = await caches.open(LITURGY_CACHE)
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
  const res = await fetch(LITURGY_PATH, { credentials: "same-origin", cache: "no-store" })
  if (!res.ok) throw new Error("liturgy page " + res.status)
  await saveLiturgy(res, extra)
}

// ── Offline page for everything else ─────────────────────

async function offlinePage() {
  const hasLiturgy = !!(await savedLiturgy())
  const html = `<!DOCTYPE html>
<html lang="am"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>EOTC Media · Offline</title>
<style>
body{font-family:system-ui,-apple-system,"Noto Sans Ethiopic",sans-serif;margin:0;min-height:100vh;display:flex;align-items:center;justify-content:center;background:#fff;color:#0f172a;text-align:center;padding:24px;box-sizing:border-box}
h1{font-size:20px;margin:0 0 8px}p{color:#64748b;margin:0 0 24px;line-height:1.5}
a{display:inline-block;background:#2563eb;color:#fff;text-decoration:none;padding:12px 20px;border-radius:12px;font-weight:600}
</style></head><body><main>
<h1>ከመስመር ውጭ ነዎት · You're offline</h1>
<p>${hasLiturgy ? "ቅዳሴው በዚህ መሣሪያ ላይ ተቀምጧል።<br>The liturgy is saved on this device." : "This page needs a connection."}</p>
${hasLiturgy ? `<a href="${LITURGY_PATH}">ቅዳሴ ክፈት · Open the Liturgy (Kidase)</a>` : ""}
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
