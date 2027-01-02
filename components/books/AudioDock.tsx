"use client"

import { useLayoutEffect, useRef, useState, useSyncExternalStore } from "react"
import { Headphones } from "lucide-react"
import type { BookReading } from "@/lib/books-reader"
import { useTr } from "@/components/home/shared"

/**
 * The recording, in a bar along the bottom of the reader. It sits outside the
 * chapter (which is rebuilt on Next and Previous), so playback carries on
 * while the reader moves between chapters. While nothing is playing it
 * follows the chapter to the part that holds it.
 *
 * Each part remembers, on this device, where the listener stopped, and picks
 * up from there when played again. For a signed-in member the spot is also
 * saved to their account, so another device picks up there too: whichever
 * of the two was saved last wins.
 *
 * When a part plays to its end, the next part starts by itself, from its
 * beginning; after the last part it stops.
 */

const posKey = (url: string) => `audio-pos:${url}`
const atKey = (url: string) => `audio-pos-at:${url}`

function readPos(url: string): number {
  try { return Number(localStorage.getItem(posKey(url))) || 0 } catch { return 0 }
}

/** When this device last saved the part's spot (0: never, or before this was kept). */
function readAt(url: string): number {
  try { return Number(localStorage.getItem(atKey(url))) || 0 } catch { return 0 }
}

function writePos(url: string, seconds: number | null, at = Date.now()) {
  try {
    if (seconds && seconds > 5) localStorage.setItem(posKey(url), String(Math.floor(seconds)))
    else localStorage.removeItem(posKey(url))
    localStorage.setItem(atKey(url), String(at))
  } catch {}
}

type Audio = NonNullable<BookReading["audio"]>

/** Take the account's spot when it is newer than this device's. */
function adoptAccountSpot(audio: Audio) {
  const r = audio.resume
  const t = r && audio.tracks.find(t => t.number === r.part)
  if (!r || !t) return
  const at = Date.parse(r.at)
  if (at > readAt(t.url)) writePos(t.url, r.seconds, at)
}

/** Save the spot to the account; failures only cost the other devices. */
function sendSpot(work: string, part: number, seconds: number) {
  fetch("/api/fathers/audio-progress", {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ work, part, seconds: Math.floor(seconds) }),
    keepalive: true,
  }).catch(() => {})
}

const noSubscribe = () => () => {}

