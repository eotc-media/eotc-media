// The language tag for a piece of content, from the script it is written in.
//
// Pages are served with the English interface (the visitor's language is only
// picked in the browser), so <html lang="en"> is right for the page as a whole.
// But most of what the pages hold — hymn titles, lyrics, the Amharic Bible — is
// in Ethiopic script, and tagging those parts lets search engines, screen
// readers and AI tools read them as Amharic rather than English.
//
// Ethiopic script is shared by Amharic, Tigrinya and Ge'ez; Amharic is by far
// the most common here, so it is the tag used. Text that is mostly Latin
// script gets no tag and inherits the page's.
export function ethiopicLang(text: string | null | undefined): "am" | undefined {
  if (!text) return undefined
  const plain = text.replace(/<[^>]*>/g, "")
  const ethiopic = (plain.match(/[\u1200-\u139F\u2D80-\u2DDF\uAB00-\uAB2F]/g) ?? []).length
  const latin = (plain.match(/[A-Za-z]/g) ?? []).length
  return ethiopic > 0 && ethiopic >= latin ? "am" : undefined
}

// The language tag for a Bible translation as it appears in the URL.
export function bibleLang(language: string): string {
  if (language === "amharic") return "am"
  if (language === "oromifa") return "om"
  return "en"
}
