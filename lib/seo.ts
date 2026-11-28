export const SITE_URL = "https://eotcmedia.com"
export const SITE_NAME = "EOTC Media"

// English + Amharic keywords covering the discovery topics:
// amharic/oromifa bible, voice bible search, EOTC mezmur, bible quiz, spiritual books
export const SITE_KEYWORDS = [
  // English
  "Amharic Bible",
  "Amharic Bible online",
  "Oromifa Bible",
  "Afaan Oromo Bible",
  "Tigrigna Bible",
  "Ethiopian Bible",
  "Bible voice search",
  "voice based Bible search",
  "Ethiopian Orthodox Tewahedo Church",
  "EOTC",
  "EOTC mezmur",
  "Ethiopian Orthodox mezmur",
  "Orthodox hymns",
  "Amharic mezmur",
  "Amharic spiritual songs",
  "Amharic Bible quiz",
  "Ethiopian Orthodox quiz",
  "Amharic spiritual books",
  "Ethiopian Orthodox books",
  "Ethiopian Orthodox sermons",
  "Amharic sermons",
  "Ethiopian Orthodox liturgy",
  "Kidase",
  // Amharic
  "መጽሐፍ ቅዱስ",
  "የአማርኛ መጽሐፍ ቅዱስ",
  "መጽሐፍ ቅዱስ በአማርኛ",
  "መጽሐፍ ቅዱስ በድምጽ ፍለጋ",
  "የኦሮምኛ መጽሐፍ ቅዱስ",
  "የትግርኛ መጽሐፍ ቅዱስ",
  "የኢትዮጵያ ኦርቶዶክስ ተዋሕዶ ቤተ ክርስቲያን",
  "ኦርቶዶክስ ተዋሕዶ",
  "መዝሙር",
  "መዝሙሮች",
  "ኦርቶዶክስ መዝሙር",
  "የኦርቶዶክስ ተዋሕዶ መዝሙሮች",
  "መንፈሳዊ መዝሙራት",
  "የመጽሐፍ ቅዱስ ጥያቄዎች",
  "የመጽሐፍ ቅዱስ ጥያቄና መልስ",
  "መንፈሳዊ መጻሕፍት",
  "የቤተ ክርስቲያን መጻሕፍት",
  "ስብከት",
  "ስብከቶች",
  "ቅዳሴ",
  // Oromifa
  "Kitaaba Qulqulluu",
  "Macaafa Qulqulluu",
  "Faarfannaa",
]

export const SITE_DESCRIPTION =
  "Read the Holy Bible in Amharic, English, Afaan Oromo and Tigrigna with voice search, " +
  "listen to Ethiopian Orthodox Tewahedo Church (EOTC) mezmurs and sermons, study spiritual books, " +
  "follow the liturgy (Kidase), and test yourself with Bible quizzes. " +
  "መጽሐፍ ቅዱስ በአማርኛ፣ በኦሮምኛ እና በትግርኛ፣ የኦርቶዶክስ ተዋሕዶ መዝሙሮች፣ ስብከቶች፣ መንፈሳዊ መጻሕፍት፣ ቅዳሴ እና የመጽሐፍ ቅዱስ ጥያቄዎች።"

/**
 * Serialize a schema.org object for a JSON-LD <script> tag.
 * Escapes "<" to prevent script injection through user-supplied strings.
 */
export function jsonLd(data: Record<string, unknown>): string {
  return JSON.stringify(data).replace(/</g, "\\u003c")
}

export function absoluteUrl(path: string): string {
  return `${SITE_URL}${path.startsWith("/") ? path : `/${path}`}`
}

// Built from a string so the ES2017 compile target accepts the property escape.
const EMOJI = new RegExp("[\\p{Extended_Pictographic}\\uFE0F\\u200D]", "gu")

/**
 * A title fit for a search result. Hymn and sermon titles are copied from
 * YouTube, so many carry emoji ("🔴NEW 🔴"), channel handles ("@21media27")
 * and "||" separators. Google shows these as noise or rewrites the title.
 */
export function cleanTitle(title: string): string {
  return title
    .replace(/@[\w.-]+/g, " ")
    .replace(EMOJI, " ")
    .replace(/\s*\|\|\s*/g, " | ")
    .replace(/\s+/g, " ")
    .replace(/^[\s|:\-–—]+|[\s|:\-–—]+$/g, "")
    .trim() || title.trim()
}

/** Plain text from stored HTML (lyrics are saved by the rich-text editor). */
export function htmlToText(html: string): string {
  return html
    .replace(/<\s*br\s*\/?>/gi, " ")
    .replace(/<\/(p|div|li|h\d)>/gi, " ")
    .replace(/<[^>]+>/g, "")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/\s+/g, " ")
    .trim()
}

/** Cut to a snippet-sized length on a word boundary. */
export function truncate(text: string, max = 155): string {
  if (text.length <= max) return text
  const cut = text.slice(0, max)
  const space = cut.lastIndexOf(" ")
  return (space > max * 0.6 ? cut.slice(0, space) : cut).trim() + "…"
}
