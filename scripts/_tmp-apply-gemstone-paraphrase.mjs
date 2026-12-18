/**
 * Paraphrase Gemstone category intros + product descriptions.
 */
import fs from 'node:fs'
import path from 'node:path'

const ROOT = process.cwd()
const CATALOG = path.join(ROOT, 'public', 'data', 'local-catalog.json')
const DETAILS = path.join(ROOT, 'public', 'data', 'product-details')
const PAGES = path.join(ROOT, 'public', 'data', 'pages')

function brandify(text = '') {
  return String(text)
    .replace(/Rudra\s*Tattva/gi, 'Gems & Jewels')
    .replace(/Rudra\s*Centre/gi, 'Gems & Jewels')
    .replace(/Rudra\s*Center/gi, 'Gems & Jewels')
    .replace(/Rudraksha\s*Ratna(?!\s*Chakra)/gi, 'Gems & Jewels')
}

function escapeReg(s) {
  return String(s).replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

function flex(phrase) {
  const parts = String(phrase).trim().split(/\s+/).map(escapeReg)
  return new RegExp(parts.join('(?:\\s|<[^>]+>)*'), 'gi')
}

const SHORT_CATEGORY = {
  'c/ratna-vedic-gemstones':
    'Explore natural Vedic gemstones from Gems & Jewels—selected for planetary alignment, clarity, and sacred wear.',
  'p/natural-jyotish-gemstones':
    'Natural loose Jyotish gemstones from Gems & Jewels, chosen for planetary remedies and everyday spiritual use.',
  'p/natural-gemstone-malas':
    'Natural gemstone malas and necklaces from Gems & Jewels for japa, devotion, and refined daily wear.',
  'p/natural-gemstone-bracelets':
    'Natural gemstone bracelets from Gems & Jewels, finished for comfort, colour, and planetary support.',
  'p/gemstone-earrings':
    'Gemstone earrings from Gems & Jewels, crafted for elegant wear with sacred stone energy.',
  'p/gemstone-idols-of-gods':
    'Deity idols carved in gemstone from Gems & Jewels—sacred forms for the altar and home shrine.',
  'p/ganesha-gemstone-idols':
    'Lord Ganesha idols in natural gemstones from Gems & Jewels, suited to worship and auspicious beginnings.',
  'p/gemstone-shree-yantra':
    'Gemstone Meru Shree Yantras from Gems & Jewels, pairing sacred geometry with the power of natural stone.',
}

const PLAIN_PHRASES = [
  [/Explore authentic (.+?) from Gems & Jewels\./gi, 'Browse genuine $1 selected at Gems & Jewels.'],
  [/is a protective stone with magnificent colors which has been used for its many virtues since more than 2000 years ago/gi, 'is a protective stone of striking colour, valued for its virtues for more than two thousand years'],
  [/was abundantly used dur/gi, 'was widely used dur'],
  [/is generally referred to as a fossilized tree resin formed after millions of years of being under the Earth/gi, 'is fossilised tree resin formed over millions of years beneath the earth'],
  [/was worn as a protective amulet by Egyptian royalty when they traveled abroad from major cities in the ancient world/gi, 'was worn as a protective amulet by Egyptian royalty when travelling beyond their cities'],
  [/They believed it provided protect/gi, 'They trusted it to provide protect'],
  [/is a gemstone popular since antiquity, since the Middle Ages the Romans, Greeks, Egyptians have been fascinated by this crystalline blue gemstone/gi, 'has been admired since antiquity—Romans, Greeks, and Egyptians prized this crystalline blue stone'],
  [/is a rare and one-of-a-kind gemstone known for its enthralling appearance/gi, 'is a rare gemstone known for its captivating appearance'],
  [/Presenting Bloodstone pyramids, crafted neatly out of natural Bloodstone gemstone/gi, 'Bloodstone pyramids, carefully shaped from natural bloodstone'],
  [/The Pyramid structure attracts positive energies/gi, 'The pyramid form is believed to draw positive energies'],
  [/is the rarest type of Jade and a symbol of tranquility and peace/gi, 'is among the rarest forms of jade and a symbol of calm and peace'],
  [/The effect is calming and restorative, comparable to a thin layer of slowly moving c/gi, 'Its effect is calming and restorative, like a thin veil of gently moving c'],
  [/Lovely collection of/gi, 'A lovely range of'],
  [/made of 100% natural/gi, 'made from fully natural'],
  [/It looks trendy, can be worn with all kinds of o/gi, 'It looks contemporary and pairs well with many o'],
  [/is a gemstone of planet Jupiter and enhances ones intelligence, wisdom, communication skills and brings/gi, 'is Jupiter’s gemstone and is said to support intelligence, wisdom, communication, and bring'],
  [/is a gem of planet Ketu\. Similar to mars it enhances support/gi, 'is Ketu’s gem. Like Mars, it is said to strengthen support'],
  [/brings good fortune in life, prosperity in business or servi/gi, 'is sought for good fortune, business prosperity, and servi'],
  [/is a stone of spirituality and contentment\. It has the abilit/gi, 'is linked with spirituality and contentment. It has the abilit'],
  [/is a gemstone of Planet Rahu and brings in speedy success and un/gi, 'is Rahu’s gemstone and is associated with quicker success and un'],
  [/increases both inner and outer beauty, facial lustre and charm/gi, 'is said to enhance inner and outer beauty, facial lustre, and charm'],
  [/A lovely oval shaped, superior quality Turquoise\(Feroza\) Gemstone, is/gi, 'A fine oval Turquoise (Feroza) gemstone is'],
  [/is a gemstone of the Crown chakra and helps stimulate your/gi, 'relates to the Crown chakra and helps stimulate your'],
  [/With hexagon crystalizing property, high clarity and high luster, Yell/gi, 'With hexagonal crystal habit, strong clarity, and bright lustre, Yell'],
  [/is an extremely powerful stone which is ruled by Mercury\. It b/gi, 'is a potent Mercury-ruled stone. It b'],
  [/is a stone of manifestation that energizes and activates the e/gi, 'is a manifestation stone that energises and activates the e'],
]

const FLEX_PHRASES = [
  ['is a gemstone of planet Jupiter and enhances ones intelligence, wisdom, communication skills and brings',
    'is Jupiter’s gemstone and is said to support intelligence, wisdom, communication, and bring'],
  ['is a gem of planet Ketu. Similar to mars it enhances support',
    'is Ketu’s gem. Like Mars, it is said to strengthen support'],
  ['brings good fortune in life, prosperity in business or service',
    'is sought for good fortune, business prosperity, and service'],
  ['is a stone of spirituality and contentment. It has the ability',
    'is linked with spirituality and contentment. It has the ability'],
  ['is a gemstone of Planet Rahu and brings in speedy success and unexpected',
    'is Rahu’s gemstone and is associated with quicker success and unexpected'],
  ['increases both inner and outer beauty, facial lustre and charm',
    'is said to enhance inner and outer beauty, facial lustre, and charm'],
  ['is a gemstone of the Crown chakra and helps stimulate your',
    'relates to the Crown chakra and helps stimulate your'],
  ['is an extremely powerful stone which is ruled by Mercury',
    'is a potent Mercury-ruled stone'],
  ['is a stone of manifestation that energizes and activates the',
    'is a manifestation stone that energises and activates the'],
  ['It is believed that', 'Tradition holds that'],
  ['It is said that', 'Tradition holds that'],
  ['highly recommended for', 'especially suited for'],
  ['for maximum benefits', 'for fuller benefit'],
  ['premium quality', 'fine quality'],
  ['superior quality', 'fine quality'],
  ['100% natural', 'fully natural'],
  ['original and authentic', 'genuine and authentic'],
  ['lab tested', 'lab-checked'],
  ['before shipping', 'before dispatch'],
  ['energized by our', 'energised by our'],
  ['brings prosperity and success', 'supports prosperity and success'],
  ['attracts wealth and abundance', 'is associated with wealth and abundance'],
  ['removes obstacles', 'helps clear obstacles'],
  ['provides protection from', 'offers protection from'],
  ['enhances the positive effects', 'strengthens the helpful effects'],
  ['mitigates the negative effects', 'eases the harsh effects'],
  ['pacifies the malefic', 'eases the harsh'],
  ['very powerful', 'highly potent'],
  ['extremely powerful', 'especially potent'],
  ['most powerful', 'especially potent'],
]

const TEXT_NODE_PHRASES = [
  [/It is believed that/gi, 'Tradition holds that'],
  [/It is said that/gi, 'Tradition holds that'],
  [/highly recommended for/gi, 'especially suited for'],
  [/for maximum benefits/gi, 'for fuller benefit'],
  [/premium quality/gi, 'fine quality'],
  [/superior quality/gi, 'fine quality'],
  [/100% natural/gi, 'fully natural'],
  [/lab tested/gi, 'lab-checked'],
  [/before shipping/gi, 'before dispatch'],
  [/energized by our/gi, 'energised by our'],
  [/brings prosperity and success/gi, 'supports prosperity and success'],
  [/attracts wealth and abundance/gi, 'is associated with wealth and abundance'],
  [/provides protection from/gi, 'offers protection from'],
  [/enhances the positive effects/gi, 'strengthens the helpful effects'],
  [/mitigates the negative effects/gi, 'eases the harsh effects'],
  [/very powerful/gi, 'highly potent'],
  [/extremely powerful/gi, 'especially potent'],
  [/most powerful/gi, 'especially potent'],
  [/enhances ones /gi, 'enhances one’s '],
  [/brings in speedy success/gi, 'supports quicker success'],
]

function applyPlain(text = '') {
  let out = brandify(text)
  for (const [re, rep] of PLAIN_PHRASES) out = out.replace(re, rep)
  return out
}

function applyFlex(html = '') {
  let out = String(html)
  for (const [from, to] of FLEX_PHRASES) out = out.replace(flex(from), () => to)
  return out
}

function applyTextNodes(html = '') {
  return String(html).replace(/>([^<]+)</g, (_, text) => {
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

function paraphraseHtml(html = '') {
  if (!html?.trim()) return html
  let out = brandify(html)
  out = applyFlex(out)
  out = applyTextNodes(out)
  out = applyPlain(out)
  return tidy(out)
}

function paraphrasePlain(text = '') {
  if (!text?.trim()) return text
  return tidy(applyPlain(text)).replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim()
}

function isGemCategory(slug = '', title = '', mainprodtype) {
  if (Number(mainprodtype) === 2) return true
  const s = `${slug} ${title}`.toLowerCase()
  return /gemstone|jyotish|ratna-vedic|sapphire|ruby|emerald|pearl|coral|pukhraj|gomed|hessonite|cats-eye|cat.?s.?eye|turquoise|amethyst|citrine|topaz|garnet|peridot|opal|onyx|jade|agate|quartz|stone/.test(s)
}

function wrapIntroHtml(text) {
  return `<p>${String(text).replace(/&/g, '&amp;')}</p>`
}

function applyIntro(intro, text) {
  if (!intro) return false
  const html = wrapIntroHtml(text)
  intro.description = text
  intro.descriptionHtml = html
  if (intro.rawIntro) {
    intro.rawIntro.intro_content = html
    if (intro.rawIntro.meta_description != null) {
      intro.rawIntro.meta_description = text.slice(0, 160)
    }
  }
  return true
}

function patchProductRaw(raw) {
  if (!raw || Number(raw.mainprodtype) !== 2) return false
  let changed = false
  for (const f of ['long_description', 'description', 'short_description']) {
    if (!raw[f]) continue
    const next = paraphraseHtml(raw[f])
    if (next !== raw[f]) {
      raw[f] = next
      changed = true
    }
  }
  for (const field of ['name', 'mainheadingtext', 'product_name', 'meta_title', 'meta_description']) {
    if (!raw[field]) continue
    const next = brandify(raw[field])
    if (next !== raw[field]) {
      raw[field] = next
      changed = true
    }
  }
  for (const v of raw.product_variant_data || []) {
    if (!v.description) continue
    const next = paraphraseHtml(v.description)
    if (next !== v.description) {
      v.description = next
      changed = true
    }
  }
  return changed
}

const catalog = JSON.parse(fs.readFileSync(CATALOG, 'utf8'))

let catCatalog = 0
let catShards = 0
for (const [slug, page] of Object.entries(catalog.pages || {})) {
  const title = page.intro?.title || ''
  if (!isGemCategory(slug, title, page.mainprodtype)) continue
  if (!page.intro) continue

  let text
  if (SHORT_CATEGORY[slug]) {
    text = SHORT_CATEGORY[slug]
  } else {
    const src =
      (page.intro.description && page.intro.description.trim())
      || String(page.intro.descriptionHtml || '').replace(/<[^>]+>/g, ' ').replace(/&nbsp;/g, ' ').replace(/\s+/g, ' ').trim()
    if (!src) continue
    text = paraphrasePlain(src)
  }
  if (!text) continue
  if (applyIntro(page.intro, text)) catCatalog += 1

  const pageFile = path.join(PAGES, `${slug.replace(/\//g, '__')}.json`)
  if (fs.existsSync(pageFile)) {
    const data = JSON.parse(fs.readFileSync(pageFile, 'utf8'))
    const intro = data.page?.intro || data.intro
    if (applyIntro(intro, text)) {
      fs.writeFileSync(pageFile, JSON.stringify(data))
      catShards += 1
    }
  }
}
console.log('categories', catCatalog, 'shards', catShards)

let prod = 0
const slugs = []
for (const [slug, entry] of Object.entries(catalog.products || {})) {
  if (patchProductRaw(entry.raw)) {
    prod += 1
    slugs.push(slug)
  }
}
fs.writeFileSync(CATALOG, JSON.stringify(catalog))
console.log('catalog products', prod)

let details = 0
for (const slug of slugs) {
  const file = path.join(DETAILS, `${slug.replace(/\//g, '__')}.json`)
  if (!fs.existsSync(file)) continue
  const data = JSON.parse(fs.readFileSync(file, 'utf8'))
  if (patchProductRaw(data.raw || data)) {
    fs.writeFileSync(file, JSON.stringify(data))
    details += 1
  }
}
console.log('product-details', details)

console.log('root =>', catalog.pages['c/ratna-vedic-gemstones']?.intro?.description)
console.log('loose =>', catalog.pages['p/natural-jyotish-gemstones']?.intro?.description)
const ys = catalog.products['buy/yellow-sapphire-11-49-carats']?.raw?.long_description
  || catalog.products['buy/yellow-sapphire-11-49-carats']?.raw?.description
  || ''
console.log('yellow sapphire =>', String(ys).replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 220))
console.log('legacy brand left?', /Rudra\s*(Centre|Tattva)/i.test(catalog.pages['c/ratna-vedic-gemstones']?.intro?.description || ''))
