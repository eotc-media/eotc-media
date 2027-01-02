/* eslint-disable @typescript-eslint/no-require-imports */
// Designed covers for the Ante-Nicene Fathers books in the EOTC Media library,
// in the style of the existing Nicene & Post-Nicene covers (On the Incarnation,
// Church History, Homilies on Romans): a deep cloth colour with a soft glow,
// a thin gold double frame, a small-caps line above the title, the title in a
// serif face, a gold cross pattée, the author and the series line.
// Usage: SHARP_PATH=$PWD/node_modules/next/node_modules/sharp node scripts/covers/make-covers.js public/images/covers
const fs = require("fs")
const path = require("path")
// Needs sharp (it comes with Next: node_modules/next/node_modules/sharp).
const sharp = require(process.env.SHARP_PATH || "sharp")

const out = process.argv[2]
fs.mkdirSync(out, { recursive: true })

const W = 600, H = 900
const GOLD = "#d9b36c", GOLD_SOFT = "#c9a35f", CREAM = "#f4e7cf"

// Deep cloth colours: [edge, centre glow]
const C = {
  navy: ["#0d1b33", "#1f3a63"],
  forest: ["#0e2419", "#21493a"],
  teal: ["#0a2426", "#1b4a4d"],
  oxblood: ["#2a0a0c", "#5a1a1f"],
  plum: ["#1f0d26", "#472052"],
  indigo: ["#121433", "#2b2f66"],
  umber: ["#24160a", "#553617"],
  slate: ["#121a21", "#2e3f4c"],
  olive: ["#1a1d0c", "#3f4520"],
  wine: ["#260b19", "#561d3a"],
  rust: ["#2a110a", "#64291a"],
  pine: ["#0b1f1c", "#1d4740"],
}

// kicker: small caps above; title: lines; sub: small caps below the title
const BOOKS = [
  { id: 142, file: "book_63ebf088005731676406920.webp", kicker: "THE FIRST EPISTLE OF", title: ["Clement to the", "Corinthians"], author: "Clement of Rome", c: "navy" },
  { id: 143, file: "book_63ed2c04735251676487684.webp", kicker: "THE EPISTLE OF", title: ["Mathetes to", "Diognetus"], author: "Mathetes", c: "forest" },
  { id: 144, file: "book_63ed2c9494f711676487828.webp", kicker: "THE EPISTLE OF", title: ["Polycarp to the", "Philippians"], author: "Polycarp of Smyrna", c: "umber" },
  { id: 145, file: "book_63ee80f7dbee31676574967.webp", kicker: "THE EPISTLE OF IGNATIUS", title: ["To the", "Ephesians"], author: "Ignatius of Antioch", c: "oxblood" },
  { id: 146, file: "book_63ee816ff2ab41676575087.webp", kicker: "THE EPISTLE OF IGNATIUS", title: ["To the", "Magnesians"], author: "Ignatius of Antioch", c: "indigo" },
  { id: 147, file: "book_63f12634d00a11676748340.webp", kicker: "THE EPISTLE OF IGNATIUS", title: ["To the", "Trallians"], author: "Ignatius of Antioch", c: "teal" },
  { id: 148, file: "book_63f1267c2b8e11676748412.webp", kicker: "THE EPISTLE OF IGNATIUS", title: ["To the", "Romans"], author: "Ignatius of Antioch", c: "wine" },
  { id: 149, file: "book_63f3dae2d6ac01676925666.webp", kicker: "THE EPISTLE OF IGNATIUS", title: ["To the", "Philadelphians"], author: "Ignatius of Antioch", c: "pine" },
  { id: 150, file: "book_63f3db4e3edad1676925774.webp", kicker: "THE EPISTLE OF IGNATIUS", title: ["To the", "Smyrnaeans"], author: "Ignatius of Antioch", c: "plum" },
  { id: 151, file: "book_63f50ef2b75ed1677004530.webp", kicker: "THE EPISTLE OF IGNATIUS", title: ["To", "Polycarp"], author: "Ignatius of Antioch", c: "slate" },
  { id: 152, file: "book_63f928c2f04e71677273282.webp", kicker: "THE EPISTLE OF", title: ["Barnabas"], author: "Barnabas", c: "olive" },
  { id: 155, file: "book_64248ce3f216f1680116963.webp", kicker: "THE FIRST", title: ["Apology"], sub: "FOR THE CHRISTIANS", author: "Justin Martyr", c: "rust" },
  { id: 156, file: "book_64249c37bba8e1680120887.webp", kicker: "THE SECOND", title: ["Apology"], sub: "ADDRESSED TO THE ROMAN SENATE", author: "Justin Martyr", c: "navy" },
  { id: 216, file: "book_65602a562568e1700801110.webp", kicker: "DIALOGUE WITH", title: ["Trypho"], sub: "A JEW", author: "Justin Martyr", c: "forest" },
  { id: 217, file: "book_65602ae6833561700801254.webp", kicker: "THE", title: ["Discourse to", "the Greeks"], author: "Justin Martyr", c: "plum" },
  { id: 218, file: "book_65602b92739b11700801426.webp", kicker: "HORTATORY ADDRESS", title: ["To the", "Greeks"], author: "Justin Martyr", c: "teal" },
  { id: 219, file: "book_65602c4e70c831700801614.webp", kicker: "ON THE", title: ["Sole Government", "of God"], author: "Justin Martyr", c: "indigo" },
  { id: 220, file: "book_65602d228fc061700801826.webp", kicker: "FRAGMENTS ON THE", title: ["Resurrection"], author: "Justin Martyr", c: "umber" },
  { id: 221, file: "book_65602fd65240d1700802518.webp", kicker: "THE MARTYRDOM OF", title: ["Justin and", "his Companions"], sub: "WHO SUFFERED AT ROME", author: "Acts of the Martyrs", c: "oxblood" },
  { id: 222, file: "book_6560314f8391e1700802895.webp", kicker: "BOOK I", title: ["Against", "Heresies"], author: "Irenaeus of Lyons", c: "slate" },
  { id: 223, file: "book_6560355fb533a1700803935.webp", kicker: "BOOK III", title: ["Against", "Heresies"], author: "Irenaeus of Lyons", c: "wine" },
  { id: 224, file: "book_656035f05e92f1700804080.webp", kicker: "BOOK IV", title: ["Against", "Heresies"], author: "Irenaeus of Lyons", c: "pine" },
  { id: 225, file: "book_6560367ba53fc1700804219.webp", kicker: "BOOK V", title: ["Against", "Heresies"], author: "Irenaeus of Lyons", c: "rust" },
]

