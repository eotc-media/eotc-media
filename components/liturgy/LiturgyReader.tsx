"use client"

import { useState, useRef, useMemo, useEffect } from "react"
import { createPortal } from "react-dom"
import { Play, Pause, BookOpenText, Check, Search, StickyNote, ChevronDown, X } from "lucide-react"
import { useLocale } from "@/lib/i18n/LocaleContext"

// ── Types ──────────────────────────────────────────────

interface Role {
  id: number
  roleKey: string
  nameEnglish: string
  nameAmharic: string
}

interface LiturgicalText {
  id: number
  // The entry's own id (its placement): one text can stand twice in a
  // section, so this, not the text's id, tells two cards apart.
  entryId: number
  orderIndex: number
  // "melody" for a sung entry, "reading" for one that is read aloud.
  kind: string
  textGeez: string
  textAmharic: string
  textEnglishTransliteration: string
  textEnglishTranslation: string
  remark: string | null
  audioGeezFilePath: string | null
  audioEzilFilePath: string | null
  audioArarayFilePath: string | null
  role: Role
}

interface Section {
  id: number
  nameEnglish: string
  nameAmharic: string
  nameGeez: string
  orderIndex: number
  texts: LiturgicalText[]
}

interface LiturgyReaderProps {
  sections: Section[]
  roles: Role[]
}

interface LanguageVisibility {
  geez: boolean
  amharic: boolean
  transliteration: boolean
  translation: boolean
}

type RoleLanguage = "english" | "amharic"
type AudioType = "geez" | "ezil" | "araray"

// The Bible's reading sizes, indexed as it indexes them, and remembered under
// the same kind of key so a reader's choice survives a reload there and here.
const FONT_SIZES = [15, 17, 20] as const

const AUDIO_LABELS: Record<AudioType, string> = {
  geez: "Ge'ez",
  ezil: "Ezil",
  araray: "Araray",
}

// Speakers are told apart by a small tinted monogram rather than a bar down the
// side of the card — enough to scan a dialogue by, without striping the page.
const ROLE_MONOGRAM: Record<string, string> = {
  priest: "bg-rose-50 text-rose-600",
  deacon: "bg-sky-50 text-sky-600",
  people: "bg-emerald-50 text-emerald-600",
  choir: "bg-violet-50 text-violet-600",
  assistant_priest: "bg-amber-50 text-amber-600",
  assistant_deacon: "bg-cyan-50 text-cyan-600",
}
const DEFAULT_MONOGRAM = "bg-slate-100 text-slate-500"

// A circle shows a photograph when one exists at these paths, and the tinted
// monogram when it does not, so the files can be added later without a code
// change. Choir has no photograph and is not meant to; the assistants share the
// priest's and deacon's. See public/README.md.
const ROLE_IMAGE: Record<string, string> = {
  priest: "/images/liturgy/roles/priest.jpg",
  deacon: "/images/liturgy/roles/deacon.jpg",
  people: "/images/liturgy/roles/people.jpg",
  assistant_priest: "/images/liturgy/roles/priest.jpg",
  assistant_deacon: "/images/liturgy/roles/deacon.jpg",
}

// An Ethiopic role is shown as ይ followed by the first syllable of its name —
// ካህን becomes ይካ, ዲያቆን ይዲ, ሕዝብ ይሕ. Latin names take their first two letters,
// so that Priest and People do not both come out as "P".
const ETHIOPIC_MONOGRAM_PREFIX = "ይ"

function monogramFor(name: string): string {
  const trimmed = name.trim()
  if (!trimmed) return "?"
  const isGeez = trimmed.codePointAt(0)! >= 0x1200 && trimmed.codePointAt(0)! <= 0x137f
  return isGeez
    ? ETHIOPIC_MONOGRAM_PREFIX + trimmed.slice(0, 1)
    : trimmed.slice(0, 2)
}

type ReaderItem =
  | { type: "melody"; text: LiturgicalText }
  | { type: "reading"; parts: LiturgicalText[] }

// Consecutive readings by the same speaker read as one prayer, so they share
// one panel; everything else keeps its own card.
function groupEntries(texts: LiturgicalText[]): ReaderItem[] {
  const items: ReaderItem[] = []
  for (const text of texts) {
    const last = items[items.length - 1]
    if (text.kind === "reading") {
      if (last && last.type === "reading" && last.parts[0].role.id === text.role.id) {
        last.parts.push(text)
      } else {
        items.push({ type: "reading", parts: [text] })
      }
    } else {
      items.push({ type: "melody", text })
    }
  }
  return items
}

