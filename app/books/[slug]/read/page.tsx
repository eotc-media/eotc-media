import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { after } from "next/server"
import { auth } from "@/auth"
import { getBookReading, saveReadingProgress } from "@/lib/books-reader"
import Navbar from "@/components/Navbar"
import BookReader from "@/components/books/BookReader"
import AudioDock from "@/components/books/AudioDock"
import PdfReader from "@/components/books/PdfReader"
import { prisma } from "@/lib/prisma"
import { bookFileUrl } from "@/lib/book-assets"

export const dynamic = "force-dynamic"

interface Props {
  params: Promise<{ slug: string }>
  searchParams: Promise<{ ch?: string }>
}

export async function generateMetadata({ params, searchParams }: Props): Promise<Metadata> {
  const [{ slug: raw }, { ch }] = await Promise.all([params, searchParams])
  const slug = decodeURIComponent(raw)
  // The book and chapter in the title: clearer tabs, and feedback sent from
  // here says what it is about.
  const book = await prisma.cbBook.findUnique({
    where: { slug },
    select: { name: true, cfWorkId: true, cfFromSection: true, cfToSection: true },
  })
  const name = book?.name.replace(/\s+/g, " ").trim()
  const n = Number(ch)
  const chapterNo = Number.isInteger(n) && n > 1 ? n : 1

  // Each chapter is its own page, with its own text, so each is its own
  // canonical URL. The first chapter is the bare /read URL, which is what a
  // visitor arriving without ?ch= sees.
  let chapterTitle: string | null = null
  let chapterExists = chapterNo === 1
  if (book?.cfWorkId) {
    const range = book.cfFromSection && book.cfToSection ? { gte: book.cfFromSection, lte: book.cfToSection } : undefined
    const section = await prisma.cfSection.findFirst({
      where: { workId: book.cfWorkId, ...(range ? { position: range } : {}) },
      orderBy: { position: "asc" },
      skip: chapterNo - 1,
      select: { title: true },
    })
    chapterTitle = section?.title.replace(/\s+/g, " ").trim() ?? null
    chapterExists = !!section
  }
  // A chapter number past the end shows the first chapter, so it points there.
  const path = `/books/${encodeURIComponent(slug)}/read${chapterNo > 1 && chapterExists ? `?ch=${chapterNo}` : ""}`

  const title = name
    ? chapterTitle && chapterTitle !== name
      ? `${chapterTitle} — ${name} — Read online`
      : `${name}${chapterNo > 1 ? ` · Chapter ${chapterNo}` : ""} — Read online`
    : "Read online"
  return {
    title,
    description: name
      ? `Read ${chapterTitle ? `"${chapterTitle}" from ` : ""}${name} online, free, on EOTC Media${chapterNo > 1 ? ` (chapter ${chapterNo})` : ""}.`
      : undefined,
    alternates: { canonical: path },
  }
}

export default async function ReadBookPage({ params, searchParams }: Props) {
  const [{ slug: raw }, { ch }] = await Promise.all([params, searchParams])
  const slug = decodeURIComponent(raw)
  const session = await auth()
  const userId = session?.user?.id ? parseInt(session.user.id) : undefined

  const reading = await getBookReading(slug, userId, Number(ch) || undefined)
  if (!reading) {
    // Not one of the texts read chapter by chapter: read its PDF in the page.
    const book = await prisma.cbBook.findUnique({ where: { slug }, select: { slug: true, name: true, file: true } })
    if (!book?.file) notFound()
    const own = `/api/books/files/${encodeURIComponent(book.file)}`
    const urls = [...new Set([bookFileUrl(book.file), own])]
    return (
      <div className="min-h-screen bg-slate-100">
        <Navbar />
        <main className="pt-16">
          <PdfReader slug={book.slug} name={book.name.replace(/\s+/g, " ").trim()} urls={urls} download={bookFileUrl(book.file)} />
        </main>
      </div>
    )
  }

  // Remember the chapter, after the page is sent.
  if (userId) after(() => saveReadingProgress(userId, reading.work.slug, reading.current.index, reading.range))

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />
      <main className={`pt-16 ${reading.audio ? "pb-24" : ""}`}>
        <BookReader key={reading.current.sectionId} reading={reading} />
      </main>
      {/* Outside the chapter, so the audio plays on across chapters */}
      {reading.audio && <AudioDock audio={reading.audio} work={reading.work.slug} signedIn={reading.signedIn} />}
    </div>
  )
}
