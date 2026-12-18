/**
 * Map public/image/idol/* onto idol categories + products by name/slug.
 */
import fs from 'node:fs'
import path from 'node:path'
import {
  KEPT_IDOL_CATEGORY_SLUGS,
  HIDDEN_IDOL_CATEGORY_SLUGS,
  HIDDEN_IDOL_PRODUCT_SLUGS,
} from '../src/data/catalogFilters.js'

const ROOT = process.cwd()
const IMG_DIR = path.join(ROOT, 'public', 'image', 'idol')
const CATALOG = path.join(ROOT, 'public', 'data', 'local-catalog.json')
const PAGES_DIR = path.join(ROOT, 'public', 'data', 'pages')
const DETAILS_DIR = path.join(ROOT, 'public', 'data', 'product-details')
const WEB_BASE = '/image/idol'
const ROOT_SLUG = 'c/god-and-goddess-idols'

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

/** Remove leading index like 01- / 001- / 12- */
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

function materialOf(text = '') {
  const t = norm(text)
  if (/bronze|panchaloha/.test(t)) return 'bronze'
  if (/925|sterling|silver|oxidized/.test(t)) return 'silver'
  if (/brass/.test(t)) return 'brass'
  return ''
}

const files = fs.readdirSync(IMG_DIR).filter(f => /\.(jpe?g|png|webp|gif)$/i.test(f))
const images = files.map(file => {
  const stem = stripExt(file)
  const bare = stripIndex(stem)
  return {
    file,
    stem: norm(stem),
    bare: norm(bare),
    material: materialOf(bare),
    url: `${WEB_BASE}/${file}`,
  }
})

const catalog = JSON.parse(fs.readFileSync(CATALOG, 'utf8'))

