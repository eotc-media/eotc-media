"use client"

import Link from "next/link"
import { BookOpenText } from "lucide-react"
import { useTr } from "@/components/home/shared"
import BookCover from "./BookCover"

/** One book on a shelf or in a grid: the cover first, then title and author. */
export default function BookTile({ href, name, author, image, online, className = "" }: {
  href: string
  name: string
  author: string
  image: string | null
  online?: boolean
  className?: string
}) {
  const { tr } = useTr()
  return (
    <Link href={href} className={`group block ${className}`}>
      <div className="relative transition-transform duration-300 ease-out group-hover:-translate-y-1.5">
        <BookCover name={name} author={author} image={image} className="transition-shadow duration-300 group-hover:shadow-[0_2px_4px_rgba(15,23,42,0.12),0_22px_40px_-16px_rgba(15,23,42,0.6)]" />
        {online && (
          <span className="absolute bottom-2 left-2 inline-flex items-center gap-1 rounded-full bg-white/95 px-2 py-0.5 text-[10px] font-semibold text-emerald-700 shadow-sm ring-1 ring-black/5 backdrop-blur">
            <BookOpenText className="h-3 w-3" /> {tr("በድረ ገጹ", "Read here")}
          </span>
        )}
      </div>
      <p className="mt-3 line-clamp-2 min-h-[2.5rem] text-[13px] font-semibold leading-5 text-slate-900 group-hover:text-blue-700">{name}</p>
      <p className="mt-0.5 truncate text-xs text-slate-500">{author}</p>
    </Link>
  )
}
