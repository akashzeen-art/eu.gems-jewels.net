import fs from 'node:fs'
import path from 'node:path'
import { pathToFileURL } from 'node:url'

const root = process.cwd()
const details = path.join(root, 'public/data/product-details')
const pages = path.join(root, 'public/data/pages')
const { filterCatalogProducts } = await import(
  pathToFileURL(path.join(root, 'src/data/catalogFilters.js')).href
)
const { LIVE_SEARCH_SLUGS } = await import(
  pathToFileURL(path.join(root, 'src/data/liveSearchAllowlist.js')).href
)
const { YANTRA_PRODUCT_IMAGES } = await import(
  pathToFileURL(path.join(root, 'src/data/yantraProductImages.js')).href
)

function load(slug) {
  const f = path.join(pages, `${slug.replace(/[\\/]+/g, '__')}.json`)
  return fs.existsSync(f) ? JSON.parse(fs.readFileSync(f, 'utf8')) : null
}

function products(slug) {
  const j = load(slug)
  if (!j) return []
  return filterCatalogProducts(
    j.page?.products || [],
    slug,
    Number(j.page?.mainprodtype || 4),
  )
}

const detailCount = fs.existsSync(details)
  ? fs.readdirSync(details).filter((f) => f.endsWith('.json')).length
  : 0
console.log({ detailCount, archive: fs.existsSync(path.join(root, 'public/data/product-details.tar.gz')) })

for (const h of ['p/yantras', 'p/siddh-meru-yantras', 'k/silver-yantra']) {
  const ps = products(h)
  console.log('\n' + h, 'shown', ps.length)
  for (const p of ps) {
    const s = String(p.slug || p.to || '').replace(/^\//, '')
    const detail = path.join(details, `${s.replace(/[\\/]+/g, '__')}.json`)
    const row = {
      hasDetail: fs.existsSync(detail),
      inLive: LIVE_SEARCH_SLUGS.has(s),
      inMap: Boolean(YANTRA_PRODUCT_IMAGES[s]),
    }
    if (!row.hasDetail || !row.inLive) console.log(' BAD', s, row)
  }
}

const yantraLive = [...LIVE_SEARCH_SLUGS].filter((s) => /yantra/i.test(s))
const missing = yantraLive.filter(
  (s) => !fs.existsSync(path.join(details, `${s.replace(/[\\/]+/g, '__')}.json`)),
)
console.log('\nlive yantra', yantraLive.length, 'missingDetail', missing.length)
missing.forEach((s) => console.log(' missing', s))
