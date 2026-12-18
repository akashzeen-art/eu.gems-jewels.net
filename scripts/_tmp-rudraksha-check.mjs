import fs from 'node:fs'

const c = JSON.parse(fs.readFileSync('public/data/local-catalog.json', 'utf8'))
const markers = [
  'bestows the wearer',
  'It is believed that',
  'highly recommended',
  'for maximum benefits',
  'neutralizes negative',
  'premium quality',
  'As per the Shiva',
  'plethora of benefits',
  'This powerful Rudraksha',
  'extremely powerful',
  'Rudra Centre',
  'Rudra Tattva',
]
const counts = Object.fromEntries(markers.map(m => [m, 0]))
let total = 0
for (const [, p] of Object.entries(c.products || {})) {
  if (Number(p?.raw?.mainprodtype) !== 3) continue
  total += 1
  const t = `${p.raw.long_description || ''} ${p.raw.short_description || ''}`
  for (const m of markers) if (new RegExp(m, 'i').test(t)) counts[m] += 1
}
console.log({ total, counts })

let rudra = 0
for (const [slug, page] of Object.entries(c.pages || {})) {
  const t = page.intro?.description || ''
  if (/Rudra\s*Centre|Rudra\s*Tattva|\bRRST\b|\bRRCT\b/i.test(t)) {
    rudra += 1
    if (rudra <= 8) console.log('brand left', slug, t.slice(0, 100))
  }
}
console.log('cats with legacy brand', rudra)
