/**
 * Build static product-detail JSON for the curated pujas (src/data/curatedPujas.js)
 * and src/data/curatedPujasPricing.json (listing price labels).
 *
 * Requires the local catalogue API (`npm run api`, http://localhost:4000).
 *   node scripts/build-curated-pujas.mjs
 *
 * - `source`   : real catalogue puja → its price tiers / copy are reused.
 * - `fallback` : no real product exists → price tiers are borrowed from the
 *                closest real puja and the copy is generic. Edit afterwards.
 */
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { CURATED_PUJAS, PUJA_PRICE_OVERRIDES } from '../src/data/curatedPujas.js'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const detailsDir = path.resolve(__dirname, '../public/data/product-details')
const pricingFile = path.resolve(__dirname, '../src/data/curatedPujasPricing.json')
const API = process.env.CATALOG_API || 'http://localhost:4000'

const fileFor = (slug) => path.join(detailsDir, `${slug.replace(/[\\/]+/g, '__')}.json`)
const cache = new Map()

async function fetchProduct(slug) {
  if (cache.has(slug)) return cache.get(slug)
  const res = await fetch(`${API}/product?slug=${encodeURIComponent(slug)}`)
  if (!res.ok) throw new Error(`${slug} -> HTTP ${res.status}`)
  const json = await res.json()
  const data = json.data || json
  if (!data?.raw) throw new Error(`${slug} -> no raw data`)
  cache.set(slug, data)
  return data
}

const parseFirstPrice = (v) => {
  const n = Number(String(v ?? '').split(/[-–]/)[0].replace(/[^\d.]/g, ''))
  return Number.isFinite(n) ? n : 0
}
const priceLabelOf = (v) => {
  const parts = String(v ?? '').split(/\s*[-–]\s*/).map((s) => s.trim()).filter(Boolean)
  return [...new Set(parts)].join(' - ')
}

const genericCopy = (name) => ({
  short: `<p>${name} is performed by our experienced Vedic pandits with complete rituals, as per shastra.</p>`,
  long:
    `<p><strong>${name}</strong> is performed by our experienced Vedic pandits with complete ` +
    `rituals and mantra recitation, on your behalf, with your name and gotra in the sankalp.</p>` +
    `<p>After you place the order our team will contact you to confirm the date, muhurat and ` +
    `sankalp details. For any questions, please speak with Panditji or contact us.</p>`,
})

const pricing = {}
const failed = []
let written = 0

for (const p of CURATED_PUJAS) {
  try {
    const base = await fetchProduct(p.source || p.fallback)
    const raw = JSON.parse(JSON.stringify(base.raw))
    const generic = !p.source

    raw.product_name = p.name
    raw.mainheadingtext = p.name
    raw.product_code = `PUJA${String(p.n).padStart(2, '0')}`
    raw.image_url = [{ path: p.img, image: p.img, img_alt_text: p.name }]
    raw.meta_title = `${p.name} | Gems & Jewels`
    raw.meta_description = `Book ${p.name} online with Gems & Jewels. Performed by experienced Vedic pandits.`
    raw.header_tag = null
    raw.schema_tag = null
    raw.main_category_name = 'Pujas'
    raw.main_category_slug = 'pujas'
    for (const k of ['sub_category_name', 'sub_category_slug', 'first_level_name', 'first_level_slug',
      'second_level_name', 'second_level_slug', 'third_level_name', 'third_level_slug']) {
      if (k in raw) raw[k] = null
    }
    raw.related_products = []
    if (generic) {
      const c = genericCopy(p.name)
      raw.short_description = c.short
      raw.long_description = c.long
      raw.product_faqs = []
      raw.review_data = []
      raw.review_count = 0
      raw.overall_rating = 0
    }
    if (Array.isArray(raw.product_variant_data)) {
      raw.product_variant_data = raw.product_variant_data.map((v) => ({ ...v, image_url: [] }))
    }
    const fixed = PUJA_PRICE_OVERRIDES[p.slug]
    if (fixed) {
      raw.display_price = fixed
      raw.selling_price = fixed
      if (Array.isArray(raw.product_variant_data)) {
        raw.product_variant_data = raw.product_variant_data.map((v) => ({
          ...v,
          display_price: fixed,
          selling_price: fixed,
        }))
      }
    }

    const info = { level: 4, mainprodtype: 1, slug_value: p.slug, product_list: false }
    fs.writeFileSync(
      fileFor(p.slug),
      JSON.stringify({ info, raw, fetchedAt: new Date().toISOString() }),
    )
    pricing[p.slug] = {
      price: parseFirstPrice(raw.display_price ?? raw.selling_price),
      priceLabel: priceLabelOf(raw.display_price ?? raw.selling_price),
    }
    written++
    console.log(`ok  ${String(p.n).padStart(2)} ${p.slug}  [${p.source ? 'source' : 'fallback ' + p.fallback}]  ${pricing[p.slug].priceLabel}`)
  } catch (e) {
    failed.push(`${p.slug}: ${e.message}`)
    console.log(`ERR ${p.slug}: ${e.message}`)
  }
}

fs.writeFileSync(pricingFile, JSON.stringify(pricing, null, 2) + '\n')
console.log(`\nwrote ${written} product details, ${failed.length} failed`)
if (failed.length) process.exitCode = 1
