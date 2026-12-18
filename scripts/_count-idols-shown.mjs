import fs from 'node:fs'
import path from 'node:path'
import { pathToFileURL } from 'node:url'

const root = process.cwd()
const pagesDir = path.join(root, 'public/data/pages')
const {
  filterCatalogProducts,
  filterCatalogChildren,
  KEPT_IDOL_CATEGORY_SLUGS,
  FLATTEN_IDOL_TO_PRODUCTS_SLUGS,
} = await import(pathToFileURL(path.join(root, 'src/data/catalogFilters.js')).href)

function loadPage(slug) {
  const file = path.join(pagesDir, `${slug.replace(/[\\/]+/g, '__')}.json`)
  if (!fs.existsSync(file)) return null
  return JSON.parse(fs.readFileSync(file, 'utf8'))
}

function productsOn(slug) {
  const j = loadPage(slug)
  if (!j) return []
  const mt = Number(j.page?.mainprodtype || j.category?.mainprodtype || 5)
  return filterCatalogProducts(j.page?.products || [], slug, mt)
}

function childrenOn(slug) {
  const j = loadPage(slug)
  if (!j) return []
  const mt = Number(j.page?.mainprodtype || j.category?.mainprodtype || 5)
  const children = (j.page?.children || j.category?.children || []).map((c) => ({
    ...c,
    slug: String(c.slug || c.to || '').replace(/^\//, ''),
    to: c.to?.startsWith('/') ? c.to : `/${String(c.slug || c.to || '').replace(/^\//, '')}`,
    label: c.label || c.name,
  }))
  return filterCatalogChildren(children, slug, mt)
}

const hubs = {
  'Idols home (c/god-and-goddess-idols)': 'c/god-and-goddess-idols',
  'Brass Idols': 'p/god-statues-and-idols',
  'Bronze Idols': 'p/bronze-idols-of-gods-and-goddesses',
  'Silver Idols': 'p/silver-idols-gods-goddesses',
}

const out = {}
let unique = new Set()

for (const [label, slug] of Object.entries(hubs)) {
  const children = childrenOn(slug)
  const products = productsOn(slug)
  out[label] = {
    childCards: children.length,
    productCards: products.length,
    childNames: children.map((c) => c.label || c.slug).slice(0, 20),
  }
  for (const p of products) {
    const s = String(p.slug || p.to || '').replace(/^\//, '')
    if (s.startsWith('buy/')) unique.add(s)
  }
}

// Brass deity subcategory pages (after brass filter)
const brassChildren = childrenOn('p/god-statues-and-idols')
let brassDeityProducts = 0
const brassByDeity = {}
for (const c of brassChildren) {
  const slug = String(c.slug || c.to || '').replace(/^\//, '')
  const prods = productsOn(slug)
  brassByDeity[c.label || slug] = prods.length
  brassDeityProducts += prods.length
  for (const p of prods) {
    const s = String(p.slug || p.to || '').replace(/^\//, '')
    if (s.startsWith('buy/')) unique.add(s)
  }
}

out['Brass deity pages (sum of shown products)'] = {
  deityPages: brassChildren.length,
  productsAcrossDeityPages: brassDeityProducts,
  byDeity: brassByDeity,
}

// Bronze + Silver direct listing products already counted in hubs
for (const p of productsOn('p/bronze-idols-of-gods-and-goddesses')) {
  const s = String(p.slug || p.to || '').replace(/^\//, '')
  if (s.startsWith('buy/')) unique.add(s)
}
for (const p of productsOn('p/silver-idols-gods-goddesses')) {
  const s = String(p.slug || p.to || '').replace(/^\//, '')
  if (s.startsWith('buy/')) unique.add(s)
}

console.log(JSON.stringify({
  uniqueIdolProductsShownViaMainFlows: unique.size,
  hubs: out,
}, null, 2))
