/**
 * Compare product-details shards vs what the live site can actually reach.
 */
import fs from 'node:fs'
import path from 'node:path'
import { pathToFileURL } from 'node:url'

const root = process.cwd()
const detailsDir = path.join(root, 'public/data/product-details')
const pagesDir = path.join(root, 'public/data/pages')

const { CURATED_PUJAS } = await import(
  pathToFileURL(path.join(root, 'src/data/curatedPujas.js')).href
)
const categories = await import(
  pathToFileURL(path.join(root, 'src/data/categories.js')).href
).catch(() => null)

function norm(s) {
  return String(s || '').replace(/^\//, '').replace(/\/$/, '')
}
function addBuy(set, raw) {
  const s = norm(raw)
  if (s.startsWith('buy/')) set.add(s)
}

const fromPages = new Set()
const fromNav = new Set()
const fromCurated = new Set()

for (const p of CURATED_PUJAS) addBuy(fromCurated, p.slug)

// Nav mega-menu (categories.js may fail under Node due to extensionless imports)
try {
  const { getAllSubcategoryRoutes } = await import(
    pathToFileURL(path.join(root, 'src/data/categories.js')).href
  )
  for (const r of getAllSubcategoryRoutes()) addBuy(fromNav, r.path)
} catch {
  // parse categories.js link targets loosely
  const text = fs.readFileSync(path.join(root, 'src/data/categories.js'), 'utf8')
  for (const m of text.matchAll(/to:\s*['`](\/buy\/[^'`]+)['`]/g)) addBuy(fromNav, m[1])
}

for (const f of fs.readdirSync(pagesDir)) {
  if (!f.endsWith('.json')) continue
  const j = JSON.parse(fs.readFileSync(path.join(pagesDir, f), 'utf8'))
  for (const p of j.page?.products || []) addBuy(fromPages, p.slug || p.slug_value || p.to)
  for (const c of [...(j.page?.children || []), ...(j.category?.children || [])]) {
    addBuy(fromPages, c.slug || c.slug_value || c.to)
  }
}

const allOnDisk = new Set(
  fs.readdirSync(detailsDir)
    .filter((f) => f.endsWith('.json'))
    .map((f) => f.replace(/\.json$/, '').replace(/__/g, '/')),
)

const reachable = new Set([...fromPages, ...fromNav, ...fromCurated])
const usedAndPresent = [...reachable].filter((s) => allOnDisk.has(s))
const reachableMissing = [...reachable].filter((s) => !allOnDisk.has(s))
const unusedOnDisk = [...allOnDisk].filter((s) => !reachable.has(s))

let usedBytes = 0
let unusedBytes = 0
for (const s of usedAndPresent) {
  usedBytes += fs.statSync(path.join(detailsDir, `${s.replace(/[\\/]+/g, '__')}.json`)).size
}
for (const s of unusedOnDisk) {
  unusedBytes += fs.statSync(path.join(detailsDir, `${s.replace(/[\\/]+/g, '__')}.json`)).size
}

console.log(JSON.stringify({
  productDetailsOnDisk: allOnDisk.size,
  linkedFromCategoryPages: fromPages.size,
  linkedFromNavMenu: fromNav.size,
  curatedPujas: fromCurated.size,
  uniqueReachableBuyLinks: reachable.size,
  reachableWithDetailFile: usedAndPresent.length,
  reachableMissingDetailFile: reachableMissing.length,
  detailFilesNotLinkedAnywhere: unusedOnDisk.length,
  usedMb: Number((usedBytes / 1048576).toFixed(1)),
  unusedMb: Number((unusedBytes / 1048576).toFixed(1)),
  unusedSharePct: Math.round((unusedOnDisk.length / allOnDisk.size) * 100),
  note: 'Reachable = products listed in page shards, nav buy links, or curated pujas. Search index / direct URL may still open others.',
}, null, 2))
