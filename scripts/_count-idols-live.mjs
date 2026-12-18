import fs from 'node:fs'
import path from 'node:path'
import { pathToFileURL } from 'node:url'

const root = process.cwd()
const pagesDir = path.join(root, 'public/data/pages')
const detailsDir = path.join(root, 'public/data/product-details')

const {
  filterCatalogProducts,
  filterCatalogChildren,
  KEPT_IDOL_CATEGORY_SLUGS,
} = await import(pathToFileURL(path.join(root, 'src/data/catalogFilters.js')).href)

const { idolsDropdown } = await import(
  pathToFileURL(path.join(root, 'src/data/categories.js')).href
).catch(() => ({ idolsDropdown: null }))

function addBuy(set, raw) {
  const s = String(raw || '').replace(/^\//, '').replace(/\/$/, '')
  if (s.startsWith('buy/')) set.add(s)
}

const visible = new Set()
const bySection = {
  'Brass Idols': new Set(),
  'Bronze Idols': new Set(),
  'Silver Idols': new Set(),
  Other: new Set(),
}

// Nav links (material hubs)
const navLinks = []
try {
  const text = fs.readFileSync(path.join(root, 'src/data/categories.js'), 'utf8')
  const block = text.slice(
    text.indexOf('export const idolsDropdown'),
    text.indexOf('export const pujasDropdown'),
  )
  for (const m of block.matchAll(/\{ label: '([^']+)', to: '([^']+)'/g)) {
    navLinks.push({ label: m[1], to: m[2] })
  }
} catch { /* ignore */ }

for (const f of fs.readdirSync(pagesDir)) {
  if (!f.endsWith('.json')) continue
  const slug = f.replace(/\.json$/, '').replace(/__/g, '/')
  const j = JSON.parse(fs.readFileSync(path.join(pagesDir, f), 'utf8'))
  const mt = Number(j.page?.mainprodtype || j.category?.mainprodtype || 5)
  const isIdol = mt === 5 || /idol|god-statues|goddess|bronze|silver-idols|brass/i.test(slug)
  if (!isIdol) continue

  const products = filterCatalogProducts(j.page?.products || [], slug, mt)
  for (const p of products) {
    const s = String(p.slug || p.slug_value || p.to || '').replace(/^\//, '')
    if (!s.startsWith('buy/')) continue
    visible.add(s)
    if (/bronze/i.test(slug)) bySection['Bronze Idols'].add(s)
    else if (/silver/i.test(slug)) bySection['Silver Idols'].add(s)
    else if (/brass|god-statues|ganesh|shiva|laxmi|hanuman|kuber|kurma|nandi|tirupati|goddess|ayyappa|dhanavantri|krishna/i.test(slug)) {
      bySection['Brass Idols'].add(s)
    } else bySection.Other.add(s)
  }
}

const onDisk = new Set(
  fs.readdirSync(detailsDir)
    .filter((f) => f.endsWith('.json'))
    .map((f) => f.replace(/\.json$/, '').replace(/__/g, '/')),
)

const withFile = [...visible].filter((s) => onDisk.has(s))

console.log(JSON.stringify({
  liveIdolBuyProducts: visible.size,
  withDetailFile: withFile.length,
  navMaterialHubs: navLinks,
  bySection: Object.fromEntries(
    Object.entries(bySection).map(([k, set]) => [k, set.size]),
  ),
}, null, 2))
