/**
 * Keep only LIVE_SEARCH_SLUGS entries in product image map modules.
 *
 *   node scripts/prune-product-image-maps.mjs
 */
import fs from 'node:fs'
import path from 'node:path'
import { pathToFileURL } from 'node:url'

const root = process.cwd()
const { LIVE_SEARCH_SLUGS } = await import(
  pathToFileURL(path.join(root, 'src/data/liveSearchAllowlist.js')).href
)

const targets = [
  {
    file: path.join(root, 'src/data/gemstoneProductImages.js'),
    exportName: 'GEMSTONE_PRODUCT_IMAGES',
    getter: `export function getGemstoneProductImage(slug = '') {
  const key = String(slug || '')
  return GEMSTONE_PRODUCT_IMAGES[key.startsWith('/') ? key.slice(1) : key] || ''
}
`,
  },
  {
    file: path.join(root, 'src/data/yantraProductImages.js'),
    exportName: 'YANTRA_PRODUCT_IMAGES',
    getter: `export function getYantraProductImage(slug = '') {
  const key = String(slug || '')
  return YANTRA_PRODUCT_IMAGES[key.startsWith('/') ? key.slice(1) : key] || ''
}
`,
  },
  {
    file: path.join(root, 'src/data/idolProductImages.js'),
    exportName: 'IDOL_PRODUCT_IMAGES',
    getter: `export function getIdolProductImage(slug = '') {
  const s = String(slug || '').replace(/^\\//, '').trim()
  return IDOL_PRODUCT_IMAGES[s] || null
}
`,
  },
]

for (const t of targets) {
  if (!fs.existsSync(t.file)) {
    console.log('skip missing', path.relative(root, t.file))
    continue
  }
  const text = fs.readFileSync(t.file, 'utf8')
  const re = /"(buy\/[^"]+)":\s*"([^"]+)"/g
  const kept = []
  let total = 0
  let m
  while ((m = re.exec(text))) {
    total++
    if (LIVE_SEARCH_SLUGS.has(m[1])) kept.push([m[1], m[2]])
  }
  kept.sort((a, b) => a[0].localeCompare(b[0]))
  const body = kept.map(([slug, img]) => `  ${JSON.stringify(slug)}: ${JSON.stringify(img)},`).join('\n')
  const out = `/** Auto-pruned to live catalogue products only. */
export const ${t.exportName} = {
${body}
}

${t.getter}`
  fs.writeFileSync(t.file, out)
  console.log(path.relative(root, t.file), `${total} → ${kept.length}`)
}
