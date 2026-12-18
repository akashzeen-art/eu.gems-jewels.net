/**
 * Find images under public/ not referenced by the LIVE site.
 * Strict path matching (no basename false-positives).
 *
 *   node scripts/find-unused-images.mjs
 */
import fs from 'node:fs'
import path from 'node:path'
import { pathToFileURL } from 'node:url'

const root = process.cwd()
const publicDir = path.join(root, 'public')
const detailsDir = path.join(publicDir, 'data', 'product-details')
const pagesDir = path.join(publicDir, 'data', 'pages')
const IMG_EXT = new Set(['.png', '.jpg', '.jpeg', '.webp', '.gif', '.svg', '.ico'])

const { LIVE_SEARCH_SLUGS } = await import(
  pathToFileURL(path.join(root, 'src/data/liveSearchAllowlist.js')).href
)
const { filterCatalogProducts, filterCatalogChildren } = await import(
  pathToFileURL(path.join(root, 'src/data/catalogFilters.js')).href
)

function walkFiles(dir, out = []) {
  if (!fs.existsSync(dir)) return out
  for (const name of fs.readdirSync(dir)) {
    if (name === 'node_modules' || name === 'dist' || name === '.git') continue
    const p = path.join(dir, name)
    const st = fs.statSync(p)
    if (st.isDirectory()) walkFiles(p, out)
    else out.push(p)
  }
  return out
}

const usedPaths = new Set()

function normalizePath(s) {
  if (!s) return ''
  let t = String(s).replace(/\\/g, '/')
  try {
    t = decodeURIComponent(t)
  } catch {
    /* keep */
  }
  t = t.replace(/^\/+/, '').toLowerCase().split('?')[0].split('#')[0]
  if (t.startsWith('images/')) t = `image/${t.slice(7)}`
  return t
}

