/**
 * Match user price list (carat + stone family) to GEMSTONE_PRODUCT_IMAGES slugs.
 * Writes src/data/gemstoneFixedPrices.js
 */
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { GEMSTONE_PRODUCT_IMAGES } from '../src/data/gemstoneProductImages.js'

const __dirname = path.dirname(fileURLToPath(import.meta.url))

/** Parse Indian-format prices like 1,30,380 → 130380 */
function parsePrice(raw) {
  return Number(String(raw).replace(/,/g, ''))
}

/** Extract carat/cent number from product name or slug */
function extractWeight(text = '') {
  const t = String(text)
  let m = t.match(/(\d+(?:\.\d+)?)\s*carats?\b/i)
  if (m) return { value: Number(m[1]), unit: 'carat' }
  m = t.match(/(\d+(?:\.\d+)?)\s*cents?\b/i)
  if (m) return { value: Number(m[1]), unit: 'cent' }
  // slug form: 3-22-carats, 4-090-carats, 30-cents, 11-30-carats
  m = t.match(/(\d+)[-.](\d+)-carats?\b/i)
  if (m) return { value: Number(`${m[1]}.${m[2]}`), unit: 'carat' }
  m = t.match(/(\d+(?:\.\d+)?)-carats?\b/i)
  if (m) return { value: Number(m[1]), unit: 'carat' }
  m = t.match(/(\d+)[-.](\d+)-cents?\b/i)
  if (m) return { value: Number(`${m[1]}.${m[2]}`), unit: 'cent' }
  m = t.match(/(\d+(?:\.\d+)?)-cents?\b/i)
  if (m) return { value: Number(m[1]), unit: 'cent' }
  // 13-30-carat (singular)
  m = t.match(/(\d+)[-.](\d+)-carat\b/i)
  if (m) return { value: Number(`${m[1]}.${m[2]}`), unit: 'carat' }
  m = t.match(/(\d+(?:\.\d+)?)-carat\b/i)
  if (m) return { value: Number(m[1]), unit: 'carat' }
  return null
}

