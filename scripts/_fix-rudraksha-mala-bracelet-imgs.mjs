/**
 * Replace old Bunny CDN mala/bracelet thumbs in rudrakshaRegularMap.js
 * with local /image/rudrakshmalas and /image/bracelet files.
 */
import fs from 'node:fs'
import path from 'node:path'

const root = process.cwd()
const mapFile = path.join(root, 'src/data/rudrakshaRegularMap.js')
let text = fs.readFileSync(mapFile, 'utf8')

const malaDir = path.join(root, 'public/image/rudrakshmalas')
const braceletDir = path.join(root, 'public/image/bracelet')

const malaFiles = fs.readdirSync(malaDir).filter((f) => /\.jpe?g$/i.test(f))
const braceletFiles = fs.readdirSync(braceletDir).filter((f) => /\.jpe?g$/i.test(f))

function mukhiFromName(name) {
  const m = String(name).match(/(?:^|[_-])(\d{1,2})[_-]/)
  return m ? Number(m[1]) : null
}

const malaByMukhi = new Map()
for (const f of malaFiles) {
  const n = mukhiFromName(f)
  if (n != null) malaByMukhi.set(n, `/image/rudrakshmalas/${f}`)
}
const braceletByMukhi = new Map()
for (const f of braceletFiles) {
  const n = mukhiFromName(f)
  if (n != null) braceletByMukhi.set(n, `/image/bracelet/${f}`)
}

// Rewrite CDN mala URLs: .../04_4_Mukhi_Rudraksha_Mala.jpg
text = text.replace(
  /https:\/\/gems\.b-cdn\.net\/Rudraksha%20Malas\/(\d{1,2})_\d{1,2}_Mukhi_Rudraksha_Mala\.jpg/gi,
  (_, num) => malaByMukhi.get(Number(num)) || `/image/rudrakshmalas/${String(num).padStart(2, '0')}-${num}-mukhi-rudraksha-mala.jpg`,
)

// Rewrite CDN bracelet URLs (mixed encodings / extensions)
text = text.replace(
  /https:\/\/gems\.b-cdn\.net\/Rudraksha%20Bracelets\/[^"]+/gi,
  (url) => {
    const decoded = decodeURIComponent(url)
    const m = decoded.match(/(\d{1,2})\s*_?\s*Mukhi|(\d{1,2})\s*mukhi/i)
    const n = m ? Number(m[1] || m[2]) : null
    if (n != null && braceletByMukhi.has(n)) return braceletByMukhi.get(n)
    return url
  },
)

fs.writeFileSync(mapFile, text)

const stillCdnMala = (text.match(/Rudraksha%20Malas/g) || []).length
const sample = text.match(/buy\/4-mukhi-rudraksha-and-sandalwood-mala[\s\S]{0,400}/)?.[0] || ''
const sampleImg = sample.match(/"img":\s*"([^"]+)"/)?.[1]
console.log(JSON.stringify({
  malaFiles: malaFiles.length,
  braceletFiles: braceletFiles.length,
  stillCdnMala,
  sample4Img: sampleImg,
}, null, 2))
