import fs from 'node:fs'

const c = JSON.parse(fs.readFileSync('public/data/local-catalog.json', 'utf8'))
const products = Object.entries(c.products || {}).filter(([, p]) => Number(p?.raw?.mainprodtype) === 4)

let withLong = 0
let withDesc = 0
let withWeightMention = 0
const weightRe = /\b\d+(?:\.\d+)?\s*(?:gm|gms|grams?|g\b|kg|mm|inch(?:es)?|cm)\b/i
const samples = []

for (const [slug, p] of products) {
  const d = p.raw || {}
  const long = String(d.long_description || '')
  const desc = String(d.description || '')
  if (long.trim()) withLong += 1
  if (desc.trim()) withDesc += 1
  if (weightRe.test(long) || weightRe.test(desc)) {
    withWeightMention += 1
    if (samples.length < 8) samples.push(slug)
  }
}

console.log({
  total: products.length,
  withLong,
  withDesc,
  withWeightMention,
  samples,
})

// variant labels with size
let variantSize = 0
for (const [, p] of products) {
  for (const v of p.raw?.product_variant_data || []) {
    const label = String(v.variant_name || v.name || '')
    if (weightRe.test(label) || /\d+\s*x\s*\d+/i.test(label)) {
      variantSize += 1
      break
    }
  }
}
console.log({ productsWithSizeVariants: variantSize })

const ann = c.products['buy/annapurna-yantra']?.raw
fs.writeFileSync(
  'scripts/_annapurna-long.html',
  String(ann?.long_description || ann?.description || ''),
)
console.log('wrote annapurna long', (ann?.long_description || '').length)
