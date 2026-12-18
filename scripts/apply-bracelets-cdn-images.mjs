/**
 * Point every Rudraksha Bracelet entry in rudrakshaRegularMap.js at
 * gems.b-cdn.net/Rudraksha%20Bracelets/*. Safe to re-run.
 *   node scripts/apply-bracelets-cdn-images.mjs          # apply
 *   node scripts/apply-bracelets-cdn-images.mjs --check  # HEAD-check every URL
 */
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const file = path.resolve(__dirname, '../src/data/rudrakshaRegularMap.js')

const BASE = 'https://gems.b-cdn.net/Rudraksha%20Bracelets/'
const FILES = {
  '01': '01_1_mukhi_rudraksha_bracelet.jpg',
  '02': '2%20Mukhi%20Rudraksha%20Bracelet.png',
  '03': '3%20Mukhi%20Rudraksha%20Bracelet..png',
  '04': '4%20Mukhi%20Rudraksha%20Bracelet..png',
  '05': '5_Mukhi_Rudraksha_Bracelet.jpg',
  '06': '6_Mukhi_Rudraksha_Bracelet.jpg',
  '07': '7_Mukhi_Rudraksha_Bracelet.jpg',
  '08': '8_Mukhi_Rudraksha_Bracelet.jpg',
  '09': '9_Mukhi_Rudraksha_Bracelet.jpg',
  10: '10_Mukhi_Rudraksha_Bracelet.jpg',
  11: '11_Mukhi_Rudraksha_Bracelet.jpg',
  12: '12_Mukhi_Rudraksha_Bracelet.jpg',
  13: '13_Mukhi_Rudraksha_Bracelet.png',
  14: '14_Mukhi_Rudraksha_Bracelet.jpg',
  15: '15%20Mukhi%20Rudraksha%20Bracelet.png',
  16: '16mukhi.png',
}

if (process.argv.includes('--check')) {
  for (const f of Object.values(FILES)) {
    const r = await fetch(BASE + f, { method: 'HEAD' })
    console.log(r.status, r.headers.get('content-type'), f)
  }
  process.exit(0)
}

let src = fs.readFileSync(file, 'utf8')
let count = 0
src = src.replace(/\/image\/bracelet\/(\d{2})-[^"]+\.jpg/g, (m, n) => {
  const f = FILES[n]
  if (!f) return m
  count++
  return BASE + f
})
fs.writeFileSync(file, src)
console.log(`replaced ${count} image paths`)
