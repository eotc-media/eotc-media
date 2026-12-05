"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { Headphones, Loader2 } from "lucide-react"
import type { WorkAudio } from "@/lib/library-audio"

const minutes = (s: number) => `${Math.round(s / 60)} min`

/** A work's LibriVox audio: what it has, and adding (or replacing) it. */
export default function AudioPanel({ slug, audio }: { slug: string; audio: WorkAudio | null }) {
  const router = useRouter()
  const [id, setId] = useState(audio ? String(audio.librivoxId) : "")
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState("")

  const call = (body: object) =>
    fetch(`/api/admin/fathers/${encodeURIComponent(slug)}/audio`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) })
      .then(async r => { const d = await r.json().catch(() => ({})); if (!r.ok) throw new Error(d.error ?? "Failed"); return d })

  async function add() {
    setBusy(true)
    setMessage("")
    try {
      const { tracks } = await call({ librivoxId: Number(id) })
      for (let i = 0; i < tracks.length; i++) {
        setMessage(`Copying track ${i + 1} of ${tracks.length}: ${tracks[i].title}…`)
        await call({ librivoxId: Number(id), index: i })
      }
      setMessage(`Done: ${tracks.length} tracks copied.`)
      router.refresh()
    } catch (e) {
      setMessage(e instanceof Error ? e.message : "Failed")
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="rounded-xl border bg-card p-4">
      <div className="flex items-center gap-2">
        <Headphones className="h-4 w-4 text-muted-foreground" />
        <h2 className="text-sm font-semibold">Audio</h2>
        {audio && <span className="text-xs text-muted-foreground">· LibriVox, read by {audio.readers.join(", ")}</span>}
      </div>
      {audio && (
        <ul className="mt-3 divide-y rounded-lg border text-sm">
          {audio.tracks.map(t => (
            <li key={t.number} className="flex items-center justify-between gap-3 px-3 py-2">
              <span className="min-w-0 truncate">{t.title}</span>
              <span className="flex-shrink-0 text-xs text-muted-foreground">
                {t.from !== null ? `chapters ${t.from}–${t.to}` : "chapters unknown"} · {minutes(t.seconds)}
              </span>
            </li>
          ))}
        </ul>
      )}
      <div className="mt-3 flex flex-wrap items-center gap-2">
        <input
          value={id}
          onChange={e => setId(e.target.value.replace(/\D/g, ""))}
          placeholder="LibriVox id, e.g. 2559"
          className="h-9 w-48 rounded-lg border border-input bg-background px-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring/50"
        />
        <button onClick={add} disabled={busy || !id} className="inline-flex h-9 items-center gap-2 rounded-lg bg-primary px-3 text-sm font-medium text-primary-foreground hover:bg-primary/90 disabled:opacity-50 cursor-pointer">
          {busy && <Loader2 className="h-4 w-4 animate-spin" />} {audio ? "Replace audio" : "Add audio"}
        </button>
        <p className="text-xs text-muted-foreground">The id is the number in the LibriVox book&apos;s API link; the tracks are copied into R2.</p>
      </div>
      {message && <p className="mt-2 text-sm">{message}</p>}
    </div>
  )
}
