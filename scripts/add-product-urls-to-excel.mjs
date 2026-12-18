/**
 * Insert URL column before Price (INR) in the pricing workbook.
 *
 *   node scripts/add-product-urls-to-excel.mjs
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
  BRACELET_RUDRAKSHA_FIXED_PRICES,
  JAVA_RUDRAKSHA_FIXED_PRICES,
  MALA_RUDRAKSHA_FIXED_PRICES,
  NEPAL_RUDRAKSHA_FIXED_PRICES,
  RUDRAKSHA_REGULAR_BY_CATEGORY,
  RUDRAKSHA_REGULAR_BY_PRODUCT,
  RUDRAKSHA_REGULAR_PARENT_SLUGS,
  mapRudrakshaChildrenToRegular,
} from '../src/data/rudrakshaRegular.js'
import { IDOL_FIXED_PRICES } from '../src/data/idolFixedPrices.js'
import { YANTRA_FIXED_PRICES } from '../src/data/yantraFixedPrices.js'
import { GEMSTONE_FIXED_PRICES } from '../src/data/gemstoneFixedPrices.js'
import { CURATED_PUJAS } from '../src/data/curatedPujas.js'
import { mapGemstoneChildrenToBuy } from '../src/data/gemstoneBuy.js'

const require = createRequire(import.meta.url)
const XLSX = require('xlsx')

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const root = path.resolve(__dirname, '..')
const pagesDir = path.join(root, 'public', 'data', 'pages')
const detailsDir = path.join(root, 'public', 'data', 'product-details')
const SITE_BASE = String(process.env.SITE_URL || 'https://gems-jewels.net').replace(/\/$/, '')

const FILES = [
  path.join(root, 'Website-Products-Categories-Prices-2026-12-15.xlsx'),
  path.join(root, 'GemsJewelsPrices.xlsx'),
]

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
  return loadJson(path.join(pagesDir, `${String(slug).replace(/[\\/]+/g, '__')}.json`))
}

function productName(slug, listing) {
  const clean = String(slug || '').replace(/^\//, '')
  const detail = loadJson(path.join(detailsDir, `${clean.replace(/[\\/]+/g, '__')}.json`))
  return (
    labelOf(listing)
    || detail?.raw?.product_name
    || detail?.raw?.mainheadingtext
    || clean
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

function norm(s) {
  return String(s || '')
    .toLowerCase()
    .replace(/&amp;/g, 'and')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim()
}

function productUrl(slug = '') {
  const clean = String(slug || '').replace(/^\//, '').trim()
  if (!clean) return ''
  return `${SITE_BASE}/${clean}`
}

const byName = new Map()
const byNorm = new Map()

function remember(name, slug) {
  const clean = String(slug || '').replace(/^\//, '').trim()
  const label = String(name || '').trim()
  if (!clean.startsWith('buy/') || !label) return
  if (HIDDEN_IDOL_PRODUCT_SLUGS.has(clean)) return
  byName.set(label, clean)
  byNorm.set(norm(label), clean)
}

function rememberSlug(slug, listing) {
  const clean = String(slug || '').replace(/^\//, '').trim()
  if (!clean.startsWith('buy/')) return
  remember(productName(clean, listing), clean)
}

for (const meta of Object.values(RUDRAKSHA_REGULAR_BY_CATEGORY || {})) {
  remember(meta.productLabel, meta.productSlug)
  remember(meta.productName, meta.productSlug)
  remember(meta.categoryLabel, meta.productSlug)
}
for (const [slug, meta] of Object.entries(RUDRAKSHA_REGULAR_BY_PRODUCT || {})) {
  remember(meta.productLabel, meta.productSlug || slug)
  remember(meta.productName, meta.productSlug || slug)
}
for (const map of [
  NEPAL_RUDRAKSHA_FIXED_PRICES,
  JAVA_RUDRAKSHA_FIXED_PRICES,
  BRACELET_RUDRAKSHA_FIXED_PRICES,
  MALA_RUDRAKSHA_FIXED_PRICES,
  IDOL_FIXED_PRICES,
  YANTRA_FIXED_PRICES,
  GEMSTONE_FIXED_PRICES,
]) {
  for (const slug of Object.keys(map || {})) rememberSlug(slug)
}
for (const p of CURATED_PUJAS || []) {
  remember(p.name, p.slug)
  rememberSlug(p.slug, { label: p.name, name: p.name })
}

const SECTIONS = [
  { rootSlug: 'c/rudraksha', mainprodtype: 3 },
  { rootSlug: 'c/ratna-vedic-gemstones', mainprodtype: 2 },
  { rootSlug: 'c/yantras-and-mahayantras', mainprodtype: 4 },
  { rootSlug: 'c/god-and-goddess-idols', mainprodtype: 5 },
]

for (const { rootSlug, mainprodtype } of SECTIONS) {
  const queue = [rootSlug]
  const visited = new Set()
  while (queue.length) {
    const slug = queue.shift()
    if (!slug || visited.has(slug)) continue
    visited.add(slug)

    if (RUDRAKSHA_REGULAR_PARENT_SLUGS.has(slug)) {
      const page = loadPage(slug)
      for (const child of childrenOf(page, slug, mainprodtype)) {
        rememberSlug(slugOf(child), child)
      }
      continue
    }
    if (RUDRAKSHA_REGULAR_BY_CATEGORY[slug]) {
      const hit = RUDRAKSHA_REGULAR_BY_CATEGORY[slug]
      remember(hit.productLabel || hit.productName, hit.productSlug)
      continue
    }
    if (slug === 'c/online-puja-services') continue

    const page = loadPage(slug)
    if (!page) continue
    for (const child of childrenOf(page, slug, mainprodtype)) {
      const childSlug = slugOf(child)
      if (!childSlug) continue
      if (childSlug.startsWith('buy/')) rememberSlug(childSlug, child)
      else queue.push(childSlug)
    }
    for (const prod of productsOf(page, slug, mainprodtype)) {
      rememberSlug(slugOf(prod), prod)
    }
  }
}

function resolveSlug(productNameValue) {
  const raw = String(productNameValue || '').trim()
  if (!raw) return ''
  return byName.get(raw) || byNorm.get(norm(raw)) || ''
}

function sheetFromRows(rows) {
  const sheet = XLSX.utils.json_to_sheet(rows)
  const keys = rows[0] ? Object.keys(rows[0]) : []
  sheet['!cols'] = keys.map((k) => {
    if (k === 'URL' || k === 'Category Path') return { wch: 56 }
    if (k === 'Product Name' || k === 'Sub Category') return { wch: 40 }
    if (k === 'Price (INR)' || k === 'Courier' || k === 'UDP UP' || k === 'final price') return { wch: 14 }
    return { wch: 16 }
  })
  return sheet
}

function withUrlColumn(row) {
  const slug = resolveSlug(row['Product Name'])
  const url = productUrl(slug)
  const next = {}
  for (const [key, value] of Object.entries(row)) {
    if (key === 'Price (INR)') {
      next.URL = url
    }
    if (key === 'URL') continue
    next[key] = value
  }
  if (!('URL' in next)) next.URL = url
  return next
}

for (const file of FILES) {
  if (!fs.existsSync(file)) {
    console.log('Skip missing', path.basename(file))
    continue
  }
  try {
    fs.accessSync(file, fs.constants.W_OK)
  } catch {
    console.error('File is locked (close Excel):', path.basename(file))
    continue
  }

  const wb = XLSX.readFile(file)
  let matched = 0
  let missing = 0
  const missingNames = []

  for (const name of wb.SheetNames) {
    const rows = XLSX.utils.sheet_to_json(wb.Sheets[name], { defval: '' })
    const nextRows = rows.map((row) => {
      const updated = withUrlColumn(row)
      if (updated.URL) matched += 1
      else {
        missing += 1
        if (missingNames.length < 12) missingNames.push(`${name}: ${row['Product Name']}`)
      }
      return updated
    })
    wb.Sheets[name] = sheetFromRows(nextRows)
  }

  XLSX.writeFile(wb, file)
  console.log(`Updated ${path.basename(file)} — URLs matched ${matched}, missing ${missing}`)
  if (missingNames.length) {
    console.log('  Missing samples:')
    for (const line of missingNames) console.log('   -', line)
  }
}
