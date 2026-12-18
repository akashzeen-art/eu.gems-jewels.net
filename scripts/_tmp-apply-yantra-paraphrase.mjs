import fs from 'node:fs'
import path from 'node:path'

const ROOT = process.cwd()
const CATALOG = path.join(ROOT, 'public', 'data', 'local-catalog.json')
const DETAILS = path.join(ROOT, 'public', 'data', 'product-details')
const PAGES = path.join(ROOT, 'public', 'data', 'pages')

/** Category intros — same meaning, new wording. */
const CATEGORY_REWRITES = {
  'c/yantras-and-mahayantras':
    'Discover sacred geometric yantras from Gems & Jewels, prepared for worship, meditation, and spiritual focus.',

  'p/yantras':
    'Brass-sheet yantras with scripture-true geometry, made by our artisans and consecrated by karmakandi pandits as per Vedic vidhi. A yantra is the geometric form of a deity—just as a mantra is the sonic form—helping you align with that energy for material and spiritual uplift.',

  'p/siddh-meru-yantras':
    'Elevated three-dimensional Siddha Meru yantras shaped to classical yantric texts. Stepped bhupura, chakras, lotus petals, and converging triangles guide attention to the bindu, supporting union with the deity’s presence.',

  'p/yantra-lockets':
    'A selection of yantra lockets and pendants—including 3D, wooden, and copper styles—to suit daily wear. As sacred instruments of divinity, they are worshipped for blessings of health, prosperity, and protection.',

  'k/silver-brass-gold-yantra-rings':
    'Yantra rings in copper, silver, brass, and gold, with Vedic diagrams set on the face. Explore designs such as Shree Yantra Meru rings, pyramid rings, Saraswati yantra rings, and more.',

  'k/yantra-bracelets':
    'Yantra bracelets finished with precise geometry, many bearing inscribed mantras, in copper, silver, gold, and related materials. Wear them seeking grace for health, wealth, protection, and prosperity.',

  'k/supreme-energy-kavach':
    'Scripture-based kavach for spiritual shielding from mishaps and harsh influences. Supreme Energy Kavach pieces for various deities are energised with mantra, crafted in silver or gold, and suited to all ages.',

  'k/yantras-on-bhojpatra':
    'Yantras on bhojpatra—Himalayan birch bark once used for sacred writing—printed with care, with or without frame. Prepared for different purposes and intended for clear, focused effect.',

  'k/yantras-on-gemstones':
    'Gemstone-mounted yantras offering both sacred geometry and the stone’s nature. UV-printed deity yantras on related gems, set on stands for worship and meditation toward grace and fulfilled intentions.',

  'p/desktop-yantras':
    'Desktop yantras with accurate diagrams and deity imagery, hand-finished in sturdy wooden frames with crystal glass for a clear view. Kept for blessings of strength, prosperity, and protection.',

  'p/chowki-yantras':
    'Chowki-style yantras with raised diagrams, deity forms, or images that form a complete altar piece. Brass pieces with mantras, tridents, and imagery, energised with the seed mantras of their ruling deities.',

  'p/yantra-kits':
    'Assorted yantra kits pairing pocket yantras with related items such as malas, lockets, mantra books, and more—grouped by purpose. Use at home or office, or carry elements in a wallet or purse.',

  'p/wall-hanging-yantras':
    'Wall-hanging yantras for home or vehicle, printed with deity images for varied intentions. Worship is traditionally linked with success, prosperity, calm, wealth, knowledge, and clarity.',
}

