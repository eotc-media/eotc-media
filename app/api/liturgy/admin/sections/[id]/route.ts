import { NextRequest, NextResponse } from "next/server"
import { auth } from "@/auth"
import { prisma } from "@/lib/prisma"
import { hasLiturgyAdminAccess } from "@/lib/auth-helpers"

// GET: Get single section by ID
export async function GET(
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

    if (isNaN(sectionId)) {
      return NextResponse.json({ error: "Invalid section ID" }, { status: 400 })
    }

    const section = await prisma.ltSection.findUnique({
      where: { id: sectionId },
      include: {
        texts: {
          orderBy: { orderIndex: "asc" },
        },
      },
    })

    if (!section) {
      return NextResponse.json({ error: "Section not found" }, { status: 404 })
    }

    return NextResponse.json({ section })
  } catch (error) {
    console.error("Error fetching section:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}

// PUT: Update section
export async function PUT(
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

    if (isNaN(sectionId)) {
      return NextResponse.json({ error: "Invalid section ID" }, { status: 400 })
    }

    const body = await request.json()
    const { nameGeez, nameAmharic, nameEnglish, orderIndex, isHidden } = body

    const existingSection = await prisma.ltSection.findUnique({
      where: { id: sectionId },
    })

    if (!existingSection) {
      return NextResponse.json({ error: "Section not found" }, { status: 404 })
    }

    const section = await prisma.ltSection.update({
      where: { id: sectionId },
      data: {
        ...(nameGeez && { nameGeez }),
        ...(nameAmharic && { nameAmharic }),
        ...(nameEnglish && { nameEnglish }),
        ...(orderIndex !== undefined && { orderIndex }),
        ...(typeof isHidden === "boolean" && { isHidden }),
      },
    })

    return NextResponse.json({ section })
  } catch (error) {
    console.error("Error updating section:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}

// DELETE: Delete section
export async function DELETE(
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

    if (isNaN(sectionId)) {
      return NextResponse.json({ error: "Invalid section ID" }, { status: 400 })
    }

    const existingSection = await prisma.ltSection.findUnique({
      where: { id: sectionId },
    })

    if (!existingSection) {
      return NextResponse.json({ error: "Section not found" }, { status: 404 })
    }

    const entriesCount = await prisma.ltTextPlacement.count({
      where: { sectionId },
    })

    if (entriesCount > 0) {
      return NextResponse.json(
        {
          error: `Cannot delete section. It has ${entriesCount} entr${entriesCount === 1 ? "y" : "ies"}. Remove them first.`,
        },
        { status: 400 }
      )
    }

    // A text first added here may still stand in other sections. Deleting the
    // section would take such a text with it, so it is first recorded as
    // belonging to one of the sections it stands in.
    const homed = await prisma.ltLiturgicalText.findMany({
      where: { sectionId },
      select: { id: true, placements: { take: 1, orderBy: { id: "asc" }, select: { sectionId: true } } },
    })
    if (homed.some((t) => t.placements.length === 0)) {
      return NextResponse.json(
        { error: "Cannot delete section. Some of its texts are not placed anywhere else yet." },
        { status: 400 }
      )
    }

    await prisma.$transaction([
      ...homed.map((t) =>
        prisma.ltLiturgicalText.update({
          where: { id: t.id },
          data: { sectionId: t.placements[0].sectionId },
        })
      ),
      prisma.ltSection.delete({ where: { id: sectionId } }),
    ])

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error("Error deleting section:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
