/**
 * Point selected Java (Indonesian) Rudraksha entries in rudrakshaRegularMap.js
 * at gems.b-cdn.net. Only the numbers listed below change; others keep their
 * local /image/javarudrakhs/* file. Safe to re-run.
 */
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const file = path.resolve(__dirname, '../src/data/rudrakshaRegularMap.js')

const BASE = 'https://gems.b-cdn.net/Java%20(Indonesian)%20Rudraksha/'
const FILES = {
  '07': '7%20Mukhi%20Java%20Rudraksha.png',
  '08': '08_8_mukhi_java_rudraksha.jpg',
  '09': '09_9_mukhi_java_rudraksha.jpg',
  '10': '10_10_mukhi_java_rudraksha.jpg',
  '11': '11_11_mukhi_java_rudraksha.jpg',
  '12': '12_12_mukhi_java_rudraksha.jpg',
  '19': '19_19_mukhi_java_rudraksha.jpg',
  '21': '21_21_mukhi_java_rudraksha.jpg',
  '25': '25_garbh_gauri_java_rudraksha.jpg',
  '26': '26_rare_21_plus_mukhi_java_rudraksha.jpg',
}

if (process.argv.includes('--check')) {
  for (const f of Object.values(FILES)) {
    const url = BASE + f
    const r = await fetch(url, { method: 'HEAD' })
    console.log(r.status, r.headers.get('content-type'), f)
  }
  process.exit(0)
}

let src = fs.readFileSync(file, 'utf8')
let count = 0
src = src.replace(/\/image\/javarudrakhs\/(\d{2})-[^"]+\.jpg/g, (m, n) => {
  const f = FILES[n]
  if (!f) return m
  count++
  return BASE + f
})
fs.writeFileSync(file, src)
console.log(`replaced ${count} image paths`)
