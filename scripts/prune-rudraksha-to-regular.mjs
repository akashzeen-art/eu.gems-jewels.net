/**
 * Delete non-Regular Rudraksha product-details, then rebuild the archive.
 * Keeps Nepal/Java/Malas/Bracelets Regular SKUs only (84).
 *
 *   node scripts/prune-rudraksha-to-regular.mjs
 */
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { execFileSync } from 'node:child_process'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const root = path.resolve(__dirname, '..')
const detailsDir = path.join(root, 'public/data/product-details')
const archivePath = path.join(root, 'public/data/product-details.tar.gz')

const { KEPT_RUDRAKSHA_PRODUCT_SLUGS } = await import(
  pathToFileURL(path.join(root, 'src/data/rudrakshaRegular.js')).href
)

function isRudrakshaFile(slug, raw) {
  const mt = Number(raw?.info?.mainprodtype || raw?.raw?.mainprodtype || 0)
  if (mt === 3) return true
  return /rudraksha|mukhi|mala|kantha|bracelet|indrakshi|gauri-shankar/i.test(slug)
}

const files = fs.readdirSync(detailsDir).filter((f) => f.endsWith('.json'))
let deleted = 0
let keptRudraksha = 0
let other = 0

for (const f of files) {
  const slug = f.replace(/\.json$/, '').replace(/__/g, '/')
  const full = path.join(detailsDir, f)
  let data = null
  try {
    data = JSON.parse(fs.readFileSync(full, 'utf8'))
  } catch {
    continue
  }
  if (!isRudrakshaFile(slug, data)) {
    other++
    continue
  }
  if (KEPT_RUDRAKSHA_PRODUCT_SLUGS.has(slug)) {
    keptRudraksha++
    continue
  }
  fs.unlinkSync(full)
  deleted++
}

if (fs.existsSync(archivePath)) fs.unlinkSync(archivePath)
execFileSync('tar', ['-czf', archivePath, '-C', path.join(root, 'public/data'), 'product-details'], {
  stdio: 'inherit',
})

const after = fs.readdirSync(detailsDir).filter((f) => f.endsWith('.json')).length
console.log(JSON.stringify({
  keptRudraksha,
  deletedRudraksha: deleted,
  otherProductsKept: other,
  totalFilesAfter: after,
  archiveMb: Number((fs.statSync(archivePath).size / 1048576).toFixed(1)),
  expectedRudraksha: KEPT_RUDRAKSHA_PRODUCT_SLUGS.size,
}, null, 2))
