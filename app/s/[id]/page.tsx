import { notFound, permanentRedirect } from "next/navigation"
import { prisma } from "@/lib/prisma"

// Sermons had /s/{id} short links on the old site. Google still crawls them
// (they show as 5xx in Search Console), so send each one to the sermon's
// current page.
export default async function OldSermonShortLink({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  if (!/^\d{1,9}$/.test(id)) notFound()

  const sermon = await prisma.smSermon.findUnique({
    where: { id: parseInt(id) },
    select: { slug: true },
  })
  if (!sermon) notFound()

  permanentRedirect(`/sermons/${encodeURIComponent(sermon.slug)}`)
}
