/**
 * Export Nepal / Java Rudraksha "Regular" product details to
 * public/data/product-details so the static fallback (Vercel, or dev without
 * `npm run api`) can open them.
 *
 * Usage: start `npm run api`, then `node scripts/export-rudraksha-regular-details.mjs`
 */
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import map from '../src/data/rudrakshaRegularMap.js'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const root = path.resolve(__dirname, '..')
const DETAILS_DIR = path.join(root, 'public', 'data', 'product-details')
const API = process.env.API_URL || 'http://localhost:4000'

const safe = (slug) => String(slug).replace(/^\//, '').replace(/[\\/]+/g, '__')

const slugs = new Set()
for (const entry of Object.values(map.byCategory || {})) {
  if (entry?.productSlug) slugs.add(entry.productSlug)
}
for (const entry of Object.values(map.byProduct || {})) {
  if (entry?.productSlug) slugs.add(entry.productSlug)
}

fs.mkdirSync(DETAILS_DIR, { recursive: true })

let written = 0
let skipped = 0
const failed = []

for (const slug of slugs) {
  const dest = path.join(DETAILS_DIR, `${safe(slug)}.json`)
  if (fs.existsSync(dest)) {
    skipped++
    continue
  }
  try {
    const res = await fetch(`${API}/product?slug=${encodeURIComponent(slug)}`)
    const json = await res.json()
    const data = json?.data
    if (!res.ok || !data?.raw) throw new Error(json?.msg || `HTTP ${res.status}`)
    const payload = {
      info: data.info || { level: 4, mainprodtype: 3, slug_value: slug, product_list: false },
      raw: data.raw,
      fetchedAt: new Date().toISOString(),
    }
    fs.writeFileSync(dest, JSON.stringify(payload))
    written++
    console.log('wrote', slug)
  } catch (err) {
    failed.push({ slug, err: err.message })
    console.warn('FAILED', slug, err.message)
  }
}

console.log(`done: ${written} written, ${skipped} already present, ${failed.length} failed`)
if (failed.length) process.exitCode = 1
