import fs from 'node:fs'
import path from 'node:path'

const CATALOG = 'public/data/local-catalog.json'
const DETAILS = 'public/data/product-details'
const c = JSON.parse(fs.readFileSync(CATALOG, 'utf8'))

function fix(html = '') {
  return String(html)
    .replace(/neutralizes(?:\s|<[^>]+>)*negative(?:\s|<[^>]+>)*energies/gi, 'softens negative energies')
    .replace(/neutralizes(?:\s|<[^>]+>)*negative/gi, 'softens negative')
}

let n = 0
let sample = ''
for (const [slug, p] of Object.entries(c.products || {})) {
  if (Number(p?.raw?.mainprodtype) !== 3) continue
  let changed = false
  for (const f of ['long_description', 'description', 'short_description']) {
    if (!p.raw[f]) continue
    if (/neutralizes/i.test(p.raw[f]) && !sample) {
      sample = p.raw[f].match(/.{0,50}neutralizes.{0,50}/i)?.[0] || ''
    }
    const next = fix(p.raw[f])
    if (next !== p.raw[f]) {
      p.raw[f] = next
      changed = true
    }
  }
  if (!changed) continue
  n += 1
  const file = path.join(DETAILS, `${slug.replace(/\//g, '__')}.json`)
  if (fs.existsSync(file)) {
    const data = JSON.parse(fs.readFileSync(file, 'utf8'))
    if (data.raw) {
      for (const f of ['long_description', 'description', 'short_description']) {
        if (data.raw[f]) data.raw[f] = fix(data.raw[f])
      }
      fs.writeFileSync(file, JSON.stringify(data))
    }
  }
}
fs.writeFileSync(CATALOG, JSON.stringify(c))
console.log('fixed', n)
console.log('sample before pattern', sample)
