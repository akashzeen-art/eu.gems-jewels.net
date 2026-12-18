/**
 * Replace the old local card images on the Brass Idols page with the CDN images
 * (src/data/brassIdolImages.js) in the static shard and the local catalogue JSON.
 * Safe to re-run.   node scripts/apply-brass-idol-cdn-data.mjs
 */
import fs from 'node:fs'
import { BRASS_IDOL_CATEGORY_IMAGES } from '../src/data/brassIdolImages.js'

const PARENT = 'p/god-statues-and-idols'

function patchChildren(list = []) {
  let n = 0
  for (const c of list || []) {
    const slug = String(c.slug || c.to || '').replace(/^\//, '')
    const img = BRASS_IDOL_CATEGORY_IMAGES[slug]
    if (!img) continue
    c.img = img
    c.image = img
    n += 1
  }
  return n
}

const shardPath = 'public/data/pages/p__god-statues-and-idols.json'
const shard = JSON.parse(fs.readFileSync(shardPath, 'utf8'))
console.log('shard children patched:', patchChildren(shard.page?.children))
fs.writeFileSync(shardPath, JSON.stringify(shard))

const catalogPath = 'public/data/local-catalog.json'
const catalog = JSON.parse(fs.readFileSync(catalogPath, 'utf8'))
let n = 0
if (catalog.pages?.[PARENT]) n += patchChildren(catalog.pages[PARENT].children)
if (catalog.categories?.[PARENT]) n += patchChildren(catalog.categories[PARENT].children)
console.log('local-catalog children patched:', n)
fs.writeFileSync(catalogPath, JSON.stringify(catalog))
