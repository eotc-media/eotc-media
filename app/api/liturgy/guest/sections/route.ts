import { NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"

// GET: Public list of all sections
export async function GET() {
  try {
    const sections = await prisma.ltSection.findMany({
      where: { isHidden: false },
      orderBy: { orderIndex: "asc" },
      include: {
        _count: {
          select: { placements: true },
        },
      },
    })

    // Keep the old field name: the count is now of the section's entries.
    return NextResponse.json({
      sections: sections.map(({ _count, ...s }) => ({ ...s, _count: { texts: _count.placements } })),
    })
  } catch (error) {
    console.error("Error fetching sections:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
