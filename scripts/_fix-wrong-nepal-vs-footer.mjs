/** Strip Rudraksha Nepal-vs-Java footer from non-Rudraksha product details. */
import fs from 'node:fs'
import path from 'node:path'

const dir = path.join(process.cwd(), 'public/data/product-details')
let n = 0
for (const name of fs.readdirSync(dir)) {
  if (!name.endsWith('.json')) continue
  const file = path.join(dir, name)
  const data = JSON.parse(fs.readFileSync(file, 'utf8'))
  const raw = data.raw
  if (!raw?.long_description) continue
  const label = `${raw.product_name || ''} ${raw.name || ''} ${name}`
  const mt = Number(raw.mainprodtype || 0)
  const isRudraksha =
    mt === 3
    || (
      /rudraksha|(?:^|[\s/-])\d+-mukhi(?:[\s/-]|$)|trijuti|savar|(?<![a-z])(?:mala|kantha|bracelet)(?![a-z])/i.test(label)
      && !/yantra|puja|yajna|yagna|idol|statue|murti|homam/i.test(label)
    )
  if (isRudraksha) continue
  if (!/Nepal\s*vs\.?\s*Java|bead depicted in the above image/i.test(raw.long_description)) continue
  raw.long_description = String(raw.long_description)
    .replace(
      /<p>\s*(?:<strong>\s*)?The bead depicted in the above image will be dispatched to you\.?\s*(?:<\/strong>\s*)?<\/p>/gi,
      '',
    )
    .replace(/<h([1-6])[^>]*>\s*Nepal\s*vs\.?\s*Java\s*<\/h\1>[\s\S]*$/i, '')
    .replace(/<p[^>]*>\s*(?:&nbsp;|\s|<br\s*\/?>)*<\/p>/gi, '')
    .trim()
  fs.writeFileSync(file, JSON.stringify(data))
  n++
  console.log('fixed', name)
}
console.log('fixed count', n)
