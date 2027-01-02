"use client"

import Link from "next/link"
import { ArrowRight, BookOpenText, LibraryBig, Search, User } from "lucide-react"
import type { LibraryHome as Home } from "@/lib/library-shelves"
import { useTr } from "@/components/home/shared"
import BookCover from "./BookCover"
import ShelfRow from "./ShelfRow"

/** The Books front page, as a library: search, where you left off, then shelves. */
export default function LibraryHome({ home, bookHref, signedIn }: { home: Home; bookHref: string; signedIn: boolean }) {
  const { am, tr } = useTr()
  const href = (slug: string) => `${bookHref}/${encodeURIComponent(slug)}`
  const fathers = home.shelves.find(s => s.key === "fathers")

  const spotlight = fathers?.books.filter(b => b.image).slice(0, 3) ?? []

  return (
    <div className="min-h-screen bg-white">
      {/* Header: title, search, quick links and the shelves to jump to */}
      <section className="relative overflow-hidden border-b border-slate-100 bg-gradient-to-b from-[#f5f1ea] via-[#faf8f4] to-white">
        <div className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-amber-200/30 blur-3xl" />
        <div className="pointer-events-none absolute -left-20 top-10 h-56 w-56 rounded-full bg-blue-200/25 blur-3xl" />
        <div className="relative mx-auto max-w-7xl px-4 pb-6 pt-8 sm:px-6 sm:pt-10 lg:px-10">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-amber-800/70">{tr("ቤተ መጻሕፍት", "Library")}</p>
          <h1 className="mt-2 text-3xl font-semibold tracking-tight text-slate-900 sm:text-4xl">{tr("መጻሕፍት", "Books")}</h1>
          <p className="mt-2 max-w-2xl text-[15px] leading-relaxed text-slate-600">
            {tr(
              `${home.total} መንፈሳዊ መጻሕፍት በአማርኛ፣ በግዕዝና በእንግሊዝኛ — ከቤተ ክርስቲያን አበው እስከ ዘመናችን መምህራን።`,
              `${home.total} spiritual books in Amharic, Ge'ez and English, from the Church Fathers to today's teachers.`,
            )}
          </p>

          <form action="/books" className="mt-6 flex max-w-2xl items-center gap-2 rounded-full bg-white p-1.5 pl-4 shadow-[0_1px_2px_rgba(15,23,42,0.06),0_8px_24px_-12px_rgba(15,23,42,0.25)] ring-1 ring-slate-200 focus-within:ring-2 focus-within:ring-blue-400">
            <Search className="h-4 w-4 flex-shrink-0 text-slate-400" />
            <input
              name="search"
              placeholder={tr("መጽሐፍ ወይም ደራሲ ይፈልጉ…", "Search books or authors…")}
              className="min-w-0 flex-1 bg-transparent py-2 text-[15px] text-slate-900 placeholder:text-slate-400 focus:outline-none"
            />
            <button className="rounded-full bg-slate-900 px-5 py-2 text-sm font-semibold text-white transition-colors hover:bg-slate-800 cursor-pointer">
              {tr("ፈልግ", "Search")}
            </button>
          </form>

          <div className="mt-4 flex flex-wrap gap-2 text-sm">
            <Link href="/books?all=1" className="inline-flex items-center gap-1.5 rounded-full bg-white/80 px-3.5 py-1.5 font-medium text-slate-700 ring-1 ring-slate-200 transition-colors hover:bg-white hover:text-slate-900">
              <LibraryBig className="h-4 w-4 text-slate-500" /> {tr("ሁሉም መጻሕፍት", "All books")}
            </Link>
            <Link href={signedIn ? "/books/my-books" : "/auth/login"} className="inline-flex items-center gap-1.5 rounded-full bg-white/80 px-3.5 py-1.5 font-medium text-slate-700 ring-1 ring-slate-200 transition-colors hover:bg-white hover:text-slate-900">
              <User className="h-4 w-4 text-slate-500" /> {tr("የእኔ መጻሕፍት", "My books")}
            </Link>
          </div>

          {/* The shelves, one tap away */}
          <nav aria-label={tr("ክፍሎች", "Sections")} className="mt-7">
            <ul className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 [scrollbar-width:none] sm:-mx-6 sm:px-6 lg:mx-0 lg:flex-wrap lg:px-0">
              {home.shelves.map(s => (
                <li key={s.key} className="flex-shrink-0">
                  <a href={`#shelf-${s.key}`} className="inline-flex items-center gap-2 rounded-full bg-white px-3.5 py-1.5 text-[13px] font-medium text-slate-700 shadow-sm ring-1 ring-slate-200/80 transition-colors hover:text-blue-700 hover:ring-blue-200">
                    {am ? s.am : s.en}
                    <span className="rounded-full bg-slate-100 px-1.5 py-0.5 text-[11px] font-semibold text-slate-500 tabular-nums">{s.count ?? s.books.length}</span>
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        </div>
      </section>

      {/* Where you left off */}
      {home.resume && (
        <div className="mx-auto max-w-7xl px-4 pt-8 sm:px-6 lg:px-10">
          <Link
            href={`${href(home.resume.slug)}/read?ch=${home.resume.chapter}`}
            className="group flex items-center gap-4 rounded-2xl bg-white p-4 shadow-[0_1px_2px_rgba(15,23,42,0.05),0_10px_30px_-18px_rgba(15,23,42,0.35)] ring-1 ring-slate-200/80 transition-shadow hover:shadow-[0_1px_2px_rgba(15,23,42,0.06),0_16px_40px_-18px_rgba(15,23,42,0.45)] sm:gap-5 sm:p-5"
          >
            <div className="w-14 flex-shrink-0 sm:w-16"><BookCover name={home.resume.name} image={home.resume.image} /></div>
            <div className="min-w-0 flex-1">
              <p className="text-xs font-semibold uppercase tracking-wider text-blue-600">{tr("ማንበብዎን ይቀጥሉ", "Continue reading")}</p>
              <p className="mt-1 truncate text-base font-semibold text-slate-900">{home.resume.name}</p>
              <div className="mt-2.5 flex items-center gap-3">
                <div className="h-1.5 max-w-xs flex-1 overflow-hidden rounded-full bg-slate-100">
                  <div className="h-full rounded-full bg-blue-600" style={{ width: `${Math.round((home.resume.chapter / home.resume.chapters) * 100)}%` }} />
                </div>
                <span className="text-xs text-slate-500 tabular-nums">
                  {tr(`ምዕራፍ ${home.resume.chapter} ከ ${home.resume.chapters}`, `Chapter ${home.resume.chapter} of ${home.resume.chapters}`)}
                </span>
              </div>
            </div>
            <span className="hidden items-center gap-1.5 rounded-full bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white group-hover:bg-blue-700 sm:inline-flex">
              <BookOpenText className="h-4 w-4" /> {tr("ቀጥል", "Continue")}
            </span>
          </Link>
        </div>
      )}

      {/* Spotlight: what can be read right here */}
      {fathers && (
        <div className="mx-auto max-w-7xl px-4 pt-8 sm:px-6 lg:px-10">
          <Link
            href={fathers.href ?? "/books"}
            className="group relative flex items-center gap-6 overflow-hidden rounded-3xl bg-gradient-to-br from-[#1b2a4a] via-[#22335a] to-[#3b2a4f] px-6 py-6 text-white shadow-[0_20px_50px_-24px_rgba(27,42,74,0.8)] sm:px-8 sm:py-8"
          >
            <div className="pointer-events-none absolute -right-16 -top-20 h-64 w-64 rounded-full bg-amber-300/15 blur-3xl" />
            <div className="relative min-w-0 flex-1">
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-amber-200/90">{tr("በድረ ገጹ ያንብቡ", "Read online")}</p>
              <p className="mt-2 text-xl font-semibold leading-snug sm:text-2xl">
                {tr(`${home.online} መጻሕፍት እዚሁ ይነበባሉ`, `${home.online} books you can read right here`)}
              </p>
              <p className="mt-2 max-w-md text-sm leading-relaxed text-white/70">
                {tr("የቤተ ክርስቲያን አበው ጽሑፎች — ምዕራፍ በምዕራፍ፣ ከማስታወሻ፣ ከድምፅና ከንባብ ዕቅድ ጋር።", "The Church Fathers, chapter by chapter, with notes, audio and reading plans.")}
              </p>
              <span className="mt-5 inline-flex items-center gap-1.5 rounded-full bg-white px-4 py-2 text-sm font-semibold text-slate-900 transition-transform group-hover:translate-x-0.5">
                {tr("ማንበብ ይጀምሩ", "Start reading")} <ArrowRight className="h-4 w-4" />
              </span>
            </div>
            {spotlight.length > 0 && (
              <div className="relative hidden h-44 w-56 flex-shrink-0 sm:block" aria-hidden>
                {spotlight.map((b, i) => (
                  <div
                    key={b.slug}
                    className="absolute bottom-0 w-24 transition-transform duration-300 group-hover:-translate-y-1"
                    style={{ left: `${i * 56}px`, transform: `rotate(${(i - 1) * 6}deg)`, zIndex: i === 1 ? 2 : 1 }}
                  >
                    <BookCover name={b.name} image={b.image} />
                  </div>
                ))}
              </div>
            )}
          </Link>
        </div>
      )}

      {/* Shelves */}
      <div className="mx-auto max-w-7xl space-y-8 py-10 sm:space-y-10">
        {home.shelves.map(s => <ShelfRow key={s.key} shelf={s} bookHref={href} />)}
      </div>
    </div>
  )
}