function RoleAvatar({ roleKey, roleName, tint, small = false }: { roleKey: string; roleName: string; tint: string; small?: boolean }) {
  const src = ROLE_IMAGE[roleKey]
  const [loaded, setLoaded] = useState(false)

  // The picture is loaded off-screen first and only rendered once it has
  // actually arrived. Rendering the <img> straight away and falling back on
  // error puts a broken-image glyph in the circle for as long as the request
  // takes — and permanently, if the file was never added.
  useEffect(() => {
    if (!src) return
    let live = true
    const probe = new window.Image()
    probe.onload = () => { if (live) setLoaded(true) }
    probe.src = src
    return () => { live = false }
  }, [src])

  return (
    <span
      title={roleName}
      aria-label={roleName}
      className={`${small ? "w-7 h-7 text-[10px]" : "w-11 h-11 text-[13px]"} rounded-full flex items-center justify-center font-bold flex-shrink-0 overflow-hidden ${
        loaded ? "bg-slate-100" : tint
      }`}
    >
      {loaded ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={src} alt="" className="w-full h-full object-cover" />
      ) : (
        monogramFor(roleName)
      )}
    </span>
  )
}

function getAvailableAudio(text: LiturgicalText): { type: AudioType; path: string }[] {
  const result: { type: AudioType; path: string }[] = []
  if (text.audioGeezFilePath) result.push({ type: "geez", path: text.audioGeezFilePath })
  if (text.audioEzilFilePath) result.push({ type: "ezil", path: text.audioEzilFilePath })
  if (text.audioArarayFilePath) result.push({ type: "araray", path: text.audioArarayFilePath })
  return result
}

// ── Section grouping ───────────────────────────────────
//
// The service falls in two halves — the pre-anaphora and the anaphora proper —
// but the database stores sections as one flat ordered run with nothing marking
// where the second half starts. It is inferred from the name here: the
// anaphoras are titled "Anaphora of …" in English and "ቅዳሴ ዘ…" in Ge'ez and
// Amharic.
//
// If that inference finds nothing, the list is shown ungrouped rather than
// under two headings one of which would be empty. Adjust this one predicate if
// the section names do not follow that pattern.
function isAnaphora(section: Section): boolean {
  if (section.nameEnglish.toLowerCase().includes("anaphora")) return true
  return /ቅዳሴ\s*ዘ/.test(section.nameGeez) || /ቅዳሴ\s*ዘ/.test(section.nameAmharic)
}

// ── Main Component ─────────────────────────────────────

