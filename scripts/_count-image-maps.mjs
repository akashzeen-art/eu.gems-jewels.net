import fs from 'node:fs'
import { pathToFileURL } from 'node:url'
import path from 'node:path'

const root = process.cwd()
const { LIVE_SEARCH_SLUGS } = await import(
  pathToFileURL(path.join(root, 'src/data/liveSearchAllowlist.js')).href
)

function countMap(file) {
  const text = fs.readFileSync(file, 'utf8')
  const re = /"(buy\/[^"]+)":\s*"([^"]+)"/g
  let total = 0
  let live = 0
  let dead = 0
  let m
  while ((m = re.exec(text))) {
    total++
    if (LIVE_SEARCH_SLUGS.has(m[1])) live++
    else dead++
  }
  console.log(file, { total, live, dead })
}

for (const f of [
  'src/data/gemstoneProductImages.js',
  'src/data/yantraProductImages.js',
  'src/data/idolProductImages.js',
  'src/data/pujaProductImages.js',
]) {
  if (fs.existsSync(f)) countMap(f)
}
