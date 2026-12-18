/**
 * Rename:
 *   Daily Puja (1 Brahmin)  → Periodic Puja
 *   Daily Puja (2 Brahmins) → Periodic Puja
 */
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const root = path.join(__dirname, '..')
const pagesDir = path.join(root, 'public', 'data', 'pages')
const detailsDir = path.join(root, 'public', 'data', 'product-details')
const catalogPath = path.join(root, 'public', 'data', 'local-catalog.json')

const TARGET_SLUGS = new Set(['buy/daily-puja', 'buy/daily-puja-2-brahmins'])
const OLD_NAMES = new Set(['Daily Puja (1 Brahmin)', 'Daily Puja (2 Brahmins)'])
const NEW_NAME = 'Periodic Puja'

function itemSlug(p = {}) {
  return String(p.slug || p.to || '').replace(/^\//, '').trim()
}

function renameProduct(p) {
  let changed = false
  const slug = itemSlug(p)
  if (TARGET_SLUGS.has(slug) || OLD_NAMES.has(p.name) || OLD_NAMES.has(p.title) || OLD_NAMES.has(p.product_name)) {
    if (p.name !== NEW_NAME) { p.name = NEW_NAME; changed = true }
    if (p.title != null && p.title !== NEW_NAME) { p.title = NEW_NAME; changed = true }
    if (p.product_name != null && p.product_name !== NEW_NAME) { p.product_name = NEW_NAME; changed = true }
  }
  return changed
}

function renameList(list = []) {
  let n = 0
  for (const p of list || []) if (renameProduct(p)) n++
  return n
}

let pagesN = 0
for (const f of fs.readdirSync(pagesDir)) {
  if (!f.endsWith('.json')) continue
  const fp = path.join(pagesDir, f)
  const j = JSON.parse(fs.readFileSync(fp, 'utf8'))
  let changed = false
  const n = renameList(j.page?.products) + renameList(j.category?.products)
  for (const c of j.page?.children || []) {
    if (OLD_NAMES.has(c.label)) { c.label = NEW_NAME; changed = true }
  }
  if (n || changed) {
    pagesN += n + (changed ? 1 : 0)
    fs.writeFileSync(fp, JSON.stringify(j))
    console.log('page', f, '→', n)
  }
}

const cat = JSON.parse(fs.readFileSync(catalogPath, 'utf8'))
let catN = 0
for (const page of Object.values(cat.pages || {})) {
  catN += renameList(page.products)
  for (const c of page.children || []) {
    if (OLD_NAMES.has(c.label)) { c.label = NEW_NAME; catN++ }
  }
}
for (const list of Object.values(cat.listingProducts || {})) {
  catN += renameList(list)
}
for (const [slug, prod] of Object.entries(cat.products || {})) {
  const key = String(slug).replace(/^\//, '')
  if (TARGET_SLUGS.has(key) || OLD_NAMES.has(prod.name) || OLD_NAMES.has(prod.product_name)) {
    if (prod.name !== NEW_NAME) { prod.name = NEW_NAME; catN++ }
    if (prod.product_name != null) prod.product_name = NEW_NAME
    if (prod.info?.name) prod.info.name = NEW_NAME
    if (prod.info?.product_name) prod.info.product_name = NEW_NAME
  }
}
fs.writeFileSync(catalogPath, JSON.stringify(cat))
console.log('local-catalog', catN)

let detN = 0
for (const slug of TARGET_SLUGS) {
  const f = path.join(detailsDir, `${slug.replace(/[\\/]+/g, '__')}.json`)
  if (!fs.existsSync(f)) {
    console.log('missing detail', slug)
    continue
  }
  const d = JSON.parse(fs.readFileSync(f, 'utf8'))
  let ch = false
  if (d.info) {
    if (d.info.name !== NEW_NAME) { d.info.name = NEW_NAME; ch = true }
    if (d.info.product_name != null) d.info.product_name = NEW_NAME
  }
  if (d.raw) {
    if (d.raw.name != null) d.raw.name = NEW_NAME
    if (d.raw.product_name != null) d.raw.product_name = NEW_NAME
    ch = true
  }
  if (ch) {
    fs.writeFileSync(f, JSON.stringify(d))
    detN++
    console.log('detail', slug)
  }
}

console.log({ pagesN, catN, detN })
