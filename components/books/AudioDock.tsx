"use client"

import { useRef, useState, useSyncExternalStore } from "react"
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
 * up from there when played again.
 */

const posKey = (url: string) => `audio-pos:${url}`

function readPos(url: string): number {
  try { return Number(localStorage.getItem(posKey(url))) || 0 } catch { return 0 }
}

function writePos(url: string, seconds: number | null) {
  try {
    if (seconds && seconds > 5) localStorage.setItem(posKey(url), String(Math.floor(seconds)))
    else localStorage.removeItem(posKey(url))
  } catch {}
}

const noSubscribe = () => () => {}

const clock = (s: number) => {
  const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), sec = Math.floor(s % 60)
  return `${h ? `${h}:${String(m).padStart(2, "0")}` : m}:${String(sec).padStart(2, "0")}`
}
export default function AudioDock({ audio }: { audio: NonNullable<BookReading["audio"]> }) {
  const { tr } = useTr()
  const [chosen, setChosen] = useState<number | null>(null)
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

  const save = (el: HTMLAudioElement) => {
    lastSave.current = Date.now()
    // Close to the end counts as finished: start over next time.
    writePos(track.url, el.duration && el.currentTime > el.duration - 15 ? null : el.currentTime)
  }

  return (
    <div className="fixed inset-x-0 bottom-0 z-30 border-t border-slate-200 bg-white/95 backdrop-blur">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-3 gap-y-1.5 px-4 py-2.5 pr-36 sm:px-6 sm:pr-44 lg:px-8 lg:pr-44">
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
        {/* key: a new part loads a fresh player; the same part keeps playing */}
        <audio
          key={track.url}
          controls
          preload="none"
          src={track.url}
          onPlay={() => { setPlaying(true); setHeldPart(track.number) }}
          onLoadedMetadata={e => {
            const el = e.currentTarget, at = readPos(track.url)
            if (at && (!el.duration || at < el.duration - 15)) el.currentTime = at
          }}
          onTimeUpdate={e => { if (Date.now() - lastSave.current > 5000) save(e.currentTarget) }}
          onPause={e => { save(e.currentTarget); setPlaying(false) }}
          onEnded={() => { writePos(track.url, null); setPlaying(false) }}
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