const esc = s => s.replace(/&/g, "&amp;").replace(/</g, "&lt;")

// A cross pattée: four flared arms meeting at the centre.
function cross(cx, cy, r) {
  const a = r, w = r * 0.62, n = r * 0.16
  const arm = (rot) =>
    `<path transform="rotate(${rot} ${cx} ${cy})" d="M ${cx - n} ${cy} L ${cx - w / 2} ${cy - a} Q ${cx} ${cy - a * 0.9} ${cx + w / 2} ${cy - a} L ${cx + n} ${cy} Z"/>`
  return `<g fill="${GOLD}">${[0, 90, 180, 270].map(arm).join("")}<circle cx="${cx}" cy="${cy}" r="${n * 1.1}"/></g>`
}

function titleSize(lines) {
  const longest = Math.max(...lines.map(l => l.length))
  if (longest <= 8) return 78
  if (longest <= 11) return 70
  if (longest <= 14) return 60
  return 52
}

function svg(b) {
  const [edge, glow] = C[b.c]
  const size = titleSize(b.title)
  const lh = size * 1.12
  const titleTop = 250
  const titleLines = b.title
    .map((l, i) => `<text x="300" y="${titleTop + i * lh}" font-size="${size}" fill="${CREAM}" text-anchor="middle" font-family="Liberation Serif">${esc(l)}</text>`)
    .join("")
  const afterTitle = titleTop + (b.title.length - 1) * lh
  const sub = b.sub
    ? `<text x="300" y="${afterTitle + 56}" font-size="17" letter-spacing="4" fill="${GOLD_SOFT}" text-anchor="middle" font-family="Liberation Serif">${esc(b.sub)}</text>`
    : ""
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
  <defs>
    <radialGradient id="g" cx="50%" cy="48%" r="70%">
      <stop offset="0" stop-color="${glow}"/>
      <stop offset="1" stop-color="${edge}"/>
    </radialGradient>
    <linearGradient id="v" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#000" stop-opacity="0.18"/>
      <stop offset="0.5" stop-color="#000" stop-opacity="0"/>
      <stop offset="1" stop-color="#000" stop-opacity="0.28"/>
    </linearGradient>
  </defs>
  <rect width="${W}" height="${H}" fill="url(#g)"/>
  <rect width="${W}" height="${H}" fill="url(#v)"/>
  <rect x="34" y="34" width="${W - 68}" height="${H - 68}" fill="none" stroke="${GOLD}" stroke-opacity="0.85" stroke-width="2"/>
  <rect x="46" y="46" width="${W - 92}" height="${H - 92}" fill="none" stroke="${GOLD}" stroke-opacity="0.55" stroke-width="1"/>
  <text x="300" y="150" font-size="19" letter-spacing="5" fill="${GOLD}" text-anchor="middle" font-family="Liberation Serif">${esc(b.kicker)}</text>
  ${titleLines}
  ${sub}
  ${cross(300, 555, 26)}
  <text x="300" y="740" font-size="32" fill="${CREAM}" text-anchor="middle" font-family="Liberation Serif">${esc(b.author)}</text>
  <text x="300" y="782" font-size="15" letter-spacing="4" fill="${GOLD_SOFT}" text-anchor="middle" font-family="Liberation Serif">ANTE-NICENE FATHERS</text>
</svg>`
}

;(async () => {
  const map = {}
  for (const b of BOOKS) {
    const name = `fathers-${b.id}.webp`
    await sharp(Buffer.from(svg(b))).webp({ quality: 86 }).toFile(path.join(out, name))
    map[b.file] = name
  }
  console.log(JSON.stringify(map, null, 2)) // the DESIGNED_COVERS map in lib/book-assets.ts
  console.log(`wrote ${BOOKS.length} covers`)
})()
