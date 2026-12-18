import fs from 'node:fs'
import path from 'node:path'

const root = process.cwd()

// Fix wrong mainprodtype on yantra pages (were marked as idols = 5)
for (const slug of ['p/siddh-meru-yantras', 'c/yantras-and-mahayantras']) {
  const file = path.join(root, 'public/data/pages', `${slug.replace(/[\\/]+/g, '__')}.json`)
  const j = JSON.parse(fs.readFileSync(file, 'utf8'))
  if (j.page) j.page.mainprodtype = 4
  if (j.category) j.category.mainprodtype = 4
  fs.writeFileSync(file, JSON.stringify(j))
  console.log('fixed mt', slug)
}

const { YANTRA_PRODUCT_IMAGES } = await import('../src/data/yantraProductImages.js')

const byBase = new Map()
function walk(dir) {
  if (!fs.existsSync(dir)) return
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name)
    if (e.isDirectory()) walk(p)
    else if (/\.(png|jpe?g|webp)$/i.test(e.name)) {
      const web = '/' + path.relative(path.join(root, 'public'), p).split(path.sep).join('/')
      byBase.set(e.name.toLowerCase(), web)
    }
  }
}
walk(path.join(root, 'public/image/yantra'))

const next = { ...YANTRA_PRODUCT_IMAGES }
let fixed = 0
for (const [slug, url] of Object.entries(next)) {
  if (!String(url).startsWith('http')) continue
  let base = ''
  try {
    base = decodeURIComponent(String(url).split('/').pop())
  } catch {
    base = String(url).split('/').pop()
  }
  const hit = byBase.get(String(base).toLowerCase())
  if (hit) {
    next[slug] = hit
    fixed++
    console.log('local', slug, '→', hit)
  }
}
console.log('remapped', fixed)

const body = Object.entries(next)
  .sort((a, b) => a[0].localeCompare(b[0]))
  .map(([s, u]) => `  ${JSON.stringify(s)}: ${JSON.stringify(u)},`)
  .join('\n')

fs.writeFileSync(
  path.join(root, 'src/data/yantraProductImages.js'),
  `/** Auto-pruned to live catalogue products only. */
export const YANTRA_PRODUCT_IMAGES = {
${body}
}

export function getYantraProductImage(slug = '') {
  const key = String(slug || '')
  return YANTRA_PRODUCT_IMAGES[key.startsWith('/') ? key.slice(1) : key] || ''
}
`,
)

// Fix synthesized baglamukhi detail
const baglaPath = path.join(root, 'public/data/product-details', 'buy__maha-siddh-baglamukhi-yantra.json')
if (fs.existsSync(baglaPath)) {
  const d = JSON.parse(fs.readFileSync(baglaPath, 'utf8'))
  d.info.mainprodtype = 4
  d.raw.mainprodtype = 4
  const img = next['buy/maha-siddh-baglamukhi-yantra']
  if (img) {
    d.raw.image_url = [{ path: img, img_alt_text: d.raw.product_name, alt_text: d.raw.product_name }]
  }
  fs.writeFileSync(baglaPath, JSON.stringify(d))
  console.log('fixed baglamukhi detail')
}
