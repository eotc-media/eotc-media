import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"

// GET: Public list of liturgical texts with filtering
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const sectionId = searchParams.get("sectionId")

    // Entries come from placements, so a text shared by several anaphoras is
    // listed under each of them. sectionId and orderIndex are the entry's own.
    const placements = await prisma.ltTextPlacement.findMany({
      where: {
        section: { isHidden: false },
        ...(sectionId ? { sectionId: parseInt(sectionId) } : {}),
      },
      orderBy: [{ section: { orderIndex: "asc" } }, { position: "asc" }],
      include: {
        section: {
          select: {
            id: true,
            nameEnglish: true,
            nameAmharic: true,
            nameGeez: true,
            orderIndex: true,
          },
        },
        text: {
          include: {
            role: {
              select: {
                id: true,
                roleKey: true,
                nameEnglish: true,
                nameAmharic: true,
              },
            },
          },
        },
      },
    })

    const texts = placements.map((p) => ({
      ...p.text,
      entryId: p.id,
      sectionId: p.sectionId,
      orderIndex: p.position,
      section: p.section,
    }))

    return NextResponse.json({ texts })
  } catch (error) {
    console.error("Error fetching texts:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
