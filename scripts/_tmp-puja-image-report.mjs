import fs from 'node:fs'
import {
  isHiddenPujaCategory,
  isHiddenPujaProduct,
  HIDDEN_PUJA_CATEGORY_SLUGS,
} from '../src/data/pujaFilters.js'

const c = JSON.parse(fs.readFileSync('public/data/local-catalog.json', 'utf8'))
const files = new Set(fs.readdirSync('public/image/pujas'))

function walk(slug, out = [], seen = new Set()) {
  if (!slug || seen.has(slug)) return out
  seen.add(slug)
  const page = c.pages[slug]
  if (!page) return out
  out.push(slug)
  for (const ch of page.children || []) {
    const s = String(ch.slug || ch.to || '').replace(/^\//, '')
    if (!s || isHiddenPujaCategory(ch) || HIDDEN_PUJA_CATEGORY_SLUGS.has(s)) continue
    walk(s, out, seen)
  }
  return out
}

const vis = walk('c/online-puja-services')
const catsMiss = []
let catsOk = 0
for (const slug of vis) {
  const p = c.pages[slug]
  const img = p.intro?.bannerImage || ''
  if (img.startsWith('/image/pujas/')) catsOk += 1
  else catsMiss.push(`${slug} — ${p.intro?.title || slug}`)
}

const seen = new Set()
const prodsMiss = []
let prodsOk = 0
for (const slug of vis) {
  for (const pr of c.pages[slug].products || []) {
    if (isHiddenPujaProduct(pr, slug)) continue
    const ps = String(pr.slug || '').replace(/^\//, '')
    if (!ps || seen.has(ps)) continue
    seen.add(ps)
    if (String(pr.img || '').startsWith('/image/pujas/')) prodsOk += 1
    else prodsMiss.push(pr.name || ps)
  }
}

const used = new Set()
for (const p of Object.values(c.pages || {})) {
  for (const val of [p.intro?.bannerImage, ...(p.children || []).map(x => x.img || x.image), ...(p.products || []).map(x => x.img)]) {
    if (String(val || '').startsWith('/image/pujas/')) {
      used.add(decodeURIComponent(String(val).replace('/image/pujas/', '')))
    }
  }
}
const unused = [...files].filter(f => !used.has(f))

console.log({ catsOk, catsMiss, prodsOk, productsMissing: prodsMiss.length, unused })
fs.writeFileSync('scripts/_puja-products-missing-images.txt', prodsMiss.join('\n'))
console.log('wrote scripts/_puja-products-missing-images.txt')
