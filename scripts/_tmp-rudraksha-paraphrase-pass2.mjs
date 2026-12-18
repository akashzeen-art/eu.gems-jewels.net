/**
 * Second pass: paraphrase Rudraksha product HTML with tag-aware replacements.
 */
import fs from 'node:fs'
import path from 'node:path'

const CATALOG = 'public/data/local-catalog.json'
const DETAILS = 'public/data/product-details'

function brandify(text = '') {
  return String(text)
    .replace(/Rudra\s*Tattva/gi, 'Gems & Jewels')
    .replace(/Rudra\s*Centre/gi, 'Gems & Jewels')
    .replace(/Rudra\s*Center/gi, 'Gems & Jewels')
    .replace(/Rudraksha\s*Ratna\s*Science\s*Therapy/gi, 'traditional bead-stringing science')
    .replace(/Rudraksha\s*Ratna\s*Chakra\s*Therapy/gi, 'traditional bead-chakra alignment')
    .replace(/\bRRST\b/g, 'traditional stringing method')
    .replace(/\bRRCT\b/g, 'traditional alignment method')
    .replace(/Rudraksha\s*Ratna(?!\s*Chakra)/gi, 'Gems & Jewels')
}

function escapeReg(s) {
  return String(s).replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

/** Allow HTML tags / whitespace between words of a plain phrase. */
function flex(phrase) {
  const parts = String(phrase).trim().split(/\s+/).map(escapeReg)
  return new RegExp(parts.join('(?:\\s|<[^>]+>)*'), 'gi')
}

const FLEX_PHRASES = [
  ['represents Rudra Kalagni , symbolizing the fiery force of time and transformation that destroys ignorance and leads to spiritual awakening',
    'represents Rudra Kalagni—the fiery force of time and transformation that burns ignorance and opens spiritual awakening'],
  ['represents Rudra Kalagni, symbolizing the fiery force of time and transformation that destroys ignorance and leads to spiritual awakening',
    'represents Rudra Kalagni—the fiery force of time and transformation that burns ignorance and opens spiritual awakening'],
  ['It awakens the higher self, known as Upaguru , and guides individuals toward the realization of ultimate reality',
    'It awakens the higher self (Upaguru) and guides one toward deeper realisation'],
  ['It awakens the higher self, known as Upaguru, and guides individuals toward the realization of ultimate reality',
    'It awakens the higher self (Upaguru) and guides one toward deeper realisation'],
  ['Wearing this Rudraksha improves awareness, memory, understanding, and intellect',
    'Wearing it is said to support awareness, memory, understanding, and intellect'],
  ['helping the wearer recognize their uniqueness and appreciate the uniqueness of others',
    'helping the wearer recognise their uniqueness and honour uniqueness in others'],
  ['This abundantly available Rudraksha is popularly used in malas for wearing and chanting mantras',
    'Widely available, this bead is commonly used in malas for wearing and mantra japa'],
  ['is associated with Jupiter, enhancing its positive influences and mitigating its negative effects',
    'is linked with Jupiter, strengthening helpful influences and easing harsh ones'],
  ['Jupiter, commonly known as the Guru planet, symbolizes wisdom, spirituality',
    'Jupiter, the Guru planet, signifies wisdom, spirituality'],
  ['is known as Deva Mani , the most precious',
    'is known as Deva Mani, a most precious'],
  ['is known as Deva Mani, the most precious',
    'is known as Deva Mani, a most precious'],
  ['embodies Pashupatinath , a five-faced',
    'embodies Lord Pashupatinath, a five-faced'],
  ['embodies Pashupatinath, a five-faced',
    'embodies Lord Pashupatinath, a five-faced'],
  ['embodies Kamadeva, the God of Love',
    'embodies Kamadeva, deity of love'],
  ['embodies the energy of the Surya Deva',
    'carries the energy of Surya Deva'],
  ['is ruled by the Divine Mother Durga and',
    'is ruled by Goddess Durga and'],
  ['embodies Mahamrityunjaya Shiva , who',
    'embodies Mahamrityunjaya Shiva, who'],
  ['embodies Mahamrityunjaya Shiva, who',
    'embodies Mahamrityunjaya Shiva, who'],
  ['embodies Bhagwan Krishna. Wearing this',
    'embodies Bhagwan Krishna. Wearing this'],
  ['symbolizes Lakshmi , the Goddess of wealth',
    'symbolizes Goddess Lakshmi, deity of wealth'],
  ['symbolizes Lakshmi, the Goddess of wealth',
    'symbolizes Goddess Lakshmi, deity of wealth'],
  ['is an exceptionally rare and sacred bead, naturally formed by the union of three Rudraksha beads joined together',
    'is a rare sacred bead formed when three Rudraksha naturally join'],
  ['It represents the cosmic trinity of Brahma (Creator), Vishnu (Preserver), and Mahesh (Transformer)—the three fundamental forces that govern the cycle of existence',
    'It reflects the cosmic trinity—Brahma, Vishnu, and Mahesh—the forces of creation, preservation, and transformation'],
  ['Their unified energy within this bead bestows the wearer with supreme strength, divine guidance',
    'Their united energy is said to grant strength, divine guidance'],
  ['According to the ancient scriptures',
    'As described in the scriptures'],
  ['As per the Shiva Purana',
    'According to the Shiva Purana'],
  ['As mentioned in the scriptures',
    'Scriptures mention that'],
  ['It is believed that the wearer',
    'Tradition holds that the wearer'],
  ['It is said that the wearer',
    'Tradition holds that the wearer'],
  ['This powerful Rudraksha',
    'This potent Rudraksha'],
  ['This rare Rudraksha',
    'This uncommon Rudraksha'],
  ['bestows the wearer with',
    'is said to bless the wearer with'],
  ['bestows upon the wearer',
    'is said to bless the wearer with'],
  ['gives the wearer',
    'supports the wearer with'],
  ['helps the wearer to',
    'helps the wearer'],
  ['recommended to be worn',
    'best worn'],
  ['can be worn as a pendant or bracelet',
    'may be worn as a pendant or bracelet'],
  ['for maximum benefits',
    'for fuller benefit'],
  ['to derive maximum benefits',
    'to receive fuller benefit'],
  ['neutralizes negative energies',
    'softens negative energies'],
  ['pacifies the malefic effects',
    'eases the harsh effects'],
  ['removes obstacles from the path',
    'helps clear obstacles along the path'],
  ['brings peace, prosperity and happiness',
    'invites peace, prosperity, and happiness'],
  ['brings peace and prosperity',
    'invites peace and prosperity'],
  ['enhances meditation and concentration',
    'supports meditation and concentration'],
  ['improves focus and concentration',
    'supports focus and concentration'],
  ['provides protection from',
    'offers protection from'],
  ['offers protection against',
    'offers protection from'],
  ['highly recommended for',
    'especially suited for'],
  ['ideal for those who',
    'well suited to those who'],
  ['suitable for men and women',
    'suited to men and women'],
  ['of the highest quality',
    'of carefully selected quality'],
  ['premium quality',
    'fine quality'],
  ['original and authentic',
    'genuine and authentic'],
  ['100% original',
    'fully authentic'],
  ['lab tested and certified',
    'lab-checked and certified'],
  ['energized by our pundits',
    'energised by our priests'],
  ['energized by our priests',
    'energised by our priests'],
  ['before shipping',
    'before dispatch'],
]

const TEXT_NODE_PHRASES = [
  [/bestows the wearer with/gi, 'is said to bless the wearer with'],
  [/bestows upon the wearer/gi, 'is said to bless the wearer with'],
  [/It is believed that/gi, 'Tradition holds that'],
  [/It is said that/gi, 'Tradition holds that'],
  [/highly recommended for/gi, 'especially suited for'],
  [/for maximum benefits/gi, 'for fuller benefit'],
  [/to derive maximum benefits/gi, 'to receive fuller benefit'],
  [/neutralizes negative energies/gi, 'softens negative energies'],
  [/pacifies the malefic/gi, 'eases the harsh'],
  [/enhances meditation/gi, 'supports meditation'],
  [/improves focus/gi, 'supports focus'],
  [/provides protection from/gi, 'offers protection from'],
  [/premium quality/gi, 'fine quality'],
  [/energized by our pundits/gi, 'energised by our priests'],
  [/energized by our priests/gi, 'energised by our priests'],
  [/before shipping/gi, 'before dispatch'],
  [/According to ancient texts/gi, 'As per ancient texts'],
  [/As per scriptures/gi, 'As described in scriptures'],
  [/very powerful/gi, 'highly potent'],
  [/extremely powerful/gi, 'especially potent'],
  [/most powerful/gi, 'especially potent'],
  [/gives immense benefits/gi, 'offers wide benefits'],
  [/a wide range of benefits/gi, 'many benefits'],
  [/plethora of benefits/gi, 'many benefits'],
]

function applyFlex(html = '') {
  let out = String(html)
  for (const [from, to] of FLEX_PHRASES) {
    out = out.replace(flex(from), () => to)
  }
  return out
}

function applyTextNodes(html = '') {
  return String(html).replace(/>([^<]+)</g, (full, text) => {
    let next = brandify(text)
    for (const [re, rep] of TEXT_NODE_PHRASES) next = next.replace(re, rep)
    return `>${next}<`
  })
}

function tidy(html = '') {
  return String(html)
    .replace(/(?:&nbsp;|\u00a0){2,}/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/<p>\s*<\/p>/gi, '')
    .replace(/(?:<br\s*\/?>\s*){3,}/gi, '<br><br>')
    .replace(/\s{2,}/g, ' ')
    .trim()
}

function paraphrase(html = '') {
  if (!html?.trim()) return html
  let out = brandify(html)
  out = applyFlex(out)
  out = applyTextNodes(out)
  return tidy(out)
}

function patchRaw(raw) {
  if (!raw || Number(raw.mainprodtype) !== 3) return false
  let changed = false
  for (const f of ['long_description', 'description', 'short_description']) {
    if (!raw[f]) continue
    const next = paraphrase(raw[f])
    if (next !== raw[f]) {
      raw[f] = next
      changed = true
    }
  }
  for (const v of raw.product_variant_data || []) {
    if (!v.description) continue
    const next = paraphrase(v.description)
    if (next !== v.description) {
      v.description = next
      changed = true
    }
  }
  return changed
}

const catalog = JSON.parse(fs.readFileSync(CATALOG, 'utf8'))
let n = 0
const slugs = []
for (const [slug, entry] of Object.entries(catalog.products || {})) {
  if (patchRaw(entry.raw)) {
    n += 1
    slugs.push(slug)
  }
}
fs.writeFileSync(CATALOG, JSON.stringify(catalog))
console.log('catalog products', n)

let d = 0
for (const slug of slugs) {
  const file = path.join(DETAILS, `${slug.replace(/\//g, '__')}.json`)
  if (!fs.existsSync(file)) continue
  const data = JSON.parse(fs.readFileSync(file, 'utf8'))
  if (patchRaw(data.raw || data)) {
    fs.writeFileSync(file, JSON.stringify(data))
    d += 1
  }
}
console.log('details', d)

const five = catalog.products['buy/five-mukhi-from-nepal']?.raw?.long_description || ''
console.log(five.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 420))
const tri = catalog.products['buy/collector-trijuti-xvii']?.raw?.long_description || ''
console.log('trijuti:', tri.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 280))
