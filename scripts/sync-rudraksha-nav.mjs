/**
 * Rewrite rudrakshaDropdown links in categories.js from rudrakshaRegularMap
 * (Nepal 26 / Java 26 / Malas 16 / Bracelets 16).
 */
import fs from 'node:fs'
import path from 'node:path'
import { pathToFileURL } from 'node:url'

const root = process.cwd()
const { getRudrakshaNavGroups } = await import(
  pathToFileURL(path.join(root, 'src/data/rudrakshaRegular.js')).href
)

const LOCAL_IMG = {
  'p/rudraksha-1-mukhi---21-mukhi': {
    section: '/image/rudraksh/01-nepal-rudraksha.jpg',
    folder: '/image/nepal_rudraksh/',
  },
  'p/rudraksha-1-mukhi-21-mukhi-java-indonesia': {
    section: '/image/rudraksh/02-java-indonesian-rudraksha.jpg',
    folder: '/image/javarudrakhs/',
  },
  'p/rudraksha-kantha-rudraksha-mala': {
    section: '/image/Malasndkanthas.png',
    folder: '/image/rudrakshmalas/',
  },
  'p/rudraksha-bracelets': {
    section: '/image/rudraksh/03-rudraksha-bracelets.jpg',
    folder: '/image/bracelet/',
  },
}

const TITLES = {
  'p/rudraksha-1-mukhi---21-mukhi': 'Nepal Rudraksha',
  'p/rudraksha-1-mukhi-21-mukhi-java-indonesia': 'Java (Indonesian) Rudraksha',
  'p/rudraksha-kantha-rudraksha-mala': 'Rudraksha Malas & Kanthas',
  'p/rudraksha-bracelets': 'Rudraksha Bracelets',
}

function localImgFor(parent, index, fallback) {
  const conf = LOCAL_IMG[parent]
  if (!conf) return fallback
  const files = {
    'p/rudraksha-1-mukhi---21-mukhi': [
      '01-ek-mukhi-half-moon-rudraksha.jpg',
      '02-2-mukhi-nepali-rudraksha.jpg',
      '03-3-mukhi-nepali-rudraksha.jpg',
      '04-4-mukhi-nepali-rudraksha.jpg',
      '05-5-mukhi-nepali-rudraksha.jpg',
      '06-6-mukhi-nepali-rudraksha.jpg',
      '07-7-mukhi-nepali-rudraksha.jpg',
      '08-8-mukhi-nepali-rudraksha.jpg',
      '09-9-mukhi-nepali-rudraksha.jpg',
      '10-10-mukhi-nepali-rudraksha.jpg',
      '11-11-mukhi-nepali-rudraksha.jpg',
      '12-12-mukhi-nepali-rudraksha.jpg',
      '13-13-mukhi-nepali-rudraksha.jpg',
      '14-14-mukhi-nepali-rudraksha.jpg',
      '15-15-mukhi-nepali-rudraksha.jpg',
    ],
    'p/rudraksha-1-mukhi-21-mukhi-java-indonesia': Array.from({ length: 26 }, (_, i) => {
      const n = String(i + 1).padStart(2, '0')
      return `${n}-${i + 1}-mukhi-java-rudraksha.jpg`
    }),
    'p/rudraksha-kantha-rudraksha-mala': Array.from({ length: 16 }, (_, i) => {
      const n = String(i + 1).padStart(2, '0')
      return `${n}-${i + 1}-mukhi-rudraksha-mala.jpg`
    }),
    'p/rudraksha-bracelets': Array.from({ length: 16 }, (_, i) => {
      const n = String(i + 1).padStart(2, '0')
      return `${n}-${i + 1}-mukhi-rudraksha-bracelet.jpg`
    }),
  }
  const name = files[parent]?.[index]
  if (name && fs.existsSync(path.join(root, 'public', conf.folder.replace(/^\//, ''), name))) {
    return conf.folder + name
  }
  return fallback.startsWith('/image/') ? fallback : (name ? conf.folder + name : fallback)
}

const groups = getRudrakshaNavGroups()
const order = [
  'p/rudraksha-1-mukhi---21-mukhi',
  'p/rudraksha-1-mukhi-21-mukhi-java-indonesia',
  'p/rudraksha-kantha-rudraksha-mala',
  'p/rudraksha-bracelets',
]

const columns = order.map((parent) => {
  const links = (groups.get(parent) || []).map((item, i) => ({
    label: item.label,
    to: item.to,
    img: localImgFor(parent, i, item.img),
  }))
  return {
    title: TITLES[parent],
    to: `/${parent}`,
    img: LOCAL_IMG[parent].section,
    showViewAll: true,
    links,
  }
})

const file = path.join(root, 'src/data/categories.js')
let src = fs.readFileSync(file, 'utf8')
const start = src.indexOf('export const rudrakshaDropdown = {')
const end = src.indexOf('export const gemstonesDropdown')
if (start < 0 || end < 0) throw new Error('Could not locate rudrakshaDropdown block')

const block = `export const rudrakshaDropdown = {
  columns: [
${columns.map((col) => `    {
      title: ${JSON.stringify(col.title)},
      to: ${JSON.stringify(col.to)},
      img: ${JSON.stringify(col.img)},
      showViewAll: true,
      links: [
${col.links.map((l) => `        { label: ${JSON.stringify(l.label)}, to: ${JSON.stringify(l.to)}, img: ${JSON.stringify(l.img)} },`).join('\n')}
      ],
    },`).join('\n')}
    {
      headerOnly: true,
      links: [
      ],
    },
  ],
}

`

src = src.slice(0, start) + block + src.slice(end)
fs.writeFileSync(file, src)
console.log(Object.fromEntries(order.map((p) => [TITLES[p], (groups.get(p) || []).length])))
console.log('Updated', file)
