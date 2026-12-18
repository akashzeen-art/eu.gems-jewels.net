/**
 * Content-only Description for gemstones, pujas, and yantras:
 * - strip Rudraksha bead / Nepal-vs-Java footers
 * - strip certificate / meta / "read more" fluff from short + long
 * - append stone/yantra dispatch note (pujas: editorial only)
 */
import fs from 'node:fs'
import path from 'node:path'

const detailsDir = path.join(process.cwd(), 'public/data/product-details')

const STONE_NOTE =
  '<p><strong>The stone depicted in the above image will be dispatched to you.</strong></p>'
const YANTRA_NOTE =
  '<p><strong>The yantra depicted in the above image will be dispatched to you.</strong></p>'

const META_LABELS = [
  'Quality',
  'Colors?',
  'Colours?',
  'Shape',
  'Cut',
  'Luster',
  'Lusture',
  'Origin',
  'Treatment',
  'Clarity',
  'Design',
  'Dimension',
  'Dimensions',
  'Weight',
  'Carat',
  'Carat Weight',
  'Ratti',
  'Ratti Weight',
  'Bead Size',
  'Size Grade',
]

function stripDispatchAndNepal(html = '') {
  return String(html || '')
    .replace(
      /<p>\s*(?:<strong>\s*)?The (?:bead|stone|yantra|item) depicted in the above image will be dispatched to you\.?\s*(?:<\/strong>\s*)?<\/p>/gi,
      '',
    )
    .replace(/<h([1-6])[^>]*>\s*Nepal\s*vs\.?\s*Java\s*<\/h\1>[\s\S]*$/i, '')
    .replace(/<p[^>]*>\s*(?:&nbsp;|\s|<br\s*\/?>)*<\/p>/gi, '')
    .trim()
}

function stripMetaFluff(html = '') {
  let out = String(html || '')
  out = out.replace(/<a\b[^>]*>[\s\S]*?read\s*more[\s\S]*?<\/a>/gi, '')
  out = out.replace(/(?:<br\s*\/?>|\s)*read\s*more(?:\s*<br\s*\/?>)?/gi, '')
  out = out.replace(/<p[^>]*>\s*(?:<(?:strong|b)[^>]*>\s*)?Certificate will be provided\.?\s*(?:<\/(?:strong|b)>\s*)?(?:<br\s*\/?>|\s)*<\/p>/gi, '')
  out = out.replace(/\bCertificate will be provided\.?\b/gi, '')
  out = out.replace(/Wear on middle finger[^\n<]*/gi, '')
  out = out.replace(/Alternatively wear this as a bracelet\.?/gi, '')
  out = out.replace(/<a\b[^>]*>[\s\S]*?Blessed\s*(?:&|&amp;|and)\s*Energi[sz]ed[\s\S]*?<\/a>/gi, '')
  out = out.replace(/\bBlessed\s*(?:&|&amp;|and)\s*Energi[sz]ed\b/gi, '')
  for (const label of META_LABELS) {
    const esc = label.replace(/\s+/g, '\\s+')
    out = out.replace(
      new RegExp(
        `(?:<br\\s*/?>|\\n|\\s)*` +
          `(?:<(?:strong|b|span|em|font)[^>]*>\\s*)+${esc}\\s*:?\\s*(?:</(?:strong|b|span|em|font)>\\s*)+` +
          `[\\s\\S]*?(?=(?:<br\\s*/?>|\\n|\\s)*(?:<(?:strong|b)[^>]*>|<ul>|<ol>|</p>|<h[1-6]|</div>|$))`,
        'gi',
      ),
      '',
    )
    out = out.replace(
      new RegExp(
        `(?:<br\\s*/?>|\\n|\\s)*<strong>\\s*${esc}\\s*:?\\s*</strong>[\\s\\S]*?(?=(?:<br\\s*/?>|\\n|\\s)*<strong>|<ul>|<ol>|</p>|<h[1-6]|</div>|$)`,
        'gi',
      ),
      '',
    )
    // Colon required for bare text so prose words like "quality" are kept
    out = out.replace(new RegExp(`\\b${esc}\\s*:\\s*[^\\n<]*`, 'gi'), '')
  }
  out = out.replace(/(?:Rs\.?|INR|₹)\s*[\d,]+(?:\.\d+)?/gi, '')
  // Leftovers after carat/price/meta stripping
  out = out.replace(/\bPrice\s*per\s*\.?\s*/gi, '')
  out = out.replace(/\bPrice\s*Per\s*\.?\s*/gi, '')
  out = out.replace(/\bapprox\.?\s*\d+(?:\.\d+)?\s*[x×]\s*\d+(?:\.\d+)?(?:\s*[x×]\s*\d+(?:\.\d+)?)?\s*(?:mm|cm|inches?)?/gi, '')
  out = out.replace(/You may also wear this as a bracelet\.?/gi, '')
  out = out.replace(/Alternatively wear this as a bracelet\.?/gi, '')
  out = out.replace(/Wear on (?:middle finger|thumb|little finger|index finger|ring finger)[^\n<]*/gi, '')
  out = out.replace(/Ring would be sent adjustable\.?/gi, '')
  out = out.replace(
    /[^<.]{0,120}set in ring(?:\/(?:bracelet|pendant)){1,2} according to\s*/gi,
    '',
  )
  out = out.replace(/\baccording to\s*(?=<|The stone|$)/gi, '')
  // Orphan colour / grade fragments left after label strip
  out = out.replace(
    /\b(?:Dark|Light|Deep|Honey|Royal|Sky|Blood|Pale)?\s*(?:Blue|Red|Green|Yellow|Orange|Pink|White|Brown|Black|Purple|Violet|Grey|Gray)\s*\.?\s*(?=(?:<|$|The stone))/gi,
    '',
  )
  out = out.replace(/<(?:strong|b)[^>]*>\s*\.\s*<\/(?:strong|b)>/gi, '')
  out = out.replace(/<(?:strong|b)[^>]*>\s*<\/(?:strong|b)>/gi, '')
  // Trailing orphan dots / breaks left after meta rows are removed
  out = out.replace(/(?:(?:<br\s*\/?>|\s|&nbsp;)*\.(?:<br\s*\/?>|\s|&nbsp;)*)+(?=<\/p>\s*$)/gi, '')
  out = out.replace(/(?:<br\s*\/?>|\s|&nbsp;)+(?=<\/p>\s*$)/gi, '')
  out = out.replace(/\s+\.\s*(?=<)/g, ' ')
  out = out.replace(/\.\s*\.\s*/g, '. ')
  out = out.replace(/\s+\.\s*$/g, '.')
  out = out.replace(/<p[^>]*>\s*(?:&nbsp;|\s|<br\s*\/?>|\.)*\s*<\/p>/gi, '')
  out = out.replace(/(?:<br\s*\/?>\s*){2,}/gi, '<br><br>')
  // Drop truncated "It lacks complete …" clauses left after meta strip
  out = out.replace(/\bIt lacks complete(?:\s|<br\s*\/?>)+/gi, '')
  // Restore sentence-final period if trailing cleanup removed it
  out = out.replace(/([A-Za-z0-9])<\/p>\s*$/i, '$1.</p>')
  return out.trim()
}