function familyFromCategory(cat = '') {
  const c = cat.toLowerCase()
  if (/yellow sapphire/.test(c)) return 'yellow-sapphire'
  if (/blue sapphire/.test(c)) return 'blue-sapphire'
  if (/diamond/.test(c)) return 'diamond'
  if (/emerald/.test(c)) return 'emerald'
  if (/ruby/.test(c)) return 'ruby'
  if (/red coral \(italy\)|red coral \(italy/.test(c)) return 'coral-italy'
  if (/red coral \(japan\)/.test(c)) return 'coral-japan'
  if (/gomed/.test(c)) return 'gomed'
  if (/basra pearl/.test(c)) return 'basra'
  if (/kanak kheth|cats eye.*kanak/.test(c)) return 'kanak-cats'
  if (/amethyst/.test(c)) return 'amethyst'
  if (/opal/.test(c)) return 'opal'
  if (/citrine/.test(c)) return 'citrine'
  if (/moonstone|moon stone/.test(c)) return 'moon'
  if (/tiger eye/.test(c)) return 'tiger'
  if (/red garnet/.test(c)) return 'garnet'
  if (/amber/.test(c)) return 'amber'
  if (/blue jade/.test(c)) return 'blue-jade'
  if (/green jade/.test(c)) return 'green-jade'
  if (/carnelian/.test(c)) return 'carnelian'
  if (/serpentine/.test(c)) return 'serpentine'
  if (/white coral/.test(c)) return 'white-coral'
  if (/white topaz/.test(c)) return 'white-topaz'
  if (/black cats eye/.test(c)) return 'black-cats'
  if (/cats eye india/.test(c)) return 'cats-india'
  if (/pink sapphire/.test(c)) return 'pink-sapphire'
  if (/purple sapphire|khooni/.test(c)) return 'purple-sapphire'
  return null
}

function familyFromSlug(slug = '') {
  const s = slug.toLowerCase()
  if (/yellow-sapphire|pukhraj/.test(s)) return 'yellow-sapphire'
  if (/blue-sapphire/.test(s)) return 'blue-sapphire'
  if (/diamond/.test(s)) return 'diamond'
  if (/emerald|green-emerald/.test(s)) return 'emerald'
  if (/ruby|mozambique-ruby|indian-ruby|manik/.test(s)) return 'ruby'
  if (/italian-coral|red-italian-coral|red-coral-italian/.test(s)) return 'coral-italy'
  if (/japanese-coral|red-japanese|japan/.test(s) && /coral/.test(s)) return 'coral-japan'
  if (/gomed|african-gomed|indian-gomed/.test(s)) return 'gomed'
  if (/basra|pearl/.test(s) && /basra|pearl/.test(s)) return 'basra'
  if (/kanak-kheth|cats-eye-lehsunia|cats-eye---kanak|cats-eye-kanak/.test(s)) return 'kanak-cats'
  if (/amethyst/.test(s)) return 'amethyst'
  if (/opal/.test(s)) return 'opal'
  if (/citrine/.test(s)) return 'citrine'
  if (/moon-stone|moonstone|chandramani/.test(s)) return 'moon'
  if (/tiger-eye/.test(s)) return 'tiger'
  if (/garnet/.test(s)) return 'garnet'
  if (/amber|baltic/.test(s)) return 'amber'
  if (/blue-jade/.test(s)) return 'blue-jade'
  if (/green-jade/.test(s)) return 'green-jade'
  if (/carnelian/.test(s)) return 'carnelian'
  if (/serpentine/.test(s)) return 'serpentine'
  if (/white-coral/.test(s)) return 'white-coral'
  if (/white-topaz/.test(s)) return 'white-topaz'
  if (/black-cats-eye/.test(s)) return 'black-cats'
  if (/cats-eye-orissa|cats-eye-india|orissa-bihar/.test(s)) return 'cats-india'
  if (/pink-sapphire/.test(s)) return 'pink-sapphire'
  if (/purple-sapphire|khooni|violet/.test(s)) return 'purple-sapphire'
  return null
}

// Price rows from user (category, item name, price string)
const ROWS = `
Yellow Sapphire Stone	Yellow Sapphire (Pukhraj) - 3.22 Carats	15,939
Yellow Sapphire Stone	Yellow Sapphire (Pukhraj) - 4.37 Carats	21,632
Yellow Sapphire Stone	Yellow Sapphire (Pukhraj) - 4.96 Carats	24,552
Yellow Sapphire Stone	Yellow Sapphire - 4.02 Carats	42,713
Yellow Sapphire Stone	Yellow Sapphire (Pukhraj) - 5.76 Carats	57,600
Yellow Sapphire Stone	Yellow Sapphire - 6.15 Carats	1,30,380
Yellow Sapphire Stone	Yellow Sapphire - 7.93 Carats	1,68,116
Yellow Sapphire Stone	Yellow Sapphire - 8.75 Carats	1,85,500
Yellow Sapphire Stone	Yellow Sapphire Stone - 4.97 Carats	2,58,440
Yellow Sapphire Stone	Yellow Sapphire - 7.65 Carats	2,76,640
Yellow Sapphire Stone	Yellow Sapphire - 10.29 Carats	3,49,860
Yellow Sapphire Stone	Yellow Sapphire Stone - 6.94 Carats	4,71,920
Yellow Sapphire Stone	Yellow Sapphire - 8.56 Carats	4,79,360
Yellow Sapphire Stone	Yellow Sapphire - 8.05 Carats	4,83,000
Yellow Sapphire Stone	Yellow Sapphire - 9.04 Carats	5,06,240
Yellow Sapphire Stone	Yellow Sapphire Stone - 11.59 Carats	11,77,544
Blue Sapphire Stone	Blue Sapphire Stone - 3.05 Carats	27,221
Blue Sapphire Stone	Blue Sapphire - 3.01 Carats	31,981
Blue Sapphire Stone	Blue Sapphire Stone - 4.53 Carats	52,548
Blue Sapphire Stone	Blue Sapphire - 3.52 Carats	70,400
Blue Sapphire Stone	Blue Sapphire - 4.43 Carats	76,196
Blue Sapphire Stone	Blue Sapphire Gemstone - 4.12 Carats	1,63,152
Blue Sapphire Stone	Blue Sapphire - 4.090 Carats	1,93,048
Blue Sapphire Stone	Blue Sapphire - 5.37 Carats	2,12,640
Blue Sapphire Stone	Blue Sapphire - 6.01 Carats	2,37,996
Blue Sapphire Stone	Blue Sapphire - 10.32 Carats	4,08,672
Diamond Stone	Diamond (Heera) Gemstone - 30 Cents	45,900
Diamond Stone	Diamond Gemstone - 31 Cents	47,430
Diamond Stone	Diamond - 48 Cents	57,600
Diamond Stone	Diamond - 50 Cents	74,000
Diamond Stone	Diamond (Heera) - 71 Cents	1,30,640
Diamond Stone	Diamond Heera - 90 Cents	1,50,120
Diamond Stone	Diamond - 81 Cents	1,52,280
Diamond Stone	Diamond - 84 Cents	1,57,920
Emerald Stone	Green Emerald (Zambian) - 2.73 Carats	13,514
Emerald Stone	Green Emerald (Zambian) - 3.4 Carats	16,830
Emerald Stone	Green Emerald (Zambian) Stone - 4.35 Carats	21,533
Emerald Stone	Green Emerald (Zambian) - 4.75 Carats	23,513
Emerald Stone	Green Emerald (Zambian) - 5.01 Carats	24,800
Emerald Stone	Green Emerald (Zambian) - 6.81 Carats	31,837
Emerald Stone	Emerald (Zambian) - 7 Carats	75,600
Emerald Stone	Emerald (Zambian) - 10.90 Carats	2,83,400
Emerald Stone	Emerald (Zambian) - 9.90 Carats	8,51,400
Ruby Stone	Indian Ruby - 1.85 Carats	1,832
Ruby Stone	Indian Ruby (Manik) - 2.90 Carats	2,871
Ruby Stone	Indian Ruby Stone - 3.40 Carats	3,366
Ruby Stone	Indian Ruby Stone - 4.55 Carats	4,500
Ruby Stone	Indian Ruby - 5.45 Carats	5,396
Ruby Stone	Indian Ruby Manik - 7.50 Carats	7,425
Ruby Stone	Indian Ruby - 8.05 Carats	7,970
Ruby Stone	Mozambique Ruby - 7.07 Carats	59,388
Ruby Stone	Mozambique Ruby - 10.93 Carats	69,952
Red Coral (Italy)	Red Coral Italian Gemstone - 3.15 Carats	4,253
Red Coral (Italy)	Red Coral Italian Stone - 2.95 Carats	4,779
Red Coral (Italy)	Red Coral Italian Gemstone - 4.25 Carats	5,738
Red Coral (Italy)	Red Coral Italian Moonga Stone - 4.10 Carats	6,642
Gomed Stone	Indian Gomed - 4.50 Carats	1,823
Gomed Stone	Indian Gomed - 5 Carats	2,025
Gomed Stone	Indian Gomed Stone - 6.50 Carats	2,633
Gomed Stone	African Gomed - 2.95 Carats	2,921
Gomed Stone	Indian Gomed - 7.55 Carats	3,060
Gomed Stone	Indian Gomed Stone - 9.20 Carats	3,726
Gomed Stone	Indian Gomed - 8.90 Carats	4,005
Gomed Stone	African Gomed - 4.80 Carats	4,752
Gomed Stone	Indian Gomed - 12 Carats	5,400
Natural Basra Pearl Stone	Basra Pearl - 1.06 Carats	8,586
Natural Basra Pearl Stone	Basra Pearl - 2.56 Carats	57,344
Natural Basra Pearl Stone	Basra Pearl Moti - 4.86 Carats	1,74,960
Natural Basra Pearl Stone	Basra Pearl - 6.21 Carats	2,11,140
Natural Basra Pearl Stone	Basra Pearl Moti - 9.44 Carats	3,39,840
Kanak Kheth Cats Eye Stone	Cats Eye (Lehsunia) - 1.75 Carats	25,810
Kanak Kheth Cats Eye Stone	Cats Eye (Chrysoberyl) - 2.90 Carats	30,813
Kanak Kheth Cats Eye Stone	Cats Eye (Chrysoberyl) - 3.35 Carats	35,594
Kanak Kheth Cats Eye Stone	Cats Eye (Chrysoberyl) - 4.05 Carats	43,031
Kanak Kheth Cats Eye Stone	Cats Eye (Chrysoberyl) - 5.25 Carats	43,733
Kanak Kheth Cats Eye Stone	Cats Eye (Lehsunia) - 6.60 Carats	50,160
Kanak Kheth Cats Eye Stone	Cats Eye (Chrysoberyl) - 7.80 Carats	61,152
Kanak Kheth Cats Eye Stone	Cats Eye (Lehsunia) - 10.35 Carats	3,14,228
Amethyst Stone	Amethyst (Jamuniya) Stone - 3.40 Carats	1,224
Amethyst Stone	Amethyst Stone - 4.55 Carats	1,638
Amethyst Stone	Amethyst Stone - 5.35 Carats	1,926
Amethyst Stone	Amethyst Stone - 6.15 Carats	2,214
Amethyst Stone	Amethyst - 7.20 Carats	2,592
Amethyst Stone	Amethyst Superfine Cutting - 8.30 Carats	3,362
Amethyst Stone	Amethyst - 10.35 Carats	3,726
Opal Stone	Opal Australian - 1.55 Carats	3,906
Opal Stone	Opal Australian Stone - 3.3 Carats	8,316
Opal Stone	Opal Australian - 4.25 Carats	12,240
Opal Stone	Opal Australian Stone - 4.95 Carats	14,256
Opal Stone	Opal Australian - 5.85 Carats	14,742
Opal Stone	Opal Australian - 7.81 Carats	19,683
Opal Stone	Opal Australian - 8.83 Carats	22,253
Opal Stone	Opal Australian - 9.82 Carats	24,885
Opal Stone	Opal Australian - 10.15 Carats	25,578
Yellow Citrine Stone	Yellow Citrine Stone - 3.20 Carats	1,080
Yellow Citrine Stone	Yellow Citrine (Sunela) Stone - 4.05 Carats	1,368
Moonstone	Moon Stone - 2.40 Carats	378
Moonstone	Moon Stone (Chandramani) - 3.40 Carats	536
Moonstone	Moon Stone - 4.10 Carats	648
Moonstone	Moon Stone - 5.40 Carats	851
Moonstone	Moon Stone (Chandramani) - 6.50 Carats	1,026
Moonstone	Moon Stone (Chandra Mani) - 2.65 Carats	3,578
Tiger Eye Stone	Tiger Eye - 2.95 Carats	401
Tiger Eye Stone	Tiger Eye - 3.95 Carats	536
Tiger Eye Stone	Tiger Eye - 4.40 Carats	594
Tiger Eye Stone	Tiger Eye - 5.85 Carats	792
Tiger Eye Stone	Tiger Eye - 6.10 Carats	824
Tiger Eye Stone	Tiger Eye Stone - 7.25 Carats	981
Tiger Eye Stone	Tiger Eye - 8 Carats	1,080
Tiger Eye Stone	Tiger Eye - 8.05 Carats	1,089
Tiger Eye Stone	Tiger Eye - 9.25 Carats	1,251
Tiger Eye Stone	Tiger Eye Stone -11.30 Carats	2,543
Red Garnet Stone	Red Garnet Stone - 1.50 Carats	1,283
Red Garnet Stone	Red Garnet - 2.25 Carats	1,926
Red Garnet Stone	Red Garnet - 3.45 Carats	2,952
Red Garnet Stone	Red Garnet Stone - 4.80 Carats	4,104
Red Garnet Stone	Red Garnet - 5.15 Carats	4,406
Red Garnet Stone	Red Garnet - 7.30 Carats	10,841
Red Garnet Stone	Red Garnet - 8.05 Carats	11,957
Red Garnet Stone	Natural Red Garnet Stone - 6.25 Carats	12,375
Amber Stone	Golden Honey Baltic Amber Stone - 1.50 Carats	1,283
Amber Stone	Golden Honey Baltic Amber - 2.45 Carats	2,097
Amber Stone	Golden Honey Baltic Amber Stone - 3.55 Carats	3,038
Amber Stone	Golden Honey Baltic Amber - 4.30 Carats	3,677
Amber Stone	Golden Honey Baltic Amber - 6.80 Carats	3,767
Amber Stone	Golden Honey Baltic Amber - 10.20 Carats	8,721
Blue Jade Stone	Blue Jade - 3.60 Carats	324
Blue Jade Stone	Blue Jade - 4.10 Carats	369
Blue Jade Stone	Blue Jade - 5.05 Carats	455
Blue Jade Stone	Blue Jade Stone - 6.15 Carats	554
Blue Jade Stone	Blue Jade - 13.30 Carat	1,197
Green Jade Stone	Green Jade - 6.3 Carats	851
Green Jade Stone	Green Jade - 7.95 Carats	1,076
Green Jade Stone	Green Jade - 8.25 Carats	1,116
Green Jade Stone	Green Jade - 5.75 Carats	1,553
Green Jade Stone	Green Jade - 11.55 Carats	3,119
Green Jade Stone	Green Jade - 15.70 Carats	4,239
Green Jade Stone	Green Jade - 25.21 Carats	6,809
Red Carnelian Stone	Red Carnelian - 4.60 Carats	374
Red Carnelian Stone	Red Carnelian - 7.90 Carats	639
Red Carnelian Stone	Red Carnelian Stone - 8.60 Carats	698
Red Carnelian Stone	Red Carnelian Stone - 9 Carats	729
Serpentine Stone	Serpentine - 6.85 Carats	2,777
Serpentine Stone	Serpentine - 8.35 Carats	3,384
Serpentine Stone	Serpentine - 8.45 Carats	3,425
Serpentine Stone	Serpentine - 12.90 Carats	5,225
White Coral Stone	White Coral - 3.55 Carats	1,917
White Coral Stone	White Coral - 4.20 Carats	2,268
White Coral Stone	White Coral - 5.50 Carats	2,970
White Coral Stone	White Coral Triangular- 6.10 Carats	3,294
White Coral Stone	White Coral - 7.60 Carats	4,104
White Coral Stone	White Coral - 8.65 Carats	4,671
White Coral Stone	White Coral - 9.20 Carats	4,968
White Coral Stone	White Coral - 10.15 Carats	5,481
White Coral Stone	White Coral - 11.70 Carats	6,318
White Topaz Stone	White Topaz - 2.50 Carats	675
White Topaz Stone	White Topaz Stone - 3 Carats	810
White Topaz Stone	White Topaz (Pukraj) Stone - 4 Carats	1,080
White Topaz Stone	White Topaz - 5.45 Carats	1,472
White Topaz Stone	White Topaz - 6.58 Carats	1,778
White Topaz Stone	White Topaz - 7.60 Carats	2,052
White Topaz Stone	White Topaz - 8.16 Carats	2,205
White Topaz Stone	White Topaz - 10.19 Carats	2,754
Red Coral (Japan)	Red Coral Japanese - 2.93 Carats	6,329
Red Coral (Japan)	Red Coral Japanese - 3.47 Carats	7,497
Red Coral (Japan)	Red Coral Italian Stone - 6.20 Carats	11,718
Red Coral (Japan)	Red Coral Japanese - 5.80 Carats	12,528
Red Coral (Japan)	Red Coral Japanese Stone - 8.99 Carats	19,418
Red Coral (Japan)	Red Coral Japanese - 9.04 Carats	19,530
Red Coral (Japan)	Red Coral Japanese - 4 Carats	21,240
Red Coral (Japan)	Red Coral Japanese - 10.06 Carats	21,731
Red Coral (Japan)	Red Coral Japanese - 11.13 Carats	24,039
Black Cats Eye	Black Cats Eye - 2.92 Carats	3,942
Black Cats Eye	Black Cats Eye - 3.76 Carats	5,085
Black Cats Eye	Black Cats Eye Stone - 4.45 Carats	6,008
Black Cats Eye	Black Cats Eye - 5.87 Carats	7,943
Black Cats Eye	Black Cats Eye - 7 Carats	9,450
Black Cats Eye	Black Cats Eye - 12.25 Carats	16,538
Black Cats Eye	Black Cats Eye - 22 Carats	28,050
Cats Eye India Stone	Cats Eye India Gemstone - 2.10 Carats	1,134
Cats Eye India Stone	Cats Eye India Stone - 3.45 Carats	1,863
Cats Eye India Stone	Cats Eye India Stone - 4.85 Carats	2,619
Cats Eye India Stone	Cats Eye India - 5.25 Carats	2,835
Cats Eye India Stone	Cats Eye India Stone - 6.05 Carats	3,267
Cats Eye India Stone	Cats Eye India Stone - 7 Carats	3,780
Pink Sapphire Stone	Pink Sapphire - 5.52 Carats	5,96,160
Purple Sapphire (Khooni Neelam)	Purple Sapphire - 4.08 Carats	43,350
Purple Sapphire (Khooni Neelam)	Purple Sapphire - 4.39 Carats	46,644
Purple Sapphire (Khooni Neelam)	Purple Sapphire - 3.78 Carats	80,136
`.trim().split('\n').map((line) => {
  const [cat, item, price] = line.split('\t')
  return { cat, item, price: parsePrice(price), weight: extractWeight(item), family: familyFromCategory(cat) }
})

const slugs = Object.keys(GEMSTONE_PRODUCT_IMAGES)
const byFamily = new Map()
for (const slug of slugs) {
  const fam = familyFromSlug(slug)
  if (!fam) continue
  if (!byFamily.has(fam)) byFamily.set(fam, [])
  byFamily.get(fam).push({ slug, weight: extractWeight(slug) })
}

const prices = {}
const unmatched = []
const usedSlugs = new Set()

for (const row of ROWS) {
  if (!row.family || !row.weight) {
    unmatched.push({ ...row, reason: 'no family/weight' })
    continue
  }
  const candidates = (byFamily.get(row.family) || []).filter((c) => {
    if (!c.weight || usedSlugs.has(c.slug)) return false
    if (c.weight.unit !== row.weight.unit) return false
    return Math.abs(c.weight.value - row.weight.value) < 0.0001
  })
  if (!candidates.length) {
    unmatched.push({ cat: row.cat, item: row.item, price: row.price, reason: 'no slug' })
    continue
  }
  // Prefer exact slug name hints from item
  const itemKey = row.item.toLowerCase()
  candidates.sort((a, b) => {
    const score = (s) => {
      let n = 0
      if (/pukhraj/.test(itemKey) && /pukhraj/.test(s.slug)) n += 2
      if (/stone/.test(itemKey) && /stone/.test(s.slug)) n += 1
      if (/gemstone/.test(itemKey) && /gemstone/.test(s.slug)) n += 2
      if (/mozambique/.test(itemKey) && /mozambique/.test(s.slug)) n += 3
      if (/african/.test(itemKey) && /african/.test(s.slug)) n += 3
      if (/italian|italy/.test(itemKey) && /italian|italy/.test(s.slug)) n += 2
      if (/japanese|japan/.test(itemKey) && /japanese|japan/.test(s.slug)) n += 2
      return n
    }
    return score(b) - score(a)
  })
  const pick = candidates[0]
  prices[pick.slug] = row.price
  usedSlugs.add(pick.slug)
}

// Slugs without weight in the path, or miscategorised CDN folders
const MANUAL_OVERRIDES = {
  'buy/amethyst-xlii': 2592, // Amethyst - 7.20 Carats
  'buy/red-coral-italian-stone-6-20-carats': 11718, // listed under Red Coral (Japan)
}
for (const [slug, price] of Object.entries(MANUAL_OVERRIDES)) {
  prices[slug] = price
  usedSlugs.add(slug)
}
// Drop unmatched rows that the overrides cover
const covered = new Set([
  'Amethyst - 7.20 Carats',
  'Red Coral Italian Stone - 6.20 Carats',
])
for (let i = unmatched.length - 1; i >= 0; i -= 1) {
  if (covered.has(unmatched[i].item)) unmatched.splice(i, 1)
}

const outPath = path.resolve(__dirname, '../src/data/gemstoneFixedPrices.js')
const body = `/**
 * Fixed INR prices for Natural Loose Gemstones (product page only).
 * Auto-generated from carat/cent price list — re-run scripts/_build-gemstone-fixed-prices.mjs to refresh.
 */
export const GEMSTONE_FIXED_PRICES = {
${Object.entries(prices)
  .sort(([a], [b]) => a.localeCompare(b))
  .map(([slug, price]) => `  '${slug}': ${price},`)
  .join('\n')}
}

export function getGemstoneFixedPrice(slug = '') {
  const s = String(slug || '').replace(/^\\//, '')
  const n = GEMSTONE_FIXED_PRICES[s]
  return Number.isFinite(n) ? n : null
}
`

fs.writeFileSync(outPath, body)
console.log(JSON.stringify({
  rows: ROWS.length,
  matched: Object.keys(prices).length,
  unmatched: unmatched.length,
  unmatchedSample: unmatched.slice(0, 20),
}, null, 2))
