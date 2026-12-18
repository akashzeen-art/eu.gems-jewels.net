/**
 * Map public/image/pujas/* onto visible puja categories + products by name/slug.
 */
import fs from 'node:fs'
import path from 'node:path'
import {
  HIDDEN_PUJA_CATEGORY_SLUGS,
  HIDDEN_PUJA_PRODUCT_SLUGS,
  COW_DONATION_KEEP_SLUGS,
  isHiddenPujaCategory,
  isHiddenPujaProduct,
} from '../src/data/pujaFilters.js'

const ROOT = process.cwd()
const IMG_DIR = path.join(ROOT, 'public', 'image', 'pujas')
const CATALOG = path.join(ROOT, 'public', 'data', 'local-catalog.json')
const PAGES_DIR = path.join(ROOT, 'public', 'data', 'pages')
const WEB_BASE = '/image/pujas'

function norm(s = '') {
  return String(s)
    .toLowerCase()
    .normalize('NFKD')
    .replace(/['’]/g, '')
    .replace(/&/g, ' and ')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
}

function stripExt(name) {
  return name.replace(/\.(jpe?g|png|webp|gif)$/i, '')
}

/** Remove leading index like 01- / 12- */
function stripIndex(stem) {
  return stem.replace(/^\d{1,3}-/, '')
}

function scoreMatch(a, b) {
  const x = norm(a)
  const y = norm(b)
  if (!x || !y) return 0
  if (x === y) return 100
  if (x.includes(y) || y.includes(x)) return 80
  const xs = new Set(x.split('-').filter(Boolean))
  const ys = y.split('-').filter(Boolean)
  let hit = 0
  for (const t of ys) if (xs.has(t)) hit += 1
  const ratio = hit / Math.max(ys.length, 1)
  return Math.round(ratio * 60)
}

const files = fs.readdirSync(IMG_DIR).filter(f => /\.(jpe?g|png|webp|gif)$/i.test(f))
const images = files.map(file => {
  const stem = stripExt(file)
  const bare = stripIndex(stem)
  return {
    file,
    stem: norm(stem),
    bare: norm(bare),
    url: `${WEB_BASE}/${encodeURIComponent(file).replace(/%2F/gi, '/')}`,
    // encodeURIComponent encodes spaces as %20 which is fine; keep readable path
    path: `${WEB_BASE}/${file}`,
  }
}).map(img => ({ ...img, url: img.path }))

const catalog = JSON.parse(fs.readFileSync(CATALOG, 'utf8'))

function walkVisible(slug, out = [], seen = new Set()) {
  if (!slug || seen.has(slug)) return out
  seen.add(slug)
  const page = catalog.pages[slug]
  if (!page) return out
  out.push(slug)
  for (const ch of page.children || []) {
    const s = String(ch.slug || ch.to || '').replace(/^\//, '')
    if (!s || isHiddenPujaCategory(ch) || HIDDEN_PUJA_CATEGORY_SLUGS.has(s)) continue
    walkVisible(s, out, seen)
  }
  return out
}

const visibleSlugs = walkVisible('c/online-puja-services')

/** Manual category banner overrides from named marketing assets */
const CATEGORY_MANUAL = {
  'c/online-puja-services': 'Devotional Hindu Puja Altar-7.png',
  'p/navgraha-dosh-nivaran-pujas': 'Navgraha Dosh Nivaran Pujas-2.png',
  'k/pujas-for-navgraha': 'Navgraha Puja and Dosh Nivaran Altar-1.png',
  'k/pujas-for-planetary-and-other-doshas': 'dosh-nivaran,yog-pujas.jpg',
  'p/hindu-puja-services': 'Shiva and Parvati Puja Altar-8.png',
  'p/purpose-wise-pujas': 'Purpose Wise Pujas Temple Offering-10.png',
  'k/daily-puja': 'Daily Puja Altar Tradition-11.png',
  'k/brahmin-bhoj-and-charity': 'Daan Seva_ Brahmin Bhoj-12.png',
  'p/cow-donation-charity': 'Devotional Cow Donation Ceremony-13.png',
  'k/special-celebration-pujas': 'Special_Celebration_Pujas.png',
  'k/daan-dakshina-and-pran-prathistha': 'Pran Prathistha Puja Ceremony-1.png',
  'k/pujas-for-festivals': 'Festival Puja Altar Glow-2.png',
}

/** Slug fragment aliases when filename ≠ catalog slug */
const ALIASES = {
  'pujas-for-wealth-and-prosperity': 'k/pujas-for-wealth-and-success',
  'pujas-for-good-health': 'k/pujas-for-health-protection',
  'pujas-for-family-children': 'k/pujas-for-family-children-relations',
  'brahmin-bhoj': 'k/brahmin-bhoj-and-charity',
  'durga-puja-and-other-devi-pujas': 'k/durga-puja-and-other-devi-pujas',
  'dus-mahavidya-pujas': 'k/pujas-for-dus-mahavidya',
  'vishnu-and-deva-pujas': 'k/vishnu-and-deva-pujas',
  'periodic-puja-1-brahmin': 'buy/daily-puja',
  'periodic-puja-2-brahmins': 'buy/daily-puja-2-brahmins',
  'kali-puja-puja-for-warding-off-evil-spirits': 'buy/kali-puja',
  'surya-daan-sun-donation': 'buy/surya-daan',
  'shani-daan-saturn-donation': 'buy/shani-daan',
  'ketu-daan-ketu-donation': 'buy/ketu-daan',
  'chandra-daan-moon-donation': 'buy/chandra-daan',
  'budh-daan-mercury-donation': 'buy/budh-daan',
  'guru-daan-jupiter-donation': 'buy/guru-daan',
  'mangal-daan-mars-donation': 'buy/mangal-daan',
  'rahu-daan-rahu-donation': 'buy/rahu-daan',
  'shukra-daan-venus-donation': 'buy/shukra-daan',
  'vastra-daan-clothes-donation': 'buy/vastra-daan',
  'gupt-daan-donation-for-charity': 'buy/gupt-daan',
  'kambal-daan-blanket-donation': 'buy/kambal-daan',
  'jal-daan-water-donation': 'buy/jal-daan',
  'ann-daan-food-donation': 'buy/ann-daan',
  'kanyadaan-girl-marriage-donation': 'buy/kanyadaan',
  'doodh-daan-milk-donation': 'buy/doodh-daan',
  'pustak-daan-books-donation': 'buy/pustak-daan',
  'vrash-daan-bull-donation-service': 'buy/vrash-daan',
  'navgraha-daan-all-9-planets-donation': 'buy/navgraha-daan',
  'goat-donation': 'buy/goat-donation',
  'goat-service': 'buy/goat-service',
  'gau-puja-and-seva-ceremony-1': 'buy/gau-puja-and-seva',
  'gau-puja-and-cow-donation-ceremony-2': 'buy/cow-donation---gau-dan',
  'janmadin-puja-birthday-puja': 'buy/janmadin-puja-birthday-puja',
  'marriage-anniversary-puja': 'buy/marriage-anniversary-puja',
  'pran-prathistha-puja': 'buy/pran-prathistha-puja',
  'book-pundits-for-puja-at-your-own-home': 'buy/book-pundits-for-puja-at-your-own-home',
  'live-stream-of-your-puja': 'buy/live-stream-of-your-puja',
  'shuddhikaran-puja-purification-puja': 'buy/shuddhikaran-puja',
  'dussehra-puja-vijayadashami': 'buy/dussehra-puja',
  'deepavali-diwali-katha': 'buy/deepavali-diwali-katha',
  'makar-sankranti-puja-and-homa': 'buy/makar-sankranti-puja',
  'guru-purnima-puja-and-yajna': 'buy/guru-purnima-puja',
  'ayudha-puja-astra-pujan': 'buy/ayudha-puja',
  'durga-puja-health-wealth-success': 'buy/durga-puja',
  'shravan-somvar-vrat-katha': 'buy/shravan-somvar-vrat-katha',
  'mangala-gauri-puja': 'buy/mangala-gauri-puja',
  'narasimha-daily-puja': 'buy/narasimha-puja',
  'navagraha-shanti-daily-puja': 'buy/navagraha-shanti-puja-daily',
  'kanakadhara-mahalakshmi-daily-puja': 'buy/kanakadhara-mahalakshmi-daily-puja',
  'lord-venkateshwara-daily-puja': 'buy/lord-venkateshwara-daily-puja',
  'lord-venkateshwara-daily-puja-2': 'buy/lord-venkateshwara-daily-puja',
}

// Build category + product target lists
const categories = []
for (const slug of visibleSlugs) {
  const page = catalog.pages[slug]
  categories.push({
    slug,
    title: page.intro?.title || slug,
    keys: [slug, slug.split('/').pop(), page.intro?.title],
  })
}

const products = []
const productBySlug = new Map()
for (const slug of visibleSlugs) {
  const page = catalog.pages[slug]
  for (const p of page.products || []) {
    if (isHiddenPujaProduct(p, slug)) continue
    const ps = String(p.slug || '').replace(/^\//, '')
    if (!ps || productBySlug.has(ps)) continue
    productBySlug.set(ps, p)
    products.push({
      slug: ps,
      name: p.name || ps,
      pageSlug: slug,
      keys: [ps, ps.replace(/^buy\//, ''), p.name],
    })
  }
}

function bestTarget(img, targets) {
  // Alias exact
  if (ALIASES[img.bare]) {
    const hit = targets.find(t => t.slug === ALIASES[img.bare])
    if (hit) return { target: hit, score: 100, via: 'alias' }
  }
  let best = null
  for (const t of targets) {
    let s = 0
    for (const k of t.keys) s = Math.max(s, scoreMatch(img.bare, k), scoreMatch(img.stem, k))
    // prefer product slug tail equality
    const tail = norm(String(t.slug).replace(/^buy\//, '').replace(/^k\//, '').replace(/^p\//, ''))
    if (img.bare === tail) s = 100
    if (!best || s > best.score) best = { target: t, score: s, via: 'fuzzy' }
  }
  return best?.score >= 55 ? best : null
}

const usedImages = new Set()
const categoryAssignments = new Map() // slug -> url
const productAssignments = new Map()

// Manual category first
for (const [slug, file] of Object.entries(CATEGORY_MANUAL)) {
  if (!files.includes(file)) continue
  const url = `${WEB_BASE}/${file}`
  categoryAssignments.set(slug, url)
  usedImages.add(file)
}

// Auto-match remaining images to categories then products
const unmatchedImages = []
for (const img of images) {
  if (usedImages.has(img.file)) continue

  // Prefer category match for *-pujas style without "daily"
  const catHit = bestTarget(img, categories)
  const prodHit = bestTarget(img, products)

  // Decide: if bare looks like a product (daily-puja, daan, monthly, festival names) prefer product
  const preferProduct =
    /daily-puja|daan|donation|feed-|monthly-|homa|katha|vivah|holi|diwali|dussehra|raksha|gudi|karva|nag-panchami|makar|guru-purnima|ayudha|tulsi|mangala|janmadin|marriage-anniversary|pran-prathistha|live-stream|shuddhikaran|book-pundits|goat|gau-puja|cow-donation|periodic-puja/.test(
      img.bare,
    )

  let chosen = null
  if (preferProduct && prodHit) chosen = { type: 'product', ...prodHit }
  else if (catHit && catHit.score >= (prodHit?.score || 0)) chosen = { type: 'category', ...catHit }
  else if (prodHit) chosen = { type: 'product', ...prodHit }
  else if (catHit) chosen = { type: 'category', ...catHit }

  if (!chosen) {
    unmatchedImages.push(img.file)
    continue
  }

  if (chosen.type === 'category') {
    if (!categoryAssignments.has(chosen.target.slug)) {
      categoryAssignments.set(chosen.target.slug, img.url)
      usedImages.add(img.file)
    } else {
      // already has image — try product instead
      if (prodHit && !productAssignments.has(prodHit.target.slug)) {
        productAssignments.set(prodHit.target.slug, img.url)
        usedImages.add(img.file)
      } else {
        unmatchedImages.push(img.file)
      }
    }
  } else {
    if (!productAssignments.has(chosen.target.slug)) {
      productAssignments.set(chosen.target.slug, img.url)
      usedImages.add(img.file)
    } else {
      unmatchedImages.push(img.file)
    }
  }
}

// Apply to catalog pages
let catUpdated = 0
let childImgUpdated = 0
let prodUpdated = 0

for (const slug of visibleSlugs) {
  const page = catalog.pages[slug]
  if (!page) continue
  const url = categoryAssignments.get(slug)
  if (url) {
    if (!page.intro) page.intro = {}
    page.intro.bannerImage = url
    if (page.intro.rawIntro) page.intro.rawIntro.image = url
    catUpdated += 1
  }
  for (const ch of page.children || []) {
    const cs = String(ch.slug || ch.to || '').replace(/^\//, '')
    const cu = categoryAssignments.get(cs)
    if (cu) {
      ch.img = cu
      ch.image = cu
      childImgUpdated += 1
    }
  }
  for (const p of page.products || []) {
    const ps = String(p.slug || '').replace(/^\//, '')
    const pu = productAssignments.get(ps)
    if (pu) {
      p.img = pu
      p.image = pu
      prodUpdated += 1
    }
  }
}

// Also patch product detail thumbnails lightly via listingProducts if present
if (catalog.listingProducts) {
  for (const [slug, list] of Object.entries(catalog.listingProducts)) {
    if (!Array.isArray(list)) continue
    for (const p of list) {
      const ps = String(p.slug || '').replace(/^\//, '')
      const pu = productAssignments.get(ps)
      if (pu) {
        p.img = pu
        p.image = pu
      }
    }
  }
}

fs.writeFileSync(CATALOG, JSON.stringify(catalog))

// Update page shards for visible pages
let shards = 0
for (const slug of visibleSlugs) {
  const file = path.join(PAGES_DIR, `${slug.replace(/\//g, '__')}.json`)
  if (!fs.existsSync(file)) continue
  const bundle = JSON.parse(fs.readFileSync(file, 'utf8'))
  const page = bundle.page
  if (!page) continue
  const live = catalog.pages[slug]
  if (live?.intro) page.intro = live.intro
  if (live?.children) page.children = live.children
  if (live?.products) page.products = live.products
  page.mode = live.mode
  page.total = live.total
  fs.writeFileSync(file, JSON.stringify(bundle))
  shards += 1
}

// Report missing
const catsMissing = categories
  .filter(c => !categoryAssignments.has(c.slug))
  .map(c => `${c.slug}  —  ${c.title}`)

const prodsMissing = products
  .filter(p => !productAssignments.has(p.slug))
  .map(p => `${p.slug}  —  ${p.name}`)

const report = {
  imagesTotal: files.length,
  imagesUsed: usedImages.size,
  imagesUnused: unmatchedImages,
  categoriesAssigned: categoryAssignments.size,
  categoriesMissingImage: catsMissing,
  productsAssigned: productAssignments.size,
  productsMissingImage: prodsMissing,
  catUpdated,
  childImgUpdated,
  prodUpdated,
  shards,
}

fs.writeFileSync('scripts/_puja-image-report.json', JSON.stringify(report, null, 2))
console.log(JSON.stringify({
  imagesTotal: report.imagesTotal,
  imagesUsed: report.imagesUsed,
  imagesUnusedCount: unmatchedImages.length,
  categoriesAssigned: report.categoriesAssigned,
  categoriesMissing: catsMissing.length,
  productsAssigned: report.productsAssigned,
  productsMissing: prodsMissing.length,
  shards,
}, null, 2))
console.log('\n--- CATEGORIES MISSING IMAGE ---')
console.log(catsMissing.join('\n') || '(none)')
console.log('\n--- PRODUCTS MISSING IMAGE ---')
console.log(prodsMissing.join('\n') || '(none)')
console.log('\n--- UNUSED IMAGE FILES ---')
console.log(unmatchedImages.join('\n') || '(none)')
