import fs from 'node:fs'
import path from 'node:path'
import { pathToFileURL } from 'node:url'

const root = process.cwd()
const details = path.join(root, 'public/data/product-details')
const { LIVE_SEARCH_SLUGS } = await import(
  pathToFileURL(path.join(root, 'src/data/liveSearchAllowlist.js')).href
)

const missing = []
for (const slug of LIVE_SEARCH_SLUGS) {
  const file = path.join(details, `${slug.replace(/[\\/]+/g, '__')}.json`)
  if (!fs.existsSync(file)) missing.push(slug)
}
console.log(JSON.stringify({ live: LIVE_SEARCH_SLUGS.size, missing: missing.length, missing }, null, 2))