function addPath(s) {
  const t = normalizePath(s)
  if (!t) return
  if (!/^image\//.test(t) && !/\.(png|jpe?g|webp|gif|svg|ico)$/i.test(t)) return
  // Only keep public image paths (skip bare filenames / CDN hosts)
  if (t.includes('://')) return
  if (t.startsWith('image/') || t.startsWith('images/')) {
    usedPaths.add(t.startsWith('images/') ? `image/${t.slice(7)}` : t)
    try {
      usedPaths.add(decodeURIComponent(encodeURI(t.startsWith('images/') ? `image/${t.slice(7)}` : t)))
    } catch {
      /* ignore */
    }
  } else if (!t.includes('/')) {
    // root public assets only (favicon etc.)
    usedPaths.add(t)
  }
}

function harvestText(text) {
  if (!text) return
  const pathRe = /(?:\/)?(?:image|images)\/[^\s"'`)\]]+/gi
  let m
  while ((m = pathRe.exec(text))) addPath(m[0])
}

function harvestValue(v) {
  if (typeof v !== 'string') return
  if (/\/image|\/images\/|\.(png|jpe?g|webp|gif|svg)$/i.test(v)) addPath(v)
}

function harvestLiveProduct(obj) {
  if (!obj || typeof obj !== 'object') return
  const keys = ['img', 'image', 'thumbnail', 'thumb', 'bannerImage', 'banner', 'photo', 'src']
  for (const k of keys) harvestValue(obj[k])
  if (Array.isArray(obj.images)) obj.images.forEach(harvestValue)
  if (Array.isArray(obj.gallery)) {
    for (const g of obj.gallery) {
      if (typeof g === 'string') harvestValue(g)
      else if (g && typeof g === 'object') {
        harvestValue(g.src || g.url || g.img || g.image)
      }
    }
  }
}

function loadPage(slug) {
  const file = path.join(pagesDir, `${String(slug).replace(/[\\/]+/g, '__')}.json`)
  if (!fs.existsSync(file)) return null
  return JSON.parse(fs.readFileSync(file, 'utf8'))
}

// 1) Source code (nav banners, maps, CSS)
for (const f of walkFiles(path.join(root, 'src'))) {
  if (!/\.(js|jsx|ts|tsx|css|mjs|cjs|html|md)$/i.test(f)) continue
  harvestText(fs.readFileSync(f, 'utf8'))
}
for (const f of ['index.html']) {
  const p = path.join(root, f)
  if (fs.existsSync(p)) harvestText(fs.readFileSync(p, 'utf8'))
}

// 2) Live product-details only
for (const slug of LIVE_SEARCH_SLUGS) {
  const file = path.join(detailsDir, `${slug.replace(/[\\/]+/g, '__')}.json`)
  if (!fs.existsSync(file)) continue
  try {
    harvestLiveProduct(JSON.parse(fs.readFileSync(file, 'utf8')))
    const raw = JSON.parse(fs.readFileSync(file, 'utf8'))
    harvestLiveProduct(raw)
    harvestLiveProduct(raw.raw || {})
    harvestLiveProduct(raw.info || {})
    // galleries often nested
    const dig = (o, depth = 0) => {
      if (!o || typeof o !== 'object' || depth > 4) return
      if (Array.isArray(o)) {
        for (const v of o) {
          if (typeof v === 'string') harvestValue(v)
          else dig(v, depth + 1)
        }
        return
      }
      for (const [k, v] of Object.entries(o)) {
        if (typeof v === 'string' && /img|image|thumb|banner|photo|src|gallery|url/i.test(k)) {
          harvestValue(v)
        } else if (v && typeof v === 'object') dig(v, depth + 1)
      }
    }
    dig(raw)
  } catch {
    /* ignore */
  }
}

// 3) Live filtered products/children on hub pages (banners + shown cards only)
const hubPages = [
  ['c/yantras-and-mahayantras', 4],
  ['c/god-and-goddess-idols', 5],
  ['c/rudraksha', 3],
  ['p/yantras', 4],
  ['p/siddh-meru-yantras', 4],
  ['k/silver-yantra', 4],
  ['p/god-statues-and-idols', 5],
  ['p/bronze-idols-of-gods-and-goddesses', 5],
  ['p/silver-idols-gods-goddesses', 5],
  ['p/natural-jyotish-gemstones', 2],
  ['p/rudraksha-1-mukhi---21-mukhi', 3],
  ['p/rudraksha-1-mukhi-21-mukhi-java-indonesia', 3],
  ['p/rudraksha-kantha-rudraksha-mala', 3],
  ['p/rudraksha-bracelets', 3],
]

for (const [slug, fallbackType] of hubPages) {
  const j = loadPage(slug)
  if (!j) continue
  const mt = Number(j.page?.mainprodtype || j.category?.mainprodtype || fallbackType)
  harvestLiveProduct(j.page?.intro || {})
  harvestLiveProduct(j.category || {})
  const children = filterCatalogChildren(
    [...(j.page?.children || []), ...(j.category?.children || [])].map((c) => ({
      ...c,
      slug: String(c.slug || c.to || '').replace(/^\//, ''),
    })),
    slug,
    mt,
  )
  for (const c of children) harvestLiveProduct(c)
  const products = filterCatalogProducts(j.page?.products || [], slug, mt)
  for (const p of products) harvestLiveProduct(p)

  // Brass deity pages
  if (slug === 'p/god-statues-and-idols') {
    for (const c of children) {
      const childSlug = String(c.slug || '').replace(/^\//, '')
      const cj = loadPage(childSlug)
      if (!cj) continue
      const cmt = Number(cj.page?.mainprodtype || 5)
      for (const p of filterCatalogProducts(cj.page?.products || [], childSlug, cmt)) {
        harvestLiveProduct(p)
      }
    }
  }
}

const gemstoneSlugs = [
  'k/yellow-sapphire-stone', 'k/blue-sapphire-stone', 'k/diamond-stone', 'k/emerald-stone',
  'k/manik-ruby-stone', 'k/red-coral-italy-stone', 'k/hessonite-gomed-garnet-stone',
  'k/natural-basra-pearl-stone', 'k/cats-eye-kanak-kheth-stone', 'k/amethyst-stone',
  'k/opal-stone', 'k/yellow-citrine-stone', 'k/moon-stone', 'k/tiger-eye-stone',
  'k/red-garnet-stone', 'k/amber-stone', 'k/blue-jade-stone', 'k/green-jade-stone',
  'k/red-carnelian-stone', 'k/serpentine-stone', 'k/white-coral-stone', 'k/white-topaz-stone',
  'k/red-coral-japan-stone', 'k/black-cats-eye-ceylon-stone', 'k/cats-eye-india-stone',
  'k/pink-sapphire-stone', 'k/purple-sapphire-khooni-neelam',
]
for (const slug of gemstoneSlugs) {
  const j = loadPage(slug)
  if (!j) continue
  const mt = Number(j.page?.mainprodtype || 2)
  harvestLiveProduct(j.page?.intro || {})
  for (const p of filterCatalogProducts(j.page?.products || [], slug, mt)) harvestLiveProduct(p)
}

// Always keep brand assets
for (const k of ['favicon.svg', 'favicon.ico', 'gems-and-jewels-logo.png', 'image/gems-and-jewels-logo.png']) {
  addPath(k)
}

const allImages = walkFiles(publicDir).filter((f) => IMG_EXT.has(path.extname(f).toLowerCase()))
const unused = []
const used = []
let unusedBytes = 0
let usedBytes = 0

for (const img of allImages) {
  const rel = path.relative(publicDir, img).replace(/\\/g, '/')
  const relLower = rel.toLowerCase()
  let enc = relLower
  try {
    enc = encodeURI(rel).toLowerCase()
  } catch {
    /* ignore */
  }
  const hit = usedPaths.has(relLower) || usedPaths.has(enc) || usedPaths.has(normalizePath(rel))
  const size = fs.statSync(img).size
  if (hit) {
    used.push(rel)
    usedBytes += size
  } else {
    unused.push(rel)
    unusedBytes += size
  }
}

const groups = {}
for (const rel of unused) {
  const top = rel.split('/').slice(0, 3).join('/')
  groups[top] = (groups[top] || 0) + 1
}

console.log(JSON.stringify({
  total: allImages.length,
  used: used.length,
  unused: unused.length,
  usedMb: Number((usedBytes / 1048576).toFixed(1)),
  unusedMb: Number((unusedBytes / 1048576).toFixed(1)),
  usedPathTokens: usedPaths.size,
}, null, 2))
console.log('UNUSED_BY_FOLDER')
Object.entries(groups)
  .sort((a, b) => b[1] - a[1])
  .slice(0, 40)
  .forEach(([k, v]) => console.log(`${v}\t${k}`))

fs.writeFileSync(path.join(root, 'unused-images.json'), JSON.stringify(unused, null, 2))
console.log('WROTE unused-images.json')
