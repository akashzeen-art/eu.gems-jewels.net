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

let rudraksha = 0
const byPage = { nepalPages: new Set(), javaPages: new Set(), malaPages: new Set(), braceletPages: new Set() }

// Products appearing on rudraksha category pages (mainprodtype 3 pages)
for (const f of fs.readdirSync(pagesDir)) {
  if (!f.endsWith('.json')) continue
  const slug = f.replace(/\.json$/, '').replace(/__/g, '/')
  const j = JSON.parse(fs.readFileSync(path.join(pagesDir, f), 'utf8'))
  const mt = Number(j.page?.mainprodtype || j.category?.mainprodtype || 5)
  if (mt !== 3) continue
  const products = filterCatalogProducts(j.page?.products || [], slug, mt)
  for (const p of products) {
    const s = String(p.slug || p.slug_value || p.to || '').replace(/^\//, '')
    if (!s.startsWith('buy/')) continue
    if (/bracelet/i.test(slug) || /bracelet/i.test(s)) byPage.braceletPages.add(s)
    else if (/mala|kantha/i.test(slug) || /mala|kantha/i.test(s)) byPage.malaPages.add(s)
    else if (/java|indonesia/i.test(slug) || /java|indonesia/i.test(s)) byPage.javaPages.add(s)
    else byPage.nepalPages.add(s)
  }
}

const allFromRudrakshaPages = new Set([
  ...byPage.nepalPages,
  ...byPage.javaPages,
  ...byPage.malaPages,
  ...byPage.braceletPages,
])

let withFile = 0
for (const s of allFromRudrakshaPages) {
  const file = path.join(detailsDir, `${s.replace(/[\\/]+/g, '__')}.json`)
  if (fs.existsSync(file)) withFile++
}

// Strict: detail files kept that declare mainprodtype 3
let mt3 = 0
for (const f of fs.readdirSync(detailsDir)) {
  if (!f.endsWith('.json')) continue
  const slug = f.replace(/\.json$/, '').replace(/__/g, '/')
  if (!visible.has(slug)) continue
  try {
    const j = JSON.parse(fs.readFileSync(path.join(detailsDir, f), 'utf8'))
    if (Number(j.info?.mainprodtype || j.raw?.mainprodtype) === 3) mt3++
  } catch { /* ignore */ }
}

console.log(JSON.stringify({
  onRudrakshaCategoryListings: allFromRudrakshaPages.size,
  thoseWithDetailFile: withFile,
  detailFilesMarkedRudrakshaMainType3: mt3,
  splitOnListings: {
    nepalFamily: byPage.nepalPages.size,
    javaFamily: byPage.javaPages.size,
    malasKanthas: byPage.malaPages.size,
    bracelets: byPage.braceletPages.size,
  },
  navFeaturedBuyLinks: 60,
}, null, 2))
