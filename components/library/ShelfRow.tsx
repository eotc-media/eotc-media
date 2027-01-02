"use client"

import { useRef } from "react"
import Link from "next/link"
import { ArrowRight, ChevronLeft, ChevronRight } from "lucide-react"
import type { Shelf } from "@/lib/library-shelves"
import { useTr } from "@/components/home/shared"
import BookTile from "./BookTile"

/** One shelf: a title, and its books in a row that scrolls sideways. */
export default function ShelfRow({ shelf, bookHref }: { shelf: Shelf; bookHref: (slug: string) => string }) {
  const { am, tr } = useTr()
  const row = useRef<HTMLDivElement>(null)
  const scroll = (dir: number) => row.current?.scrollBy({ left: dir * row.current.clientWidth * 0.8, behavior: "smooth" })

  const count = shelf.count ?? shelf.books.length
  return (
    <section id={`shelf-${shelf.key}`} className="group/shelf scroll-mt-32">
      <div className="flex items-end justify-between gap-4 px-4 sm:px-6 lg:px-10">
        <div className="min-w-0">
          <h2 className="flex items-baseline gap-2 text-lg font-semibold tracking-tight text-slate-900 sm:text-xl">
            <span className="truncate">{am ? shelf.am : shelf.en}</span>
            {shelf.href && <span className="flex-shrink-0 text-sm font-medium text-slate-400 tabular-nums">{count}</span>}
          </h2>
          {(shelf.noteEn || shelf.noteAm) && (
            <p className="mt-0.5 text-sm text-slate-500">{am ? shelf.noteAm : shelf.noteEn}</p>
          )}
        </div>
        {shelf.href && (
          <Link href={shelf.href} className="inline-flex flex-shrink-0 items-center gap-1 rounded-full bg-slate-100 px-3 py-1.5 text-[13px] font-semibold text-slate-700 transition-colors hover:bg-slate-200 hover:text-slate-900">
            {tr("ሁሉንም", "See all")} <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        )}
      </div>

      <div className="relative">
        <div
          ref={row}
          className="flex snap-x gap-4 overflow-x-auto scroll-px-4 px-4 pb-4 pt-5 [scrollbar-width:none] sm:gap-6 sm:scroll-px-6 sm:px-6 lg:scroll-px-10 lg:px-10"
        >
          {shelf.books.map(b => (
            <BookTile
              key={b.slug}
              href={bookHref(b.slug)}
              name={b.name}
              author={b.author}
              image={b.image}
              online={b.online}
              className="w-[124px] flex-shrink-0 snap-start sm:w-[144px] lg:w-[156px]"
            />
          ))}
        </div>
        {/* Arrows for mouse users; on touch the row simply swipes. */}
        {(["left", "right"] as const).map(side => (
          <button
            key={side}
            onClick={() => scroll(side === "left" ? -1 : 1)}
            aria-label={side === "left" ? tr("ወደ ኋላ", "Scroll back") : tr("ወደ ፊት", "Scroll on")}
            className={`absolute top-[40%] hidden h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-white/95 text-slate-700 opacity-0 shadow-lg ring-1 ring-slate-200 backdrop-blur transition-opacity hover:text-slate-950 group-hover/shelf:opacity-100 md:flex cursor-pointer ${side === "left" ? "left-3" : "right-3"}`}
          >
            {side === "left" ? <ChevronLeft className="h-5 w-5" /> : <ChevronRight className="h-5 w-5" />}
          </button>
        ))}
      </div>
    </section>
  )
}
