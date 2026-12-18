import fs from 'node:fs'
const t = fs.readFileSync('src/data/categories.js', 'utf8')
const start = t.indexOf('export const rudrakshaDropdown')
const end = t.indexOf('export const gemstonesDropdown')
const block = t.slice(start, end)
const titles = [...block.matchAll(/title:\s*"([^"]+)"/g)].map((m) => m[1])
const sections = block.split(/title:\s*"/).slice(1)
for (const section of sections) {
  const title = section.slice(0, section.indexOf('"'))
  const links = (section.match(/\{ label:/g) || []).length
  if (title) console.log(title, links)
}
console.log('titles', titles)
