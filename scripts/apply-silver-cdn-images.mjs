/**
 * Point the 16 Silver Yantra product images (src/data/yantraProductImages.js)
 * at gems.b-cdn.net/silver%20yantras/*. Safe to re-run.
 *   node scripts/apply-silver-cdn-images.mjs          # apply
 *   node scripts/apply-silver-cdn-images.mjs --check  # HEAD-check every URL
 */
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const file = path.resolve(__dirname, '../src/data/yantraProductImages.js')

const BASE = 'https://gems.b-cdn.net/silver%20yantras/'

// slug -> CDN file name. Order = the 16 products on /k/silver-yantra.
const MAP = {
  'buy/budha-yantra-in-pure-silver': '01_Budha_Yantra_in_Pure_Silver.jpg',
  'buy/surya-yantra-in-pure-silver': '02_Surya_Yantra_in_Pure_Silver.jpg',
  'buy/mangal-yantra-in-pure-silver': '03_Mangal_Yantra_in_Pure_Silver.jpg',
  'buy/ketu-yantra-in-pure-silver': '04_Ketu_Yantra_in_Pure_Silver.jpg',
  'buy/shani-yantra-in-pure-silver': '05_Shani_Yantra_in_Pure_Silver.jpg',
  'buy/shukra-yantra-in-pure-silver': '06_Shukra_Yantra_in_Pure_Silver.jpg',
  'buy/kuber-yantra-in-pure-silver': '07_Kuber_Yantra_in_Pure_Silver.jpg',
  'buy/chandra-yantra-in-pure-silver': '08_Chandra_Yantra_in_Pure_Silver.jpg',
  'buy/rahu-yantra-in-pure-silver': '09_Rahu_Yantra_in_Pure_Silver.jpg',
  'buy/siddh-shani-yantra-in-pure-silver': '10_Siddh_Shani_Yantra_in_Pure_Silver.jpg',
  'buy/vastu-devata-yantra-in-pure-silver': '11_Vastu_Devata_Yantra_in_Pure_Silver.jpg',
  'buy/kanak-dhara-laxmi-yantra-in-pure-silver': '12_Kanak_Dhara_Laxmi_Yantra_in_Pure_Silver.jpg',
  'buy/shri-navgraha-yantra-in-pure-silver': '01_Shri_Navgraha_Yantra_in_Pure_Silver.png',
  'buy/mahamrityunjaya-yantra-in-pure-silver': '02_Mahamrityunjaya_Yantra_in_Pure_Silver.png',
  'buy/mangal-yantra-in-pure-silver-999': '03_Mangal_Yantra_in_Pure_Silver_999.png',
  'buy/siddh-buddh-yantra-in-pure-silver-999': '04_Siddh_Buddh_Yantra_in_Pure_Silver_999.png',
}

const urls = Object.entries(MAP).map(([slug, f]) => [slug, BASE + encodeURIComponent(f)])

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
console.log(`updated ${count} of ${urls.length} Silver Yantra image entries`)
