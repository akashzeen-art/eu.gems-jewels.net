/**
 * Report in-stock gemstone caps (30) and yantra OOS + cap (70)
 * using live catalog listing rows (same source as /api/page).
 */
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import {
  filterGemstoneProducts,
  filterYantraProducts,
  HIDDEN_GEMSTONE_CATEGORY_SLUGS,
  HIDDEN_YANTRA_CATEGORY_SLUGS,
  GEMSTONE_PRODUCT_CAP,
  YANTRA_PRODUCT_CAP,
} from '../src/data/catalogFilters.js'
import { findListingProducts, findPage, warmCatalog } from '../server/catalogDb.js'

const __dirname = path.dirname(fileURLToPath(import.meta.url))

warmCatalog()

function productName(p) {
  return String(p.name || p.title || p.sku || p.slug || '').trim()
}

function isInStock(p) {
  return p.inStock !== false && !p.out_of_stock
}

function itemSlug(item = {}) {
  return String(item.slug || item.to || '').replace(/^\//, '').trim()
}

// ── Gemstones ──────────────────────────────────────────────────────────
const gemRoot = findPage('p/natural-jyotish-gemstones')
const gemChildren = (gemRoot?.children || []).filter(
  c => !HIDDEN_GEMSTONE_CATEGORY_SLUGS.has(itemSlug(c)),
)

const gemSummary = []
const gemLines = []

for (const child of gemChildren) {
  const slug = itemSlug(child)
  const label = child.label || child.name || slug
  const products = findListingProducts(slug) || []
  const beforeIn = products.filter(isInStock).length
  const afterList = filterGemstoneProducts(products, slug, 2)
  const after = afterList.length
  const capped = beforeIn > GEMSTONE_PRODUCT_CAP
  gemSummary.push({ label, slug, beforeIn, after, capped, removed: Math.max(0, beforeIn - after) })

  if (!capped) continue
  gemLines.push(`### ${label} (${after})`)
  afterList.forEach((p, i) => gemLines.push(`${i + 1}. ${productName(p)}`))
  gemLines.push('')
}

fs.writeFileSync(path.join(__dirname, '_gemstone-capped-30-summary.json'), JSON.stringify(gemSummary, null, 2))
fs.writeFileSync(path.join(__dirname, '_gemstone-capped-30-names.txt'), gemLines.join('\n').trim() + '\n')
fs.writeFileSync(path.join(__dirname, '_gemstone-capped-60-names.txt'), gemLines.join('\n').trim() + '\n')
fs.writeFileSync(path.join(__dirname, '_gemstone-capped-60-summary.json'), JSON.stringify(gemSummary, null, 2))

console.log('Gemstone categories over 30 (capped):')
for (const row of gemSummary.filter(r => r.capped)) {
  console.log(`  ${row.label}: ${row.beforeIn} → ${row.after}`)
}
console.log(`Capped cats: ${gemSummary.filter(r => r.capped).length}`)

// ── Yantras ────────────────────────────────────────────────────────────
function walkYantraCategories(slug, out = [], seen = new Set()) {
  const key = String(slug || '').replace(/^\//, '')
  if (!key || seen.has(key) || HIDDEN_YANTRA_CATEGORY_SLUGS.has(key)) return out
  seen.add(key)
  const page = findPage(key)
  if (!page) return out
  const children = page.children || []
  const products = findListingProducts(key) || page.products || []
  if (products.length) {
    out.push({
      label: page.intro?.title || page.title || key,
      slug: key,
      products,
    })
  }
  for (const c of children) {
    const childSlug = itemSlug(c)
    if (HIDDEN_YANTRA_CATEGORY_SLUGS.has(childSlug)) continue
    walkYantraCategories(childSlug, out, seen)
  }
  return out
}

const yantraCats = walkYantraCategories('c/yantras-and-mahayantras')
const yantraSummary = []
const yantraLines = []

for (const cat of yantraCats) {
  const beforeAll = cat.products.length
  const beforeIn = cat.products.filter(isInStock).length
  const oosRemoved = beforeAll - beforeIn
  const afterList = filterYantraProducts(cat.products, cat.slug, 4)
  const after = afterList.length
  const capped = beforeIn > YANTRA_PRODUCT_CAP
  yantraSummary.push({
    label: cat.label,
    slug: cat.slug,
    beforeAll,
    beforeIn,
    oosRemoved,
    after,
    capped,
    removedByCap: Math.max(0, beforeIn - after),
  })

  if (oosRemoved === 0 && !capped) continue
  yantraLines.push(`### ${cat.label} (in-stock ${beforeIn} → shown ${after}; OOS removed ${oosRemoved})`)
  afterList.forEach((p, i) => yantraLines.push(`${i + 1}. ${productName(p)}`))
  yantraLines.push('')
}

fs.writeFileSync(path.join(__dirname, '_yantra-capped-70-summary.json'), JSON.stringify(yantraSummary, null, 2))
fs.writeFileSync(path.join(__dirname, '_yantra-capped-70-names.txt'), yantraLines.join('\n').trim() + '\n')

console.log('\nYantra OOS / capped at 70:')
for (const row of yantraSummary.filter(r => r.oosRemoved > 0 || r.capped)) {
  console.log(
    `  ${row.label}: all=${row.beforeAll} in=${row.beforeIn} oos=-${row.oosRemoved} → ${row.after}${row.capped ? ' (capped)' : ''}`,
  )
}
console.log(`Yantra product cats: ${yantraSummary.length}`)
