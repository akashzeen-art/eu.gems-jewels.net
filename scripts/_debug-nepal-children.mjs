import fs from 'node:fs'
import map from '../src/data/rudrakshaRegularMap.js'

const keptProducts = new Set(
  Object.values(map.byCategory || {}).map((v) => String(v.productSlug || '').replace(/^\//, '')),
)
const j = JSON.parse(fs.readFileSync('public/data/pages/p__rudraksha-1-mukhi---21-mukhi.json', 'utf8'))
const raw = (j.page?.children || []).map((c) => String(c.slug || c.to || '').replace(/^\//, ''))
const ok = raw.filter((s) => keptProducts.has(s))
const bad = raw.filter((s) => !keptProducts.has(s))
console.log({ total: raw.length, ok: ok.length, bad })
