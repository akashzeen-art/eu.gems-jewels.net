/**
 * How many buy/ products survive live catalogue filters (closer to what users see).
 */
import fs from 'node:fs'
import path from 'node:path'
import { pathToFileURL } from 'node:url'

const root = process.cwd()
const pagesDir = path.join(root, 'public/data/pages')
const detailsDir = path.join(root, 'public/data/product-details')

const {
  filterCatalogProducts,
  filterCatalogChildren,
} = await import(pathToFileURL(path.join(root, 'src/data/catalogFilters.js')).href)

const { CURATED_PUJAS, isLegacyPujaCategorySlug } = await import(
  pathToFileURL(path.join(root, 'src/data/curatedPujas.js')).href
)

function norm(s) {
  return String(s || '').replace(/^\//, '').replace(/\/$/, '')
}
function addBuy(set, raw) {
  const s = norm(raw)
  if (s.startsWith('buy/')) set.add(s)
}

const visible = new Set()
for (const p of CURATED_PUJAS) addBuy(visible, p.slug)

// Nav buy links
const catText = fs.readFileSync(path.join(root, 'src/data/categories.js'), 'utf8')
for (const m of catText.matchAll(/to:\s*['`](\/buy\/[^'`]+)['`]/g)) addBuy(visible, m[1])

let pagesScanned = 0
let pagesSkippedLegacyPuja = 0
for (const f of fs.readdirSync(pagesDir)) {
  if (!f.endsWith('.json')) continue
  const slug = f.replace(/\.json$/, '').replace(/__/g, '/')
  if (isLegacyPujaCategorySlug(slug)) {
    pagesSkippedLegacyPuja++
    continue
  }
  pagesScanned++
  const j = JSON.parse(fs.readFileSync(path.join(pagesDir, f), 'utf8'))
  const mainprodtype = Number(j.page?.mainprodtype || j.category?.mainprodtype || 5)
  const products = filterCatalogProducts(j.page?.products || [], slug, mainprodtype)
  const children = filterCatalogChildren(
    [...(j.page?.children || []), ...(j.category?.children || [])],
    slug,
    mainprodtype,
  )
  for (const p of products) addBuy(visible, p.slug || p.slug_value || p.to)
  for (const c of children) addBuy(visible, c.slug || c.slug_value || c.to)
}

const onDisk = new Set(
  fs.readdirSync(detailsDir)
    .filter((f) => f.endsWith('.json'))
    .map((f) => f.replace(/\.json$/, '').replace(/__/g, '/')),
)

const visibleWithFile = [...visible].filter((s) => onDisk.has(s))
const visibleMissing = [...visible].filter((s) => !onDisk.has(s))
const diskNotVisible = [...onDisk].filter((s) => !visible.has(s))

let visibleBytes = 0
let hiddenBytes = 0
for (const s of visibleWithFile) {
  visibleBytes += fs.statSync(path.join(detailsDir, `${s.replace(/[\\/]+/g, '__')}.json`)).size
}
for (const s of diskNotVisible) {
  hiddenBytes += fs.statSync(path.join(detailsDir, `${s.replace(/[\\/]+/g, '__')}.json`)).size
}

console.log(JSON.stringify({
  pagesScanned,
  pagesSkippedLegacyPuja,
  visibleBuyProductsAfterFilters: visible.size,
  visibleWithDetailFile: visibleWithFile.length,
  visibleMissingDetailFile: visibleMissing.length,
  detailFilesNotInVisibleCatalogue: diskNotVisible.length,
  visibleMb: Number((visibleBytes / 1048576).toFixed(1)),
  notVisibleMb: Number((hiddenBytes / 1048576).toFixed(1)),
  notVisibleSharePct: Math.round((diskNotVisible.length / onDisk.size) * 100),
}, null, 2))
