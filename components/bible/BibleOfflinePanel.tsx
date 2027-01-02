"use client"

import { useEffect, useState } from "react"
import { Check, Download, Loader2 } from "lucide-react"
import { useLocale } from "@/lib/i18n/LocaleContext"
import { countSavedChapters, downloadBible, hasCacheStorage, isBibleDownloaded } from "@/lib/offline"

const TRANSLATION_LABELS: Record<string, string> = {
  amharic__1954: "Amharic 1954",
  english__kjv: "English KJV",
  oromifa__v1: "Oromifa",
}

// What of this translation is kept on the device, and a button to keep all of
// it. Chapters are kept as they are read (see BibleReaderOffline).
export default function BibleOfflinePanel({ language, version }: { language: string; version: string }) {
  const { locale } = useLocale()
  const am = locale === "am"
  const label = TRANSLATION_LABELS[`${language}__${version}`] ?? version
  const [ready, setReady] = useState(false)
  const [complete, setComplete] = useState(false)
  const [chapters, setChapters] = useState(0)
  const [progress, setProgress] = useState<{ done: number; total: number } | null>(null)
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    if (!hasCacheStorage()) return
    let live = true
    Promise.all([isBibleDownloaded(language, version), countSavedChapters(language, version)])
      .then(([c, n]) => {
        if (!live) return
        setComplete(c)
        setChapters(n)
        setReady(true)
      })
      .catch(() => {})
    return () => { live = false }
  }, [language, version])

  async function download() {
    setFailed(false)
    setProgress({ done: 0, total: 0 })
    try {
      await downloadBible(language, version, (done, total) => setProgress({ done, total }))
      setComplete(true)
    } catch {
      setFailed(true)
    } finally {
      setProgress(null)
    }
  }

  if (!ready) return null

  return (
    <div className="rounded-xl bg-slate-50 border border-slate-100 p-4">
      <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-slate-400 mb-2">
        {am ? "ያለ ኢንተርኔት" : "Offline"}
      </p>
      {complete ? (
        <p className="flex items-center gap-2 text-xs text-slate-600">
          <Check className="h-3.5 w-3.5 flex-shrink-0 text-emerald-600" strokeWidth={3} />
          {am ? `${label} በሙሉ በዚህ መሣሪያ ተቀምጧል` : `All of ${label} is saved on this device`}
        </p>
      ) : (
        <>
          <p className="text-xs text-slate-500 leading-relaxed mb-3">
            {am
              ? `ያነበቧቸው ምዕራፎች ይቀመጣሉ (${chapters} ተቀምጠዋል)።`
              : `Chapters you read are saved (${chapters} so far).`}
          </p>
          <button
            onClick={download}
            disabled={!!progress}
            className="w-full flex items-center justify-center gap-2 h-9 rounded-lg bg-white border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-100 disabled:opacity-70 transition-colors cursor-pointer"
          >
            {progress ? (
              <>
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
                {progress.total ? `${progress.done} / ${progress.total}` : am ? "በማስቀመጥ ላይ…" : "Saving…"}
              </>
            ) : (
              <>
                <Download className="h-3.5 w-3.5" />
                {am ? `${label} ለኦፍላይን አውርድ` : `Download ${label} for offline`}
              </>
            )}
          </button>
          {failed && (
            <p className="text-[11px] text-amber-700 mt-2">
              {am ? "ማውረዱ ተቋርጧል። ኢንተርኔት ሲኖር እንደገና ይሞክሩ።" : "The download stopped. Try again when you're connected."}
            </p>
          )}
        </>
      )}
    </div>
  )
}
