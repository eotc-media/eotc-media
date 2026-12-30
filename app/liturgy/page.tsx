import type { Metadata } from "next"
import { prisma } from "@/lib/prisma"
import Navbar from "@/components/Navbar"
import { LiturgyReader } from "@/components/liturgy/LiturgyReader"

// Rendered per request, and read live so an admin edit shows up immediately —
// the same behaviour as the hymn, sermon and book pages. (This content was
// previously held in a 30-minute unstable_cache to cut database egress, which
// meant edits took up to an hour to appear.)
export const dynamic = "force-dynamic"

export const metadata: Metadata = {
  title: "Liturgy (Kidase) — Ethiopian Orthodox Divine Liturgy | ቅዳሴ",
  description:
    "Follow the Ethiopian Orthodox Tewahedo Church Divine Liturgy (Kidase) texts with role-by-role readings. " +
    "የኢትዮጵያ ኦርቶዶክስ ተዋሕዶ ቤተ ክርስቲያን የቅዳሴ ጸሎቶች እና ሥርዓት።",
  keywords: [
    "Ethiopian Orthodox liturgy", "Kidase", "Divine Liturgy Ethiopia", "Orthodox Tewahedo Kidase",
    "ቅዳሴ", "ሥርዓተ ቅዳሴ", "የቅዳሴ ጸሎቶች",
  ],
  alternates: { canonical: "/liturgy" },
  openGraph: {
    title: "Liturgy (Kidase) — Ethiopian Orthodox Divine Liturgy | ቅዳሴ",
    description: "Follow the EOTC Divine Liturgy (Kidase) texts. ሥርዓተ ቅዳሴ።",
    url: "/liturgy",
  },
}

async function getLiturgyData() {
  const [sections, roles] = await Promise.all([
    prisma.ltSection.findMany({
      where: { isHidden: false },
      orderBy: { orderIndex: "asc" },
      include: {
        placements: {
          orderBy: { position: "asc" },
          include: {
            text: { include: { role: true } },
            audioClips: {
              select: { language: true, youtubeVideoId: true, startSeconds: true, endSeconds: true },
              orderBy: { id: "asc" },
            },
          },
        },
      },
    }),
    prisma.ltRole.findMany({
      orderBy: { orderIndex: "asc" },
    }),
  ])

  // Each section's entries come from its placements, so a text shared by
  // several anaphoras shows in each of them at its own position. The
  // placement id is the entry's key: one text can stand twice in a section.
  const shaped = sections.map(({ placements, ...section }) => ({
    ...section,
    texts: placements.map((p) => ({
      ...p.text,
      entryId: p.id,
      orderIndex: p.position,
      audioClips: p.audioClips,
    })),
  }))

  return { sections: shaped, roles }
}

export default async function LiturgyPage() {
  const { sections, roles } = await getLiturgyData()

  return (
    <div className="min-h-screen bg-white">
      <Navbar />
      <div className="pt-16">
        <LiturgyReader sections={sections} roles={roles} />
      </div>
    </div>
  )
}