export function LiturgyReader({ sections }: LiturgyReaderProps) {
  const { locale, t } = useLocale()
  const [activeSectionId, setActiveSectionId] = useState<number | null>(
    sections.length > 0 ? sections[0].id : null
  )
  const [languageVisibility, setLanguageVisibility] = useState<LanguageVisibility>({
    geez: true,
    amharic: true,
    transliteration: true,
    translation: true,
  })
  const roleLanguage: RoleLanguage = locale === "am" ? "amharic" : "english"
  const [globalAudioType, setGlobalAudioType] = useState<AudioType>("geez")
  const [playingAudioId, setPlayingAudioId] = useState<string | null>(null)
  // Notes belong to one text, so they are opened from that card's own icon
  // rather than switched on for the whole page.
  const [openNoteId, setOpenNoteId] = useState<number | null>(null)
  // Reading blocks the reader has opened, by the entry id of their first part.
  const [openReadings, setOpenReadings] = useState<Set<number>>(new Set())
  const [fontSizeIdx, setFontSizeIdx] = useState(1)
  const [query, setQuery] = useState("")
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [savedOffline, setSavedOffline] = useState(false)
  const audioRef = useRef<HTMLAudioElement | null>(null)
  const sectionTabsRef = useRef<HTMLDivElement>(null)
  const noteRef = useRef<HTMLDivElement>(null)

  const activeSection = useMemo(
    () => sections.find((s) => s.id === activeSectionId) ?? null,
    [sections, activeSectionId]
  )

  const groups = useMemo(() => {
    const q = query.trim().toLowerCase()
    const matches = q
      ? sections.filter(
          (s) =>
            s.nameEnglish.toLowerCase().includes(q) ||
            s.nameAmharic.toLowerCase().includes(q) ||
            s.nameGeez.toLowerCase().includes(q)
        )
      : sections
    const pre = matches.filter((s) => !isAnaphora(s))
    const ana = matches.filter(isAnaphora)
    if (pre.length === 0 || ana.length === 0) {
      return [{ label: null as string | null, items: matches }]
    }
    return [
      { label: locale === "am" ? "ቅድመ ቅዳሴ" : "Pre-anaphora", items: pre },
      { label: locale === "am" ? "ቅዳሴ" : "Anaphora", items: ana },
    ]
  }, [sections, locale, query])

  const hasMultipleAudioTypes = useMemo(() => {
    if (!activeSection) return false
    return activeSection.texts.some((t) => getAvailableAudio(t).length > 1)
  }, [activeSection])

  const activeLanguageCount = Object.values(languageVisibility).filter(Boolean).length
  const fontSize = FONT_SIZES[fontSizeIdx]

  // Read the saved size once the component is on the client. A lazy useState
  // initialiser cannot do this: localStorage is absent during the server render,
  // so the two passes would disagree and hydration would fail. The Bible reader
  // reads its own preference the same way.
  useEffect(() => {
    const fs = localStorage.getItem("liturgy_font_size")
    if (fs !== null) {
      const idx = parseInt(fs, 10)
      // eslint-disable-next-line react-hooks/set-state-in-effect
      if (idx >= 0 && idx <= 2) setFontSizeIdx(idx)
    }
  }, [])

  function changeFontSize(i: number) {
    setFontSizeIdx(i)
    localStorage.setItem("liturgy_font_size", String(i))
  }

  // Ask the service worker (public/sw.js) to keep a copy of this page and the
  // files it has loaded, so the whole liturgy can be followed with no
  // connection. It asks again when a new service worker takes over.
  useEffect(() => {
    if (!("serviceWorker" in navigator)) return
    const sw = navigator.serviceWorker
    function onMessage(event: MessageEvent) {
      if (event.data?.type === "liturgy-saved" && event.data.ok) setSavedOffline(true)
    }
    function askToSave() {
      sw.ready
        .then((reg) => {
          const urls = [
            ...Object.values(ROLE_IMAGE),
            ...performance.getEntriesByType("resource").map((e) => e.name),
          ]
          reg.active?.postMessage({ type: "save-liturgy", urls })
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
  }, [])

  // The phone settings sheet: Escape closes it, and the page behind it stays put.
  useEffect(() => {
    if (!mobileMenuOpen) return
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setMobileMenuOpen(false)
    const prev = document.body.style.overflow
    document.body.style.overflow = "hidden"
    document.addEventListener("keydown", onKey)
    return () => {
      document.body.style.overflow = prev
      document.removeEventListener("keydown", onKey)
    }
  }, [mobileMenuOpen])

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (noteRef.current && !noteRef.current.contains(event.target as Node)) {
        setOpenNoteId(null)
      }
    }
    if (openNoteId !== null) document.addEventListener("mousedown", handleClickOutside)
    return () => document.removeEventListener("mousedown", handleClickOutside)
  }, [openNoteId])

  useEffect(() => {
    if (!sectionTabsRef.current) return
    const activeTab = sectionTabsRef.current.querySelector<HTMLElement>(
      `[data-section-id="${activeSectionId}"]`
    )
    activeTab?.scrollIntoView({ behavior: "smooth", block: "nearest", inline: "center" })
  }, [activeSectionId])

  const playAudio = (path: string, textId: number) => {
    const key = `${textId}-${path}`
    if (playingAudioId === key) {
      audioRef.current?.pause()
      setPlayingAudioId(null)
      return
    }
    if (audioRef.current) {
      audioRef.current.src = path
      audioRef.current.play().catch(() => setPlayingAudioId(null))
      setPlayingAudioId(key)
    }
  }

  const getAudioForText = (text: LiturgicalText): string | null => {
    const available = getAvailableAudio(text)
    if (available.length === 0) return null
    const preferred = available.find((a) => a.type === globalAudioType)
    return preferred ? preferred.path : available[0].path
  }

  const handleSectionChange = (id: number) => {
    setActiveSectionId(id)
    setPlayingAudioId(null)
    setMobileMenuOpen(false)
    if (audioRef.current) audioRef.current.pause()
  }

  const getRoleName = (role: Role) =>
    roleLanguage === "amharic" ? role.nameAmharic : role.nameEnglish

  const toggleLanguage = (lang: keyof LanguageVisibility) =>
    setLanguageVisibility((prev) => ({ ...prev, [lang]: !prev[lang] }))

  // ── Empty state ──────────────────────────────────────

  if (sections.length === 0) {
    return (
      <div className="min-h-[85vh] flex flex-col items-center justify-center px-6">
        <div className="w-16 h-16 rounded-2xl bg-slate-100 flex items-center justify-center mb-5">
          <BookOpenText className="h-8 w-8 text-slate-400" />
        </div>
        <h2 className="text-lg font-semibold text-slate-800 mb-1.5">{t("liturgy_no_content")}</h2>
        <p className="text-sm text-slate-400 text-center max-w-sm">{t("liturgy_no_content_msg")}</p>
      </div>
    )
  }

  // Two shapes from one list: a horizontal tab strip on mobile, a vertical
  // sidebar on desktop. The active marker follows suit — an underline under a
  // tab, a bar down the side of a sidebar row — so neither reads as the other
  // rotated ninety degrees.
  const sectionButtonClass = (active: boolean) =>
    `group relative flex items-center gap-2.5 px-3 py-2 text-sm text-left transition-all duration-100 cursor-pointer whitespace-nowrap lg:w-full lg:whitespace-normal lg:rounded-lg lg:pl-3.5 lg:pr-3 ${
      active
        ? "text-blue-700 font-semibold lg:bg-blue-50"
        : "text-slate-600 hover:text-slate-900 lg:hover:bg-slate-100/80"
    }`

  const sectionList = (
    <>
      {groups.map((group, gi) => (
        <div key={group.label ?? gi} className="mb-2 lg:mb-3 flex items-center lg:block gap-1">
          {group.label && (
            <div className="hidden lg:flex items-center gap-2 px-2 pt-2 pb-1.5">
              <span className="text-[10px] font-bold uppercase tracking-[0.15em] text-slate-400">
                {group.label}
              </span>
              <span className="h-px flex-1 bg-slate-100" />
              <span className="text-[10px] font-medium text-slate-300 tabular-nums">
                {group.items.length}
              </span>
            </div>
          )}
          {/* On the mobile strip a hairline stands in for the heading, so the
              two halves stay distinguishable without spending a row on labels. */}
          {group.label && gi > 0 && (
            <span className="lg:hidden w-px h-5 bg-slate-200 mx-1 flex-shrink-0" />
          )}
          <div className="flex flex-row items-center gap-1 lg:flex-col lg:items-stretch lg:gap-0.5">
            {group.items.map((section) => {
              const active = activeSectionId === section.id
              return (
                <button
                  key={section.id}
                  data-section-id={section.id}
                  onClick={() => handleSectionChange(section.id)}
                  className={sectionButtonClass(active)}
                >
                  <span
                    className={`absolute rounded-full bg-blue-500 transition-all inset-x-0 bottom-0 h-[2px] lg:inset-x-auto lg:left-0 lg:right-auto lg:bottom-auto lg:top-1/2 lg:w-1 lg:-translate-y-1/2 ${
                      active ? "opacity-100 lg:h-5" : "opacity-0 lg:h-0"
                    }`}
                  />
                  {locale === "am" ? section.nameAmharic : section.nameEnglish}
                </button>
              )
            })}
          </div>
        </div>
      ))}
    </>
  )

  // The whole control panel, shared by the desktop right column and the mobile
  // dropdown so the two can never drift apart.
  const controls = (
    <div className="space-y-4">
      <div>
        <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">{t("liturgy_select_langs")}</p>
        <div className="space-y-1">
          {[
            { key: "geez" as const, label: "ግዕዝ", sub: "Ge'ez" },
            { key: "amharic" as const, label: "አማርኛ", sub: "Amharic" },
            { key: "transliteration" as const, label: "Transliteration", sub: "Latin script" },
            { key: "translation" as const, label: "English", sub: "Translation" },
          ].map(({ key, label, sub }) => {
            const on = languageVisibility[key]
            return (
              <button
                key={key}
                onClick={() => toggleLanguage(key)}
                className={`flex items-center gap-3 w-full px-2.5 py-2 rounded-xl border transition-colors text-left cursor-pointer ${
                  on
                    ? "border-blue-200 bg-blue-50/60"
                    : "border-slate-200 hover:bg-slate-50"
                }`}
              >
                <span
                  className={`w-[18px] h-[18px] rounded-md flex items-center justify-center flex-shrink-0 transition-all ${
                    on ? "bg-blue-600" : "border-[1.5px] border-slate-200"
                  }`}
                >
                  {on && <Check className="h-3 w-3 text-white" strokeWidth={3} />}
                </span>
                <span className="min-w-0">
                  <span className={`block text-[13px] font-medium truncate ${on ? "text-blue-800" : "text-slate-700"}`}>
                    {label}
                  </span>
                  <span className="block text-[11px] text-slate-400 truncate">{sub}</span>
                </span>
              </button>
            )
          })}
        </div>
      </div>

      {hasMultipleAudioTypes && (
        <div>
          <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">Chant</p>
          <div className="flex items-center gap-1">
            {(["geez", "ezil", "araray"] as AudioType[]).map((type) => (
              <button
                key={type}
                onClick={() => setGlobalAudioType(type)}
                className={`flex-1 px-2 py-2 text-[11px] font-semibold rounded-lg cursor-pointer transition-colors ${
                  globalAudioType === type
                    ? "bg-slate-900 text-white"
                    : "bg-slate-50 text-slate-500 hover:text-slate-800"
                }`}
              >
                {AUDIO_LABELS[type]}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Reading preferences — the Bible's panel, control for control */}
      <div className="rounded-xl bg-slate-50 border border-slate-100 p-4">
        <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-slate-400 mb-3">
          {t("liturgy_reading_label")}
        </p>
        <p className="text-[10px] text-slate-400 uppercase tracking-wider mb-2">{t("liturgy_text_size")}</p>
        <div className="flex items-center gap-1.5">
          {(["S", "M", "L"] as const).map((label, i) => (
            <button
              key={i}
              onClick={() => changeFontSize(i)}
              className={`flex-1 flex items-center justify-center h-8 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                fontSizeIdx === i
                  ? "bg-blue-600 text-white shadow-sm"
                  : "bg-white text-slate-500 hover:bg-slate-100 border border-slate-200"
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {savedOffline && (
        <p className="flex items-center gap-2 text-[11px] text-slate-500 px-1">
          <Check className="h-3.5 w-3.5 flex-shrink-0 text-emerald-600" strokeWidth={3} />
          {locale === "am" ? "ያለ ኢንተርኔት ለማንበብ በዚህ መሣሪያ ተቀምጧል" : "Saved on this device for reading offline"}
        </p>
      )}
    </div>
  )

  return (
    <div className="min-h-screen bg-white">
      <audio ref={audioRef} onEnded={() => setPlayingAudioId(null)} />

      {/* Mobile bar: sections, with the reading settings behind one button
          at the end. The settings open as a sheet from the bottom, so they
          never cover the list of sections. */}
      <div className="lg:hidden sticky top-16 z-30 bg-white/95 backdrop-blur border-b border-slate-100 flex items-center gap-1 py-2 pl-4 pr-3">
        <div className="relative flex-1 min-w-0">
          <div
            ref={sectionTabsRef}
            className="flex flex-row items-center gap-1 overflow-x-auto scrollbar-hide pr-6"
          >
            {sectionList}
          </div>
          {/* A soft fade where the strip runs under the button */}
          <div className="pointer-events-none absolute inset-y-0 right-0 w-8 bg-gradient-to-l from-white to-transparent" />
        </div>
        <button
          onClick={() => setMobileMenuOpen(true)}
          aria-haspopup="dialog"
          aria-expanded={mobileMenuOpen}
          aria-label={t("liturgy_settings")}
          className="flex flex-shrink-0 items-center gap-1.5 h-9 pl-3 pr-2 rounded-full text-[13px] font-medium bg-slate-100 text-slate-700 hover:bg-slate-200 active:bg-slate-200 cursor-pointer transition-colors"
        >
          <span className="flex items-baseline gap-[1px] leading-none select-none" aria-hidden="true">
            <span className="text-[15px] font-semibold">ሀ</span>
            <span className="text-[11px] font-semibold">A</span>
          </span>
          <span className="inline-flex items-center justify-center min-w-[18px] h-[18px] px-1 rounded-full text-[10px] font-semibold bg-white text-slate-500">
            {activeLanguageCount}
          </span>
        </button>
      </div>

      {mobileMenuOpen &&
        createPortal(
          <div className="lg:hidden">
            <div
              className="fixed inset-0 z-[60] bg-slate-900/30 backdrop-blur-[2px]"
              onClick={() => setMobileMenuOpen(false)}
              aria-hidden
            />
            <div
              role="dialog"
              aria-modal="true"
              aria-label={t("liturgy_settings")}
              className="fixed inset-x-0 z-[61] mx-auto max-w-lg px-2"
              style={{ bottom: "calc(env(safe-area-inset-bottom) + 0.5rem)" }}
            >
              <div className="max-h-[80dvh] overflow-y-auto rounded-3xl border border-slate-200/80 bg-white px-4 pb-5 pt-3 shadow-2xl shadow-slate-900/15">
                <div className="mx-auto mb-2 h-1 w-10 rounded-full bg-slate-200" />
                <div className="mb-3 flex items-center justify-between">
                  <span className="text-sm font-semibold text-slate-900">{t("liturgy_settings")}</span>
                  <button
                    onClick={() => setMobileMenuOpen(false)}
                    className="flex h-8 w-8 items-center justify-center rounded-full text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                    aria-label={t("nav_close")}
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
                {controls}
              </div>
            </div>
          </div>,
          document.body,
        )}

      <div className="max-w-full mx-auto lg:grid lg:grid-cols-[220px_1fr_256px]">

        {/* Left: sections, in their two liturgical halves */}
        <aside className="hidden lg:flex lg:flex-col border-r border-slate-100 sticky top-16 self-start h-[calc(100vh-4rem)] z-10">
          <div className="flex-shrink-0 px-4 py-3 border-b border-slate-100">
            <p className="text-sm font-semibold text-slate-700 truncate">
              {activeSection ? (locale === "am" ? activeSection.nameAmharic : activeSection.nameEnglish) : ""}
            </p>
          </div>
          <div className="flex-shrink-0 px-3 pt-3">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
              <input
                type="text"
                placeholder={t("liturgy_find_section")}
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                className="w-full pl-9 pr-3 py-2.5 text-sm bg-slate-100/70 border border-transparent rounded-xl text-slate-700 placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-blue-400/70 focus:ring-2 focus:ring-blue-400/15 transition-all"
              />
            </div>
          </div>
          <div className="flex-1 min-h-0 overflow-y-auto px-3 py-3" style={{ scrollbarWidth: "none" }}>
            {groups.every((g) => g.items.length === 0) ? (
              <p className="text-xs text-slate-400 text-center mt-8">{t("liturgy_no_sections")}</p>
            ) : (
              sectionList
            )}
          </div>
        </aside>

        {/* Center: the text */}
        <main className="min-w-0 px-4 sm:px-6 lg:px-8 py-5 sm:py-7">
          {activeSection && activeSection.texts.length > 0 ? (
            <div className="flex flex-col gap-4">
              {groupEntries(activeSection.texts).map((item) => {
                if (item.type === "reading") {
                  const parts = item.parts
                  const first = parts[0]
                  const roleName = getRoleName(first.role)
                  const monogram = ROLE_MONOGRAM[first.role.roleKey] ?? DEFAULT_MONOGRAM
                  const open = openReadings.has(first.entryId)
                  const readingSize = Math.max(13, fontSize - 2)
                  const toggle = () =>
                    setOpenReadings((prev) => {
                      const next = new Set(prev)
                      if (next.has(first.entryId)) next.delete(first.entryId)
                      else next.add(first.entryId)
                      return next
                    })
                  const shown = parts
                    .map((part) => ({
                      part,
                      lines: [
                        { key: "geez", text: languageVisibility.geez ? part.textGeez : "", strong: true },
                        { key: "amharic", text: languageVisibility.amharic ? part.textAmharic : "", strong: false },
                        { key: "transliteration", text: languageVisibility.transliteration ? part.textEnglishTransliteration : "", strong: false },
                        { key: "translation", text: languageVisibility.translation ? part.textEnglishTranslation : "", strong: false },
                      ].filter((l) => l.text),
                    }))
                    .filter((p) => p.lines.length > 0 || p.part.remark)

                  // A read prayer, not a sung line: one quiet panel for the
                  // whole run of parts that one speaker reads, in smaller type,
                  // folded to a few lines until the reader opens it.
                  return (
                    <section
                      key={`r-${first.entryId}`}
                      className="rounded-xl border border-slate-200 bg-white border-l-[3px] border-l-sky-400"
                    >
                      <button
                        type="button"
                        onClick={toggle}
                        aria-expanded={open}
                        className="w-full flex items-center gap-2.5 px-4 py-2 text-left cursor-pointer rounded-tr-xl hover:bg-slate-50"
                      >
                        <RoleAvatar roleKey={first.role.roleKey} roleName={roleName} tint={monogram} small />
                        <span className="min-w-0 truncate text-[13px] font-medium text-slate-600">{roleName}</span>
                        <span className="flex-shrink-0 rounded-md border border-sky-200 bg-white px-1.5 py-0.5 text-[11px] font-medium text-sky-700">
                          {t("liturgy_reading")}
                        </span>
                        <span className="flex-1" />
                        <ChevronDown
                          className={`h-4 w-4 flex-shrink-0 text-slate-400 transition-transform ${open ? "rotate-180" : ""}`}
                        />
                      </button>

                      <div className="relative px-4 pb-3">
                        <div
                          className={open ? "max-h-[28rem] overflow-y-auto pr-1" : "max-h-[6.5rem] overflow-hidden"}
                          style={{ scrollbarWidth: "thin" }}
                        >
                          {shown.map(({ part, lines }, i) => (
                            <div key={part.entryId} className={i > 0 ? "mt-3 pt-3 border-t border-slate-100" : ""}>
                              {part.remark && (
                                <p className="mb-1 text-[12px] italic text-amber-700" dir="auto">
                                  {part.remark}
                                </p>
                              )}
                              {lines.map((line) => (
                                <p
                                  key={line.key}
                                  className={`whitespace-pre-line leading-relaxed ${line.strong ? "font-medium text-slate-800" : "text-slate-600"} [&+p]:mt-1.5`}
                                  style={{ fontSize: readingSize }}
                                  dir="auto"
                                >
                                  {line.text}
                                </p>
                              ))}
                            </div>
                          ))}
                        </div>
                        {!open && (
                          <div className="pointer-events-none absolute inset-x-0 bottom-9 h-10 bg-gradient-to-t from-white to-transparent" />
                        )}
                        <button
                          type="button"
                          onClick={toggle}
                          className="mt-2 text-[12px] font-medium text-sky-700 hover:text-sky-900 cursor-pointer"
                        >
                          {open ? t("liturgy_show_less") : t("liturgy_read_all")}
                        </button>
                      </div>
                    </section>
                  )
                }

                const text = item.text
                const audioPath = getAudioForText(text)
                const audioKey = audioPath ? `${text.entryId}-${audioPath}` : null
                // A text with no recording has a null key, and nothing is
                // playing, so comparing the two matched null to null and every
                // silent card rendered as though it were playing — which is
                // where the darker outline on all of them came from.
                const isPlaying = audioKey !== null && playingAudioId === audioKey
                const roleName = getRoleName(text.role)
                const monogram = ROLE_MONOGRAM[text.role.roleKey] ?? DEFAULT_MONOGRAM
                const showGeez = languageVisibility.geez && !!text.textGeez

                // Everything after the Ge'ez shares one presentation, the way a
                // quiz card's choices do.
                const layers = [
                  { key: "amharic", text: languageVisibility.amharic ? text.textAmharic : "" },
                  { key: "transliteration", text: languageVisibility.transliteration ? text.textEnglishTransliteration : "" },
                  { key: "translation", text: languageVisibility.translation ? text.textEnglishTranslation : "" },
                ].filter((l) => l.text)

                return (
                  <article
                    key={text.entryId}
                    className={`bg-white border rounded-xl transition-colors ${
                      isPlaying ? "border-slate-400" : "border-slate-200"
                    }`}
                  >
                    {/* Title bar: who is speaking on the left, what you can do
                        with the text on the right. The Ge'ez moved out of here
                        and into the body, so the bar stays one line tall
                        whatever the length of the text beneath it. */}
                    {/* rounded-t-xl on the band rather than overflow-hidden on
                        the card: the card has to let the note panel hang past
                        its edge, and overflow-hidden was cutting long notes
                        off at the bottom of the card. */}
                    <div className="px-5 py-2.5 border-b border-slate-100 bg-slate-50 rounded-t-xl flex items-center gap-3">
                      <RoleAvatar roleKey={text.role.roleKey} roleName={roleName} tint={monogram} />
                      <span
                        title={roleName}
                        className="flex-1 min-w-0 truncate text-[13px] font-medium text-slate-600"
                      >
                        {roleName}
                      </span>


                      <div className="flex items-center gap-1.5 flex-shrink-0">
                        {/* Always present, so the bar does not change shape
                            between a text that has a recording and one that is
                            still waiting for one. */}
                        <button
                          onClick={() => audioPath && playAudio(audioPath, text.entryId)}
                          disabled={!audioPath}
                          aria-label={
                            !audioPath ? t("liturgy_no_audio") : isPlaying ? "Pause" : "Play"
                          }
                          title={!audioPath ? t("liturgy_no_audio") : isPlaying ? "Pause" : "Play"}
                          className={`flex items-center justify-center w-7 h-7 rounded-lg transition-colors ${
                            !audioPath
                              ? "text-slate-300 bg-white border border-slate-100 cursor-not-allowed"
                              : isPlaying
                                ? "bg-slate-900 text-white cursor-pointer"
                                : "text-slate-500 bg-white border border-slate-200 hover:bg-slate-100 hover:text-slate-800 cursor-pointer"
                          }`}
                        >
                          {isPlaying ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
                        </button>

                        {text.remark && (
                          <div className="relative" ref={openNoteId === text.entryId ? noteRef : undefined}>
                            <button
                              onClick={() => setOpenNoteId((id) => (id === text.entryId ? null : text.entryId))}
                              aria-label={t("liturgy_directions")}
                              title={t("liturgy_directions")}
                              // Amber, not the slate of the play button beside
                              // it: a note is worth noticing, and a neutral
                              // icon disappeared into the bar.
                              className={`flex items-center justify-center w-7 h-7 rounded-lg cursor-pointer transition-colors ${
                                openNoteId === text.entryId
                                  ? "bg-amber-500 text-white"
                                  : "text-amber-600 bg-white border border-amber-200 hover:bg-amber-50"
                              }`}
                            >
                              <StickyNote className="h-3.5 w-3.5" />
                            </button>
                            {openNoteId === text.entryId && (
                              // w-max sizes the panel to its own text, so a
                              // three-word direction gets a three-word box;
                              // max-w then wraps anything longer and keeps it
                              // inside the viewport on a phone.
                              <div
                                role="tooltip"
                                className="absolute right-0 top-full mt-2 z-40 w-max max-w-[15rem] sm:max-w-[22rem] rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-left shadow-lg shadow-slate-900/10"
                              >
                                <span
                                  aria-hidden="true"
                                  className="absolute -top-[6px] right-2 h-3 w-3 rotate-45 rounded-[2px] border-l border-t border-slate-200 bg-white"
                                />
                                <p
                                  className="relative leading-relaxed text-slate-700"
                                  style={{ fontSize }}
                                  dir="auto"
                                >
                                  {text.remark}
                                </p>
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Body: Ge'ez first, in the weight it carried in the bar,
                        then the other layers under their hairlines. */}
                    {(showGeez || layers.length > 0) && (
                      <div className="px-5 divide-y divide-slate-100">
                        {showGeez && (
                          <p
                            className="font-medium text-slate-900 leading-relaxed py-3"
                            style={{ fontSize }}
                            dir="auto"
                          >
                            {text.textGeez}
                          </p>
                        )}
                        {layers.map((layer) => (
                          <p
                            key={layer.key}
                            className="leading-relaxed text-slate-700 py-3"
                            style={{ fontSize }}
                            dir="auto"
                          >
                            {layer.text}
                          </p>
                        ))}
                      </div>
                    )}
                  </article>
                )
              })}
            </div>
          ) : activeSection ? (
            <div className="rounded-xl border border-dashed border-slate-200 py-20 text-center">
              <div className="w-14 h-14 rounded-2xl bg-slate-100 flex items-center justify-center mx-auto mb-4">
                <BookOpenText className="h-7 w-7 text-slate-400" />
              </div>
              <p className="text-sm text-slate-400 font-medium">{t("liturgy_no_section")}</p>
            </div>
          ) : (
            <div className="py-24 text-center">
              <p className="text-sm text-slate-400">Select a section to begin reading</p>
            </div>
          )}

          <div className="h-16" />
        </main>

        {/* Right: reading controls, all options on show */}
        <aside className="hidden lg:flex lg:flex-col border-l border-slate-100 sticky top-16 self-start h-[calc(100vh-4rem)]">
          <div className="flex-1 min-h-0 overflow-y-auto px-4 py-4" style={{ scrollbarWidth: "none" }}>
            {controls}
          </div>
        </aside>
      </div>
    </div>
  )
}
