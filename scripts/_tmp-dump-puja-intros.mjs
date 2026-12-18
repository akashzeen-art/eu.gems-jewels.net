import fs from 'node:fs'
import { filterCatalogChildren } from '../src/data/catalogFilters.js'

const pagesDir = 'public/data/pages'
function load(slug) {
  const f = `${pagesDir}/${slug.replace(/\//g, '__')}.json`
  if (!fs.existsSync(f)) return null
  return JSON.parse(fs.readFileSync(f, 'utf8'))
}
function slugOf(i) {
  return String(i.slug || i.to || '')
    .replace(/^\//, '')
    .trim()
}
function plain(html = '') {
  return String(html)
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/\s+/g, ' ')
    .trim()
}

const queue = ['c/online-puja-services']
const visited = new Set()
const out = []
while (queue.length) {
  const slug = queue.shift()
  if (!slug || visited.has(slug)) continue
  visited.add(slug)
  const d = load(slug)
  if (!d) continue
  const main = Number(d.page?.mainprodtype || 1)
  const kids = filterCatalogChildren(d.page?.children || d.category?.children || [], slug, main)
  const intro = d.page?.intro || {}
  const html = intro.descriptionHtml || intro.rawIntro?.intro_content || ''
  const text = intro.description || ''
  const content = plain(html || text)
  if (content.length > 40) {
    out.push({ slug, title: intro.title || d.category?.name || slug, content })
  }
  for (const c of kids) {
    const s = slugOf(c)
    if (s && !s.startsWith('buy/')) queue.push(s)
  }
}
fs.writeFileSync('scripts/_puja-intros-dump.json', JSON.stringify(out, null, 2))
console.log('dumped', out.length)
