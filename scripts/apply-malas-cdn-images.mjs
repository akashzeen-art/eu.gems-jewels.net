/**
 * Point every Rudraksha Mala & Kantha entry in rudrakshaRegularMap.js at
 * gems.b-cdn.net/Rudraksha%20Malas/*. Safe to re-run.
 *   node scripts/apply-malas-cdn-images.mjs          # apply
 *   node scripts/apply-malas-cdn-images.mjs --check  # HEAD-check every URL
 */
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const file = path.resolve(__dirname, '../src/data/rudrakshaRegularMap.js')

const BASE = 'https://gems.b-cdn.net/Rudraksha%20Malas/'
const nn = (n) => String(n).padStart(2, '0')
const FILES = Object.fromEntries(
  Array.from({ length: 16 }, (_, i) => [nn(i + 1), `${nn(i + 1)}_${i + 1}_Mukhi_Rudraksha_Mala.jpg`])
)

if (process.argv.includes('--check')) {
  for (const f of Object.values(FILES)) {
    const r = await fetch(BASE + f, { method: 'HEAD' })
    console.log(r.status, r.headers.get('content-type'), f)
  }
  process.exit(0)
}

let src = fs.readFileSync(file, 'utf8')
let count = 0
src = src.replace(/\/image\/rudrakshmalas\/(\d{2})-[^"]+\.jpg/g, (m, n) => {
  const f = FILES[n]
  if (!f) return m
  count++
  return BASE + f
})
fs.writeFileSync(file, src)
console.log(`replaced ${count} image paths`)
