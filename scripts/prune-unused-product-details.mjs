/**
 * Delete product-details JSON that are NOT in the live website catalogue.
 * Uses the same allowlist as search (rebuilds it first).
 * Then rebuilds public/data/product-details.tar.gz
 *
 *   node scripts/prune-unused-product-details.mjs
 *   node scripts/prune-unused-product-details.mjs --dry-run
 */
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { execFileSync } from 'node:child_process'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const root = path.resolve(__dirname, '..')
const detailsDir = path.join(root, 'public/data/product-details')
const archivePath = path.join(root, 'public/data/product-details.tar.gz')
const dryRun = process.argv.includes('--dry-run')

// Rebuild live allowlist from catalogue filters first.
execFileSync(process.execPath, [path.join(root, 'scripts/build-product-search-index.mjs')], {
  cwd: root,
  stdio: 'inherit',
})

const { LIVE_SEARCH_SLUGS } = await import(
  pathToFileURL(path.join(root, 'src/data/liveSearchAllowlist.js')).href + `?t=${Date.now()}`
)

const keep = LIVE_SEARCH_SLUGS
const files = fs.readdirSync(detailsDir).filter((f) => f.endsWith('.json'))
const toDelete = []
let keepCount = 0
let deleteBytes = 0
let keepBytes = 0

for (const f of files) {
  const slug = f.replace(/\.json$/, '').replace(/__/g, '/')
  const full = path.join(detailsDir, f)
  const size = fs.statSync(full).size
  if (keep.has(slug)) {
    keepCount++
    keepBytes += size
  } else {
    toDelete.push(full)
    deleteBytes += size
  }
}

console.log(JSON.stringify({
  dryRun,
  keep: keepCount,
  delete: toDelete.length,
  allowlist: keep.size,
  keepMb: Number((keepBytes / 1048576).toFixed(1)),
  deleteMb: Number((deleteBytes / 1048576).toFixed(1)),
}, null, 2))

if (dryRun) process.exit(0)

for (const full of toDelete) fs.unlinkSync(full)

if (fs.existsSync(archivePath)) fs.unlinkSync(archivePath)
execFileSync('tar', ['-czf', archivePath, '-C', path.join(root, 'public/data'), 'product-details'], {
  stdio: 'inherit',
})

const after = fs.readdirSync(detailsDir).filter((f) => f.endsWith('.json')).length
const archMb = (fs.statSync(archivePath).size / 1048576).toFixed(1)
console.log(`Done. Kept ${after} files. Archive ${archMb} MB → ${archivePath}`)
