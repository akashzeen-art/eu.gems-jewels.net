/**
 * Re-fetch yantra products from admin API, then paraphrase safely
 * (no weight/dimensions; brand Gems & Jewels).
 */
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { fetchRemoteProduct } from '../server/productFetch.js'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const root = path.resolve(__dirname, '..')
const CATALOG = path.join(root, 'public', 'data', 'local-catalog.json')
const DETAILS = path.join(root, 'public', 'data', 'product-details')

const CONCURRENCY = 3
const DELAY_MS = 100

function sleep(ms) {
  return new Promise(r => setTimeout(r, ms))
}

function detailPath(slug) {
  return path.join(DETAILS, `${String(slug).replace(/[\\/]+/g, '__')}.json`)
}

function brandify(text = '') {
  return String(text)
    .replace(/Rudra\s*Tattva/gi, 'Gems & Jewels')
    .replace(/Rudra\s*Centre/gi, 'Gems & Jewels')
    .replace(/Rudra\s*Center/gi, 'Gems & Jewels')
    .replace(/Rudraksha\s*Ratna(?!\s*Chakra)/gi, 'Gems & Jewels')
}

const PHRASE_MAP = [
  [/Blessed\s*(?:&|&amp;)\s*Energized/gi, 'Consecrated and energised'],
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
  /<h2[^>]*>(?:(?!<\/h2>)[\s\S])*Manufactured by(?:(?!<\/h2>)[\s\S])*<\/h2>\s*<p>[\s\S]*?<\/p>/i

const MFG_HTML = `<h2><strong>Crafted by Gems &amp; Jewels</strong></h2><p>Gems &amp; Jewels prepares yantras with careful geometry, then cleanses and consecrates them through our in-house karmakandi pandits. Our workshop crafts plate yantras, lockets, rings, bracelets, meru forms, and related pieces in quality metals. Each item is ritually purified before it reaches you, so it arrives clear of residual stress and ready for sacred use.</p>`

function stripWeightAndDimensions(html = '') {
  let out = String(html)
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
  out = out.replace(/\s{2,}/g, ' ')
  out = out.replace(/\s+([.,;:])/g, '$1')
  out = out.replace(/\(\s*\)/g, '')
  return out
}

function applyPhrases(html = '') {
  let out = String(html)
  for (const [re, replacement] of PHRASE_MAP) out = out.replace(re, replacement)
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

function paraphraseYantraHtml(html = '') {
  if (!html || !String(html).trim()) return html
  let out = brandify(html)
  out = stripWeightAndDimensions(out)
  out = applyPhrases(out)
  if (MFG_SECTION_RE.test(out)) out = out.replace(MFG_SECTION_RE, MFG_HTML)
  else out = out.replace(/Manufactured by Gems & Jewels/gi, 'Crafted by Gems & Jewels')
  out = stripWeightAndDimensions(out)
  return tidyHtml(out)
}

function stripWeightFromName(name = '') {
  return String(name)
    .replace(/\s*[-–—]?\s*\d+(?:\.\d+)?\s*(?:gm|gms|grams?|kg|mm|cm|inch(?:es)?)\b/gi, '')
    .replace(/\s{2,}/g, ' ')
    .trim()
}

function patchProductRaw(raw) {
  if (!raw || Number(raw.mainprodtype) !== 4) return false
  if (raw.long_description) raw.long_description = paraphraseYantraHtml(raw.long_description)
  if (raw.description) raw.description = paraphraseYantraHtml(raw.description)
  if (raw.short_description) raw.short_description = paraphraseYantraHtml(raw.short_description)
  for (const field of ['name', 'mainheadingtext', 'product_name', 'meta_title']) {
    if (raw[field]) raw[field] = brandify(stripWeightFromName(raw[field]))
  }
  if (raw.meta_description) {
    raw.meta_description = brandify(stripWeightAndDimensions(raw.meta_description))
  }
  for (const v of raw.product_variant_data || []) {
    if (v.description) v.description = paraphraseYantraHtml(v.description)
  }
  return true
}

function saveDetail(slug, product) {
  if (!fs.existsSync(DETAILS)) fs.mkdirSync(DETAILS, { recursive: true })
  const dest = detailPath(slug)
  const tmp = `${dest}.tmp`
  fs.writeFileSync(tmp, JSON.stringify({
    info: product.info,
    raw: product.raw,
    fetchedAt: product.fetchedAt || new Date().toISOString(),
  }))
  fs.renameSync(tmp, dest)
}

async function main() {
  // Self-test MFG regex on saved original Annapurna HTML
  const sample = fs.readFileSync(path.join(__dirname, '_annapurna-long.html'), 'utf8')
  const test = paraphraseYantraHtml(sample)
  const h2s = [...test.matchAll(/<h2[^>]*>([\s\S]*?)<\/h2>/gi)].map(m => m[1].replace(/<[^>]+>/g, ''))
  console.log('self-test h2 count', h2s.length, 'len', test.length)
  console.log('self-test first h2', h2s[0])
  console.log('self-test last h2', h2s[h2s.length - 1])
  if (h2s.length < 5 || test.length < 5000) {
    throw new Error('Paraphrase self-test failed — aborting before refetch')
  }
  if (/\b\d+\s*(?:gm|gms|inch|inches|mm)\b/i.test(test)) {
    console.warn('self-test still has some dimension digits (may be in mantra/ritual text)')
  }

  const catalog = JSON.parse(fs.readFileSync(CATALOG, 'utf8'))
  const yantraSlugs = Object.entries(catalog.products || {})
    .filter(([, p]) => Number(p?.raw?.mainprodtype) === 4 || Number(p?.info?.mainprodtype) === 4)
    .map(([slug]) => slug)

  console.log('yantra products to restore', yantraSlugs.length)

  let ok = 0
  let fail = 0
  const queue = [...yantraSlugs]

  while (queue.length) {
    const batch = queue.splice(0, CONCURRENCY)
    const results = await Promise.allSettled(
      batch.map(async slug => {
        const full = await fetchRemoteProduct(slug, 4)
        patchProductRaw(full.raw)
        saveDetail(slug, full)
        catalog.products[slug] = {
          info: full.info,
          raw: full.raw,
        }
        return slug
      }),
    )
    for (const r of results) {
      if (r.status === 'fulfilled') {
        ok += 1
        console.log('ok', ok, r.value)
      } else {
        fail += 1
        console.error('fail', r.reason?.message || r.reason)
      }
    }
    await sleep(DELAY_MS)
  }

  fs.writeFileSync(CATALOG, JSON.stringify(catalog))
  console.log('done ok', ok, 'fail', fail)

  const ann = catalog.products['buy/annapurna-yantra']?.raw?.long_description || ''
  console.log('annapurna len', ann.length)
  console.log('annapurna plain head', ann.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 320))
}

main().catch(err => {
  console.error(err)
  process.exit(1)
})
