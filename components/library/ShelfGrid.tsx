"use client"

import Link from "next/link"
import { ArrowLeft } from "lucide-react"
import type { Shelf } from "@/lib/library-shelves"
import { useTr } from "@/components/home/shared"
import BookTile from "./BookTile"

/** Every book on one shelf. */
export default function ShelfGrid({ shelf, home }: { shelf: Shelf; home: string }) {
  const { am, tr } = useTr()
  return (
    <div className="min-h-screen bg-white">
      <div className="border-b border-slate-100 bg-gradient-to-b from-slate-50 to-white">
        <div className="mx-auto max-w-7xl px-4 pb-8 pt-6 sm:px-6 lg:px-10">
          <Link href={home} className="inline-flex items-center gap-1.5 rounded-full px-2 py-1 -ml-2 text-sm font-medium text-slate-500 hover:bg-slate-100 hover:text-slate-900">
            <ArrowLeft className="h-4 w-4" /> {tr("መጻሕፍት", "Books")}
          </Link>
          <h1 className="mt-4 text-2xl font-semibold tracking-tight text-slate-900 sm:text-3xl">{am ? shelf.am : shelf.en}</h1>
          <p className="mt-1.5 text-sm text-slate-500">
            {(am ? shelf.noteAm : shelf.noteEn) ?? ""}{(shelf.noteAm || shelf.noteEn) ? " · " : ""}{tr(`${shelf.books.length} መጻሕፍት`, `${shelf.books.length} books`)}
          </p>
        </div>
      </div>
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-10">
        <div className="grid grid-cols-2 gap-x-4 gap-y-8 min-[420px]:grid-cols-3 sm:gap-x-6 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6">
          {shelf.books.map(b => (
            <BookTile key={b.slug} href={`${home}/${encodeURIComponent(b.slug)}`} name={b.name} author={b.author} image={b.image} online={b.online} />
          ))}
        </div>
      </div>
    </div>
  )
}
