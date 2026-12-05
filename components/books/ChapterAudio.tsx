"use client"

import { useState } from "react"
import { Headphones } from "lucide-react"
import type { BookReading } from "@/lib/books-reader"
import { useTr } from "@/components/home/shared"

/** The recording of the part that holds this chapter, with the other parts a tap away. */
export default function ChapterAudio({ audio }: { audio: NonNullable<BookReading["audio"]> }) {
  const { tr } = useTr()
  const [number, setNumber] = useState(audio.current ?? audio.tracks[0].number)
  const track = audio.tracks.find(t => t.number === number) ?? audio.tracks[0]

  return (
    <div className="mb-4 rounded-2xl border border-slate-200 bg-white p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="flex items-center gap-2 text-sm font-semibold text-slate-900">
          <span className="flex h-7 w-7 items-center justify-center rounded-full bg-blue-50 text-blue-600"><Headphones className="h-4 w-4" /></span>
          {tr("ያዳምጡ", "Listen")}
        </p>
        {audio.tracks.length > 1 && (
          <select
            value={number}
            onChange={e => setNumber(Number(e.target.value))}
            aria-label={tr("ክፍል", "Part")}
            className="max-w-[16rem] truncate rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-sm text-slate-700 focus:border-blue-400 focus:outline-none"
          >
            {audio.tracks.map(t => <option key={t.number} value={t.number}>{t.title}</option>)}
          </select>
        )}
      </div>
      {/* key: a new part loads a fresh player */}
      <audio key={track.url} controls preload="none" src={track.url} className="mt-3 w-full" />
      <p className="mt-2 text-xs text-slate-400">
        {tr("ያነበቡት", "Read by")} {audio.readers.join(", ")} ·{" "}
        <a href={audio.librivoxUrl} target="_blank" rel="noopener noreferrer" className="hover:text-slate-600 hover:underline">LibriVox</a>{" "}
        ({tr("የሕዝብ ንብረት", "public domain")})
      </p>
    </div>
  )
}
