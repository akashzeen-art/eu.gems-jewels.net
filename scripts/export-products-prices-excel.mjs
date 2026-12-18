/**
 * Excel of every live website product with category path + fixed catalogue price.
 *
 *   node scripts/export-products-prices-excel.mjs
 */
import fs from 'node:fs'
import path from 'node:path'
import { createRequire } from 'node:module'
import { fileURLToPath } from 'node:url'
import {
  filterCatalogChildren,
  filterCatalogProducts,
  HIDDEN_IDOL_PRODUCT_SLUGS,
} from '../src/data/catalogFilters.js'
import {
  RUDRAKSHA_REGULAR_BY_CATEGORY,
  RUDRAKSHA_REGULAR_PARENT_SLUGS,
  getRudrakshaFixedPrice,
  mapRudrakshaChildrenToRegular,
} from '../src/data/rudrakshaRegular.js'
import { getIdolFixedPrice } from '../src/data/idolFixedPrices.js'
import { getYantraFixedPrice } from '../src/data/yantraFixedPrices.js'
import { getGemstoneFixedPrice } from '../src/data/gemstoneFixedPrices.js'
import {
  CURATED_PUJAS,
  PUJA_PRICE_OVERRIDES,
} from '../src/data/curatedPujas.js'
import { mapGemstoneChildrenToBuy } from '../src/data/gemstoneBuy.js'

const require = createRequire(import.meta.url)
const XLSX = require('xlsx')

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const root = path.resolve(__dirname, '..')
const pagesDir = path.join(root, 'public', 'data', 'pages')
const detailsDir = path.join(root, 'public', 'data', 'product-details')
const stamp = new Date().toISOString().slice(0, 10)
const outFile = path.join(root, `Website-Products-Categories-Prices-${stamp}.xlsx`)
const SITE_BASE = String(process.env.SITE_URL || 'https://gems-jewels.net').replace(/\/$/, '')

const MAIN_SECTIONS = [
  { sheet: 'Rudraksha', section: 'Rudraksha', rootSlug: 'c/rudraksha', mainprodtype: 3 },
  { sheet: 'Gemstones', section: 'Gemstones', rootSlug: 'c/ratna-vedic-gemstones', mainprodtype: 2 },
  { sheet: 'Yantras', section: 'Yantras', rootSlug: 'c/yantras-and-mahayantras', mainprodtype: 4 },
  { sheet: 'Idols', section: 'Idols', rootSlug: 'c/god-and-goddess-idols', mainprodtype: 5 },
]

