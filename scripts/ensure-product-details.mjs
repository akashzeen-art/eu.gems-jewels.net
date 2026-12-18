/**
 * Ensure public/data/product-details exists for production builds.
 *
 * Always refresh from public/data/product-details.tar.gz when present so
 * CI/Vercel never keeps a stale pruned/incomplete folder.
 *
 *   node scripts/ensure-product-details.mjs
 */
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { execFileSync } from 'node:child_process'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const root = path.resolve(__dirname, '..')
const dataDir = path.join(root, 'public', 'data')
const detailsDir = path.join(dataDir, 'product-details')
const localArchive = path.join(dataDir, 'product-details.tar.gz')
const tmpDir = path.join(root, 'tmp')

function countJson(dir) {
  if (!fs.existsSync(dir)) return 0
  return fs.readdirSync(dir).filter((f) => f.endsWith('.json')).length
}

function wipeDetails() {
  if (!fs.existsSync(detailsDir)) return
  for (const name of fs.readdirSync(detailsDir)) {
    fs.unlinkSync(path.join(detailsDir, name))
  }
}

function extractArchive(archivePath) {
  fs.mkdirSync(detailsDir, { recursive: true })
  // Fresh extract — never merge with a stale pruned folder.
  wipeDetails()
  execFileSync('tar', ['-xzf', archivePath, '-C', dataDir], { stdio: 'inherit' })
}

function archiveEntryCount(archivePath) {
  try {
    const out = execFileSync('tar', ['-tzf', archivePath], { encoding: 'utf8' })
    return out.split(/\r?\n/).filter((l) => l.endsWith('.json')).length
  } catch {
    return 0
  }
}

const archiveCount = fs.existsSync(localArchive) ? archiveEntryCount(localArchive) : 0
const existing = countJson(detailsDir)

if (fs.existsSync(localArchive)) {
  // Refresh when missing, thin, or out of sync with the committed archive.
  if (existing !== archiveCount || existing < 100) {
    console.log(
      `Extracting product-details.tar.gz (disk=${existing}, archive=${archiveCount})…`,
    )
    extractArchive(localArchive)
  } else {
    console.log(`product-details ready (${existing} files, matches archive)`)
  }
} else if (existing > 100) {
  console.log(`product-details ready (${existing} files, no archive)`)
} else if (process.env.PRODUCT_DETAILS_URL) {
  fs.mkdirSync(tmpDir, { recursive: true })
  const archivePath = path.join(tmpDir, 'product-details.tar.gz')
  console.log('Downloading product-details archive…')
  console.log(process.env.PRODUCT_DETAILS_URL)
  const res = await fetch(process.env.PRODUCT_DETAILS_URL, { redirect: 'follow' })
  if (!res.ok) {
    console.error(`Download failed: HTTP ${res.status}`)
    process.exit(1)
  }
  fs.writeFileSync(archivePath, Buffer.from(await res.arrayBuffer()))
  extractArchive(archivePath)
} else {
  console.error('No product-details folder or public/data/product-details.tar.gz found.')
  process.exit(1)
}

const after = countJson(detailsDir)
console.log(`product-details ready (${after} files)`)
if (after < 100) {
  console.error('Extract produced too few files')
  process.exit(1)
}
