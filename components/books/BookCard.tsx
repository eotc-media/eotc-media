import Link from "next/link"
import { Heart } from "lucide-react"
import { CbBook } from "@/types/models/book"
import BookCover from "@/components/library/BookCover"

interface BookCardProps {
  book: CbBook
}

/** A book in the searchable list: cover first, then title, author and languages. */
export default function BookCard({ book }: BookCardProps) {
  return (
    <Link href={`/books/${book.slug}`} prefetch={false} className="group block">
      <div className="transition-transform duration-300 ease-out group-hover:-translate-y-1.5">
        <BookCover
          name={book.name}
          author={book.author}
          image={book.image ?? null}
          className="transition-shadow duration-300 group-hover:shadow-[0_2px_4px_rgba(15,23,42,0.12),0_22px_40px_-16px_rgba(15,23,42,0.6)]"
        />
      </div>
      <h3 className="mt-3 line-clamp-2 min-h-[2.5rem] text-[13px] font-semibold leading-5 text-slate-900 group-hover:text-blue-700">{book.name}</h3>
      <p className="mt-0.5 truncate text-xs text-slate-500">{book.author}</p>
      <div className="mt-1.5 flex items-center gap-2 text-[11px] text-slate-400">
        {book.languages && book.languages.length > 0 && (
          <span className="truncate">{book.languages.map(l => l.name).join(" · ")}</span>
        )}
        {typeof book.likesCount === "number" && book.likesCount > 0 && (
          <span className="ml-auto inline-flex flex-shrink-0 items-center gap-0.5">
            <Heart className="h-3 w-3" /> {book.likesCount}
          </span>
        )}
      </div>
    </Link>
  )
}
