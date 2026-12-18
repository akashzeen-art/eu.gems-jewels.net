import fs from 'fs'
import { JAVA_RUDRAKSHA_CHILD_IMAGES } from '../src/data/javaRudrakshaImages.js'

function escapeRe(s) {
  return String(s).replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

const mapPath = new URL('../src/data/rudrakshaRegularMap.js', import.meta.url)
let mapSrc = fs.readFileSync(mapPath, 'utf8')
let mapCount = 0
for (const [slug, cdn] of Object.entries(JAVA_RUDRAKSHA_CHILD_IMAGES)) {
  const re = new RegExp(
    `("productSlug":\\s*"${escapeRe(slug)}"[\\s\\S]*?"img":\\s*")(/image/javarudrakhs/[^"]+)(")`,
    'g',
  )
  mapSrc = mapSrc.replace(re, (_m, a, _old, c) => {
    mapCount += 1
    return `${a}${cdn}${c}`
  })
}
fs.writeFileSync(mapPath, mapSrc)

const catPath = new URL('../src/data/categories.js', import.meta.url)
let catSrc = fs.readFileSync(catPath, 'utf8')
let catCount = 0
for (const [slug, cdn] of Object.entries(JAVA_RUDRAKSHA_CHILD_IMAGES)) {
  const re = new RegExp(
    `(to:\\s*"/${escapeRe(slug)}"\\s*,\\s*img:\\s*")(/image/javarudrakhs/[^"]+)(")`,
    'g',
  )
  catSrc = catSrc.replace(re, (_m, a, _old, c) => {
    catCount += 1
    return `${a}${cdn}${c}`
  })
}
fs.writeFileSync(catPath, catSrc)

const leftMap = (mapSrc.match(/\/image\/javarudrakhs\//g) || []).length
const leftCat = (catSrc.match(/\/image\/javarudrakhs\//g) || []).length
console.log(JSON.stringify({ mapCount, catCount, leftMap, leftCat }, null, 2))
