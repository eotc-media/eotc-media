"use client"

import { useEffect, useState, type ComponentProps } from "react"
import BibleReader from "./BibleReader"
import { useLocale } from "@/lib/i18n/LocaleContext"
import { BIBLE_SHELL_KEY, loadBibleChapter, saveBibleChapter, useSaveForOffline } from "@/lib/offline"
import type { BlBook, BibleLanguage, BibleVersion } from "@/types/models/bible"

type Props = ComponentProps<typeof BibleReader>

function bookName(book: BlBook, language: string): string {
  if (language === "amharic") return book.amharicName ?? book.englishName
  if (language === "oromifa") return book.oromifaName ?? book.englishName
  return book.englishName
}

// The Bible reader, made to work with no connection.
//
// Online it is the reader as served, and it keeps each chapter read on the
// device. Offline the service worker answers every chapter address with one
// saved copy of this page, so the props can belong to another chapter: the
// chapter in the address is then read from the device instead.
export default function BibleReaderOffline(props: Props) {
  const { locale } = useLocale()
  const { language, version, currentBook, currentChapter, verses, chapterNumbers, books } = props
  const [override, setOverride] = useState<Props | null>(null)
  const [missing, setMissing] = useState(false)

  useSaveForOffline(BIBLE_SHELL_KEY, `/bible/${language}/${version}/${currentBook.id}/${currentChapter}`)

  useEffect(() => {
    saveBibleChapter(language, version, currentBook.id, currentChapter, {
      verses: verses.map(({ id, bookId, chapter, verse, text }) => ({ id, bookId, chapter, verse, text })),
      chapterNumbers,
    }).catch(() => {})
  }, [language, version, currentBook.id, currentChapter, verses, chapterNumbers])

  useEffect(() => {
    const m = window.location.pathname.match(/^\/bible\/([a-z]+)\/([A-Za-z0-9]+)\/(\d+)\/(\d+)\/?$/)
    if (!m) return
    const [, l, v, b, c] = m
    const bookId = parseInt(b)
    const chapter = parseInt(c)
    if (l === language && v === version && bookId === currentBook.id && chapter === currentChapter) return
    let live = true
    loadBibleChapter(l, v, bookId, chapter)
      .then((data) => {
        if (!live) return
        const book = books.find((x) => x.id === bookId)
        if (!data || !book) {
          setMissing(true)
          return
        }
        const name = bookName(book, l)
        document.title = `${name} ${chapter} | EOTC Media`
        setOverride({
          ...props,
          language: l as BibleLanguage,
          version: v as BibleVersion,
          currentBook: book,
          currentChapter: chapter,
          currentBookName: name,
          verses: data.verses.map((x) => ({ ...x, createdAt: new Date(0), updatedAt: new Date(0), highlight: null })),
          chapterNumbers: data.chapterNumbers,
          selectedVerse: new URLSearchParams(window.location.search).get("verse") ?? "",
        })
      })
      .catch(() => live && setMissing(true))
    return () => { live = false }
    // Runs once: it compares the address with the page as first served.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  if (missing) {
    const back = `/bible/${language}/${version}/${currentBook.id}/${currentChapter}`
    return (
      <div className="min-h-[60vh] flex items-center justify-center px-6 text-center">
        <div>
          <p className="text-base font-semibold text-slate-800 mb-2">
            {locale === "am" ? "ይህ ምዕራፍ በዚህ መሣሪያ ላይ አልተቀመጠም" : "This chapter isn't saved on this device"}
          </p>
          <p className="text-sm text-slate-500 mb-6">
            {locale === "am"
              ? "ኢንተርኔት ሲኖር ይክፈቱት ወይም ትርጉሙን በሙሉ ያውርዱ።"
              : "Open it once you're connected, or download the whole translation."}
          </p>
          <a href={back} className="inline-block px-5 py-2.5 rounded-xl bg-blue-600 text-white text-sm font-semibold">
            {props.currentBookName} {currentChapter}
          </a>
        </div>
      </div>
    )
  }

  const shown = override ?? props
  return (
    <BibleReader
      key={`${shown.language}/${shown.version}/${shown.currentBook.id}/${shown.currentChapter}`}
      {...shown}
    />
  )
}
