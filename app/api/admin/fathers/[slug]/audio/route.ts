import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { fathersAdmin } from "@/lib/fathers-admin"
import { linkLibriVox } from "@/lib/library-audio"

// Give a work a LibriVox recording: { librivoxId }. The track list is saved;
// the audio itself stays on archive.org.
export async function POST(req: NextRequest, { params }: { params: Promise<{ slug: string }> }) {
  if (!(await fathersAdmin())) return NextResponse.json({ error: "Forbidden" }, { status: 403 })
  const { slug } = await params
  const body = await req.json().catch(() => null)
  const librivoxId = Number(body?.librivoxId)
  if (!Number.isInteger(librivoxId) || librivoxId <= 0) return NextResponse.json({ error: "Enter the LibriVox id (a number)." }, { status: 400 })

  const work = await prisma.cfWork.findUnique({ where: { slug }, select: { sections: { select: { position: true }, orderBy: { position: "desc" }, take: 1 } } })
  if (!work) return NextResponse.json({ error: "Not found" }, { status: 404 })

  try {
    const audio = await linkLibriVox(slug, librivoxId, work.sections[0]?.position ?? 0)
    return NextResponse.json({ tracks: audio.tracks.length })
  } catch (e) {
    console.error("[fathers-audio]", slug, e)
    return NextResponse.json({ error: e instanceof Error ? e.message : "Could not add the audio." }, { status: 502 })
  }
}
