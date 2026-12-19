/**
 * Build slug → Excel `final price (EUR)` map from GemsJewelsPrices_USD_EUR.xlsx
 *
 *   node scripts/build-excel-eur-prices.mjs
 */
import fs from 'node:fs'
import path from 'node:path'
import { createRequire } from 'node:module'
import { fileURLToPath } from 'node:url'
import { CURATED_PUJAS } from '../src/data/curatedPujas.js'

const require = createRequire(import.meta.url)
const XLSX = require('xlsx')

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const root = path.resolve(__dirname, '..')
const excelFile = path.join(root, 'GemsJewelsPrices_USD_EUR.xlsx')
const outFile = path.join(root, 'src', 'data', 'excelEurPrices.js')

function slugFromUrl(url = '') {
  const m = String(url || '').match(/\/(buy\/[^/?#]+)/i)
  return m ? m[1] : ''
}

function normName(name = '') {
  return String(name || '').trim().toLowerCase()
}

const wb = XLSX.readFile(excelFile)
const bySlug = {}

for (const sheet of ['Rudraksha', 'Gemstones', 'Yantras', 'Idols']) {
  const rows = XLSX.utils.sheet_to_json(wb.Sheets[sheet], { defval: '' })
  for (const row of rows) {
    const slug = slugFromUrl(row['URL(USD)'] || row['URL(INR)'] || row['URL(EUR)'])
    const eur = Number(row['final price (EUR)'])
    if (!slug || !Number.isFinite(eur) || eur <= 0) continue
    bySlug[slug] = Math.round(eur)
  }
}

const pujaEurByName = new Map()
for (const row of XLSX.utils.sheet_to_json(wb.Sheets['Pujas'], { defval: '' })) {
  const eur = Number(row['final price (EUR)'])
  if (!Number.isFinite(eur) || eur <= 0) continue
  pujaEurByName.set(normName(row['Product Name']), Math.round(eur))
}

for (const puja of CURATED_PUJAS) {
  const eur = pujaEurByName.get(normName(puja.name))
  if (eur == null) continue
  bySlug[puja.slug] = eur
}

const keys = Object.keys(bySlug).sort()
const body = keys.map((slug) => `  '${slug}': ${bySlug[slug]},`).join('\n')

const source = `/** Auto-generated from GemsJewelsPrices_USD_EUR.xlsx — do not edit by hand.
 *  Values are Excel column \`final price (EUR)\`.
 *  Regenerate: node scripts/build-excel-eur-prices.mjs
 */
export const EXCEL_EUR_FINAL_PRICES = {
${body}
}

export function getExcelFinalEur(slug = '') {
  const key = String(slug || '').replace(/^\\//, '').trim()
  if (!key) return null
  const n = EXCEL_EUR_FINAL_PRICES[key]
  return Number.isFinite(n) && n > 0 ? n : null
}
`

fs.writeFileSync(outFile, source)
console.log(`Wrote ${keys.length} Excel EUR prices → ${path.relative(root, outFile)}`)
