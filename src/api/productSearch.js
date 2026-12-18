/** Client-side product name search against a compact static index. */

import { isLiveSearchProduct } from '../data/liveSearchAllowlist.js'

let indexPromise = null
let indexCache = null

async function loadIndex() {
  if (indexCache) return indexCache
  if (!indexPromise) {
    indexPromise = fetch('/data/product-search-index.json', {
      headers: { Accept: 'application/json' },
    })
      .then(async (res) => {
        if (!res.ok) throw new Error('Search index unavailable')
        const text = await res.text()
        if (!text || text.trim().startsWith('<')) throw new Error('Search index unavailable')
        const data = JSON.parse(text)
        const rows = Array.isArray(data) ? data : []
        // Drop legacy rows still present in an old deployed index.
        indexCache = rows.filter((row) => isLiveSearchProduct(row?.s))
        return indexCache
      })
      .catch((err) => {
        indexPromise = null
        throw err
      })
  }
  return indexPromise
}

function normalize(q = '') {
  return String(q || '')
    .toLowerCase()
    .replace(/[^a-z0-9\s+.&'-]/gi, ' ')
    .replace(/\s+/g, ' ')
    .trim()
}

/**
 * Search products by name. Returns up to `limit` matches:
 * [{ name, slug, to }]
 */
export async function searchProductsByName(query = '', limit = 12) {
  const q = normalize(query)
  if (q.length < 2) return []

  const index = await loadIndex()
  const tokens = q.split(' ').filter(Boolean)
  const scored = []

  for (const row of index) {
    const name = String(row.n || '')
    const slug = String(row.s || '')
    if (!name || !slug) continue
    const hay = normalize(name)
    if (!hay) continue

    let score = 0
    if (hay === q) score = 100
    else if (hay.startsWith(q)) score = 80
    else if (hay.includes(q)) score = 60
    else if (tokens.every((t) => hay.includes(t))) score = 40
    else continue

    // Prefer shorter / earlier name matches slightly.
    score += Math.max(0, 20 - Math.min(20, name.length / 8))
    scored.push({ name, slug, to: `/${slug}`, score })
  }

  scored.sort((a, b) => b.score - a.score || a.name.localeCompare(b.name))
  return scored.slice(0, limit).map(({ name, slug, to }) => ({ name, slug, to }))
}
