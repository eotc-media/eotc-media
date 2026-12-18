import { NextRequest, NextResponse } from "next/server"
import { auth } from "@/auth"
import { prisma } from "@/lib/prisma"
import { hasLiturgyAdminAccess } from "@/lib/auth-helpers"

// GET: List all liturgical texts with pagination and filtering
export async function GET(request: NextRequest) {
  try {
    const session = await auth()

    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    if (!hasLiturgyAdminAccess(session)) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 })
    }

    const { searchParams } = new URL(request.url)
    const page = parseInt(searchParams.get("page") || "1")
    // The admin table paginates in the browser, so it asks for the whole list
    // and needs to get it: a fixed window meant a newly added text landed
    // outside it and looked like it had not saved at all. Omitting `limit`
    // returns everything; passing one still pages.
    const limitParam = searchParams.get("limit")
    const limit = limitParam ? parseInt(limitParam) : null
    const search = searchParams.get("search") || ""
    const sectionId = searchParams.get("sectionId")
    const roleId = searchParams.get("roleId")
    const sortOrder = (searchParams.get("sortOrder") || "asc") as "asc" | "desc"

    const skip = limit ? (page - 1) * limit : 0

    // The list is of entries: one row for each place a text stands. A text
    // shared by several anaphoras has a row in each, with its own position.
    const textWhere: Record<string, unknown> = {}

    if (search) {
      textWhere.OR = [
        { textGeez: { contains: search, mode: "insensitive" } },
        { textAmharic: { contains: search, mode: "insensitive" } },
        { textEnglishTranslation: { contains: search, mode: "insensitive" } },
      ]
    }

    if (roleId) {
      textWhere.roleId = parseInt(roleId)
    }

    const where: Record<string, unknown> = { text: textWhere }
    if (sectionId) {
      where.sectionId = parseInt(sectionId)
    }

    const [placements, total] = await Promise.all([
      prisma.ltTextPlacement.findMany({
        where,
        skip,
        ...(limit ? { take: limit } : {}),
        orderBy: [{ section: { orderIndex: sortOrder } }, { position: sortOrder }],
        // The table shows a position, section, role, a preview of the text,
        // the remark and whether audio exists. The full bodies stay out; the
        // edit page loads its own copy.
        select: {
          id: true,
          sectionId: true,
          position: true,
          section: { select: { id: true, nameEnglish: true, isHidden: true } },
          text: {
            select: {
              id: true,
              roleId: true,
              kind: true,
              textGeez: true,
              textAmharic: true,
              textEnglishTranslation: true,
              remark: true,
              audioGeezFilePath: true,
              audioEzilFilePath: true,
              audioArarayFilePath: true,
              createdAt: true,
              updatedAt: true,
              role: { select: { id: true, roleKey: true, nameEnglish: true } },
              _count: { select: { placements: true } },
            },
          },
        },
      }),
      prisma.ltTextPlacement.count({ where }),
    ])

    const texts = placements.map((p) => {
      const { _count, textGeez, textAmharic, textEnglishTranslation, ...text } = p.text
      return {
        ...text,
        entryId: p.id,
        sectionId: p.sectionId,
        orderIndex: p.position,
        section: p.section,
        // Ge'ez first; a reading may have only Amharic or English.
        preview: textGeez || textAmharic || textEnglishTranslation,
        placementCount: _count.placements,
      }
    })

    return NextResponse.json({
      texts,
      total,
      page,
      limit,
      totalPages: limit ? Math.ceil(total / limit) : 1,
    })
  } catch (error) {
    console.error("Error fetching texts:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}

// POST: Create new liturgical text
export async function POST(request: NextRequest) {
  try {
    const session = await auth()

    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    if (!hasLiturgyAdminAccess(session)) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 })
    }

    const body = await request.json()
    const {
      sectionId,
      roleId,
      position,
      kind,
      textGeez,
      textAmharic,
      textEnglishTransliteration,
      textEnglishTranslation,
      remark,
      audioGeezFilePath,
      audioEzilFilePath,
      audioArarayFilePath,
    } = body

    if (!sectionId || !roleId) {
      return NextResponse.json({ error: "sectionId and roleId are required" }, { status: 400 })
    }

    // Any one language will do: a reading is often in Amharic or English only.
    const bodies = [textGeez, textAmharic, textEnglishTransliteration, textEnglishTranslation]
    if (!bodies.some((t) => typeof t === "string" && t.trim() !== "")) {
      return NextResponse.json(
        { error: "Fill in the text in at least one language" },
        { status: 400 }
      )
    }

    if (kind !== undefined && kind !== "melody" && kind !== "reading") {
      return NextResponse.json({ error: "kind must be melody or reading" }, { status: 400 })
    }

    if (position !== undefined && position !== null && (typeof position !== "number" || !(position >= 0))) {
      return NextResponse.json({ error: "Position must be a number, 0 or more" }, { status: 400 })
    }

    const section = await prisma.ltSection.findUnique({ where: { id: sectionId } })
    if (!section) {
      return NextResponse.json({ error: "Section not found" }, { status: 400 })
    }

    const role = await prisma.ltRole.findUnique({ where: { id: roleId } })
    if (!role) {
      return NextResponse.json({ error: "Role not found" }, { status: 400 })
    }

    // No position given: after the last entry of the section.
    let at: number = typeof position === "number" ? position : 0
    if (typeof position !== "number") {
      const last = await prisma.ltTextPlacement.findFirst({
        where: { sectionId },
        orderBy: { position: "desc" },
        select: { position: true },
      })
      at = last ? Math.floor(last.position) + 1 : 1
    }

    const taken = await prisma.ltTextPlacement.findUnique({
      where: { sectionId_position: { sectionId, position: at } },
    })
    if (taken) {
      return NextResponse.json(
        { error: `Position ${at} is already used in this section. Pick a number in between, such as ${at + 0.5}.` },
        { status: 409 }
      )
    }

    const text = await prisma.$transaction(async (tx) => {
      const created = await tx.ltLiturgicalText.create({
        data: {
          sectionId,
          roleId,
          orderIndex: Math.floor(at),
          kind: kind || "melody",
          textGeez: textGeez || "",
          textAmharic: textAmharic || "",
          textEnglishTransliteration: textEnglishTransliteration || "",
          textEnglishTranslation: textEnglishTranslation || "",
          remark: remark || null,
          audioGeezFilePath: audioGeezFilePath || null,
          audioEzilFilePath: audioEzilFilePath || null,
          audioArarayFilePath: audioArarayFilePath || null,
        },
      })
      await tx.ltTextPlacement.create({
        data: { sectionId, textId: created.id, position: at },
      })
      return created
    })

    return NextResponse.json({ text }, { status: 201 })
  } catch (error) {
    console.error("Error creating text:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
