import { notFound, permanentRedirect } from "next/navigation"
import { prisma } from "@/lib/prisma"

// Hymns had /h/{id} short links on the old site. Google still crawls about
// 1,400 of them (they show as 5xx and 404 in Search Console), so send each
// one to the hymn's current page.
export default async function OldHymnShortLink({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  if (!/^\d{1,9}$/.test(id)) notFound()

  const hymn = await prisma.hmHymn.findUnique({
    where: { id: parseInt(id) },
    select: { slug: true },
  })
  if (!hymn) notFound()

  permanentRedirect(`/hymns/${encodeURIComponent(hymn.slug)}`)
}
