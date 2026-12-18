import { NextRequest, NextResponse } from "next/server"
import { auth } from "@/auth"
import { prisma } from "@/lib/prisma"
import { hasLiturgyAdminAccess } from "@/lib/auth-helpers"

async function authorize() {
  const session = await auth()
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }
  if (!hasLiturgyAdminAccess(session)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 })
  }
  return null
}

// PATCH: move an entry to another position in its section.
export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const denied = await authorize()
    if (denied) return denied

    const { id } = await params
    const placementId = parseInt(id)
    if (isNaN(placementId)) {
      return NextResponse.json({ error: "Invalid entry ID" }, { status: 400 })
    }

    const { position } = await request.json()
    if (typeof position !== "number" || !(position >= 0)) {
      return NextResponse.json({ error: "Position must be a number, 0 or more" }, { status: 400 })
    }

    const existing = await prisma.ltTextPlacement.findUnique({ where: { id: placementId } })
    if (!existing) {
      return NextResponse.json({ error: "Entry not found" }, { status: 404 })
    }

    const taken = await prisma.ltTextPlacement.findUnique({
      where: { sectionId_position: { sectionId: existing.sectionId, position } },
    })
    if (taken && taken.id !== placementId) {
      return NextResponse.json(
        { error: `Position ${position} is already used in this section. Pick a number in between.` },
        { status: 409 }
      )
    }

    const placement = await prisma.ltTextPlacement.update({
      where: { id: placementId },
      data: { position },
      select: {
        id: true,
        position: true,
        section: { select: { id: true, nameEnglish: true, isHidden: true } },
      },
    })

    return NextResponse.json({ placement })
  } catch (error) {
    console.error("Error updating placement:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}

// DELETE: take an entry out of its section. The text stays wherever else it
// stands; when this was its last place, the text itself is deleted.
export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const denied = await authorize()
    if (denied) return denied

    const { id } = await params
    const placementId = parseInt(id)
    if (isNaN(placementId)) {
      return NextResponse.json({ error: "Invalid entry ID" }, { status: 400 })
    }

    const existing = await prisma.ltTextPlacement.findUnique({ where: { id: placementId } })
    if (!existing) {
      return NextResponse.json({ error: "Entry not found" }, { status: 404 })
    }

    const textDeleted = await prisma.$transaction(async (tx) => {
      await tx.ltTextPlacement.delete({ where: { id: placementId } })
      const others = await tx.ltTextPlacement.findMany({
        where: { textId: existing.textId },
        orderBy: { id: "asc" },
        select: { sectionId: true },
      })
      if (others.length === 0) {
        await tx.ltLiturgicalText.delete({ where: { id: existing.textId } })
        return true
      }
      // Keep the text's home section one it still stands in, so deleting this
      // section later cannot take the text with it.
      const text = await tx.ltLiturgicalText.findUnique({
        where: { id: existing.textId },
        select: { sectionId: true },
      })
      if (text && !others.some((o) => o.sectionId === text.sectionId)) {
        await tx.ltLiturgicalText.update({
          where: { id: existing.textId },
          data: { sectionId: others[0].sectionId },
        })
      }
      return false
    })

    return NextResponse.json({ success: true, textDeleted })
  } catch (error) {
    console.error("Error deleting placement:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
