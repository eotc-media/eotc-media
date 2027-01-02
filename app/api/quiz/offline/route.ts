import { NextResponse } from 'next/server'
import { getOfflineQuestions } from '@/lib/api/quiz'

// Every accepted question, kept on the device so the solo quiz works offline.
// The CDN keeps the answer for an hour, so devices refreshing their copy do not
// each reach the database.
export async function GET() {
  const questions = await getOfflineQuestions()
  return NextResponse.json(
    { questions, savedAt: Date.now() },
    { headers: { 'Cache-Control': 'public, max-age=600, s-maxage=3600, stale-while-revalidate=86400' } },
  )
}
