/**
 * Break down visible vs on-disk product-details by mainprodtype / path prefix.
 */
import fs from 'node:fs'
import path from 'node:path'
import { pathToFileURL } from 'node:url'

const root = process.cwd()
const pagesDir = path.join(root, 'public/data/pages')
const detailsDir = path.join(root, 'public/data/product-details')

const { filterCatalogProducts, filterCatalogChildren } = await import(
  pathToFileURL(path.join(root, 'src/data/catalogFilters.js')).href
)
const { CURATED_PUJAS, isLegacyPujaCategorySlug } = await import(
  pathToFileURL(path.join(root, 'src/data/curatedPujas.js')).href
)

function norm(s) {
  return String(s || '').replace(/^\//, '').replace(/\/$/, '')
}
function addBuy(set, raw) {
  const s = norm(raw)
  if (s.startsWith('buy/')) set.add(s)
}

const visible = new Set()
for (const p of CURATED_PUJAS) addBuy(visible, p.slug)
const catText = fs.readFileSync(path.join(root, 'src/data/categories.js'), 'utf8')
for (const m of catText.matchAll(/to:\s*['`](\/buy\/[^'`]+)['`]/g)) addBuy(visible, m[1])

for (const f of fs.readdirSync(pagesDir)) {
  if (!f.endsWith('.json')) continue
  const slug = f.replace(/\.json$/, '').replace(/__/g, '/')
  if (isLegacyPujaCategorySlug(slug)) continue
  const j = JSON.parse(fs.readFileSync(path.join(pagesDir, f), 'utf8'))
  const mainprodtype = Number(j.page?.mainprodtype || j.category?.mainprodtype || 5)
  for (const p of filterCatalogProducts(j.page?.products || [], slug, mainprodtype)) {
    addBuy(visible, p.slug || p.slug_value || p.to)
  }
  for (const c of filterCatalogChildren(
    [...(j.page?.children || []), ...(j.category?.children || [])],
    slug,
    mainprodtype,
  )) {
    addBuy(visible, c.slug || c.slug_value || c.to)
  }
}

const onDisk = fs.readdirSync(detailsDir).filter((f) => f.endsWith('.json'))
const TYPE = { 1: 'Puja', 2: 'Gemstone', 3: 'Rudraksha', 4: 'Yantra', 5: 'Idol', 0: 'Other' }

function bucket(slug, mainprodtype) {
  const mt = Number(mainprodtype)
  if (TYPE[mt]) return TYPE[mt]
  const s = slug.toLowerCase()
  if (/puja|yajna|yagna|jaap|homam/.test(s)) return 'Puja'
  if (/yantra|meru/.test(s)) return 'Yantra'
  if (/sapphire|ruby|emerald|coral|pearl|gomed|opal|jade|garnet|citrine|amethyst|diamond|cats-eye|stone/.test(s)) return 'Gemstone'
  if (/idol|murti|brass|bronze|silver|statue|ganesh|shiva|laxmi|durga/.test(s)) return 'Idol'
  if (/mukhi|rudraksha|mala|bracelet|kantha/.test(s)) return 'Rudraksha'
  return 'Other'
}

const stats = {}
function touch(name, key, bytes) {
  if (!stats[name]) stats[name] = { visibleWithFile: 0, notVisibleWithFile: 0, visibleMb: 0, notVisibleMb: 0 }
  stats[name][key]++
  stats[name][key.replace('WithFile', 'Mb')] += bytes / 1048576
}

let sampled = 0
for (const f of onDisk) {
  const slug = f.replace(/\.json$/, '').replace(/__/g, '/')
  const file = path.join(detailsDir, f)
  const bytes = fs.statSync(file).size
  let mainprodtype = 0
  // Only parse a subset for speed when classifying ambiguous; prefer slug heuristics
  if (sampled < 2500 || visible.has(slug)) {
    try {
      const j = JSON.parse(fs.readFileSync(file, 'utf8'))
      mainprodtype = Number(j.info?.mainprodtype || j.raw?.mainprodtype || 0)
      sampled++
    } catch { /* ignore */ }
  }
  const b = bucket(slug, mainprodtype)
  if (visible.has(slug)) touch(b, 'visibleWithFile', bytes)
  else touch(b, 'notVisibleWithFile', bytes)
}

for (const k of Object.keys(stats)) {
  stats[k].visibleMb = Number(stats[k].visibleMb.toFixed(1))
  stats[k].notVisibleMb = Number(stats[k].notVisibleMb.toFixed(1))
}

console.log(JSON.stringify({
  summary: {
    detailFiles: onDisk.length,
    visibleBuyLinks: visible.size,
  },
  byCategory: stats,
  recommendation: {
    keepVisibleWithFile: Object.values(stats).reduce((n, s) => n + s.visibleWithFile, 0),
    canDropNotVisible: Object.values(stats).reduce((n, s) => n + s.notVisibleWithFile, 0),
    approxSaveMb: Number(Object.values(stats).reduce((n, s) => n + s.notVisibleMb, 0).toFixed(1)),
  },
}, null, 2))