const PHRASE_MAP = [
  [/Blessed\s*&\s*Energized/gi, 'Consecrated and energised'],
  [/Blessed and Energized/gi, 'Consecrated and energised'],
  [/etched on premium quality heavy Brass/gi, 'etched on quality brass'],
  [/premium quality heavy Brass/gi, 'quality brass'],
  [/available in different sizes from \d+(?:\.\d+)?\s*inches?\s*to\s*\d+(?:\.\d+)?\s*inches?\s*\(check product options to see availability\)\s*/gi, ''],
  [/available in different sizes from [^.(]+?\(check product options to see availability\)\s*/gi, ''],
  [/from \d+(?:\.\d+)?\s*inches?\s*to\s*\d+(?:\.\d+)?\s*inches?/gi, ''],
  [/\(check product options to see availability\)/gi, ''],
  [/in Antique finish or Gold Finish/gi, 'in antique or gold finish'],
  [/You can also opt for different Frames and Stand options along with Yantra Puja Kit which comprises of all items required for Yantra Puja namely/gi, 'Frame and stand choices are available, as is a Yantra Puja Kit with essentials such as'],
  [/which comprises of all items required for Yantra Puja namely/gi, 'with essentials such as'],
  [/intricate and powerful geometric diagrams that hold profound significance in various cultures and traditions/gi, 'sacred geometric diagrams held in high regard across spiritual traditions'],
  [/They are geometric representations of specific Deities\/Energies like how Mantras are audio\/verbal representations of different Gods/gi, 'They express a deity’s energy in form, just as mantras express that energy in sound'],
  [/Yantras act as channels to invoke the blessings and qualities of these specific deities/gi, 'A yantra becomes a focus for inviting that deity’s qualities and grace'],
  [/promises to bring the worshiper an abundance of materialistic wealth/gi, 'is traditionally approached for material abundance and fulfilment'],
  [/will ensure that there is never shortage of food where it is installed/gi, 'is kept so the home or workplace may not lack nourishment'],
  [/has also been shown to be effective in hastening the manifestation process/gi, 'is also valued for supporting timely fulfilment of sincere aims'],
  [/If you want material gains, the .+? will grant your wishes and provide them to you\./gi, 'Devotees turn to it when seeking steady provision and material ease.'],
  [/As per ancient scriptures a yantra work in tune with the cosmic order/gi, 'Scriptures describe a yantra as working in harmony with cosmic order'],
  [/Every frequency\/sound creates a waves vibration pattern which can be observed through various means and in turn sacred geometrical patterns contain divine frequencies/gi, 'Sound and frequency form wave patterns; sacred geometry is understood to carry related divine frequencies'],
  [/In Modern times this research has been done in the field of Cymatics/gi, 'Modern cymatics research explores similar pattern-forming effects'],
  [/Yantras are sacred geometrical patterns which are actually wave patterns of different Deities & Energies created by their inherent frequency/gi, 'Yantras are sacred geometries regarded as wave-forms of particular deities and energies'],
  [/Just like how Specific Mantras aligns us with specific Deities & Energies, Yantras are tools which can be installed, worshipped & meditated upon to achieve union with these divine principles/gi, 'As mantras align us with deities through sound, yantras are installed, worshipped, and meditated upon for union with those principles'],
  [/There were extensively researched and are mentioned in various ancient Hindu Scriptures & Tantras/gi, 'They are described across ancient Hindu scriptures and tantras'],
  [/derives its energy from its inherent scared geometry as well as the Electromagnetic Energy Field of Sunlight as well as Geomagnetic Energy Field of the Earth/gi, 'draws vitality from its sacred geometry together with sunlight and the earth’s geomagnetic field'],
  [/inherent scared geometry/gi, 'inherent sacred geometry'],
  [/vibrates at a frequency which harmonizes the environment with its principles/gi, 'resonates in a way that attunes the space to its principles'],
  [/to improve Vastu & bless you with the energies/gi, 'to support Vastu harmony and invite the energies'],
  [/to derive maximum benefits from/gi, 'to receive fuller benefit from'],
  [/you can worship it or Meditate upon the diagram via the Visualization technique/gi, 'you may worship it or meditate on the diagram through visualisation'],
  [/This helps you achieve union with divine principles embodied by/gi, 'This supports union with the divine principles held by'],
  [/Both the Step by Step method of Worship as well as the Meditation Visualization technique are mentioned in the sections below/gi, 'Step-by-step worship and a visualisation meditation are outlined below'],
  [/One can worship .+? using the technique mentioned below\./gi, 'You may follow the worship method below.'],
  [/Choose an auspicious day after checking the Hindu Calendar preferably a Friday/gi, 'Select an auspicious day from the Hindu calendar, preferably a Friday'],
  [/Have a bath & wear clean clothes/gi, 'Bathe and wear clean clothes'],
  [/Sit in a comfortable sitting posture while facing East/gi, 'Sit comfortably facing east'],
  [/Perform Pranayama Anolom Vilom \(Alternating nostril breaths\) 10 times & meditate to purify your mind and thoughts/gi, 'Practice anulom vilom pranayama ten times and settle the mind in brief meditation'],
  [/Light a Diya Lamp and Offer Namaskar/gi, 'Light a diya and offer namaskar'],
  [/Some may not be able to perform the puja as mentioned above, in this case one can follow the simple puja procedure mentioned below/gi, 'If the full rite is not possible, the simpler sequence below may be used'],
  [/Note that any form of worship done with a positive intention will bless the devotees/gi, 'Sincere worship offered with a positive intention is always meaningful'],
  [/Meditating on the .+? is the most powerful way to achieve union with the diagram/gi, 'Meditation on the yantra is a profound way to unite with its diagram'],
  [/Achieving the union is said to reveal all secrets of the world and one is supposed to gain access to knowledge of higher realms/gi, 'Such union is said to open deeper insight and higher understanding'],
  [/In an oversimplified sense one must recreate the .+? diagram accurately in the mind and visualize it/gi, 'In simple terms, one recreates the yantra accurately in the mind’s eye'],
  [/This visualization technique may sound simple but is quite tough to achieve, one must spend years of sadhana just to create an accurate image of the diagram in their head/gi, 'The method sounds simple yet takes dedicated sadhana over time to visualise the diagram clearly'],
  [/One can start by sitting in a comfortable posture facing east with an accurate image of .+? at their Eye Level/gi, 'Begin seated facing east with a clear image of the yantra at eye level'],
  [/Try to avoid blinking your eyes during this process\. You can do this for multiple rounds for 30 minutes\./gi, 'Keep a soft, steady gaze for several rounds, about thirty minutes in total.'],
  [/This visualization technique takes many years to master and bless the Sadhak with material success as well as spiritual augmentation/gi, 'Mastery may take years and is said to support both material progress and spiritual growth'],
  [/will energize the area where it is placed, it can be installed anywhere in your home, office, factory, dwelling/gi, 'energises the place where it rests and may be kept at home, office, or workplace'],
  [/Ideally it should be placed in the East Corner of a room facing West/gi, 'Ideally set it in the east of a room, facing west'],
  [/Yantras get energized by the Energy of the Sun/gi, 'Yantras are strengthened by the sun’s energy'],
  [/Usually after the yantra is installed it takes 10 – 15 days for it to adjust to the energies of dwelling start showing positive change/gi, 'After installation, allow about ten to fifteen days for the space to settle and for gentle positive change to appear'],
  [/It brings increasing prosperity and abundance\./gi, 'Supports growing prosperity and abundance.'],
  [/It attracts prosperity and success in all areas of life\./gi, 'Invites success across spheres of life.'],
  [/It nourishes on both the physical and spiritual levels\./gi, 'Nourishes body and spirit alike.'],
  [/It ensures sustenance and the satisfaction of fundamental needs\./gi, 'Supports sustenance and basic needs.'],
  [/It promotes harmonious family and community relationships\./gi, 'Encourages harmony in family and community.'],
  [/It promotes mutual understanding, affection, and cooperation\./gi, 'Fosters understanding, affection, and cooperation.'],
  [/It strengthens bonds and enhances family and business relationships\./gi, 'Strengthens family and professional bonds.'],
  [/It provides the necessary resilience and support to overcome obstacles\./gi, 'Builds resilience to face obstacles.'],
  [/It promotes spiritual development and enlightenment\./gi, 'Supports spiritual growth and clarity.'],
  [/It promotes general health and well-being\./gi, 'Supports general health and well-being.'],
]

const MFG_SECTION_RE =
  /<h2[^>]*>[\s\S]*?Manufactured by[\s\S]*?<\/h2>\s*<p>[\s\S]*?<\/p>/i

const MFG_HTML = `<h2><strong>Crafted by Gems &amp; Jewels</strong></h2><p>Gems &amp; Jewels prepares yantras with careful geometry, then cleanses and consecrates them through our in-house karmakandi pandits. Our workshop crafts plate yantras, lockets, rings, bracelets, meru forms, and related pieces in quality metals. Each item is ritually purified before it reaches you, so it arrives clear of residual stress and ready for sacred use.</p>`

function brandify(text = '') {
  return String(text)
    .replace(/Rudra\s*Tattva/gi, 'Gems & Jewels')
    .replace(/Rudra\s*Centre/gi, 'Gems & Jewels')
    .replace(/Rudra\s*Center/gi, 'Gems & Jewels')
    .replace(/Rudraksha\s*Ratna(?!\s*Chakra)/gi, 'Gems & Jewels')
}

function stripWeightAndDimensions(html = '') {
  let out = String(html)
  // Explicit size-range / weight marketing lines
  out = out.replace(
    /\s*available in different sizes from[\s\S]*?(?=\bin\s+Antique|\bin\s+antique|\bin\s+Gold|\.|,|;|<)/gi,
    ' ',
  )
  out = out.replace(/\b\d+(?:\.\d+)?\s*(?:gm|gms|grams?|kg)\b/gi, '')
  out = out.replace(/\b\d+(?:\.\d+)?\s*(?:mm|cm|inch(?:es)?)\b/gi, '')
  out = out.replace(/\b\d+\s*[x×]\s*\d+(?:\s*(?:mm|cm|inch(?:es)?))?\b/gi, '')
  out = out.replace(/\(\s*check product options to see availability\s*\)/gi, '')
  out = out.replace(/\bweigh(?:s|ing)?\s+\d+(?:\.\d+)?[^.<]{0,40}/gi, '')
  out = out.replace(/\bdimensions?\s*[:\-]?\s*\d[^.<]{0,40}/gi, '')
  out = out.replace(/\bsize\s*[:\-]\s*\d[^.<]{0,30}/gi, '')
  // Clean leftover empty bits
  out = out.replace(/\s{2,}/g, ' ')
  out = out.replace(/\s+([.,;:])/g, '$1')
  out = out.replace(/\(\s*\)/g, '')
  return out
}

function applyPhrases(html = '') {
  let out = String(html)
  for (const [re, replacement] of PHRASE_MAP) {
    out = out.replace(re, replacement)
  }
  return out
}

function tidyHtml(html = '') {
  let out = String(html)
  out = out.replace(/(?:&nbsp;|\u00a0){2,}/g, ' ')
  out = out.replace(/&nbsp;/g, ' ')
  out = out.replace(/<p>\s*<\/p>/gi, '')
  out = out.replace(/\s+<\/p>/g, '</p>')
  out = out.replace(/<p>\s+/g, '<p>')
  out = out.replace(/\s{2,}/g, ' ')
  return out.trim()
}

export function paraphraseYantraHtml(html = '') {
  if (!html || !String(html).trim()) return html
  let out = brandify(html)
  out = stripWeightAndDimensions(out)
  out = applyPhrases(out)
  if (MFG_SECTION_RE.test(out)) {
    out = out.replace(MFG_SECTION_RE, MFG_HTML)
  } else {
    out = out.replace(/Manufactured by Gems & Jewels/gi, 'Crafted by Gems & Jewels')
  }
  out = stripWeightAndDimensions(out)
  return tidyHtml(out)
}

function stripWeightFromName(name = '') {
  return String(name)
    .replace(/\s*[-–—]?\s*\d+(?:\.\d+)?\s*(?:gm|gms|grams?|kg|mm|cm|inch(?:es)?)\b/gi, '')
    .replace(/\s{2,}/g, ' ')
    .trim()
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
  if (!raw || Number(raw.mainprodtype) !== 4) return false
  let changed = false
  if (raw.long_description) {
    const next = paraphraseYantraHtml(raw.long_description)
    if (next !== raw.long_description) {
      raw.long_description = next
      changed = true
    }
  }
  if (raw.description) {
    const next = paraphraseYantraHtml(raw.description)
    if (next !== raw.description) {
      raw.description = next
      changed = true
    }
  }
  if (raw.short_description) {
    const next = paraphraseYantraHtml(raw.short_description)
    if (next !== raw.short_description) {
      raw.short_description = next
      changed = true
    }
  }
  for (const field of ['name', 'mainheadingtext', 'product_name', 'meta_title']) {
    if (raw[field]) {
      const branded = brandify(stripWeightFromName(raw[field]))
      if (branded !== raw[field]) {
        raw[field] = branded
        changed = true
      }
    }
  }
  if (raw.meta_description) {
    const next = brandify(stripWeightAndDimensions(raw.meta_description))
    if (next !== raw.meta_description) {
      raw.meta_description = next
      changed = true
    }
  }
  // Variant short blurbs
  for (const v of raw.product_variant_data || []) {
    if (v.description) {
      const next = paraphraseYantraHtml(v.description)
      if (next !== v.description) {
        v.description = next
        changed = true
      }
    }
  }
  return changed
}

// --- categories ---
let catPages = 0
for (const [slug, text] of Object.entries(CATEGORY_REWRITES)) {
  const pageFile = path.join(PAGES, `${slug.replace(/\//g, '__')}.json`)
  if (fs.existsSync(pageFile)) {
    const data = JSON.parse(fs.readFileSync(pageFile, 'utf8'))
    const intro = data.page?.intro || data.intro
    if (applyIntro(intro, text)) {
      fs.writeFileSync(pageFile, JSON.stringify(data))
      catPages += 1
      console.log('category shard', slug)
    }
  }
}

const catalog = JSON.parse(fs.readFileSync(CATALOG, 'utf8'))
let catCatalog = 0
for (const [slug, text] of Object.entries(CATEGORY_REWRITES)) {
  if (catalog.pages?.[slug]?.intro && applyIntro(catalog.pages[slug].intro, text)) {
    catCatalog += 1
  }
}

// --- products in catalog ---
let catalogProducts = 0
for (const [slug, entry] of Object.entries(catalog.products || {})) {
  if (patchProductRaw(entry.raw)) catalogProducts += 1
}

fs.writeFileSync(CATALOG, JSON.stringify(catalog))
console.log('catalog categories', catCatalog, 'shards', catPages, 'products', catalogProducts)

// --- product-details shards ---
let detailUpdated = 0
let detailSeen = 0
if (fs.existsSync(DETAILS)) {
  for (const [slug] of Object.entries(catalog.products || {})) {
    if (Number(catalog.products[slug]?.raw?.mainprodtype) !== 4) continue
    const file = path.join(DETAILS, `${slug.replace(/\//g, '__')}.json`)
    if (!fs.existsSync(file)) continue
    detailSeen += 1
    const data = JSON.parse(fs.readFileSync(file, 'utf8'))
    const raw = data.raw || data
    if (patchProductRaw(raw)) {
      if (data.raw) data.raw = raw
      fs.writeFileSync(file, JSON.stringify(data))
      detailUpdated += 1
    }
  }
}
console.log('product-details seen', detailSeen, 'updated', detailUpdated)

// spot check
const ann = catalog.products['buy/annapurna-yantra']?.raw?.long_description || ''
console.log('annapurna head:', ann.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 280))
const weightLeft = /\b\d+\s*(?:gm|gms|inch|inches|mm)\b/i.test(ann)
console.log('annapurna still has weight/dim digits?', weightLeft)
