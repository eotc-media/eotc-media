// Book covers and PDFs live in Cloudflare R2. Serving them through
// /api/books/... meant every byte travelled R2 → Vercel function → Cloudflare →
// reader, and Vercel charged origin transfer for carrying a file that was
// already inside Cloudflare. Pointed at R2's own custom domain the bytes never
// touch Vercel at all, and R2 egress over a custom domain is not billed.
//
// Set NEXT_PUBLIC_R2_PUBLIC_URL to that domain (e.g. https://files.eotcmedia.com).
// Without it these fall back to the API routes, which still work, so nothing
// breaks before the domain exists — or if it is ever taken away.
const R2_PUBLIC_URL = process.env.NEXT_PUBLIC_R2_PUBLIC_URL?.replace(/\/+$/, "")

function assetUrl(prefix: string, filename: string): string {
  return R2_PUBLIC_URL
    ? `${R2_PUBLIC_URL}/${prefix}/${filename}`
    : `/api/${prefix}/${filename}`
}

// Designed covers that stand in for uploaded ones, by the uploaded file's name.
// The Ante-Nicene Fathers books were all uploaded with one plain placeholder
// design; these replace it on the site (made by scripts/covers/make-covers.js,
// served from public/images/covers). A new upload has a new file name, so it
// shows as uploaded.
const DESIGNED_COVERS: Record<string, string> = {
  "book_63ebf088005731676406920.webp": "fathers-142.webp",
  "book_63ed2c04735251676487684.webp": "fathers-143.webp",
  "book_63ed2c9494f711676487828.webp": "fathers-144.webp",
  "book_63ee80f7dbee31676574967.webp": "fathers-145.webp",
  "book_63ee816ff2ab41676575087.webp": "fathers-146.webp",
  "book_63f12634d00a11676748340.webp": "fathers-147.webp",
  "book_63f1267c2b8e11676748412.webp": "fathers-148.webp",
  "book_63f3dae2d6ac01676925666.webp": "fathers-149.webp",
  "book_63f3db4e3edad1676925774.webp": "fathers-150.webp",
  "book_63f50ef2b75ed1677004530.webp": "fathers-151.webp",
  "book_63f928c2f04e71677273282.webp": "fathers-152.webp",
  "book_64248ce3f216f1680116963.webp": "fathers-155.webp",
  "book_64249c37bba8e1680120887.webp": "fathers-156.webp",
  "book_65602a562568e1700801110.webp": "fathers-216.webp",
  "book_65602ae6833561700801254.webp": "fathers-217.webp",
  "book_65602b92739b11700801426.webp": "fathers-218.webp",
  "book_65602c4e70c831700801614.webp": "fathers-219.webp",
  "book_65602d228fc061700801826.webp": "fathers-220.webp",
  "book_65602fd65240d1700802518.webp": "fathers-221.webp",
  "book_6560314f8391e1700802895.webp": "fathers-222.webp",
  "book_6560355fb533a1700803935.webp": "fathers-223.webp",
  "book_656035f05e92f1700804080.webp": "fathers-224.webp",
  "book_6560367ba53fc1700804219.webp": "fathers-225.webp",
}

/** Public URL for a book cover image. */
export function bookImageUrl(filename: string): string {
  const designed = DESIGNED_COVERS[filename]
  if (designed) return `/images/covers/${designed}`
  return assetUrl("books/images", filename)
}

/** Public URL for a book's PDF. */
export function bookFileUrl(filename: string): string {
  return assetUrl("books/files", filename)
}
