import fs from 'node:fs'
import path from 'node:path'
import { pathToFileURL } from 'node:url'

const root = process.cwd()
const pagesDir = path.join(root, 'public/data/pages')
const {
  filterCatalogProducts,
  filterCatalogChildren,
} = await import(pathToFileURL(path.join(root, 'src/data/catalogFilters.js')).href)

function loadPage(slug) {
  const file = path.join(pagesDir, `${slug.replace(/[\\/]+/g, '__')}.json`)
  if (!fs.existsSync(file)) return null
  return JSON.parse(fs.readFileSync(file, 'utf8'))
}

function productsOn(slug) {
  const j = loadPage(slug)
  if (!j) return []
  const mt = Number(j.page?.mainprodtype || j.category?.mainprodtype || 4)
  return filterCatalogProducts(j.page?.products || [], slug, mt)
}

function childrenOn(slug) {
  const j = loadPage(slug)
  if (!j) return []
  const mt = Number(j.page?.mainprodtype || j.category?.mainprodtype || 4)
  const children = (j.page?.children || j.category?.children || []).map((c) => ({
    ...c,
    slug: String(c.slug || c.to || '').replace(/^\//, ''),
    to: c.to?.startsWith('/') ? c.to : `/${String(c.slug || c.to || '').replace(/^\//, '')}`,
    label: c.label || c.name,
  }))
  return filterCatalogChildren(children, slug, mt)
}

const hubs = {
  'Yantras home': 'c/yantras-and-mahayantras',
  'Yantra Sheets': 'p/yantras',
  'Siddh Meru Yantras': 'p/siddh-meru-yantras',
  'Silver Yantras': 'k/silver-yantra',
}

const unique = new Set()
const out = {}

for (const [label, slug] of Object.entries(hubs)) {
  const children = childrenOn(slug)
  const products = productsOn(slug)
  out[label] = {
    childCards: children.length,
    productCards: products.length,
    children: children.map((c) => c.label || c.slug),
  }
  for (const p of products) {
    const s = String(p.slug || p.to || '').replace(/^\//, '')
    if (s.startsWith('buy/')) unique.add(s)
  }
}

// Nav
const text = fs.readFileSync(path.join(root, 'src/data/categories.js'), 'utf8')
const block = text.slice(text.indexOf('export const yantraDropdown'), text.indexOf('export const idolsDropdown'))
const nav = [...block.matchAll(/\{ label: '([^']+)', to: '([^']+)'/g)].map((m) => ({
  label: m[1],
  to: m[2],
}))

console.log(JSON.stringify({
  uniqueYantraProductsShown: unique.size,
  navLinks: nav,
  hubs: out,
}, null, 2))
