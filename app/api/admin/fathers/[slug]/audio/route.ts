import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { fathersAdmin } from "@/lib/fathers-admin"
import { copyLibriVoxTrack, libriVoxTracks } from "@/lib/library-audio"

export const maxDuration = 120

// Add a LibriVox recording to a work: { librivoxId } lists its tracks;
// { librivoxId, index } copies that one track into R2 (the page calls this for
// each track in turn).
export async function POST(req: NextRequest, { params }: { params: Promise<{ slug: string }> }) {
  if (!(await fathersAdmin())) return NextResponse.json({ error: "Forbidden" }, { status: 403 })
  const { slug } = await params
  const body = await req.json().catch(() => null)
  const librivoxId = Number(body?.librivoxId)
  if (!Number.isInteger(librivoxId) || librivoxId <= 0) return NextResponse.json({ error: "Enter the LibriVox id (a number)." }, { status: 400 })

  const work = await prisma.cfWork.findUnique({ where: { slug }, select: { id: true, sections: { select: { position: true }, orderBy: { position: "desc" }, take: 1 } } })
  if (!work) return NextResponse.json({ error: "Not found" }, { status: 404 })

  try {
    if (body.index === undefined) return NextResponse.json({ tracks: await libriVoxTracks(librivoxId) })
    const index = Number(body.index)
    if (!Number.isInteger(index) || index < 0) return NextResponse.json({ error: "Bad track" }, { status: 400 })
    return NextResponse.json(await copyLibriVoxTrack(slug, librivoxId, index, work.sections[0]?.position ?? 0))
  } catch (e) {
    console.error("[fathers-audio]", slug, e)
    return NextResponse.json({ error: e instanceof Error ? e.message : "Could not add the audio." }, { status: 502 })
  }
}
