import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { getAuthorShelf } from "@/lib/library-shelves"
import Navbar from "@/components/Navbar"
import ShelfGrid from "@/components/library/ShelfGrid"

export const dynamic = "force-dynamic"

async function load(params: Promise<{ id: string }>) {
  const id = Number((await params).id)
  return Number.isInteger(id) && id > 0 ? getAuthorShelf(id) : null
}

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const shelf = await load(params)
  if (!shelf) return { title: "Author not found" }
  return {
    title: `${shelf.en} — Spiritual Books | EOTC Media`,
    alternates: { canonical: shelf.href },
  }
}

export default async function AuthorPage({ params }: { params: Promise<{ id: string }> }) {
  const shelf = await load(params)
  if (!shelf) notFound()
  return (
    <>
      <Navbar />
      <main className="pt-16">
        <ShelfGrid shelf={shelf} home="/books" />
      </main>
    </>
  )
}
