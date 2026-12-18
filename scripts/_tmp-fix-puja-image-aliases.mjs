import fs from 'node:fs'
import path from 'node:path'

const WEB = '/image/pujas'
const CATALOG = 'public/data/local-catalog.json'
const PAGES = 'public/data/pages'

/** Image file → product slug */
const MAP = {
  '11-feed-pigeons-for-venus-shukra-graha.jpg':
    'buy/feed-pigeons-for-blessings-of-planet-venus-shukra-graha',
  '13-feeding-cows-for-venus-and-lord-krishna.jpg':
    'buy/feeding-cows-for-blessings-of-planet-venus-and-lord-krishna',
  '16-feed-ants-for-planet-rahu.jpg':
    'buy/feed-ants-for-blessings-of-planet-rahu',
  '17-feed-turtles-for-lord-vishnu.jpg':
    'buy/feed-turtles-for-blessings-of-lord-vishnu',
  '18-feed-fishes-for-planet-jupiter.jpg':
    'buy/feed-fishes-for-blessings-of-planet-jupiter',
  '19-feed-cats-for-rahu-and-navdurga.jpg':
    'buy/feed-cats-for-blessings-planet-rahu-and-navdurga',
  '20-feed-rats-for-lord-ganesha.jpg':
    'buy/feed-rats-for-blessings-of-lord-ganesha',
  '25-feed-goats-for-shani-dev.jpg':
    'buy/feed-goats-for-blessings-of-shani-dev',
  '26-feed-elephants-for-jupiter-and-ganesha.jpg':
    'buy/feed-elephants-for-blessings-planet-jupiter-and-lord-ganesha',
  '27-feed-monkeys-for-mangal-dev.jpg':
    'buy/feed-monkeys-for-blessings-mangal-dev',
  '28-feed-dogs-for-planet-ketu.jpg':
    'buy/feed-dogs-for-blessings-of-planet-ketu',
  '30-feed-buffaloes-for-planet-rahu.jpg':
    'buy/feed-buffaloes-for-blessings-of-planet-rahu',
  '31-feed-cows-for-surya-and-chandra-dev.jpg':
    'buy/feed-cows-for-blessings-of-surya-dev-and-chandra-dev',
  '56-durga-puja-health-wealth-success.jpg':
    'buy/durga-puja-for-health-wealth-success',
  '40-janmadin-puja-birthday-puja.jpg':
    'buy/janmadin-puja-birthday-puja',
  '42-pran-prathistha-puja.jpg':
    'buy/pran-prathistha-puja',
  'Gau Puja and Seva Ceremony-1.png':
    'buy/gau-puja-and-seva',
  'Gau Puja and Cow Donation Ceremony-2.png':
    'buy/cow-donation---gau-dan',
  '21-feed-crows-for-relief-from-pitra-dosha.jpg':
    'buy/feed-crows-for-relief-from-pitra-dosha',
}

const catalog = JSON.parse(fs.readFileSync(CATALOG, 'utf8'))
const bySlug = new Map()
for (const page of Object.values(catalog.pages || {})) {
  for (const p of page.products || []) {
    const s = String(p.slug || '').replace(/^\//, '')
    if (s) bySlug.set(s, p)
  }
}

let n = 0
const missingFiles = []
const missingProducts = []
for (const [file, slug] of Object.entries(MAP)) {
  const full = path.join('public/image/pujas', file)
  if (!fs.existsSync(full)) {
    missingFiles.push(file)
    continue
  }
  const url = `${WEB}/${file}`
  const p = bySlug.get(slug)
  if (!p) {
    missingProducts.push(slug)
    continue
  }
  p.img = url
  p.image = url
  n += 1
}

// Extra banner extras unused — keep as alternate navgraha/purpose images on parents if empty
const extras = {
  'p/navgraha-dosh-nivaran-pujas': 'Navgraha Dosh Nivaran Puja Banner.png',
  'p/purpose-wise-pujas': 'Purpose Wise Pujas_ Aarti Offering-9.png',
}
for (const [slug, file] of Object.entries(extras)) {
  if (!fs.existsSync(path.join('public/image/pujas', file))) continue
  const page = catalog.pages[slug]
  if (!page?.intro) continue
  // don't overwrite if already set; still ok to set child-friendly alt banners only when needed
  if (!page.intro.bannerImage) page.intro.bannerImage = `${WEB}/${file}`
}

fs.writeFileSync(CATALOG, JSON.stringify(catalog))

// refresh shards that contain these products
const touch = new Set([
  'k/brahmin-bhoj-and-charity',
  'p/cow-donation-charity',
  'k/special-celebration-pujas',
  'k/daan-dakshina-and-pran-prathistha',
  'k/pujas-for-festivals',
  'k/pujas-for-health-protection',
  'k/durga-puja-and-other-devi-pujas',
  'p/navgraha-dosh-nivaran-pujas',
  'p/purpose-wise-pujas',
])
for (const [slug, p] of bySlug) {
  if (Object.values(MAP).includes(slug)) {
    // find page
    for (const [pslug, page] of Object.entries(catalog.pages || {})) {
      if ((page.products || []).some(x => String(x.slug).replace(/^\//, '') === slug)) {
        touch.add(pslug)
      }
    }
  }
}

for (const slug of touch) {
  const file = path.join(PAGES, `${slug.replace(/\//g, '__')}.json`)
  if (!fs.existsSync(file)) continue
  const bundle = JSON.parse(fs.readFileSync(file, 'utf8'))
  const live = catalog.pages[slug]
  if (!bundle.page || !live) continue
  bundle.page.intro = live.intro
  bundle.page.products = live.products
  bundle.page.children = live.children
  fs.writeFileSync(file, JSON.stringify(bundle))
}

console.log('products patched', n)
console.log('missing files', missingFiles)
console.log('missing products', missingProducts)

// recount missing among visible feed/donation style that we care about
const still = []
for (const slug of Object.values(MAP)) {
  const p = bySlug.get(slug)
  if (!p?.img?.startsWith('/image/pujas')) still.push(slug)
}
console.log('still without local img', still)
