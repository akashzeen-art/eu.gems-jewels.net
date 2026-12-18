/**
 * Flatten Brass Idols category → priced product listing (no deity sub-category cards).
 */
import fs from 'node:fs'
import path from 'node:path'
import {
  HIDDEN_IDOL_CATEGORY_SLUGS,
  HIDDEN_IDOL_PRODUCT_SLUGS,
} from '../src/data/catalogFilters.js'

const SLUG = 'p/god-statues-and-idols'
const CATALOG = 'public/data/local-catalog.json'
const PAGE = 'public/data/pages/p__god-statues-and-idols.json'

function itemSlug(item = {}) {
  return String(item.slug || item.to || '')
    .replace(/^\//, '')
    .trim()
}

const catalog = JSON.parse(fs.readFileSync(CATALOG, 'utf8'))
const parent = catalog.pages[SLUG]
if (!parent) throw new Error('Brass Idols page missing')

const childSlugs = (parent.children || [])
  .map(c => itemSlug(c))
  .filter(s => s && !HIDDEN_IDOL_CATEGORY_SLUGS.has(s))

const seen = new Set()
const products = []
for (const childSlug of childSlugs) {
  const child = catalog.pages[childSlug]
  for (const item of child?.products || []) {
    const key = itemSlug(item) || String(item.id || '') || String(item.sku || '')
    if (!key || seen.has(key)) continue
    if (HIDDEN_IDOL_PRODUCT_SLUGS.has(itemSlug(item))) continue
    seen.add(key)
    products.push(item)
  }
}

products.sort((a, b) => (Number(a.price) || 0) - (Number(b.price) || 0))

parent.mode = 'products'
parent.products = products
parent.total = products.length
parent.children = [] // listing shows products only
catalog.pages[SLUG] = parent

// listingProducts index if used
if (catalog.listingProducts) {
  catalog.listingProducts[SLUG] = products
}

fs.writeFileSync(CATALOG, JSON.stringify(catalog))
console.log('catalog flattened', products.length, 'from', childSlugs.length, 'children')

if (fs.existsSync(PAGE)) {
  const bundle = JSON.parse(fs.readFileSync(PAGE, 'utf8'))
  if (bundle.page) {
    bundle.page.mode = 'products'
    bundle.page.products = products
    bundle.page.total = products.length
    bundle.page.children = []
  }
  if (bundle.category) {
    bundle.category.children = []
  }
  fs.writeFileSync(PAGE, JSON.stringify(bundle))
  console.log('page shard updated')
}

console.log('sample', products.slice(0, 3).map(p => `${p.name} — ${p.price}`))