function isFluffShort(html = '') {
  const t = String(html || '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
  if (!t) return true
  if (t.length < 12) return true
  return /x-?ray certificate|illustration only|personally select a healthy|wear as bracelet|certificate will be provided|traditional alignment method/i.test(
    t,
  )
}

function classify(raw, fileName) {
  const mt = Number(raw.mainprodtype || 0)
  const slug = fileName.replace(/\.json$/, '').replace(/__/g, '/')
  const name = String(raw.product_name || raw.name || '')
  const blob = `${slug} ${name}`
  if (mt === 2 || /gemstone|gomed|ruby|emerald|sapphire|pearl|coral|hessonite|cat'?s?\s*eye|opal|amethyst|citrine|turquoise|garnet|peridot|aquamarine/i.test(blob)) {
    if (mt === 2) return 'gem'
  }
  if (mt === 4 || /yantra/i.test(blob)) return 'yantra'
  if (mt === 1 || /puja|yajna|yagna|jaap|homam/i.test(blob)) return 'puja'
  if (mt === 2) return 'gem'
  return null
}

let updated = 0
let gems = 0
let pujas = 0
let yantras = 0
let clearedShort = 0

for (const name of fs.readdirSync(detailsDir)) {
  if (!name.endsWith('.json')) continue
  const file = path.join(detailsDir, name)
  const data = JSON.parse(fs.readFileSync(file, 'utf8'))
  const raw = data.raw
  if (!raw) continue
  const kind = classify(raw, name)
  if (!kind) continue

  let changed = false
  let body = stripDispatchAndNepal(raw.long_description || '')
  body = stripMetaFluff(body)

  let nextLong = body
  if (kind === 'gem' && body) nextLong = `${body}${STONE_NOTE}`
  else if (kind === 'yantra' && body) nextLong = `${body}${YANTRA_NOTE}`
  // puja: body only

  if (String(raw.long_description || '').trim() !== nextLong.trim()) {
    raw.long_description = nextLong
    changed = true
  }

  if (isFluffShort(raw.short_description)) {
    if (raw.short_description) {
      raw.short_description = ''
      clearedShort++
      changed = true
    }
  }

  if (changed) {
    fs.writeFileSync(file, JSON.stringify(data))
    updated++
    if (kind === 'gem') gems++
    else if (kind === 'puja') pujas++
    else if (kind === 'yantra') yantras++
  }
}

console.log(
  JSON.stringify({ updated, gems, pujas, yantras, clearedShort }, null, 2),
)
