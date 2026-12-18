import fs from 'node:fs'
import path from 'node:path'

function clean(html = '') {
  let out = String(html)
  // Labelled Dimension / Weight rows (with or without values)
  out = out.replace(
    /(?:<br\s*\/?>|\n|\s)*<strong>\s*Dimension\s*:?\s*<\/strong>[\s\S]*?(?=(?:<br\s*\/?>|\n|\s)*<strong>|<ul>|<ol>|<\/p>|<h[1-6]|<\/div>|$)/gi,
    '',
  )
  out = out.replace(
    /(?:<br\s*\/?>|\n|\s)*<strong>\s*Weight\s*:?\s*<\/strong>[\s\S]*?(?=(?:<br\s*\/?>|\n|\s)*<strong>|<ul>|<ol>|<\/p>|<h[1-6]|<\/div>|$)/gi,
    '',
  )
  // Plain-text Dimension/Weight lines
  out = out.replace(/\bDimension\s*:\s*[^\n<]*/gi, '')
  out = out.replace(/\bWeight\s*:\s*[^\n<]*/gi, '')
  // Legacy article "Read More" links
  out = out.replace(
    /(?:<br\s*\/?>|\s)*<a[^>]*rudraksha-ratna\.com[^>]*>[\s\S]*?<\/a>/gi,
    '',
  )
  out = out.replace(/https?:\/\/(?:www\.)?rudraksha-ratna\.com[^\s"'<>]*/gi, '#')
  // Remaining size patterns like 2.1 (L) x 2.1 (W) Inches
  out = out.replace(
    /\b\d+(?:\.\d+)?\s*\(\s*[LWlw]\s*\)\s*[x×]\s*\d+(?:\.\d+)?\s*\(\s*[LWlw]\s*\)\s*(?:Inches?|inch|cm|mm)?/gi,
    '',
  )
  out = out.replace(/\b\d+(?:\.\d+)?\s*(?:gm|gms|grams?|kg|mm|cm|inch(?:es)?)\b/gi, '')
  out = out.replace(/(?:<br\s*\/?>\s*){3,}/gi, '<br><br>')
  out = out.replace(/\s{2,}/g, ' ')
  return out.trim()
}

const catalog = JSON.parse(fs.readFileSync('public/data/local-catalog.json', 'utf8'))
const DETAILS = 'public/data/product-details'
let n = 0
let still = 0
for (const [slug, p] of Object.entries(catalog.products || {})) {
  if (Number(p?.raw?.mainprodtype) !== 4) continue
  const raw = p.raw
  for (const f of ['long_description', 'description', 'short_description']) {
    if (raw[f]) raw[f] = clean(raw[f])
  }
  const file = path.join(DETAILS, `${slug.replace(/\//g, '__')}.json`)
  if (fs.existsSync(file)) {
    const data = JSON.parse(fs.readFileSync(file, 'utf8'))
    if (data.raw) {
      for (const f of ['long_description', 'description', 'short_description']) {
        if (data.raw[f]) data.raw[f] = clean(data.raw[f])
      }
      fs.writeFileSync(file, JSON.stringify(data))
    }
  }
  const text = `${raw.long_description || ''}\n${raw.description || ''}`
  if (/Dimension\s*:|Weight\s*:|\b\d+\s*(?:gm|gms|inch|inches)\b/i.test(text)) still += 1
  n += 1
}
fs.writeFileSync('public/data/local-catalog.json', JSON.stringify(catalog))
const shukra = catalog.products['buy/shukra-yantra-in-pure-silver'].raw.long_description
console.log('cleaned', n, 'still mention dim/weight', still)
console.log(shukra.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 400))
console.log('has Dimension?', /Dimension/i.test(shukra))
console.log('has Weight?', /Weight/i.test(shukra))
