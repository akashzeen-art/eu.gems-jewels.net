import fs from 'fs'
import path from 'path'

const root = process.cwd()
const publicDir = path.join(root, 'public')
const listPath = path.join(root, 'unused-images.json')
const list = JSON.parse(fs.readFileSync(listPath, 'utf8'))

// Extra source folders that only duplicate CDN assets (no local path refs in code).
const extraDirs = [
  path.join(publicDir, 'image', 'new sidh'),
  path.join(publicDir, 'image', 'new silver'),
]

let deleted = 0
let bytes = 0
const errors = []

function removeFile(abs) {
  try {
    if (!fs.existsSync(abs)) return
    bytes += fs.statSync(abs).size
    fs.unlinkSync(abs)
    deleted += 1
  } catch (e) {
    errors.push(`${abs}: ${e.message}`)
  }
}

for (const rel of list) {
  removeFile(path.join(publicDir, rel))
}

function walk(dir, out = []) {
  if (!fs.existsSync(dir)) return out
  for (const name of fs.readdirSync(dir)) {
    const p = path.join(dir, name)
    const st = fs.statSync(p)
    if (st.isDirectory()) walk(p, out)
    else out.push(p)
  }
  return out
}

function removeDir(dir) {
  if (!fs.existsSync(dir)) return
  for (const f of walk(dir)) removeFile(f)
  // remove empty dirs bottom-up
  const dirs = []
  const collect = (d) => {
    for (const name of fs.readdirSync(d)) {
      const p = path.join(d, name)
      if (fs.statSync(p).isDirectory()) collect(p)
    }
    dirs.push(d)
  }
  collect(dir)
  for (const d of dirs) {
    try {
      fs.rmdirSync(d)
    } catch {
      /* ignore */
    }
  }
}

for (const d of extraDirs) removeDir(d)

// prune empty directories under public/image and public/images
function pruneEmpty(dir) {
  if (!fs.existsSync(dir)) return false
  let empty = true
  for (const name of fs.readdirSync(dir)) {
    const p = path.join(dir, name)
    if (fs.statSync(p).isDirectory()) {
      if (!pruneEmpty(p)) empty = false
    } else empty = false
  }
  if (empty && dir !== publicDir) {
    try {
      fs.rmdirSync(dir)
      return true
    } catch {
      return false
    }
  }
  return false
}
pruneEmpty(path.join(publicDir, 'image'))
pruneEmpty(path.join(publicDir, 'images'))

console.log('DELETED_FILES', deleted)
console.log('FREED_MB', (bytes / (1024 * 1024)).toFixed(1))
if (errors.length) {
  console.log('ERRORS', errors.length)
  errors.slice(0, 10).forEach((e) => console.log(e))
}
