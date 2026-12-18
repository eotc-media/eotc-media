import { NextRequest, NextResponse } from "next/server"
import { auth } from "@/auth"
import { prisma } from "@/lib/prisma"
import { hasLiturgyAdminAccess } from "@/lib/auth-helpers"

// POST: add every entry of another section to the end of this one, as the
// same texts (not copies), 10 apart so others can be fitted in between. Used
// to start a new anaphora from the list of entries all anaphoras share, then
// add its own prayers between them.
export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await auth()
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }
    if (!hasLiturgyAdminAccess(session)) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 })
    }

    const { id } = await params
    const sectionId = parseInt(id)
    const { fromSectionId } = await request.json()
    if (isNaN(sectionId) || !fromSectionId) {
      return NextResponse.json({ error: "Section and fromSectionId are required" }, { status: 400 })
    }
    if (fromSectionId === sectionId) {
      return NextResponse.json({ error: "Pick a different section to copy from" }, { status: 400 })
    }

    const [target, source] = await Promise.all([
      prisma.ltSection.findUnique({ where: { id: sectionId } }),
      prisma.ltSection.findUnique({ where: { id: fromSectionId } }),
    ])
    if (!target || !source) {
      return NextResponse.json({ error: "Section not found" }, { status: 404 })
    }

    const [entries, last] = await Promise.all([
      prisma.ltTextPlacement.findMany({
        where: { sectionId: fromSectionId },
        orderBy: { position: "asc" },
        select: { textId: true },
      }),
      prisma.ltTextPlacement.findFirst({
        where: { sectionId },
        orderBy: { position: "desc" },
        select: { position: true },
      }),
    ])

    const start = last ? Math.floor(last.position / 10) * 10 + 10 : 10
    await prisma.ltTextPlacement.createMany({
      data: entries.map((e, i) => ({ sectionId, textId: e.textId, position: start + i * 10 })),
    })

    return NextResponse.json({ added: entries.length }, { status: 201 })
  } catch (error) {
    console.error("Error copying section entries:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
