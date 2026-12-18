import fs from 'node:fs'
import path from 'node:path'
import { pathToFileURL } from 'node:url'

const root = process.cwd()
const detailsDir = path.join(root, 'public/data/product-details')
const pagesDir = path.join(root, 'public/data/pages')

const { filterCatalogProducts, filterCatalogChildren } = await import(
  pathToFileURL(path.join(root, 'src/data/catalogFilters.js')).href
)
const { CURATED_PUJAS, isLegacyPujaCategorySlug } = await import(
  pathToFileURL(path.join(root, 'src/data/curatedPujas.js')).href
)

function addBuy(set, raw) {
  const s = String(raw || '').replace(/^\//, '').replace(/\/$/, '')
  if (s.startsWith('buy/')) set.add(s)
}

const visible = new Set()
for (const p of CURATED_PUJAS) addBuy(visible, p.slug)
const cat = fs.readFileSync(path.join(root, 'src/data/categories.js'), 'utf8')
for (const m of cat.matchAll(/to:\s*['`](\/buy\/[^'`]+)['`]/g)) addBuy(visible, m[1])

for (const f of fs.readdirSync(pagesDir)) {
  if (!f.endsWith('.json')) continue
  const slug = f.replace(/\.json$/, '').replace(/__/g, '/')
  if (isLegacyPujaCategorySlug(slug)) continue
  const j = JSON.parse(fs.readFileSync(path.join(pagesDir, f), 'utf8'))
  const mt = Number(j.page?.mainprodtype || j.category?.mainprodtype || 5)
  for (const p of filterCatalogProducts(j.page?.products || [], slug, mt)) {
    addBuy(visible, p.slug || p.slug_value || p.to)
  }
  for (const c of filterCatalogChildren(
    [...(j.page?.children || []), ...(j.category?.children || [])],
    slug,
    mt,
  )) {
    addBuy(visible, c.slug || c.slug_value || c.to)
  }
}

const onDisk = fs.readdirSync(detailsDir).filter((f) => f.endsWith('.json'))
const keptVisible = []
for (const f of onDisk) {
  const slug = f.replace(/\.json$/, '').replace(/__/g, '/')
  if (!visible.has(slug)) continue
  let mt = 0
  try {
    const j = JSON.parse(fs.readFileSync(path.join(detailsDir, f), 'utf8'))
    mt = Number(j.info?.mainprodtype || j.raw?.mainprodtype || 0)
  } catch { /* ignore */ }
  const isRud =
    mt === 3
    || /mukhi|rudraksha|mala|bracelet|kantha|indrakshi|gauri-shankar|ganesh-rudraksha/i.test(slug)
  if (isRud) keptVisible.push(slug)
}

const navOnly = []
for (const m of cat.matchAll(/to:\s*['`](\/buy\/[^'`]+)['`]/g)) {
  const s = m[1].replace(/^\//, '')
  if (/mukhi|rudraksha|mala|bracelet|kantha/i.test(s)) navOnly.push(s)
}

console.log(JSON.stringify({
  meaning: 'Rudraksha products that are on the live filtered catalogue AND have a detail page file',
  liveRudrakshaWithDetailPage: keptVisible.length,
  featuredInNavDropdown: navOnly.length,
  note: 'Nav shows ~60 featured Regular items; category pages (Nepal/Java/Malas/Bracelets) list many more product cards.',
}, null, 2))