const clock = (s: number) => {
  const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), sec = Math.floor(s % 60)
  return `${h ? `${h}:${String(m).padStart(2, "0")}` : m}:${String(sec).padStart(2, "0")}`
}
export default function AudioDock({ audio, work, signedIn }: { audio: Audio; work: string; signedIn: boolean }) {
  const { tr } = useTr()
  // On opening, the part last listened to on the account, if any (and its
  // spot, when newer than this device's).
  const [chosen, setChosen] = useState<number | null>(() => {
    if (typeof window !== "undefined") adoptAccountSpot(audio)
    return audio.resume && audio.tracks.some(t => t.number === audio.resume!.part) ? audio.resume.part : null
  })
  const [playing, setPlaying] = useState(false)
  const [heldPart, setHeldPart] = useState<number | null>(null)

  // Playing: keep the part that is playing. Not playing: the chapter's part,
  // unless the reader picked one.
  const follow = audio.current ?? audio.tracks[0].number
  const number = playing ? (heldPart ?? chosen ?? follow) : (chosen ?? follow)
  const track = audio.tracks.find(t => t.number === number) ?? audio.tracks[0]

  // Where this part was left (0 on the server: localStorage is client-only).
  // Read on each render; pausing or ending re-renders through `playing`.
  const resumeAt = useSyncExternalStore(noSubscribe, () => readPos(track.url), () => 0)
  const lastSave = useRef(0)
  const lastSync = useRef(0)
  const player = useRef<HTMLAudioElement>(null)

  // The player is replaced when the part changes (a fresh player for the new
  // part), except when a finished part hands over to the next: then the same
  // player loads the next part and plays on, which phones allow without a
  // new tap, also with the screen locked.
  const advancing = useRef(false)
  const [shown, setShown] = useState({ url: track.url, key: 0 })
  if (shown.url !== track.url) {
    setShown({ url: track.url, key: advancing.current ? shown.key : shown.key + 1 })
  }
  useLayoutEffect(() => {
    if (!advancing.current) return
    advancing.current = false
    player.current?.play().catch(() => setPlaying(false))
  }, [shown.url])

  // A finished part: the account moves on to the start of the next one.
  const finished = () => {
    writePos(track.url, null)
    if (!signedIn) return
    const next = audio.tracks.find(t => t.number > track.number)
    lastSync.current = Date.now()
    sendSpot(work, next ? next.number : track.number, 0)
  }

  const save = (el: HTMLAudioElement, toAccount: boolean) => {
    lastSave.current = Date.now()
    // Close to the end counts as finished: start over next time.
    if (el.duration && el.currentTime > el.duration - 15) return finished()
    writePos(track.url, el.currentTime)
    if (signedIn && toAccount) {
      lastSync.current = Date.now()
      sendSpot(work, track.number, el.currentTime)
    }
  }

  return (
    <div className="fixed inset-x-0 bottom-[var(--bottom-bar-offset,0px)] transition-[bottom] duration-300 ease-out z-30 border-t border-slate-200 bg-white/95 backdrop-blur">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-3 gap-y-1.5 px-4 py-2.5 sm:px-6 lg:px-8 lg:pr-44">
        <span className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full bg-blue-50 text-blue-600" aria-hidden><Headphones className="h-4 w-4" /></span>
        {audio.tracks.length > 1 ? (
          <select
            value={track.number}
            onChange={e => { setChosen(Number(e.target.value)); setHeldPart(Number(e.target.value)) }}
            aria-label={tr("ክፍል", "Part")}
            className="max-w-[14rem] truncate rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-sm text-slate-700 focus:border-blue-400 focus:outline-none"
          >
            {audio.tracks.map(t => <option key={t.number} value={t.number}>{t.title}</option>)}
          </select>
        ) : (
          <span className="text-sm font-medium text-slate-700">{tr("ያዳምጡ", "Listen")}</span>
        )}
        {/* key: a new part loads a fresh player (but see `advancing`); the same part keeps playing */}
        <audio
          key={shown.key}
          ref={player}
          controls
          preload="none"
          src={track.url}
          onPlay={() => { setPlaying(true); setHeldPart(track.number) }}
          onLoadedMetadata={e => {
            const el = e.currentTarget, at = readPos(track.url)
            if (at && (!el.duration || at < el.duration - 15)) el.currentTime = at
          }}
          onTimeUpdate={e => { if (Date.now() - lastSave.current > 5000) save(e.currentTarget, Date.now() - lastSync.current > 15000) }}
          // At the end, "pause" comes just before "ended": leave the playing
          // state to onEnded, so the player isn't swapped out before the next
          // part can start.
          onPause={e => { save(e.currentTarget, true); if (!e.currentTarget.ended) setPlaying(false) }}
          onEnded={() => {
            finished()
            const next = audio.tracks.find(t => t.number > track.number)
            if (!next) return setPlaying(false)
            // Start the next part from its beginning, as the account now has it.
            writePos(next.url, null)
            advancing.current = true
            setChosen(next.number)
            setHeldPart(next.number)
          }}
          className="h-10 min-w-0 flex-1 basis-64"
        />
        <p className="w-full text-[11px] text-slate-400 sm:w-auto">
          {!playing && resumeAt > 0 && (
            <span className="text-blue-600">{tr("ከ ", "Resumes at ")}{clock(resumeAt)}{tr(" ይቀጥላል", "")} · </span>
          )}
          {tr("ያነበቡት", "Read by")} {audio.readers.join(", ")} ·{" "}
          <a href={audio.librivoxUrl} target="_blank" rel="noopener noreferrer" className="hover:text-slate-600 hover:underline">LibriVox</a>
        </p>
      </div>
    </div>
  )
}
