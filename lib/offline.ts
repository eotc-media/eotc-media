"use client"

// Keeping pages and data on the device for use with no connection. The service
// worker (public/sw.js) saves whole pages with the files they load; the Bible
// text and the quiz questions are kept here, in the browser's Cache Storage.

import { useEffect, useState } from "react"

export const BIBLE_DATA_CACHE = "bible-data-v1"
export const QUIZ_DATA_CACHE = "quiz-data-v1"

// The saved copy of the Bible reader page, under one name for every chapter.
export const BIBLE_SHELL_KEY = "/__offline/bible-shell"

export function hasCacheStorage(): boolean {
  return typeof window !== "undefined" && "caches" in window
}

/**
 * Ask the service worker to keep a copy of a page and the files it has
 * loaded. `key` is the name it is saved under and `source` the address it is
 * fetched from, when the two differ. Returns whether a copy is saved.
 */
export function useSaveForOffline(key: string, source?: string): boolean {
  const [saved, setSaved] = useState(false)

  useEffect(() => {
    if (!("serviceWorker" in navigator)) return
    const sw = navigator.serviceWorker
    function onMessage(event: MessageEvent) {
      const d = event.data
      if (d?.type === "page-saved" && d.key === key && d.ok) setSaved(true)
    }
    function askToSave() {
      sw.ready
        .then((reg) => {
          const urls = performance.getEntriesByType("resource").map((e) => e.name)
          reg.active?.postMessage({ type: "save-page", key, source: source ?? key, urls })
        })
        .catch(() => {})
    }
    sw.addEventListener("message", onMessage)
    sw.addEventListener("controllerchange", askToSave)
    if (document.readyState === "complete") askToSave()
    else window.addEventListener("load", askToSave, { once: true })
    return () => {
      sw.removeEventListener("message", onMessage)
      sw.removeEventListener("controllerchange", askToSave)
      window.removeEventListener("load", askToSave)
    }
  }, [key, source])

  return saved
}

// ── Bible text ─────────────────────────────────────────────

export interface OfflineVerse {
  id: number
  bookId: number
  chapter: number
  verse: number
  text: string
}

export interface OfflineChapter {
  verses: OfflineVerse[]
  chapterNumbers: number[]
}

const chapterKey = (language: string, version: string, bookId: number, chapter: number) =>
  `/__offline/bible/${language}/${version}/${bookId}/${chapter}`
const completeKey = (language: string, version: string) => `/__offline/bible/${language}/${version}/complete`

export async function saveBibleChapter(
  language: string,
  version: string,
  bookId: number,
  chapter: number,
  data: OfflineChapter,
): Promise<void> {
  if (!hasCacheStorage() || data.verses.length === 0) return
  const cache = await caches.open(BIBLE_DATA_CACHE)
  await cache.put(
    chapterKey(language, version, bookId, chapter),
    new Response(JSON.stringify(data), { headers: { "Content-Type": "application/json" } }),
  )
}

export async function loadBibleChapter(
  language: string,
  version: string,
  bookId: number,
  chapter: number,
): Promise<OfflineChapter | null> {
  if (!hasCacheStorage()) return null
  const cache = await caches.open(BIBLE_DATA_CACHE)
  const res = await cache.match(chapterKey(language, version, bookId, chapter))
  return res ? ((await res.json()) as OfflineChapter) : null
}

export async function isBibleDownloaded(language: string, version: string): Promise<boolean> {
  if (!hasCacheStorage()) return false
  const cache = await caches.open(BIBLE_DATA_CACHE)
  return !!(await cache.match(completeKey(language, version)))
}

/** How many chapters of a translation are kept on the device. */
export async function countSavedChapters(language: string, version: string): Promise<number> {
  if (!hasCacheStorage()) return 0
  const cache = await caches.open(BIBLE_DATA_CACHE)
  const prefix = `/__offline/bible/${language}/${version}/`
  let n = 0
  for (const req of await cache.keys()) {
    const path = new URL(req.url).pathname
    if (path.startsWith(prefix) && !path.endsWith("/complete")) n++
  }
  return n
}

/** Save a whole translation, a book at a time, reporting books done of total. */
export async function downloadBible(
  language: string,
  version: string,
  onProgress: (done: number, total: number) => void,
): Promise<void> {
  const q = `language=${encodeURIComponent(language)}&version=${encodeURIComponent(version)}`
  const list = await fetch(`/api/bible/offline?${q}`)
  if (!list.ok) throw new Error("book list " + list.status)
  const { books } = (await list.json()) as { books: number[] }
  const cache = await caches.open(BIBLE_DATA_CACHE)

  let done = 0
  onProgress(0, books.length)
  const queue = [...books]
  async function worker() {
    while (queue.length) {
      const bookId = queue.shift()!
      let res: Response | null = null
      for (let attempt = 0; attempt < 3 && !res?.ok; attempt++) {
        try {
          res = await fetch(`/api/bible/offline?${q}&book=${bookId}`)
        } catch {
          res = null
        }
      }
      if (!res?.ok) throw new Error("book " + bookId)
      const data = (await res.json()) as { chapters: Record<string, [number, number, string][]> }
      const chapterNumbers = Object.keys(data.chapters).map(Number).sort((a, b) => a - b)
      await Promise.all(
        chapterNumbers.map((ch) => {
          const verses = data.chapters[ch].map(([id, verse, text]) => ({ id, bookId, chapter: ch, verse, text }))
          return cache.put(
            chapterKey(language, version, bookId, ch),
            new Response(JSON.stringify({ verses, chapterNumbers }), { headers: { "Content-Type": "application/json" } }),
          )
        }),
      )
      done++
      onProgress(done, books.length)
    }
  }
  await Promise.all([worker(), worker(), worker()])
  await cache.put(
    completeKey(language, version),
    new Response(JSON.stringify({ savedAt: Date.now() }), { headers: { "Content-Type": "application/json" } }),
  )
}

// ── Quiz questions ─────────────────────────────────────────

const QUIZ_KEY = "/__offline/quiz/questions"
const QUIZ_REFRESH_MS = 24 * 60 * 60 * 1000

/** Keep the quiz questions on the device, refreshing a copy older than a day. */
export async function saveQuizQuestions(): Promise<boolean> {
  if (!hasCacheStorage()) return false
  const cache = await caches.open(QUIZ_DATA_CACHE)
  const existing = await cache.match(QUIZ_KEY)
  if (existing) {
    const savedAt = Number(existing.headers.get("X-Saved-At")) || 0
    if (Date.now() - savedAt < QUIZ_REFRESH_MS) return true
  }
  try {
    const res = await fetch("/api/quiz/offline")
    if (!res.ok) return !!existing
    const body = await res.text()
    await cache.put(
      QUIZ_KEY,
      new Response(body, { headers: { "Content-Type": "application/json", "X-Saved-At": String(Date.now()) } }),
    )
    return true
  } catch {
    return !!existing
  }
}

export async function loadQuizQuestions<T>(): Promise<T[] | null> {
  if (!hasCacheStorage()) return null
  const cache = await caches.open(QUIZ_DATA_CACHE)
  const res = await cache.match(QUIZ_KEY)
  if (!res) return null
  const data = (await res.json()) as { questions: T[] }
  return data.questions
}