function walkIdol(slug, out = [], seen = new Set()) {
  if (!slug || seen.has(slug)) return out
  seen.add(slug)
  const page = catalog.pages[slug]
  if (!page) return out
  out.push(slug)
  for (const ch of page.children || []) {
    const s = String(ch.slug || ch.to || '').replace(/^\//, '')
    if (!s) continue
    // Walk kept + brass child cats even if UI-hidden, so subcategory banners can be set
    if (slug === ROOT_SLUG && !KEPT_IDOL_CATEGORY_SLUGS.has(s)) continue
    walkIdol(s, out, seen)
  }
  // Brass parent may have empty children in catalog; still walk known brass deity pages
  if (slug === 'p/god-statues-and-idols') {
    for (const s of Object.keys(catalog.pages)) {
      if (!s.startsWith('k/')) continue
      if (HIDDEN_IDOL_CATEGORY_SLUGS.has(s)) continue
      if (/idol|goddess|ganesh|shiva|laxmi|krishna|hanuman|kuber|nandi|kurma|ayyappa|saraswati|durga|balaji|dhanavantri|gaumata|kamdhenu|parvati|gayatri|elephant|mahalakshmi|surya|navgraha|dus-mahavidya/i.test(s)) {
        walkIdol(s, out, seen)
      }
    }
  }
  return out
}

const visibleSlugs = walkIdol(ROOT_SLUG)
// Ensure material parents always included
for (const s of KEPT_IDOL_CATEGORY_SLUGS) {
  if (!visibleSlugs.includes(s)) visibleSlugs.push(s)
}

/** Manual category banner overrides */
const CATEGORY_MANUAL = {
  [ROOT_SLUG]: '01-brass-idols.jpg',
  'p/god-statues-and-idols': '01-brass-idols.jpg',
  'p/bronze-idols-of-gods-and-goddesses': '02-bronze-idols.jpg',
  'p/silver-idols-gods-goddesses': '03-silver-idols.jpg',
  'k/shiva-idols': '04-shiva-idols.jpg',
  'k/lord-shiva-idols': '04-shiva-idols.jpg',
  'k/durga-idols': '05-durga-other-goddesses-idols.jpg',
  'k/goddess-idols': '05-durga-other-goddesses-idols.jpg',
  'k/ganesh-laxmi-saraswati-idols': '06-ganesh-laxmi-saraswati-idols.jpg',
  'k/ganesh-laxmi-idols': '06-ganesh-laxmi-saraswati-idols.jpg',
  'k/ganesha-idols': '07-ganesha-idols.jpg',
  'k/goddess-saraswati-idols': '09-goddess-saraswati-idols.jpg',
  'k/saraswati-idols': '09-goddess-saraswati-idols.jpg',
  'k/krishna-vishnu-ram-idols': '10-krishna-vishnu-ram-idols.jpg',
  'k/krishna-vishnu-ram': '10-krishna-vishnu-ram-idols.jpg',
  'k/kurma-tortoise-idols': '11-kurma-tortoise-idols.jpg',
  'k/kurma-idols': '11-kurma-tortoise-idols.jpg',
  'k/laxmi-idols': '12-laxmi-idols.jpg',
  'k/mahalakshmi-idols': '12-laxmi-idols.jpg',
  'k/lord-dhanavantri-idols': '13-lord-dhanavantri-idols.jpg',
  'k/lord-hanuman-idols': '14-lord-hanuman-idols.jpg',
  'k/hanuman-idols': '14-lord-hanuman-idols.jpg',
  'k/lord-kuber-idols': '15-lord-kuber-idols.jpg',
  'k/kuber-idols': '15-lord-kuber-idols.jpg',
  'k/lord-tirupati-balaji-idols': '16-lord-tirupati-balaji-idols.jpg',
  'k/tirupati-balaji-idols': '16-lord-tirupati-balaji-idols.jpg',
  'k/nandi-bull-idols': '17-nandi-bull-idols.jpg',
  'k/nandi-idols': '17-nandi-bull-idols.jpg',
  'k/ayyappa-idols': '18-ayyappa-idols.jpg',
}

/** Filename bare → catalog slug aliases */
const ALIASES = {
  'brass-idols': 'p/god-statues-and-idols',
  'bronze-idols': 'p/bronze-idols-of-gods-and-goddesses',
  'silver-idols': 'p/silver-idols-gods-goddesses',
  'durga-other-goddesses-idols': 'k/durga-idols',
  'gaumata-kamdhenu-idols': 'k/gaumata-kamdhenu-idols',
  'krishna-vishnu-ram-idols': 'k/krishna-vishnu-ram-idols',
  'kurma-tortoise-idols': 'k/kurma-tortoise-idols',
  'nandi-bull-idols': 'k/nandi-bull-idols',
  'mangal-graha-mars-bronze-panchaloha-idol': 'buy/mangal-the-mars-in-bronze',
  'surya-graha-sun-bronze-panchaloha-idol': 'buy/surya-the-sun-in-bronze',
  'shani-graha-saturn-bronze-panchaloha-idol': 'buy/shani-the-saturn-in-bronze',
  'shukra-graha-venus-bronze-panchaloha-idol': 'buy/shukra-the-venus-in-bronze',
  'budha-graha-mercury-bronze-panchaloha-idol': 'buy/budha-the-mercury-in-bronze',
  'lord-kaal-bhairav-bronze-panchaloha-idol': 'buy/lord-kaal-bhairav-in-bronze',
  'ardhanareshwar-bronze-panchaloha-idol': 'buy/ardhanarishvara-in-panchadhatu',
  'nandi-shiva-vahan-bronze-panchaloha-idol': 'buy/nandi-the-bull-in-bronze-ii',
  'standing-shiva-with-deer-axe-bronze-panchaloha-idol': 'buy/standing-shivan-with-deer-axe-bronze-idol',
  'rahu-graha-bronze-panchaloha-idol': 'buy/rahu-the-dragons-head-in-bronze',
  'uchishta-ganapathi-bronze-panchaloha-idol': 'buy/uchishta-ganapathi-bronze-idol',
  'varaha-lakshmi-bronze-panchaloha-idol': 'buy/bhagwan-varaha-with-lakshmi-bronze-idol',
  'surya-graha-sun-vahan-bronze-panchaloha-idol': 'buy/surya-the-sun-in-bronze-i',
  'brihaspati-guru-graha-jupiter-vahan-bronze-panchaloha-idol': 'buy/brihaspati-the-jupiter-in-bronze-i',
  'chandra-graha-moon-vahan-bronze-panchaloha-idol': 'buy/soma-the-moon-in-bronze-i',
  'shani-graha-saturn-vahan-bronze-panchaloha-idol': 'buy/shani-the-saturn-in-bronze-i',
  'rahu-graha-vahan-bronze-panchaloha-idol': 'buy/rahu-the-dragons-head-in-bronze-i',
  'shukra-graha-venus-vahan-bronze-panchaloha-idol': 'buy/shukra-the-venus-in-bronze-i',
  'budha-graha-mercury-vahan-bronze-panchaloha-idol': 'buy/budha-the-mercury-in-bronze-i',
  'ketu-graha-vahan-bronze-panchaloha-idol': 'buy/ketu-the-dragons-tail-in-bronze-i',
  'murugan-swamy-kartikeya-bronze-panchaloha-idol': 'buy/lord-kartikeya-in-bronze',
  'kuber-maharaj-bronze-panchaloha-idol': 'buy/kuber-maharaj-in-bronze',
  'natraja-shivagami-bronze-panchaloha-idols': 'buy/natraja-and-shivagami-bronze-idols',
  'bronze-murugan-kartikeya-vel-divine-spear': 'buy/bronze-murugan-kartikeya-vel-divine-spear',
  'bronze-trishul-trident-divine-weapon-of-shiva': 'buy/trishul-trident-divine-weapon-of-shiva-in-bronze',
  'mangal-graha-mars-vahan-bronze-panchaloha-idol': 'buy/mangal-the-mars-in-bronze-i',
  'ketu-graha-bronze-panchaloha-idol': 'buy/ketu-graha-bronze-idol',
  'krishna-dancing-on-kaliya-snake-bronze-panchaloha-idol': 'buy/kadamba-krishna',
  'lakshmi-amman-bronze-panchaloha-idol': 'buy/lakshmi-amman-in-panchadhatu',
  'chaturbhuja-ganesh-bronze-panchaloha-idol': 'buy/ganesha-in-bronze',
  'perumal-vishnu-bronze-panchaloha-idols': 'buy/shree-krishna-in-bronze',
  'sarabeswara-bronze-idol': 'buy/sarabeswara-bronze-idol',
  'natraja-shiva-bronze-panchaloha-idol': 'buy/natraja-shiva-bronze-idol',
  'sri-kanchi-kamakshi-amman-bronze-panchaloha-idol': 'buy/sri-kanchi-kamakshi-amman-in-panchadhatu',
  'vana-durga-devi-bronze-panchaloha-idol': 'buy/vana-durga',
  'devi-padmavati-venkateswara-s-wife-bronze-panchaloha-idol': 'buy/padmavati-devi-wife-of-lord-venkateswara',
  'maa-bhuvaneshwari-with-keerthi-mugam-arch-bronze-panchaloha-idol': 'buy/maa-bhuvaneshwari-in-bronze',
  'goddess-laxmi-with-keerthi-mugam-arch-bronze-panchaloha-idol': 'buy/maa-laxmi-in-bronze',
  'goddess-saraswati-bronze-panchaloha-idol': 'buy/maa-saraswati-in-bronze',
  'raja-rajeshwari-with-keerthi-mugam-arch-bronze-panchaloha-idol': 'buy/maa-raja-rajeshwari-in-bronze',
  'goddess-bala-tripura-sundari-mahavidya-bronze-panchaloha-idol': 'buy/goddess-bala-tripura-sundari-in-bronze',
  'murugan-kartikeya-with-vel-flag-peacock-keerthi-mugam-arch-bronze-panchaloha-idol': 'buy/murugan-kartikeya-with-vel-flag-peacock-keerthi-mugam-arch-bronze-idol',
  'adi-shankaracharya-bronze-panchaloha-idol': 'buy/adi-shankaracharya-in-bronze',
  'goddess-kaali-standing-over-shiva-bronze-panchaloha-idol': 'buy/goddess-kali-idol-in-bronze',
  'goddess-tara-mahavidya-bronze-panchaloha-idol': 'buy/goddess-tara-idol-in-bronze',
  'goddess-bhuvaneshwari-mahavidya-bronze-panchaloha-idol': 'buy/goddess-bhuvaneshvari-idol-in-bronze',
  'goddess-lalita-tripura-sundari-mahavidya-bronze-panchaloha-idol': 'buy/goddess-tripura-sundari-in-bronze',
  'goddess-bhairavi-mahavidya-bronze-panchaloha-idol': 'buy/goddess-bhairavi-idol-in-bronze',
  'goddess-dhumawati-mahavidya-bronze-panchaloha-idol': 'buy/goddess-dhumawati-idol-in-bronze',
  'goddess-baglamukhi-mahavidya-bronze-panchaloha-idol': 'buy/goddess-baglamukhi-idol-in-bronze',
  'goddess-kamaladevi-mahavidya-bronze-panchaloha-idol': 'buy/goddess-kamladevi-idol-in-bronze',
  'aarumugam-murugan-kartikeya-bronze-panchaloha-idol': 'buy/aarumugam-murugan-kartikeya-bronze-idol',
  'mariamman-devi-with-prabhavalli-arch-bronze-panchaloha-idol': 'buy/mariamman-devi-with-prabhavalli-arch-bronze-idol',
  'agastya-rishi-agathiyar-bronze-panchaloha-idol': 'buy/agastya-rishi-agathiyar-bronze-idol',
  'goddess-chinnamasta-idol-in-bronze': 'buy/goddess-chinnamasta-idol-in-bronze',
  'goddess-chinnamasta-bronze-panchaloha-idol': 'buy/goddess-chinnamasta-idol-in-bronze-i',
  'ganesh-laxmi-bronze-panchaloha-idols-set-of-2': 'buy/ganesh-laxmi-idol-in-bronze',
  'goddess-pratyangira-bronze-panchaloha-idol': 'buy/goddess-pratyangira-devi-idol-in-bronze',
  'bhagwan-kaal-bhairav-bronze-panchaloha-idol': 'buy/bhagwan-kaal-bhairav-bronze-idol',
  'raja-rajeshwari-lalita-tripura-sundari-bronze-panchaloha-idol': 'buy/raja-rajeshwari-lalita-tripura-sundari-bronze-idol',
  'laxmi-ganesh-saraswati-bronze-panchaloha-idols-set-of-3': 'buy/laxmi-ganesh-saraswati-idol-in-bronze',
  'majestic-kaal-bhairav-bronze-panchaloha-idol': 'buy/kaalbhairava-bronze-idol',
  'decorated-nandi-shiva-vahan-bronze-panchaloha-idol': 'buy/ornamented-nandi-in-bronze',
  'majestic-mahalaxmi-bronze-panchaloha-idol': 'buy/majestic-mahalaxmi-idol-in-bronze',
  'ekadash-11-face-hanuman-bronze-panchaloha-idol': 'buy/11-face-ekadash-mukhi-hanuman-idol-in-bronze',
  'majestic-maha-saraswati-bronze-panchaloha-idol': 'buy/majestic-maha-saraswati-idol-in-bronze',
  'majestic-ganesh-bronze-panchaloha-idol': 'buy/ganesha-idol-in-bronze',
  'dashavatar-idols-in-bronze': 'buy/dashavatar-idols-in-bronze',
  'navgraha-bronze-panchaloha-idols-set-of-9': 'buy/navgraha-idols-in-bronze-i',
  'majestic-natraja-dancing-shiva-bronze-panchaloha-idol': 'buy/natraja-idol-in-bronze',
  'dus-mahavidya-bronze-panchaloha-idol': 'buy/dus-mahavidya-idols-in-bronze',
  // silver name↔slug mismatches
  'meditating-shiva-925-silver-idol': 'buy/lord-shiva-925-sterling-silver',
  'tirupati-balaji-925-silver-idol-oxidized': 'buy/tirupati-balaji-925-sterling-silver',
  'annapurna-devi-925-silver-idol-oxidized': 'buy/annapurna-devi-idol-925-sterling-silver',
  'kamal-laxmi-925-silver-idol-oxidized': 'buy/kamal-laxmi-925-sterling-silver-idol-oxidized',
  'radha-krishna-925-silver-idol-oxidized': 'buy/radha-krishna-idol-in-silver',
  'blessing-hanuman-in-sitting-pose-925-silver-idol-oxidized': 'buy/blessing-hanuman-in-sitting-pose-925-sterling-silver-idol',
  'kamal-ganpati-925-silver-idol-oxidized': 'buy/kamal-ganpati-925-sterling-silver-idol-oxidized',
}

const categories = []
for (const slug of visibleSlugs) {
  const page = catalog.pages[slug]
  if (!page) continue
  categories.push({
    slug,
    title: page.intro?.title || slug,
    material: materialOf(slug + ' ' + (page.intro?.title || '')),
    keys: [slug, slug.split('/').pop(), page.intro?.title],
  })
}

const products = []
const productBySlug = new Map()
const productPages = new Set([
  ...KEPT_IDOL_CATEGORY_SLUGS,
  ...visibleSlugs,
])

for (const slug of productPages) {
  const page = catalog.pages[slug]
  if (!page) continue
  for (const p of page.products || []) {
    const ps = String(p.slug || '').replace(/^\//, '')
    if (!ps || HIDDEN_IDOL_PRODUCT_SLUGS.has(ps) || productBySlug.has(ps)) continue
    productBySlug.set(ps, p)
    products.push({
      slug: ps,
      name: p.name || ps,
      pageSlug: slug,
      material: materialOf(ps + ' ' + (p.name || '') + ' ' + slug),
      keys: [ps, ps.replace(/^buy\//, ''), p.name],
    })
  }
}

function bestTarget(img, targets, { requireMaterial = false } = {}) {
  if (ALIASES[img.bare]) {
    const hit = targets.find(t => t.slug === ALIASES[img.bare])
    if (hit) return { target: hit, score: 100, via: 'alias' }
  }
  let best = null
  for (const t of targets) {
    if (requireMaterial && img.material && t.material && img.material !== t.material) continue
    let s = 0
    for (const k of t.keys) s = Math.max(s, scoreMatch(img.bare, k), scoreMatch(img.stem, k))
    const tail = norm(String(t.slug).replace(/^buy\//, '').replace(/^k\//, '').replace(/^p\//, '').replace(/^c\//, ''))
    if (img.bare === tail) s = 100
    // Soft material boost
    if (img.material && t.material && img.material === t.material && s >= 40) s = Math.min(100, s + 8)
    if (!best || s > best.score) best = { target: t, score: s, via: 'fuzzy' }
  }
  return best?.score >= 55 ? best : null
}

const usedImages = new Set()
const categoryAssignments = new Map()
const productAssignments = new Map()

for (const [slug, file] of Object.entries(CATEGORY_MANUAL)) {
  if (!files.includes(file)) continue
  const url = `${WEB_BASE}/${file}`
  categoryAssignments.set(slug, url)
  usedImages.add(file)
}

const unmatchedImages = []
for (const img of images) {
  if (usedImages.has(img.file)) continue

  const looksCategory = /-(idols|idol)$/.test(img.bare) && !/(bronze|panchaloha|925|sterling|silver|oxidized)/.test(img.bare)
  const preferProduct = !looksCategory && (img.material === 'bronze' || img.material === 'silver' || /^\d{3}-/.test(img.stem) === false)

  const catHit = bestTarget(img, categories)
  const prodHit = bestTarget(img, products, { requireMaterial: Boolean(img.material) })
    || bestTarget(img, products)

  let chosen = null
  if (preferProduct && prodHit) chosen = { type: 'product', ...prodHit }
  else if (looksCategory && catHit) chosen = { type: 'category', ...catHit }
  else if (prodHit && prodHit.score >= (catHit?.score || 0)) chosen = { type: 'product', ...prodHit }
  else if (catHit) chosen = { type: 'category', ...catHit }
  else if (prodHit) chosen = { type: 'product', ...prodHit }

  if (!chosen) {
    unmatchedImages.push(img.file)
    continue
  }

  if (chosen.type === 'category') {
    if (!categoryAssignments.has(chosen.target.slug)) {
      categoryAssignments.set(chosen.target.slug, img.url)
      usedImages.add(img.file)
    } else if (prodHit && !productAssignments.has(prodHit.target.slug)) {
      productAssignments.set(prodHit.target.slug, img.url)
      usedImages.add(img.file)
    } else {
      unmatchedImages.push(img.file)
    }
  } else if (!productAssignments.has(chosen.target.slug)) {
    productAssignments.set(chosen.target.slug, img.url)
    usedImages.add(img.file)
  } else {
    unmatchedImages.push(img.file)
  }
}

let catUpdated = 0
let childImgUpdated = 0
let prodUpdated = 0

const allSlugs = new Set([...visibleSlugs, ...Object.keys(catalog.pages).filter(s => /idol|god-statues|bronze-idols|silver-idols/i.test(s))])

for (const slug of allSlugs) {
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

if (catalog.listingProducts) {
  for (const list of Object.values(catalog.listingProducts)) {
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

let shards = 0
for (const slug of allSlugs) {
  const file = path.join(PAGES_DIR, `${slug.replace(/\//g, '__')}.json`)
  if (!fs.existsSync(file)) continue
  const bundle = JSON.parse(fs.readFileSync(file, 'utf8'))
  const page = bundle.page
  if (!page) continue
  const live = catalog.pages[slug]
  if (!live) continue
  if (live.intro) page.intro = live.intro
  if (live.children) page.children = live.children
  if (live.products) page.products = live.products
  page.mode = live.mode
  page.total = live.total
  fs.writeFileSync(file, JSON.stringify(bundle))
  shards += 1
}

// Prepend local image on product detail galleries
let detailsUpdated = 0
if (fs.existsSync(DETAILS_DIR)) {
  for (const [slug, url] of productAssignments) {
    const file = path.join(DETAILS_DIR, `${slug.replace(/\//g, '__')}.json`)
    if (!fs.existsSync(file)) continue
    const detail = JSON.parse(fs.readFileSync(file, 'utf8'))
    if (!detail.raw) continue
    const entry = {
      path: url,
      img_alt_text: detail.raw.product_name || slug,
      alt_text: detail.raw.product_name || slug,
    }
    const imgs = Array.isArray(detail.raw.image_url) ? detail.raw.image_url : []
    const already = imgs.some(i => String(i?.path || i) === url)
    if (!already) {
      detail.raw.image_url = [entry, ...imgs]
      fs.writeFileSync(file, JSON.stringify(detail))
      detailsUpdated += 1
    }
  }
}

// Patch categories.js nav thumbs
const catJsPath = path.join(ROOT, 'src', 'data', 'categories.js')
let catJs = fs.readFileSync(catJsPath, 'utf8')
const navMap = [
  ["'/p/god-statues-and-idols'", `${WEB_BASE}/01-brass-idols.jpg`],
  ["'/p/bronze-idols-of-gods-and-goddesses'", `${WEB_BASE}/02-bronze-idols.jpg`],
  ["'/p/silver-idols-gods-goddesses'", `${WEB_BASE}/03-silver-idols.jpg`],
]
for (const [toLit, img] of navMap) {
  const re = new RegExp(`(\\{ label: '[^']+', to: ${toLit.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}, img: ')[^']+(' \\})`)
  if (re.test(catJs)) {
    catJs = catJs.replace(re, `$1${img}$2`)
  }
}
fs.writeFileSync(catJsPath, catJs)

const visibleProducts = products.filter(p =>
  KEPT_IDOL_CATEGORY_SLUGS.has(p.pageSlug) || p.pageSlug === 'p/god-statues-and-idols'
    || p.pageSlug === 'p/bronze-idols-of-gods-and-goddesses'
    || p.pageSlug === 'p/silver-idols-gods-goddesses'
)

const catsMissing = [
  ROOT_SLUG,
  ...KEPT_IDOL_CATEGORY_SLUGS,
].filter(s => !categoryAssignments.has(s)).map(s => {
  const page = catalog.pages[s]
  return `${s}  —  ${page?.intro?.title || s}`
})

const prodsMissing = visibleProducts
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
  detailsUpdated,
  shards,
}

fs.writeFileSync('scripts/_idol-image-report.json', JSON.stringify(report, null, 2))
fs.writeFileSync('scripts/_idol-products-missing-images.txt', prodsMissing.join('\n'))

console.log(JSON.stringify({
  imagesTotal: report.imagesTotal,
  imagesUsed: report.imagesUsed,
  imagesUnusedCount: unmatchedImages.length,
  categoriesAssigned: report.categoriesAssigned,
  categoriesMissing: catsMissing.length,
  productsAssigned: report.productsAssigned,
  productsMissing: prodsMissing.length,
  detailsUpdated,
  shards,
}, null, 2))
console.log('\n--- CATEGORIES MISSING IMAGE ---')
console.log(catsMissing.join('\n') || '(none)')
console.log('\n--- UNUSED IMAGE FILES ---')
console.log(unmatchedImages.join('\n') || '(none)')
console.log('\n--- SAMPLE PRODUCTS MISSING (first 40) ---')
console.log(prodsMissing.slice(0, 40).join('\n') || '(none)')
