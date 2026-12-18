/**
 * Point the 16 Siddh Meru Yantra product images (src/data/yantraProductImages.js)
 * at gems.b-cdn.net/siddh%20meru%20yantras/*. Safe to re-run.
 *   node scripts/apply-siddh-meru-cdn-images.mjs          # apply
 *   node scripts/apply-siddh-meru-cdn-images.mjs --check  # HEAD-check every URL
 */
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const file = path.resolve(__dirname, '../src/data/yantraProductImages.js')

const BASE = 'https://gems.b-cdn.net/siddh%20meru%20yantras/'
const enc = (name) => BASE + encodeURIComponent(name).replace(/%2B/g, '+') + '.png'

// slug -> file name on the CDN (without .png). Order = the 16 products on /p/siddh-meru-yantras.
const MAP = {
  'buy/siddh-meru-kamdev-yantra': 'Siddh Meru Kamdev Yantra',
  'buy/siddh-meru-krishna-yantra': 'Siddh Meru Krishna Yantra',
  'buy/siddh-meru-santan-gopal-yantra': 'Siddh Meru Santan Gopal Yantra',
  'buy/siddh-meru-shiva-yantra': 'Siddh Meru Shiva Yantra',
  'buy/siddh-meru-saraswati-yantra': 'Siddh Meru Saraswati Yantra',
  'buy/siddh-meru-mahamrityunjaya-yantra': 'Siddh Meru Mahamrityunjaya Yantra',
  'buy/siddh-meru-gayatri-yantra': 'Siddh Meru Gayatri Yantra',
  'buy/siddh-meru-katyayani-yantra': 'Siddh Meru Katyayani Yantra',
  'buy/siddh-meru-vishnu-yantra': 'Siddh Meru Vishnu Yantra',
  'buy/maha-siddh-baglamukhi-yantra': 'Maha Siddh Baglamukhi Yantra on Lotus',
  'buy/maha-siddh-sudarshan-yantra': 'Maha Siddh Sudarshan Yantra on Lotus',
  'buy/maha-siddh-mahamrityunjaya-yantra': 'Maha Siddh Mahamrityunjaya Yantra on Lotus',
  'buy/siddh-meru-dhan-akarshan-yantra-on-lotus': 'Siddh Meru Dhan Akarshan Yantra on Lotus',
  'buy/siddh-meru-ganesh-yantra-on-lotus': 'Siddh Meru Ganesh Yantra on Lotus',
  'buy/siddh-meru-gayatri-yantra-on-lotus': 'Siddh Meru Gayatri Yantra on Lotus',
  'buy/siddh-meru-kamdev-yantra-on-lotus': 'Siddh Meru Kamdev Yantra on Lotus',
}

const urls = Object.entries(MAP).map(([slug, name]) => [slug, enc(name)])

if (process.argv.includes('--check')) {
  for (const [slug, url] of urls) {
    const r = await fetch(url, { method: 'HEAD' })
    console.log(r.status, r.headers.get('content-type'), slug)
  }
  process.exit(0)
}

let src = fs.readFileSync(file, 'utf8')
let count = 0
for (const [slug, url] of urls) {
  const re = new RegExp(`("${slug.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}"\\s*:\\s*)"[^"]*"`)
  if (!re.test(src)) {
    console.log(`not found: ${slug}`)
    continue
  }
  src = src.replace(re, (_m, pre) => `${pre}"${url}"`)
  count++
}
fs.writeFileSync(file, src)
console.log(`updated ${count} of ${urls.length} Siddh Meru image entries`)
