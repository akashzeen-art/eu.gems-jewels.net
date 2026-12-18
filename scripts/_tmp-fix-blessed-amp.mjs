import fs from 'node:fs'
import path from 'node:path'

function brandify(text = '') {
  return String(text)
    .replace(/Rudra\s*Tattva/gi, 'Gems & Jewels')
    .replace(/Rudra\s*Centre/gi, 'Gems & Jewels')
    .replace(/Rudra\s*Center/gi, 'Gems & Jewels')
    .replace(/Rudraksha\s*Ratna(?!\s*Chakra)/gi, 'Gems & Jewels')
}

function fixBlessed(html = '') {
  return brandify(String(html))
    .replace(/Blessed\s*(?:&|&amp;)\s*Energized/gi, 'Consecrated and energised')
    .replace(/Blessed and Energized/gi, 'Consecrated and energised')
}

const catalog = JSON.parse(fs.readFileSync('public/data/local-catalog.json', 'utf8'))
const DETAILS = 'public/data/product-details'
let n = 0
for (const [slug, p] of Object.entries(catalog.products || {})) {
  if (Number(p?.raw?.mainprodtype) !== 4) continue
  const raw = p.raw
  for (const f of ['long_description', 'description', 'short_description']) {
    if (raw[f]) raw[f] = fixBlessed(raw[f])
  }
  const file = path.join(DETAILS, `${slug.replace(/\//g, '__')}.json`)
  if (fs.existsSync(file)) {
    const data = JSON.parse(fs.readFileSync(file, 'utf8'))
    if (data.raw) {
      for (const f of ['long_description', 'description', 'short_description']) {
        if (data.raw[f]) data.raw[f] = fixBlessed(data.raw[f])
      }
      fs.writeFileSync(file, JSON.stringify(data))
    }
  }
  n += 1
}
fs.writeFileSync('public/data/local-catalog.json', JSON.stringify(catalog))
const ann = catalog.products['buy/annapurna-yantra'].raw.long_description
console.log('updated', n)
console.log(ann.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 350))
console.log('has Blessed?', /Blessed/i.test(ann))
