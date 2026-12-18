/**
 * Create minimal product-details shards for live products that are listed
 * but missing a detail file (avoids "Product not found").
 *
 *   node scripts/backfill-missing-live-details.mjs
 */
import fs from 'node:fs'
import path from 'node:path'
import { pathToFileURL } from 'node:url'
import { execFileSync } from 'node:child_process'

const root = process.cwd()
const detailsDir = path.join(root, 'public/data/product-details')
const pagesDir = path.join(root, 'public/data/pages')
const archivePath = path.join(root, 'public/data/product-details.tar.gz')

const { LIVE_SEARCH_SLUGS } = await import(
  pathToFileURL(path.join(root, 'src/data/liveSearchAllowlist.js')).href
)
const { YANTRA_PRODUCT_IMAGES } = await import(
  pathToFileURL(path.join(root, 'src/data/yantraProductImages.js')).href
)
const { IDOL_PRODUCT_IMAGES } = await import(
  pathToFileURL(path.join(root, 'src/data/idolProductImages.js')).href
)
const { CURATED_PUJA_BY_SLUG } = await import(
  pathToFileURL(path.join(root, 'src/data/curatedPujas.js')).href
)

function detailPath(slug) {
  return path.join(detailsDir, `${slug.replace(/[\\/]+/g, '__')}.json`)
}

function loadJson(file) {
  return JSON.parse(fs.readFileSync(file, 'utf8'))
}

function findListing(slug) {
  for (const f of fs.readdirSync(pagesDir)) {
    if (!f.endsWith('.json')) continue
    const j = loadJson(path.join(pagesDir, f))
    const products = j.page?.products || []
    const hit = products.find((p) => String(p.slug || p.to || '').replace(/^\//, '') === slug)
    if (hit) {
      return {
        pageSlug: f.replace(/\.json$/, '').replace(/__/g, '/'),
        product: hit,
        mainprodtype: Number(j.page?.mainprodtype || j.category?.mainprodtype || 0),
      }
    }
  }
  return null
}

function pickTemplate(slug, mainprodtype) {
  const files = fs.readdirSync(detailsDir).filter((f) => f.endsWith('.json'))
  if (/yantra/i.test(slug) || mainprodtype === 4) {
    const prefer = /siddh|meru|maha-siddh/i.test(slug)
      ? files.find((f) => f.includes('siddh-meru'))
      : files.find((f) => f.includes('yantra') && !f.includes('siddh-meru') && !f.includes('silver'))
    if (prefer) return loadJson(path.join(detailsDir, prefer))
  }
  if (/idol|murti|statue|hanuman/i.test(slug) || mainprodtype === 5) {
    const prefer = files.find((f) => f.includes('hanuman') || f.includes('idol') || f.includes('murti'))
    if (prefer) return loadJson(path.join(detailsDir, prefer))
  }
  if (/puja/i.test(slug) || mainprodtype === 1) {
    const prefer = files.find((f) => f.includes('puja'))
    if (prefer) return loadJson(path.join(detailsDir, prefer))
  }
  return loadJson(path.join(detailsDir, files[0]))
}

function localImage(slug) {
  return (
    YANTRA_PRODUCT_IMAGES[slug] ||
    IDOL_PRODUCT_IMAGES[slug] ||
    CURATED_PUJA_BY_SLUG[slug]?.img ||
    null
  )
}

const missing = [...LIVE_SEARCH_SLUGS].filter((slug) => !fs.existsSync(detailPath(slug)))
console.log('Missing live details:', missing.length, missing)

for (const slug of missing) {
  const listing = findListing(slug)
  const curated = CURATED_PUJA_BY_SLUG[slug]
  const mt = Number(listing?.mainprodtype || (curated ? 1 : /yantra/i.test(slug) ? 4 : /idol|murti|hanuman/i.test(slug) ? 5 : 0))
  const template = pickTemplate(slug, mt)
  const name =
    curated?.name ||
    listing?.product?.name ||
    listing?.product?.label ||
    slug.split('/').pop().replace(/-/g, ' ')
  const img = localImage(slug) || listing?.product?.img || listing?.product?.image || template.raw?.image_url?.[0]?.path
  const code = listing?.product?.code || listing?.product?.sku || listing?.product?.product_code || ''
  const price = listing?.product?.price || listing?.product?.display_price || listing?.product?.selling_price || ''

  const raw = structuredClone(template.raw || {})
  raw.slug_value = slug
  raw.name = name
  raw.product_name = name
  raw.mainheadingtext = name
  raw.mainprodtype = mt || raw.mainprodtype
  raw.level = 4
  if (code) {
    raw.product_code = code
    raw.yantracode = code
  }
  if (price !== '' && price != null) {
    raw.display_price = String(price)
    raw.selling_price = String(price)
  }
  raw.meta_title = `${name} | Gems & Jewels`
  raw.meta_description = `Buy ${name} online from Gems & Jewels.`
  if (img) {
    raw.image_url = [{ path: img, img_alt_text: name, alt_text: name }]
  }
  // Keep 6x6 yantra variant shape if present; strip unrelated related_products
  raw.related_products = []
  if (Array.isArray(raw.product_variant_data)) {
    for (const v of raw.product_variant_data) {
      v.variant_name = `${name}-6" x 6"`
      if (img) {
        v.image_url = [{ path: img, img_alt_text: name }]
      }
      if (price !== '' && price != null) {
        v.display_price = Number(price) || v.display_price
        v.selling_price = Number(price) || v.selling_price
      }
    }
  }

  const out = {
    info: {
      level: 4,
      mainprodtype: mt || Number(template.info?.mainprodtype || 4),
      slug_value: slug,
      product_list: false,
    },
    raw,
    fetchedAt: new Date().toISOString(),
    synthesized: true,
  }

  fs.writeFileSync(detailPath(slug), JSON.stringify(out))
  console.log('Wrote', slug)
}

if (fs.existsSync(archivePath)) fs.unlinkSync(archivePath)
execFileSync('tar', ['-czf', archivePath, '-C', path.join(root, 'public/data'), 'product-details'], {
  stdio: 'inherit',
})
const after = fs.readdirSync(detailsDir).filter((f) => f.endsWith('.json')).length
console.log(`Archive rebuilt. Details: ${after}. Size MB: ${(fs.statSync(archivePath).size / 1048576).toFixed(2)}`)
