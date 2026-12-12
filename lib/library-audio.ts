import { revalidateTag, unstable_cache } from "next/cache"
import { getObject, putObject } from "@/lib/storage"

// Audio for works in the Church Fathers library: public-domain LibriVox
// recordings, played straight from archive.org (where LibriVox keeps them),
// so long works cost no storage. Only the track list is kept, next to the
// text:
//
//   library/<slug>/audio.json          the track list (below)
//
// A LibriVox track usually covers several chapters ("Part 1 (ch. 1-19)"); the
// reader plays the track that holds the chapter being read.

export interface AudioTrack {
  number: number
  title: string
  /** Chapters (positions in the work) the track covers, when known. */
  from: number | null
  to: number | null
  seconds: number
  /** The MP3 on archive.org (64 kbps, as LibriVox streams it). */
  source: string
}

export interface WorkAudio {
  librivoxId: number
  librivoxUrl: string
  readers: string[]
  /** The text the recording follows, as LibriVox lists it. */
  textSource: string | null
  tracks: AudioTrack[]
}

const manifestKey = (slug: string) => `library/${slug}/audio.json`
const tag = (slug: string) => `library:${slug}`

/** A work's audio, or null if it has none. */
export function readWorkAudio(slug: string): Promise<WorkAudio | null> {
  return unstable_cache(
    async () => {
      const obj = await getObject(manifestKey(slug))
      return obj ? (JSON.parse(new TextDecoder().decode(obj.body)) as WorkAudio) : null
    },
    ["library-audio", slug],
    { tags: [tag(slug)], revalidate: 60 * 60 * 24 },
  )()
}

/** Where a browser plays a track: archive.org, over https. */
export function trackUrl(t: AudioTrack): string {
  return t.source.replace(/^http:/, "https:")
}

/** The track that holds a chapter, if the ranges say. */
export function trackFor(audio: WorkAudio, position: number): AudioTrack | null {
  return audio.tracks.find(t => t.from !== null && t.to !== null && position >= t.from && position <= t.to) ?? null
}

interface LibriVoxBook {
  id: string
  url_librivox: string
  url_text_source?: string
  sections: { section_number: string; title: string; playtime: string; listen_url: string; readers?: { display_name: string }[] }[]
}

async function libriVoxBook(id: number): Promise<LibriVoxBook> {
  const res = await fetch(`https://librivox.org/api/feed/audiobooks/?id=${id}&extended=1&format=json`)
  if (!res.ok) throw new Error(`LibriVox did not answer (${res.status}).`)
  const book = (await res.json())?.books?.[0] as LibriVoxBook | undefined
  if (!book?.sections?.length) throw new Error("No LibriVox recording has that id.")
  return book
}

/** "Part 1 (ch. 1-19)" → 1–19; "Chapters 1 to 13" → 1–13; "Chapter 5" → 5–5. */
function chapterRange(title: string): [number, number] | null {
  const m = title.match(/(?:\b(?:ch(?:apters?|s)?\.?|sections?)|§)\s*(\d+)\s*(?:(?:[-–]|to)\s*(\d+))?/i)
  return m ? [Number(m[1]), Number(m[2] ?? m[1])] : null
}

export interface SectionRef { position: number; title: string }

/**
 * For a work in books ("Book II · Chapter 5. …"): a track named
 * "Book II, Part 1 (Intro-ch. 9)" covers from Book II's introduction to its
 * chapter 9, as positions in the whole work. "ch. 4.35" counts as chapter 4.
 */
function groupedRange(title: string, sections: SectionRef[]): [number, number] | null {
  const m = title.match(/^(.*?),\s*Part\s+\d+\s*\((.*)\)\s*$/i)
  if (!m) return null
  const group = m[1].trim()
  const inGroup = sections.filter(s => s.title.startsWith(`${group} · `))
  if (!inGroup.length) return null
  const spec = m[2].trim()
  const r = spec.match(/^(?:(intro(?:duction)?)|ch\.?\s*(\d+)(?:\.\d+)?)\s*(?:[-–]\s*(?:ch\.?\s*)?(\d+)(?:\.\d+)?)?$/i)
  if (!r) return null
  const chapter = (n: number) => {
    const name = `${group} · Chapter ${n}`
    return inGroup.find(s => s.title === name || s.title.startsWith(`${name}.`))?.position
  }
  const from = r[1] ? inGroup.find(s => s.title === `${group} · Introduction`)?.position : chapter(Number(r[2]))
  const to = r[3] ? chapter(Number(r[3])) : r[1] ? from : chapter(Number(r[2]))
  return from !== undefined && to !== undefined ? [from, to] : null
}

/**
 * Give a work a LibriVox recording: its tracks, with the chapters each one
 * covers taken from LibriVox's titles. `lastChapter` lets the final track run
 * to the end of the work (LibriVox often names only the chapters, not the
 * letters that follow them). Nothing is downloaded.
 */
export async function linkLibriVox(slug: string, librivoxId: number, sections: SectionRef[]): Promise<WorkAudio> {
  const lastChapter = Math.max(0, ...sections.map(x => x.position))
  const work = sections
  const book = await libriVoxBook(librivoxId)
  const tracks = [...book.sections].sort((a, b) => Number(a.section_number) - Number(b.section_number))
  const audio: WorkAudio = {
    librivoxId,
    librivoxUrl: book.url_librivox,
    textSource: book.url_text_source ?? null,
    readers: [...new Set(tracks.flatMap(x => (x.readers ?? []).map(r => r.display_name)))],
    tracks: tracks.map((s, i) => {
      const grouped = groupedRange(s.title, work)
      const range = grouped ?? chapterRange(s.title)
      const isLast = i === tracks.length - 1
      return {
        number: i + 1,
        title: s.title,
        from: range?.[0] ?? null,
        // A plain "ch. 55-68" last part runs on to the letters after chapter 68.
        to: range ? (isLast && !grouped ? Math.max(range[1], lastChapter) : range[1]) : null,
        seconds: Number(s.playtime) || 0,
        source: s.listen_url,
      }
    }),
  }
  await putObject(manifestKey(slug), Buffer.from(JSON.stringify(audio)), "application/json; charset=utf-8")
  revalidateTag(tag(slug), { expire: 0 })
  return audio
}

