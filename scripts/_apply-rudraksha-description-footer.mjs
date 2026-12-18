/**
 * Ensure every live Rudraksha product Description uses content-only long copy:
 * keeps existing spiritual paragraphs, then appends the standard
 * "bead depicted" note + Nepal vs. Java section (user-approved wording).
 * Also clears certificate / illustration-only short_description fluff.
 */
import fs from 'node:fs'
import path from 'node:path'
import { pathToFileURL } from 'node:url'

const root = process.cwd()
const { LIVE_SEARCH_SLUGS } = await import(
  pathToFileURL(path.join(root, 'src/data/liveSearchAllowlist.js')).href
)
const { KEPT_RUDRAKSHA_PRODUCT_SLUGS } = await import(
  pathToFileURL(path.join(root, 'src/data/rudrakshaRegular.js')).href
)

const BEAD_NOTE =
  '<p><strong>The bead depicted in the above image will be dispatched to you.</strong></p>'

const NEPAL_VS_JAVA = `<h3>Nepal vs. Java</h3>
<p>Nepal beads are larger, with deeply etched mukhi lines and pronounced thorns, giving them a textured surface and a higher intensity of healing frequency. Java beads are smaller, with softer thorns and a smoother surface, and their mukhi lines are less deeply etched. As a result, they may take slightly longer to show results. However, both types of Rudraksha provide nearly identical benefits over time when worn the right way.</p>
<p><strong>Nepal Rudraksha</strong> may be a better choice for those seeking faster effects, while <strong>Java beads</strong> appeal to those who prefer a smaller, more fashionable option for daily wear, such as in bracelets, pendants, or rings. Due to their convenience, many people choose Java beads for therapeutic purposes. Ultimately, the choice depends on personal preference and lifestyle.</p>`

const FOOTER = `${BEAD_NOTE}${NEPAL_VS_JAVA}`

function stripFooter(html = '') {
  let out = String(html || '')
  out = out.replace(
    /<p>\s*(?:<strong>\s*)?The bead depicted in the above image will be dispatched to you\.?\s*(?:<\/strong>\s*)?<\/p>/gi,
    '',
  )
  out = out.replace(
    /<h([1-6])[^>]*>\s*Nepal\s*vs\.?\s*Java\s*<\/h\1>[\s\S]*$/i,
    '',
  )
  return out.trim()
}

function isFluffShort(html = '') {
  const t = String(html || '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
  if (!t) return true
  return /x-?ray certificate|illustration only|personally select a healthy|wear as bracelet|traditional alignment method/i.test(
    t,
  )
}

const detailsDir = path.join(root, 'public/data/product-details')
let updated = 0
let clearedShort = 0

for (const slug of LIVE_SEARCH_SLUGS) {
  if (
    !KEPT_RUDRAKSHA_PRODUCT_SLUGS.has(slug)
    && !/mukhi|rudraksha|trijuti|savar|kantha|bracelet|(?:^|-)mala(?:-|$)/i.test(slug)
  ) {
    continue
  }
  const file = path.join(detailsDir, `${slug.replace(/[\\/]+/g, '__')}.json`)
  if (!fs.existsSync(file)) continue
  const data = JSON.parse(fs.readFileSync(file, 'utf8'))
  const raw = data.raw
  if (!raw) continue
  const mt = Number(raw.mainprodtype || data.info?.mainprodtype || 0)
  const name = String(raw.product_name || raw.name || '')
  // Do not treat Ganesh/Gauri pujas, idols, or yantras as Rudraksha.
  if (
    mt !== 3
    && !/rudraksha|mukhi|trijuti|savar/i.test(name + slug)
    && !/(?:bracelet|mala|kantha)/i.test(slug)
  ) {
    continue
  }
  if (/yantra|idol|statue|murti|puja|yajna|yagna/i.test(slug + name) && !/rudraksha|mukhi/i.test(slug + name)) {
    continue
  }

  let changed = false
  const body = stripFooter(raw.long_description || '')
  const nextLong = `${body}${FOOTER}`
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
  }
}

console.log('rudraksha details updated:', updated, 'short cleared:', clearedShort)
