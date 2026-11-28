import type { Metadata } from "next"
import { notFound, permanentRedirect } from "next/navigation"
import Link from "next/link"
import { auth } from "@/auth"
import { prisma } from "@/lib/prisma"
import { getHymns, getHymnsFilterData } from "@/lib/api/hymns"
import Navbar from "@/components/Navbar"
import HymnSidebar from "@/components/hymns/HymnSidebar"
import HymnSearchFilters from "@/components/hymns/HymnSearchFilters"
import HymnInfiniteGrid from "@/components/hymns/HymnInfiniteGrid"
import ChannelCoverImage from "@/components/hymns/ChannelCoverImage"

interface PageProps {
  params: Promise<{ slug: string }>
  searchParams: Promise<{
    language?: string
    category?: string
    subCategory?: string
    sort?: string
  }>
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params
  const channel = await prisma.hmChannel.findUnique({ where: { slug: decodeURIComponent(slug) } })
  if (!channel) return { title: "Channel" }
  const path = `/hymns/channels/${encodeURIComponent(channel.slug)}`
  const description =
    `Ethiopian Orthodox Tewahedo mezmur from ${channel.title} on EOTC Media. ` +
    `የ${channel.title} የኦርቶዶክስ ተዋሕዶ መዝሙሮች።`
  return {
    title: `${channel.title} — Mezmur | መዝሙር`,
    description,
    alternates: { canonical: path },
    openGraph: { title: `${channel.title} — Mezmur`, description, url: path },
  }
}

const PAGE_SIZE = 24

export default async function ChannelHymnsPage({ params, searchParams }: PageProps) {
  const { slug } = await params
  const channelSlug = decodeURIComponent(slug)

  const { language, category, subCategory, sort } = await searchParams

  const languageId = language ? parseInt(language) || undefined : undefined
  const categoryId = category ? parseInt(category) || undefined : undefined
  const subCategoryId = subCategory ? parseInt(subCategory) || undefined : undefined

  const session = await auth()
  const userId = session?.user?.id ? parseInt(session.user.id) : undefined

  // The hymns query needs the channel's id, so the lookup can no longer run
  // alongside it. The filter data still can.
  const [channel, { categories, subCategories, languages, singers, singersByLanguage }] =
    await Promise.all([
      prisma.hmChannel.findUnique({
        where: { slug: channelSlug },
        include: { _count: { select: { hymns: true } } },
      }),
      getHymnsFilterData(),
    ])

  if (!channel) {
    // Channels were addressed by numeric id until September. Those URLs are
    // still linked and crawled (most of the 404s in Search Console), so send
    // them to the slug page instead of a dead end.
    if (/^\d+$/.test(channelSlug)) {
      const old = await prisma.hmChannel.findUnique({
        where: { id: parseInt(channelSlug) },
        select: { slug: true },
      })
      if (old) permanentRedirect(`/hymns/channels/${encodeURIComponent(old.slug)}`)
    }
    notFound()
  }

  const { hymns, total } = await getHymns({
    channelId: channel.id, languageId, categoryId, subCategoryId, sort, userId,
  })

  const totalPages = Math.ceil(total / PAGE_SIZE)
  const basePath = `/hymns/channels/${slug}`

  // Strip any existing Google CDN params (=s0, =w400, etc.) before appending crop params
  const coverBase = channel.coverImage
    ? channel.coverImage.replace(/=\w[^/]*$/, "")
    : null

  const avatarSrc = channel.thumbnailHigh || channel.thumbnailMedium || channel.thumbnailDefault

  return (
    <div className="min-h-screen bg-white">
      <Navbar />
      <div className="pt-16">
        <div className="max-w-full mx-auto lg:grid lg:grid-cols-[220px_1fr]">

          <HymnSidebar userId={userId} />

          <main className="pb-8">
            {/* Cover image banner */}
            <div className="relative w-full h-32 sm:h-44 bg-gradient-to-r from-blue-100 to-slate-100">
              {coverBase && (
                <ChannelCoverImage
                  src={`${coverBase}=w1707-fcrop64=1,00005a57ffffa5a8-k-c0xffffffff-no-nd-rj`}
                  alt={channel.title}
                />
              )}
            </div>

            {/* Channel identity */}
            <div className="px-4 sm:px-6 lg:px-8">
              <div className="flex items-end gap-4 -mt-8 sm:-mt-10 mb-4">
                {/* Avatar */}
                <div className="relative w-16 h-16 sm:w-20 sm:h-20 rounded-full overflow-hidden border-4 border-white bg-gradient-to-br from-blue-100 to-blue-200 flex items-center justify-center flex-shrink-0 shadow-sm">
                  <span className="text-2xl font-bold text-blue-600">
                    {channel.title.charAt(0).toUpperCase()}
                  </span>
                  {avatarSrc && (
                    /* eslint-disable-next-line @next/next/no-img-element */
                    <img
                      src={avatarSrc}
                      alt={channel.title}
                      className="absolute inset-0 w-full h-full object-cover"
                    />
                  )}
                </div>
                {/* Back link — aligned to bottom of avatar row */}
                <div className="pb-1 ml-auto">
                  <Link href="/hymns/channels" className="text-xs text-slate-400 hover:text-slate-700 transition-colors">
                    ← All Channels
                  </Link>
                </div>
              </div>

              {/* Title + meta */}
              <h1 className="text-lg font-bold text-slate-900 leading-snug">{channel.title}</h1>
              <div className="flex flex-wrap items-center gap-x-3 gap-y-0.5 mt-1 text-xs text-slate-400">
                {channel.handle && (
                  <a
                    href={`https://www.youtube.com/${channel.handle}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-blue-600 transition-colors"
                  >
                    {channel.handle.startsWith("@") ? channel.handle : `@${channel.handle}`}
                  </a>
                )}
                <span>{channel._count.hymns} {channel._count.hymns === 1 ? "hymn" : "hymns"}</span>
              </div>
              {channel.description && (
                <p className="mt-2 text-xs text-slate-500 leading-relaxed line-clamp-3 max-w-2xl">
                  {channel.description.length > 250
                    ? channel.description.slice(0, 250) + "…"
                    : channel.description}
                </p>
              )}
            </div>

            {/* Filters + grid */}
            <div className="px-4 sm:px-6 lg:px-8 mt-6">
              <div className="mb-5">
                <HymnSearchFilters
                  categories={categories}
                  subCategories={subCategories}
                  languages={languages}
                  singers={singers}
                  singersByLanguage={singersByLanguage}
                  basePath={basePath}
                  hideSingerMode
                />
              </div>

              <HymnInfiniteGrid
                initialHymns={hymns}
                initialTotal={total}
                initialTotalPages={totalPages}
                filters={{ language, category, subCategory, sort, channel: String(channel.id) }}
                userId={userId}
              />
            </div>
          </main>
        </div>
      </div>
    </div>
  )
}
