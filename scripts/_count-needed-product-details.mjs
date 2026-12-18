import fs from 'node:fs'
import path from 'node:path'

const pagesDir = 'public/data/pages'
const detailsDir = 'public/data/product-details'
const slugs = new Set()

function addSlug(raw) {
  const s = String(raw || '').replace(/^\//, '')
  if (s.startsWith('buy/')) slugs.add(s)
}

for (const f of fs.readdirSync(pagesDir)) {
  if (!f.endsWith('.json')) continue
  const j = JSON.parse(fs.readFileSync(path.join(pagesDir, f), 'utf8'))
  for (const p of j.page?.products || []) addSlug(p.slug || p.slug_value || p.to)
  for (const c of [...(j.page?.children || []), ...(j.category?.children || [])]) {
    addSlug(c.slug || c.slug_value || c.to)
  }
}

let have = 0
let bytes = 0
const missing = []
for (const s of slugs) {
  const file = path.join(detailsDir, `${s.replace(/[\\/]+/g, '__')}.json`)
  if (fs.existsSync(file)) {
    have++
    bytes += fs.statSync(file).size
  } else missing.push(s)
}

console.log(JSON.stringify({
  pageProductSlugs: slugs.size,
  haveDetails: have,
  missing: missing.length,
  haveMb: Number((bytes / 1024 / 1024).toFixed(1)),
  missingSample: missing.slice(0, 20),
}, null, 2))
