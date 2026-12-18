import fs from 'node:fs'
import path from 'node:path'
import { pathToFileURL } from 'node:url'

const root = process.cwd()
const { filterCatalogProducts, filterCatalogChildren } = await import(
  pathToFileURL(path.join(root, 'src/data/catalogFilters.js')).href
)
const { isLegacyPujaCategorySlug } = await import(
  pathToFileURL(path.join(root, 'src/data/curatedPujas.js')).href
)

const pagesDir = path.join(root, 'public/data/pages')
const detailsDir = path.join(root, 'public/data/product-details')
const visible = new Set()

function add(raw) {
  const s = String(raw || '').replace(/^\//, '').replace(/\/$/, '')
  if (s.startsWith('buy/')) visible.add(s)
}

const cat = fs.readFileSync(path.join(root, 'src/data/categories.js'), 'utf8')
const nav = new Set()
for (const m of cat.matchAll(/to:\s*['`](\/buy\/[^'`]+)['`]/g)) {
  const s = m[1].replace(/^\//, '')
  if (/mukhi|rudraksha|mala|bracelet|kantha/i.test(s)) {
    nav.add(s)
    add(s)
  }
}

for (const f of fs.readdirSync(pagesDir)) {
  if (!f.endsWith('.json')) continue
  const slug = f.replace(/\.json$/, '').replace(/__/g, '/')
  if (isLegacyPujaCategorySlug(slug)) continue
  const j = JSON.parse(fs.readFileSync(path.join(pagesDir, f), 'utf8'))
  const mt = Number(j.page?.mainprodtype || j.category?.mainprodtype || 5)
  const isRudraksha = mt === 3 || /rudraksh/i.test(slug)
  if (!isRudraksha) continue
  for (const p of filterCatalogProducts(j.page?.products || [], slug, mt)) {
    add(p.slug || p.slug_value || p.to)
  }
  for (const c of filterCatalogChildren(
    [...(j.page?.children || []), ...(j.category?.children || [])],
    slug,
    mt,
  )) {
    add(c.slug || c.slug_value || c.to)
  }
}

const onDisk = new Set(
  fs.readdirSync(detailsDir)
    .filter((f) => f.endsWith('.json'))
    .map((f) => f.replace(/\.json$/, '').replace(/__/g, '/')),
)

const withFile = [...visible].filter((s) => onDisk.has(s))
const without = [...visible].filter((s) => !onDisk.has(s))

// Split by family from slug
const families = { nepal: 0, java: 0, mala: 0, bracelet: 0, other: 0 }
for (const s of withFile) {
  if (/bracelet/i.test(s)) families.bracelet++
  else if (/mala|kantha/i.test(s)) families.mala++
  else if (/java|indonesia/i.test(s)) families.java++
  else if (/nepal|mukhi|rudraksha/i.test(s)) families.nepal++
  else families.other++
}

console.log(JSON.stringify({
  liveRudrakshaBuyLinks: visible.size,
  withDetailFileOnLive: withFile.length,
  listedMissingDetail: without.length,
  navMenuBuyLinksOnly: nav.size,
  breakdownWithDetail: families,
}, null, 2))
