/**
 * Clean website catalogue Excel:
 *   Main Category | Sub Category | Item | Size
 *
 *   node scripts/export-website-categories-excel.mjs
 */
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import * as XLSX from 'xlsx'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const root = path.resolve(__dirname, '..')
const pagesDir = path.join(root, 'public/data/pages')

const { CURATED_PUJAS } = await import(
  pathToFileURL(path.join(root, 'src/data/curatedPujas.js')).href
)
const { filterCatalogProducts, filterCatalogChildren } = await import(
  pathToFileURL(path.join(root, 'src/data/catalogFilters.js')).href
)

function loadPage(slug) {
  const file = path.join(pagesDir, `${String(slug).replace(/[\\/]+/g, '__')}.json`)
  if (!fs.existsSync(file)) return null
  return JSON.parse(fs.readFileSync(file, 'utf8'))
}

function liveProductNames(slug, fallbackType = 0) {
  const j = loadPage(slug)
  if (!j) return []
  const mt = Number(j.page?.mainprodtype || j.category?.mainprodtype || fallbackType)
  return filterCatalogProducts(j.page?.products || [], slug, mt).map(
    (p) => p.name || p.label || String(p.slug || '').split('/').pop(),
  )
}

function liveChildren(slug, fallbackType = 0) {
  const j = loadPage(slug)
  if (!j) return []
  const mt = Number(j.page?.mainprodtype || j.category?.mainprodtype || fallbackType)
  return filterCatalogChildren(
    (j.page?.children || j.category?.children || []).map((c) => ({
      ...c,
      slug: String(c.slug || c.to || '').replace(/^\//, ''),
      label: c.label || c.name,
    })),
    slug,
    mt,
  )
}

/** [main, sub, items[], size] */
const catalogue = [
  {
    main: 'Rudraksha',
    size: '10 mm',
    subs: [
      {
        name: 'Nepal Rudraksha',
        items: [
          '1 Mukhi Half Moon Regular',
          '2 Mukhi Nepal Regular',
          '3 Mukhi Nepali Rudraksha - Regular',
          '4 Mukhi Nepali Rudraksha - Regular',
          '5 Mukhi Nepali Rudraksha - Regular',
          '6 Mukhi Nepali Rudraksha - Regular',
          '7 Mukhi Nepali Rudraksha - Regular',
          '8 Mukhi Nepali Rudraksha - Regular',
          '9 Mukhi Nepal Regular',
          '10 Mukhi Nepal Regular',
          '11 Mukhi Nepal Regular',
          '12 Mukhi Nepal Regular',
          '13 Mukhi Nepal Regular',
          '14 Mukhi Nepal Regular',
          '15 Mukhi Nepal Regular',
        ],
      },
      {
        name: 'Java (Indonesian) Rudraksha',
        items: [
          '1 Mukhi Java (Indonesia) Regular',
          '2 Mukhi Java (Indonesia) Regular',
          '3 Mukhi Java (Indonesia) Regular',
          '4 Mukhi Java (Indonesia) Regular',
          '5 Mukhi Java (Indonesia) Regular',
          '6 Mukhi Java (Indonesia) Regular',
          '7 Mukhi Java (Indonesia) Regular',
          '8 Mukhi Java (Indonesia) Regular',
          '9 Mukhi Java (Indonesia) Regular',
          '10 Mukhi Java (Indonesia) Regular',
          '11 Mukhi Java (Indonesia) Regular',
          '12 Mukhi Java (Indonesia) Regular',
          '13 Mukhi Java (Indonesia) Regular',
          '14 Mukhi Java (Indonesia) Regular',
          '15 Mukhi Java (Indonesia) Regular',
        ],
      },
      {
        name: 'Rudraksha Malas & Kanthas',
        items: [
          '1 Mukhi Rudraksha Mala Regular',
          '2 Mukhi Rudraksha Mala Regular',
          '3 Mukhi Rudraksha Mala Regular',
          '4 Mukhi Rudraksha Mala Regular',
          '5 Mukhi Rudraksha Mala Regular',
          '6 Mukhi Rudraksha Mala Regular',
          '7 Mukhi Rudraksha Mala Regular',
          '8 Mukhi Rudraksha Mala Regular',
          '9 Mukhi Rudraksha Mala Regular',
          '10 Mukhi Rudraksha Mala Regular',
          '11 Mukhi Rudraksha Mala Regular',
          '12 Mukhi Rudraksha Mala Regular',
          '13 Mukhi Rudraksha Mala Regular',
          '14 Mukhi Rudraksha Mala Regular',
          '15 Mukhi Rudraksha Mala Regular',
        ],
      },
      {
        name: 'Rudraksha Bracelets',
        items: [
          '1 Mukhi Rudraksha Bracelets Regular',
          '2 Mukhi Rudraksha Bracelets Regular',
          '3 Mukhi Rudraksha Bracelets Regular',
          '4 Mukhi Rudraksha Bracelets Regular',
          '5 Mukhi Rudraksha Bracelets Regular',
          '6 Mukhi Rudraksha Bracelets Regular',
          '7 Mukhi Rudraksha Bracelets Regular',
          '8 Mukhi Rudraksha Bracelets Regular',
          '9 Mukhi Rudraksha Bracelets Regular',
          '10 Mukhi Rudraksha Bracelets Regular',
          '11 Mukhi Rudraksha Bracelets Regular',
          '12 Mukhi Rudraksha Bracelets Regular',
          '13 Mukhi Rudraksha Bracelets Regular',
          '14 Mukhi Rudraksha Bracelets Regular',
          '15 Mukhi Rudraksha Bracelets Regular',
          '16 Mukhi Rudraksha Bracelets Regular',
        ],
      },
    ],
  },
  {
    main: 'Gemstones',
    size: '—',
    subs: [
      ['Yellow Sapphire Stone', 'k/yellow-sapphire-stone'],
      ['Blue Sapphire Stone', 'k/blue-sapphire-stone'],
      ['Diamond Stone', 'k/diamond-stone'],
      ['Emerald Stone', 'k/emerald-stone'],
      ['Ruby Stone', 'k/manik-ruby-stone'],
      ['Red Coral (Italy)', 'k/red-coral-italy-stone'],
      ['Gomed Stone', 'k/hessonite-gomed-garnet-stone'],
      ['Natural Basra Pearl Stone', 'k/natural-basra-pearl-stone'],
      ['Kanak Kheth Cats Eye Stone', 'k/cats-eye-kanak-kheth-stone'],
      ['Amethyst Stone', 'k/amethyst-stone'],
      ['Opal Stone', 'k/opal-stone'],
      ['Yellow Citrine Stone', 'k/yellow-citrine-stone'],
      ['Moonstone', 'k/moon-stone'],
      ['Tiger Eye Stone', 'k/tiger-eye-stone'],
      ['Red Garnet Stone', 'k/red-garnet-stone'],
      ['Amber Stone', 'k/amber-stone'],
      ['Blue Jade Stone', 'k/blue-jade-stone'],
      ['Green Jade Stone', 'k/green-jade-stone'],
      ['Red Carnelian Stone', 'k/red-carnelian-stone'],
      ['Serpentine Stone', 'k/serpentine-stone'],
      ['White Coral Stone', 'k/white-coral-stone'],
      ['White Topaz Stone', 'k/white-topaz-stone'],
      ['Red Coral (Japan)', 'k/red-coral-japan-stone'],
      ['Black Cats Eye', 'k/black-cats-eye-ceylon-stone'],
      ['Cats Eye India Stone', 'k/cats-eye-india-stone'],
      ['Pink Sapphire Stone', 'k/pink-sapphire-stone'],
      ['Purple Sapphire (Khooni Neelam)', 'k/purple-sapphire-khooni-neelam'],
    ].map(([name, slug]) => ({
      name,
      items: liveProductNames(slug, 2),
    })),
  },
  {
    main: 'Yantras',
    size: '6" x 6"',
    subs: [
      { name: 'Yantra Sheets', items: liveProductNames('p/yantras', 4) },
      { name: 'Siddh Meru Yantras', items: liveProductNames('p/siddh-meru-yantras', 4) },
      { name: 'Silver Yantras', items: liveProductNames('k/silver-yantra', 4) },
    ],
  },
  {
    main: 'Idols',
    size: '—',
    subs: [
      ...liveChildren('p/god-statues-and-idols', 5).map((c) => ({
        name: `Brass Idols — ${c.label}`,
        items: liveProductNames(c.slug, 5),
      })),
      {
        name: 'Bronze Idols',
        items: liveProductNames('p/bronze-idols-of-gods-and-goddesses', 5),
      },
      {
        name: 'Silver Idols',
        items: liveProductNames('p/silver-idols-gods-goddesses', 5),
      },
    ],
  },
  {
    main: "PUJA's",
    size: 'N/A',
    subs: [
      {
        name: 'Online Puja Services',
        items: CURATED_PUJAS.map((p) => p.name),
      },
    ],
  },
]

const rows = []
let n = 0
for (const cat of catalogue) {
  for (const sub of cat.subs) {
    const items = sub.items?.length ? sub.items : ['—']
    for (const item of items) {
      n += 1
      rows.push({
        'S.No': n,
        'Main Category': cat.main,
        'Sub Category': sub.name,
        Item: item,
        Size: cat.size,
      })
    }
  }
}

function sheetFromRows(list) {
  const ws = XLSX.utils.json_to_sheet(list)
  const cols = Object.keys(list[0] || {})
  ws['!cols'] = cols.map((key) => {
    const max = Math.min(
      60,
      Math.max(key.length, ...list.map((r) => String(r[key] ?? '').length)),
    )
    return { wch: Math.max(10, max + 2) }
  })
  return ws
}

const wb = XLSX.utils.book_new()
XLSX.utils.book_append_sheet(wb, sheetFromRows(rows), 'Catalogue')

// One sheet per main category (same 4 columns only)
const byMain = new Map()
for (const r of rows) {
  if (!byMain.has(r['Main Category'])) byMain.set(r['Main Category'], [])
  byMain.get(r['Main Category']).push(r)
}
for (const [main, list] of byMain) {
  const clean = String(main).replace(/['’]/g, '').slice(0, 28)
  const body = list.map((r, i) => ({
    'S.No': i + 1,
    'Sub Category': r['Sub Category'],
    Item: r.Item,
    Size: r.Size,
  }))
  XLSX.utils.book_append_sheet(wb, sheetFromRows(body), clean)
}

const outDir = path.join(root, 'docs')
fs.mkdirSync(outDir, { recursive: true })
const outPath = path.join(outDir, 'Website-Categories-Sizes.xlsx')
XLSX.writeFile(wb, outPath)

const desktop = path.join(process.env.USERPROFILE || root, 'Desktop', 'Website-Categories-Sizes.xlsx')
try {
  fs.copyFileSync(outPath, desktop)
  console.log('Wrote', outPath)
  console.log('Copied', desktop)
} catch {
  console.log('Wrote', outPath)
  console.log('(Desktop copy skipped — file may be open)')
}
console.log(`Rows: ${rows.length}`)
