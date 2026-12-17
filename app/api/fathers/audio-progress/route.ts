import { NextRequest, NextResponse } from "next/server"
import { auth } from "@/auth"
import { prisma } from "@/lib/prisma"

// Where a member stopped listening to a work's recording, so another device
// picks up from there. Sent by the audio bar while it plays and when it stops.
export async function PUT(req: NextRequest) {
  const session = await auth()
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  const userId = parseInt(session.user.id)
  const body = await req.json().catch(() => ({}))
  const { work, part, seconds } = body ?? {}
  if (
    typeof work !== "string" ||
    !Number.isInteger(part) || part < 1 || part > 10000 ||
    typeof seconds !== "number" || !(seconds >= 0) || seconds > 24 * 3600
  ) {
    return NextResponse.json({ error: "Invalid position" }, { status: 400 })
  }
  const found = await prisma.cfWork.findUnique({ where: { slug: work }, select: { id: true } })
  if (!found) return NextResponse.json({ error: "Not found" }, { status: 404 })
  const s = Math.floor(seconds)
  await prisma.cfAudioProgress.upsert({
    where: { userId_workId: { userId, workId: found.id } },
    create: { userId, workId: found.id, part, seconds: s },
    update: { part, seconds: s },
  })
  return NextResponse.json({ ok: true })
}
