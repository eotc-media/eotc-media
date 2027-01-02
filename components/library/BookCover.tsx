import { bookImageUrl } from "@/lib/book-assets"

// Covers for books with no picture: a cloth-bound look in one of a few deep
// colours, picked from the title so a book always gets the same one.
const CLOTH = [
  "from-[#5b1a1a] to-[#2e0b0b]", // oxblood
  "from-[#1e3a5f] to-[#0c1a2e]", // navy
  "from-[#1f4d3a] to-[#0b2419]", // forest
  "from-[#4a2457] to-[#220d2a]", // plum
  "from-[#6b4a12] to-[#332205]", // ochre
  "from-[#243b4a] to-[#0f1c24]", // slate
]

function clothFor(name: string) {
  let h = 0
  for (let i = 0; i < name.length; i++) h = (h * 31 + name.charCodeAt(i)) >>> 0
  return CLOTH[h % CLOTH.length]
}

/** A cover that looks like a book: real proportions, a soft shadow, a hint of spine. */
export default function BookCover({ name, image, author, className = "", priority = false }: {
  name: string
  image: string | null
  author?: string
  className?: string
  priority?: boolean
}) {
  return (
    <div
      className={`relative aspect-[2/3] overflow-hidden rounded-md bg-slate-200 shadow-[0_1px_2px_rgba(15,23,42,0.10),0_12px_28px_-14px_rgba(15,23,42,0.55)] ring-1 ring-black/5 ${className}`}
    >
      {image ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={bookImageUrl(image)}
          alt={name}
          loading={priority ? "eager" : "lazy"}
          className="h-full w-full object-cover"
        />
      ) : (
        <div className={`relative flex h-full flex-col items-center bg-gradient-to-br ${clothFor(name)} px-3 py-4 text-center`}>
          <div className="absolute inset-2 rounded-[3px] border border-amber-200/25" />
          <span className="mt-[18%] text-lg leading-none text-amber-200/80" aria-hidden>✠</span>
          <span className="mt-3 line-clamp-5 text-[13px] font-semibold leading-snug text-amber-50">{name}</span>
          {author && <span className="mt-auto line-clamp-2 text-[10px] uppercase tracking-wider text-amber-100/70">{author}</span>}
        </div>
      )}
      {/* The spine: a soft fold of light down the left edge. */}
      <div className="pointer-events-none absolute inset-y-0 left-0 w-2.5 bg-gradient-to-r from-black/25 via-white/10 to-transparent" />
    </div>
  )
}
