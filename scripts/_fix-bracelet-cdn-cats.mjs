import fs from 'fs'
import { RUDRAKSHA_REGULAR_BY_PRODUCT } from '../src/data/rudrakshaRegular.js'

const catPath = new URL('../src/data/categories.js', import.meta.url)
let cat = fs.readFileSync(catPath, 'utf8')
let n = 0

for (const [slug, row] of Object.entries(RUDRAKSHA_REGULAR_BY_PRODUCT || {})) {
  const cdn = row?.img
  if (!cdn || !/^https:\/\/gems\.b-cdn\.net\//i.test(cdn)) continue
  if (!/Bracelet|bracelet|Mala|mala/i.test(cdn) && !/Rudraksha%20Bracelets|rudrakshmalas|Rudraksha%20Malas/i.test(cdn)) {
    // still allow if local path in categories for this slug
  }
  const re = new RegExp(
    `(to:\\s*"/${slug.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}"\\s*,\\s*img:\\s*")(/image/(?:bracelet|rudrakshmalas)/[^"]+)(")`,
    'g',
  )
  cat = cat.replace(re, (_m, a, _old, c) => {
    n += 1
    return `${a}${cdn}${c}`
  })
}

fs.writeFileSync(catPath, cat)
const left = (cat.match(/\/image\/(bracelet|rudrakshmalas)\//g) || []).length
console.log(JSON.stringify({ replaced: n, left }, null, 2))
