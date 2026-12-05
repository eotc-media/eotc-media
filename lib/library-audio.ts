import { revalidateTag, unstable_cache } from "next/cache"
import { getObject, putObject } from "@/lib/storage"

// Audio for works in the Church Fathers library: public-domain LibriVox
// recordings, copied into R2 next to the text so they load quickly and stay
// available:
//
//   library/<slug>/audio.json          the track list (below)
//   library/<slug>/audio/part-N.mp3    each track, 64 kbps as LibriVox streams it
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
  /** R2 key of the copy. */
  key: string
  /** Where it was copied from (archive.org). */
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

/** Where a browser can play a track: R2's own domain, or the original. */
export function trackUrl(t: AudioTrack): string {
  const base = process.env.NEXT_PUBLIC_R2_PUBLIC_URL?.replace(/\/+$/, "")
  return base ? `${base}/${t.key.split("/").map(encodeURIComponent).join("/")}` : t.source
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

/** "Part 1 (ch. 1-19)" → 1–19; "Chapter 5" → 5–5. */
function chapterRange(title: string): [number, number] | null {
  const m = title.match(/\b(?:ch(?:apters?|s)?\.?)\s*(\d+)\s*(?:[-–]\s*(\d+))?/i)
  return m ? [Number(m[1]), Number(m[2] ?? m[1])] : null
}

/**
 * Copy one track of a LibriVox recording into R2 and add it to the work's
 * track list (the first track starts a new list). One track per call keeps
 * each request well inside the server's time limit. `lastChapter` lets the
 * final track run to the end of the work (LibriVox often names only the
 * chapters, not the letters that follow them).
 */
export async function copyLibriVoxTrack(slug: string, librivoxId: number, index: number, lastChapter: number) {
  const book = await libriVoxBook(librivoxId)
  const sections = [...book.sections].sort((a, b) => Number(a.section_number) - Number(b.section_number))
  const s = sections[index]
  if (!s) throw new Error("No such track.")

  // archive.org now and then drops a connection mid-file: one more try.
  const download = async () => {
    const res = await fetch(s.listen_url, { redirect: "follow" })
    if (!res.ok) throw new Error(`The recording could not be downloaded (${res.status}).`)
    return Buffer.from(await res.arrayBuffer())
  }
  const bytes = await download().catch(download)
  const number = index + 1
  const key = `library/${slug}/audio/part-${number}.mp3`
  await putObject(key, bytes, "audio/mpeg")

  const range = chapterRange(s.title)
  const isLast = index === sections.length - 1
  const track: AudioTrack = {
    number, title: s.title,
    from: range?.[0] ?? null,
    to: range ? (isLast ? Math.max(range[1], lastChapter) : range[1]) : null,
    seconds: Number(s.playtime) || 0,
    key, source: s.listen_url,
  }

  // Read past the cache, and start afresh with the first track.
  const prev = index === 0 ? null : await getObject(manifestKey(slug))
  const current: WorkAudio = prev
    ? JSON.parse(new TextDecoder().decode(prev.body))
    : {
        librivoxId, librivoxUrl: book.url_librivox, textSource: book.url_text_source ?? null,
        readers: [...new Set(sections.flatMap(x => (x.readers ?? []).map(r => r.display_name)))],
        tracks: [],
      }
  current.tracks = [...current.tracks.filter(t => t.number !== number), track].sort((a, b) => a.number - b.number)
  await putObject(manifestKey(slug), Buffer.from(JSON.stringify(current)), "application/json; charset=utf-8")
  revalidateTag(tag(slug), { expire: 0 })
  return { track, total: sections.length }
}

/** How many tracks a LibriVox recording has, and what they are called. */
export async function libriVoxTracks(librivoxId: number) {
  const book = await libriVoxBook(librivoxId)
  return book.sections.map(s => ({ title: s.title, seconds: Number(s.playtime) || 0 }))
}
