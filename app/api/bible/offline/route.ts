import { NextRequest, NextResponse } from 'next/server'
import { getBooks, getOfflineBook } from '@/lib/api/bible'
import type { BibleLanguage, BibleVersion } from '@/types/models/bible'

// The Bible, a book at a time, for "Download for offline" in the reader. One
// book keeps each response well under the size a function may return. The
// text changes rarely, so the CDN keeps each answer for a day and a whole
// download mostly never reaches the database.
const LANGUAGES = new Set(['amharic', 'english', 'oromifa'])

export async function GET(req: NextRequest) {
  const { searchParams } = req.nextUrl
  const language = searchParams.get('language') ?? ''
  const version = searchParams.get('version') ?? ''
  if (!LANGUAGES.has(language) || !/^[a-z0-9]{1,12}$/i.test(version)) {
    return NextResponse.json({ error: 'Unknown translation' }, { status: 400 })
  }

  const cache = { 'Cache-Control': 'public, max-age=3600, s-maxage=86400, stale-while-revalidate=604800' }
  const book = searchParams.get('book')
  if (!book) {
    // The list of books to fetch.
    const { books } = await getBooks()
    return NextResponse.json({ books: books.map(b => b.id) }, { headers: cache })
  }

  const bookId = parseInt(book)
  if (!bookId) return NextResponse.json({ error: 'Unknown book' }, { status: 400 })
  const data = await getOfflineBook(language as BibleLanguage, version as BibleVersion, bookId)
  if (!data) return NextResponse.json({ error: 'Unknown translation' }, { status: 404 })
  return NextResponse.json(data, { headers: cache })
}