function productUrl(slug = '') {
  const clean = String(slug || '').replace(/^\//, '').trim()
  if (!clean) return ''
  return `${SITE_BASE}/${clean}`
}

function slugOf(item = {}) {
  return String(item.slug || item.to || '').replace(/^\//, '').trim()
}

function labelOf(item = {}) {
  return String(item.label || item.name || item.title || item.product_name || '').trim()
}

function loadJson(file) {
  if (!fs.existsSync(file)) return null
  try {
    return JSON.parse(fs.readFileSync(file, 'utf8'))
  } catch {
    return null
  }
}

function loadPage(slug) {
  const pageFile = path.join(pagesDir, `${String(slug).replace(/[\\/]+/g, '__')}.json`)
  return loadJson(pageFile)
}

function parsePrice(raw) {
  if (typeof raw === 'number' && Number.isFinite(raw)) return raw
  if (typeof raw === 'string' && raw.trim()) {
    const first = Number(String(raw).split(/[-–]/)[0].replace(/[^\d.]/g, ''))
    return Number.isFinite(first) ? first : null
  }
  return null
}

function fixedPriceForSlug(slug = '') {
  const s = String(slug || '').replace(/^\//, '')
  return (
    getRudrakshaFixedPrice(s) ??
    getIdolFixedPrice(s) ??
    getYantraFixedPrice(s) ??
    getGemstoneFixedPrice(s) ??
    PUJA_PRICE_OVERRIDES[s] ??
    null
  )
}

function productName(slug, listingItem) {
  const clean = String(slug || '').replace(/^\//, '')
  const detail = loadJson(path.join(detailsDir, `${clean.replace(/[\\/]+/g, '__')}.json`))
  return (
    labelOf(listingItem) ||
    detail?.raw?.product_name ||
    detail?.raw?.mainheadingtext ||
    clean
  )
}

function productCode(slug, listingItem) {
  const clean = String(slug || '').replace(/^\//, '')
  const detail = loadJson(path.join(detailsDir, `${clean.replace(/[\\/]+/g, '__')}.json`))
  return listingItem?.sku || listingItem?.productCode || detail?.raw?.product_code || ''
}

function shardPrice(slug, listingItem) {
  const clean = String(slug || '').replace(/^\//, '')
  const detail = loadJson(path.join(detailsDir, `${clean.replace(/[\\/]+/g, '__')}.json`))
  return (
    parsePrice(listingItem?.price) ??
    parsePrice(listingItem?.priceLabel) ??
    parsePrice(detail?.raw?.display_price) ??
    parsePrice(detail?.raw?.selling_price)
  )
}

function childrenOf(pageBundle, pageSlug, mainprodtype) {
  const page = pageBundle?.page || {}
  const cat = pageBundle?.category || {}
  let kids = filterCatalogChildren(page.children || cat.children || [], pageSlug, mainprodtype)
  kids = mapRudrakshaChildrenToRegular(kids, pageSlug)
  kids = mapGemstoneChildrenToBuy(kids, pageSlug)
  return kids
}

function productsOf(pageBundle, pageSlug, mainprodtype) {
  return filterCatalogProducts(pageBundle?.page?.products || [], pageSlug, mainprodtype)
}

function splitCategoryPath(pathLabels = []) {
  const labels = pathLabels.filter(Boolean)
  const main = labels[0] || ''
  const sub = labels.slice(1).join(' › ')
  return { main, sub, full: labels.join(' › ') }
}

function pushRow(rows, seen, { section, pathLabels, slug, listing }) {
  const clean = String(slug || '').replace(/^\//, '')
  if (!clean.startsWith('buy/')) return
  if (HIDDEN_IDOL_PRODUCT_SLUGS.has(clean)) return
  if (seen.has(clean)) return
  seen.add(clean)

  const fixed = fixedPriceForSlug(clean)
  const fallback = shardPrice(clean, listing)
  const price = fixed ?? fallback
  const { main, sub, full } = splitCategoryPath(pathLabels)

  rows.push({
    'Main Category': main || section,
    'Sub Category': sub,
    'Category Path': full || section,
    'Product Name': productName(clean, listing),
    'Product Code': productCode(clean, listing),
    Slug: clean,
    URL: productUrl(clean),
    'Price (INR)': price != null ? price : '',
    'Price Source': fixed != null ? 'Fixed catalogue' : (fallback != null ? 'Catalogue shard' : ''),
  })
}

function walkSection({ section, rootSlug, mainprodtype }, rows, seen) {
  const queue = [{ slug: rootSlug, pathLabels: [section] }]
  const visited = new Set()

  while (queue.length) {
    const { slug, pathLabels } = queue.shift()
    if (!slug || visited.has(slug)) continue
    visited.add(slug)

    if (RUDRAKSHA_REGULAR_PARENT_SLUGS.has(slug)) {
      const page = loadPage(slug)
      for (const child of childrenOf(page, slug, mainprodtype)) {
        pushRow(rows, seen, {
          section,
          pathLabels: [...pathLabels, labelOf(child)],
          slug: slugOf(child),
          listing: child,
        })
      }
      continue
    }

    if (RUDRAKSHA_REGULAR_BY_CATEGORY[slug]) {
      const hit = RUDRAKSHA_REGULAR_BY_CATEGORY[slug]
      pushRow(rows, seen, {
        section,
        pathLabels: [...pathLabels, hit.productLabel || hit.categoryLabel],
        slug: hit.productSlug,
        listing: { label: hit.productLabel, name: hit.productName },
      })
      continue
    }

    // Curated pujas: flat list with fixed prices
    if (slug === 'c/online-puja-services') {
      for (const p of CURATED_PUJAS) {
        pushRow(rows, seen, {
          section,
          pathLabels: [section],
          slug: p.slug,
          listing: { label: p.name, name: p.name },
        })
      }
      continue
    }

    const page = loadPage(slug)
    if (!page) continue

    for (const child of childrenOf(page, slug, mainprodtype)) {
      const childSlug = slugOf(child)
      if (!childSlug) continue
      if (childSlug.startsWith('buy/')) {
        pushRow(rows, seen, {
          section,
          pathLabels: [...pathLabels, labelOf(child)],
          slug: childSlug,
          listing: child,
        })
      } else {
        queue.push({
          slug: childSlug,
          pathLabels: [...pathLabels, labelOf(child) || childSlug],
        })
      }
    }

    for (const prod of productsOf(page, slug, mainprodtype)) {
      pushRow(rows, seen, {
        section,
        pathLabels,
        slug: slugOf(prod),
        listing: prod,
      })
    }
  }
}

function sheetFromRows(rows) {
  const sheet = XLSX.utils.json_to_sheet(rows)
  const keys = rows[0] ? Object.keys(rows[0]) : []
  sheet['!cols'] = keys.map((k) => {
    if (k === 'URL' || k === 'Slug' || k === 'Category Path') return { wch: 52 }
    if (k === 'Product Name' || k === 'Sub Category') return { wch: 40 }
    if (k === 'Price (INR)' || k === 'Courier') return { wch: 14 }
    return { wch: 16 }
  })
  return sheet
}

function summaryRows(allRows) {
  const byMain = new Map()
  for (const row of allRows) {
    const key = row['Main Category'] || 'Other'
    if (!byMain.has(key)) byMain.set(key, { count: 0, priced: 0, prices: [] })
    const b = byMain.get(key)
    b.count += 1
    const n = Number(row['Price (INR)'])
    if (Number.isFinite(n) && n > 0) {
      b.priced += 1
      b.prices.push(n)
    }
  }

  const out = [{
    'Main Category': 'ALL',
    Products: allRows.length,
    'With Price': allRows.filter((r) => Number(r['Price (INR)']) > 0).length,
    'Lowest (INR)': '',
    'Highest (INR)': '',
  }]
  const allPrices = allRows.map((r) => Number(r['Price (INR)'])).filter((n) => Number.isFinite(n) && n > 0)
  if (allPrices.length) {
    out[0]['Lowest (INR)'] = Math.min(...allPrices)
    out[0]['Highest (INR)'] = Math.max(...allPrices)
  }

  for (const [main, b] of byMain) {
    out.push({
      'Main Category': main,
      Products: b.count,
      'With Price': b.priced,
      'Lowest (INR)': b.prices.length ? Math.min(...b.prices) : '',
      'Highest (INR)': b.prices.length ? Math.max(...b.prices) : '',
    })
  }
  return out
}

const allRows = []
const seen = new Set()

for (const section of MAIN_SECTIONS) {
  const before = allRows.length
  walkSection(section, allRows, seen)
  console.log(`${section.section}: +${allRows.length - before}`)
}

allRows.sort((a, b) => {
  const c1 = String(a['Main Category']).localeCompare(String(b['Main Category']))
  if (c1) return c1
  const c2 = String(a['Sub Category']).localeCompare(String(b['Sub Category']))
  if (c2) return c2
  return String(a['Product Name']).localeCompare(String(b['Product Name']))
})

const wb = XLSX.utils.book_new()
XLSX.utils.book_append_sheet(wb, sheetFromRows(summaryRows(allRows)), 'Summary')
XLSX.utils.book_append_sheet(wb, sheetFromRows(allRows), 'All Products')
for (const section of MAIN_SECTIONS) {
  const rows = allRows.filter((r) => r['Main Category'] === section.section)
  XLSX.utils.book_append_sheet(wb, sheetFromRows(rows), section.sheet)
}

XLSX.writeFile(wb, outFile)
console.log('\nExcel ready:')
console.log(outFile)
console.log(`Products: ${allRows.length}`)
console.log(`With price: ${allRows.filter((r) => Number(r['Price (INR)']) > 0).length}`)
