import { NextRequest, NextResponse } from "next/server"
import { auth } from "@/auth"
import { prisma } from "@/lib/prisma"
import { hasLiturgyAdminAccess } from "@/lib/auth-helpers"

// POST: place an existing text in a section, at a position. This is how a
// text shared by several anaphoras is added to another one without a copy.
export async function POST(request: NextRequest) {
  try {
    const session = await auth()
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }
    if (!hasLiturgyAdminAccess(session)) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 })
    }

    const { sectionId, textId, position } = await request.json()
    if (!sectionId || !textId) {
      return NextResponse.json({ error: "sectionId and textId are required" }, { status: 400 })
    }
    if (typeof position !== "number" || !(position >= 0)) {
      return NextResponse.json({ error: "Position must be a number, 0 or more" }, { status: 400 })
    }

    const [section, text, taken] = await Promise.all([
      prisma.ltSection.findUnique({ where: { id: sectionId } }),
      prisma.ltLiturgicalText.findUnique({ where: { id: textId } }),
      prisma.ltTextPlacement.findUnique({
        where: { sectionId_position: { sectionId, position } },
      }),
    ])
    if (!section) return NextResponse.json({ error: "Section not found" }, { status: 400 })
    if (!text) return NextResponse.json({ error: "Text not found" }, { status: 400 })
    if (taken) {
      return NextResponse.json(
        { error: `Position ${position} is already used in this section. Pick a number in between.` },
        { status: 409 }
      )
    }

    const placement = await prisma.ltTextPlacement.create({
      data: { sectionId, textId, position },
      select: {
        id: true,
        position: true,
        section: { select: { id: true, nameEnglish: true, isHidden: true } },
      },
    })

    return NextResponse.json({ placement }, { status: 201 })
  } catch (error) {
    console.error("Error creating placement:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
