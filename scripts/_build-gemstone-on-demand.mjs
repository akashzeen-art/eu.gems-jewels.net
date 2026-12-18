/**
 * For each Natural Loose gemstone stone page, pick the kept product with the
 * highest carat weight and write src/data/gemstoneOnDemand.js.
 */
import fs from 'node:fs'
import path from 'node:path'
import { pathToFileURL } from 'node:url'

const root = process.cwd()
const { GEMSTONE_STONE_KEPT_PRODUCT_CODES, filterGemstoneProducts } = await import(
  pathToFileURL(path.join(root, 'src/data/catalogFilters.js')).href
)

export function parseCaratWeight(...parts) {
  const text = parts.filter(Boolean).join(' ')
  if (!text) return 0

  // "10.32 Carats" / "10.32 Carat"
  let m = text.match(/(\d+(?:\.\d+)?)\s*carats?\b/i)
  if (m) return Number(m[1])

  // "71 Cents" (diamond) → carats
  m = text.match(/(\d+(?:\.\d+)?)\s*cents?\b/i)
  if (m) return Number(m[1]) / 100

  // slug: 10-32-carats / 10.32-carats / 3-to-4-carats (use high end)
  m = text.match(/(\d+)[-.](\d+)-carats?\b/i)
  if (m) return Number(`${m[1]}.${m[2]}`)
  m = text.match(/(\d+(?:\.\d+)?)-carats?\b/i)
  if (m) return Number(m[1])
  m = text.match(/(\d+(?:\.\d+)?)-to-(\d+(?:\.\d+)?)-carats?\b/i)
  if (m) return Math.max(Number(m[1]), Number(m[2]))

  return 0
}

function codeOf(p) {
  return String(p.sku || p.code || p.product_code || '').trim().toUpperCase()
}

function slugOf(p) {
  return String(p.slug_value || p.slug || p.to || '')
    .replace(/^\//, '')
    .trim()
}

const winners = []
for (const pageSlug of Object.keys(GEMSTONE_STONE_KEPT_PRODUCT_CODES)) {
  const file = path.join(root, 'public/data/pages', `${pageSlug.replace(/[\\/]+/g, '__')}.json`)
  if (!fs.existsSync(file)) {
    console.warn('missing page', pageSlug)
    continue
  }
  const data = JSON.parse(fs.readFileSync(file, 'utf8'))
  const products = filterGemstoneProducts(data.page?.products || [], pageSlug, 2)
  let best = null
  let bestCarat = -1
  for (const p of products) {
    const carat = parseCaratWeight(p.name, p.product_name, slugOf(p))
    if (carat > bestCarat) {
      bestCarat = carat
      best = p
    }
  }
  if (!best || bestCarat <= 0) {
    console.warn('no carat winner', pageSlug)
    continue
  }
  const slug = slugOf(best)
  winners.push({
    pageSlug,
    slug,
    code: codeOf(best),
    carat: bestCarat,
    name: best.name || best.product_name || slug,
  })
  console.log(`${pageSlug} → ${bestCarat} ct  ${slug}  (${codeOf(best)})`)
}

winners.sort((a, b) => a.pageSlug.localeCompare(b.pageSlug))

const out = `/** Auto-generated: highest-carat gemstone per stone → On Demand. */
/** Run: node scripts/_build-gemstone-on-demand.mjs */

export function parseCaratWeight(...parts) {
  const text = parts.filter(Boolean).join(' ')
  if (!text) return 0
  let m = text.match(/(\\d+(?:\\.\\d+)?)\\s*carats?\\b/i)
  if (m) return Number(m[1])
  m = text.match(/(\\d+(?:\\.\\d+)?)\\s*cents?\\b/i)
  if (m) return Number(m[1]) / 100
  m = text.match(/(\\d+)[-.](\\d+)-carats?\\b/i)
  if (m) return Number(\`\${m[1]}.\${m[2]}\`)
  m = text.match(/(\\d+(?:\\.\\d+)?)-carats?\\b/i)
  if (m) return Number(m[1])
  m = text.match(/(\\d+(?:\\.\\d+)?)-to-(\\d+(?:\\.\\d+)?)-carats?\\b/i)
  if (m) return Math.max(Number(m[1]), Number(m[2]))
  return 0
}

/** Product slugs (no leading slash) that should show "On Demand". */
export const ON_DEMAND_GEMSTONE_SLUGS = new Set([
${winners.map((w) => `  '${w.slug}', // ${w.pageSlug} · ${w.carat} ct`).join('\n')}
])

export function isGemstoneOnDemand(slug = '') {
  const key = String(slug || '').replace(/^\\//, '').trim()
  return ON_DEMAND_GEMSTONE_SLUGS.has(key)
}

/** Among a listing of gemstone products, flag the highest-carat row(s). */
export function markHighestCaratOnDemand(products = []) {
  if (!Array.isArray(products) || products.length === 0) return products || []
  let bestIdx = -1
  let bestCarat = -1
  products.forEach((p, i) => {
    const carat = parseCaratWeight(p.name, p.slug, p.to)
    if (carat > bestCarat) {
      bestCarat = carat
      bestIdx = i
    }
  })
  if (bestIdx < 0 || bestCarat <= 0) return products.map((p) => ({ ...p, onDemand: isGemstoneOnDemand(p.to || p.slug) }))
  return products.map((p, i) => {
    const slug = String(p.to || p.slug || '').replace(/^\\//, '')
    const onDemand = i === bestIdx || isGemstoneOnDemand(slug)
    return { ...p, onDemand }
  })
}
`

fs.writeFileSync(path.join(root, 'src/data/gemstoneOnDemand.js'), out)
console.log('\nwrote', winners.length, 'on-demand gemstones')
