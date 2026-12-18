/**
 * Paraphrase Rudraksha category intros + product descriptions/paragraphs.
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
    .replace(/Rudraksha\s*Ratna\s*Science\s*Therapy/gi, 'traditional bead-stringing science')
    .replace(/Rudraksha\s*Ratna\s*Chakra\s*Therapy/gi, 'traditional bead-chakra alignment')
    .replace(/\bRRST\b/g, 'traditional stringing method')
    .replace(/\bRRCT\b/g, 'traditional alignment method')
    .replace(/Rudraksha\s*Ratna(?!\s*Chakra)/gi, 'Gems & Jewels')
}

const PHRASE_MAP = [
  [/Explore authentic (.+?) from Gems & Jewels\./gi, 'Browse genuine $1 selected at Gems & Jewels.'],
  [/is controversially considered as a substitute for/gi, 'is sometimes regarded as an accessible alternative to'],
  [/which is highly glorified in the Vedic scriptures as/gi, 'praised in Vedic scriptures as'],
  [/The significance of (.+?) has been mentioned in various ancient Puranas and Upanishads including/gi, 'References to $1 appear across ancient Puranas and Upanishads such as'],
  [/Most powerful and rare/gi, 'Rare and highly valued'],
  [/strung as per traditional bead-stringing science to bring maximum healing and varied benefits to the wearer/gi, 'strung by traditional bead-stringing science for healing support and wide benefits'],
  [/strung as per traditional stringing method/gi, 'strung using our traditional stringing method'],
  [/strung according to traditional alignment method/gi, 'strung using our traditional alignment method'],
  [/as per our unique stringing methodology/gi, 'using our careful stringing approach'],
  [/to help the beads effectively attune with the wearer while giving him\/her a stylish appearance/gi, 'so the beads settle well with the wearer while looking refined'],
  [/These bracelets can be worn regularly to derive maximum benefits/gi, 'Wear them daily to receive fuller benefit'],
  [/nature's most blessed, divine, and rich gift to mankind/gi, 'among nature’s most sacred gifts'],
  [/It is the most unusual of all Rudraksha mukhis and the king of Rudraksha beads/gi, 'It is the rarest mukhi and often called the king of Rudraksha'],
  [/As per Shiva Purana,/gi, 'According to the Shiva Purana,'],
  [/This mystical bead is thus Sakshat Shiv Swaroopa and bestows plentiful material and spiritual blessings on the wearer/gi, 'This mystical bead is regarded as Sakshat Shiv Swaroopa and is said to bring abundant material and spiritual grace'],
  [/It is held that the wearer of the one-of-a-kind 1 Mukhi rudraksha attains Moksha, achieves an elevated state of awareness, and merges with the divine's absolute consciousness/gi, 'Tradition holds that the wearer may move toward moksha, heightened awareness, and union with pure consciousness'],
  [/Gems & Jewels provides the authentic/gi, 'Gems & Jewels offers authentic'],
  [/in a variety of fashionable designs strung according to traditional stringing method in silver or gold/gi, 'in refined designs, strung by traditional method in silver or gold'],
  [/Rare collection of/gi, 'A rare selection of'],
  [/The stunning malas are made of/gi, 'These malas are crafted in'],
  [/with each Rudraksha artistically capped and held securely/gi, 'with each bead carefully capped and secured'],
  [/aids to connect and merge with Shiva energies/gi, 'helps one connect with Shiva’s energy'],
  [/enlightens the Super consciousness/gi, 'uplifts higher consciousness'],
  [/aligns with one's true self and helps attain Moksha/gi, 'supports alignment with the true self and the path toward moksha'],
  [/it is associated with joyfulness, positivity and protection/gi, 'is linked with joy, positivity, and protection'],
  [/It neutralizes negative energies around and pacifies the malefics of all nine planets or Navgraha/gi, 'It softens surrounding negativity and eases harsh Navagraha influences'],
  [/the supreme protector personified/gi, 'the supreme protector'],
  [/move through life without being influenced by negative people and situations/gi, 'moves through life less swayed by harsh people and situations'],
  [/Beautiful collection of bracelets crafted from natural/gi, 'A fine range of bracelets made from natural'],
  [/We have skillfully designed the bracelets in silver and thread/gi, 'Designed in silver and thread'],
  [/carries the blessings of ten incarnation of Lord Narayan/gi, 'carries the grace of the ten incarnations of Lord Narayan'],
  [/It bestows happiness, wealth, peace, overall protection and relief from debts, losses and malefics of all planets/gi, 'It is sought for happiness, prosperity, peace, protection, and ease from debts, losses, and planetary afflictions'],
  [/Auspicious (.+?) comprising of uniform and high quality/gi, 'Auspicious $1 made with uniform, high-quality'],
  [/alleviate the wearer from anxiety, worries, back pain and psychic attacks/gi, 'ease anxiety, worry, physical strain, and psychic disturbance'],
  [/offer plethora of benefits while offering protection in all the ten directions/gi, 'offer many benefits along with protection in all ten directions'],
  [/is a potent bead that bestows heightened awareness and wisdom upon its wearer/gi, 'is a potent bead said to heighten awareness and wisdom'],
  [/It is a powerful tool for meditation and sadhanas, and it balances the Vishuddha chakra/gi, 'It supports meditation and sadhana and helps balance the Vishuddha chakra'],
  [/gives true meaning to life because it enables a person to listen to his self-conscience/gi, 'helps one hear the inner conscience more clearly'],
  [/giving him the courage to make wise decisions and analyze every situation objectively, without being influenced, confused, or biased/gi, 'supporting clear, unbiased decisions free from confusion'],
  [/Powerful bracelets handcrafted from natural/gi, 'Strong bracelets handcrafted from natural'],
  [/We also provide authentic knowledge and correct methodology of wearing the bracelet to give the wearer quick and optimum results/gi, 'Guidance on correct wearing is shared so benefits may unfold more readily'],
  [/makes the wearer bold, witty, logical, expressive and confident/gi, 'supports boldness, wit, clear thinking, expression, and confidence'],
  [/thus offers help to spiritual practitioners, public speakers and those preparing for competitive exams/gi, 'valued by spiritual seekers, speakers, and those preparing for exams'],
  [/For optimal results, the Javanese (.+?) should be worn as a bracelet or pendant according to traditional alignment method/gi, 'For best results, Java $1 is ideally worn as a bracelet or pendant using traditional alignment'],
  [/Divine (.+?) made using high quality/gi, 'Sacred $1 crafted from high-quality'],
  [/The Rudraksha used in this mala are uniform and of high quality/gi, 'Beads in this mala are uniform and carefully selected'],
  [/help the wearer to listen to the Inner Guru and awakens it/gi, 'help the wearer hear and awaken the Inner Guru'],
  [/help and encourage meditation while awakening higher degree of awareness/gi, 'encourage meditation while deepening awareness'],
  [/offers enhanced concentration, sharp memory and amazing creativity/gi, 'supports concentration, memory, and creativity'],
  [/It also makes the wearer intelligent, bold, witty, expressive and logical/gi, 'It also nurtures intelligence, courage, wit, expression, and clear logic'],
  [/brings peace of mind, overall well-being and enhances self-awareness/gi, 'supports peace of mind, well-being, and clearer self-awareness'],
  [/This rudraksha bead connect us to our higher self/gi, 'This bead connects us to the higher self'],
  [/sharpening our intellect, wisdom, and knowledge while keeping us focused by uplifting our conscious experience/gi, 'sharpening intellect and wisdom while lifting focus and conscious clarity'],
  [/This is a protective and awakening rudraksha very suitable for those starting the spiritual path/gi, 'Protective and awakening, it suits those beginning a spiritual path'],
  [/As per Maha Shiva Purana,/gi, 'According to the Maha Shiva Purana,'],
  [/is the unified form of Shiva and Shakti, represented by two rudrakshas that are naturally joined/gi, 'is Shiva and Shakti in one form—two beads naturally joined'],
  [/It activates the Hrit Padma chakra and attracts peace, harmony, and prosperity into the life of the wearer/gi, 'It awakens the Hrit Padma chakra and invites peace, harmony, and prosperity'],
  [/The unblocking of this chakra is essential for the functioning of all of the body's chakras/gi, 'Opening this centre supports balance across the body’s chakras'],
  [/This rudraksha awakens unconditional love and the ability to identify one’s partner/gi, 'This bead is said to awaken unconditional love and clarity in partnership'],
  [/is known as Deva Mani , the most precious/gi, 'is known as Deva Mani, a most precious'],
  [/embodies Pashupatinath/gi, 'embodies Lord Pashupatinath'],
  [/embodies Kamadeva, the God of Love/gi, 'embodies Kamadeva, deity of love'],
  [/embodies the energy of the Surya Deva/gi, 'carries the energy of Surya Deva'],
  [/is ruled by the Divine Mother Durga/gi, 'is ruled by Goddess Durga'],
  [/embodies Mahamrityunjaya Shiva/gi, 'embodies Mahamrityunjaya Shiva'],
  [/embodies Bhagwan Krishna/gi, 'embodies Bhagwan Krishna'],
  [/symbolizes Lakshmi , the Goddess of we/gi, 'symbolizes Goddess Lakshmi, deity of we'],
  [/Wearing this Rudraksha improves awareness, memory, understanding, and intellect/gi, 'Wearing it is said to support awareness, memory, understanding, and intellect'],
  [/helping the wearer recognize their u/gi, 'helping the wearer recognise their u'],
  [/represents Rudra Kalagni , symbolizing the fiery force of time and transformation that destroys ignorance and leads to spiritual awakening/gi, 'represents Rudra Kalagni—the fiery force of time and transformation that burns ignorance and opens spiritual awakening'],
  [/It awakens the higher self, known as Upaguru , and guides individuals toward the realization of ultimate reality/gi, 'It awakens the higher self (Upaguru) and guides one toward deeper realisation'],
  [/is an exceptionally rare and sacred bead, naturally formed by the union of three Rudraksha beads joined together/gi, 'is a rare sacred bead formed when three Rudraksha naturally join'],
  [/It represents the cosmic trinity of Brahma \(Creator\), Vishnu \(Preserver\), and Mahesh \(Transformer\)—the three fundamental forces that govern the cycle of existence/gi, 'It reflects the cosmic trinity—Brahma, Vishnu, and Mahesh—the forces of creation, preservation, and transformation'],
  [/Their unified energy within this bead bestows the wearer with supreme strength, divine guidan/gi, 'Their united energy is said to grant strength and divine guidan'],
  [/available in different sizes and can be worn as Silver & Gold Pendants/gi, 'offered in varied styles and wearable as silver or gold pendants'],
  [/If you are looking for 1 Mukhi Nepali Rudraksha we recommend going for 1 Mukhi Java Rudraksha instead/gi, 'For a true one-mukhi bead, we recommend authentic 1 Mukhi Java Rudraksha'],
  [/gives maximum spiritual growth and even helps in manifestations and attainments/gi, 'supports deep spiritual growth along with sincere aims and attainments'],
  [/look enchanting, give physical healing, burn past karmas and sins, aid in meditation and make one detached while enjoying material success/gi, 'look refined, support physical ease, purify past burdens, aid meditation, and encourage healthy detachment alongside material success'],
  [/is an eternal blessing of Lord Shiva that gives maximum spiritual growth/gi, 'is regarded as a lasting blessing of Lord Shiva for spiritual growth'],
]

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
  out = out.replace(/(?:<br\s*\/?>\s*){3,}/gi, '<br><br>')
  out = out.replace(/\s{2,}/g, ' ')
  out = out.replace(/>\s+</g, '><')
  return out.trim()
}

function paraphraseHtml(html = '') {
  if (!html || !String(html).trim()) return html
  let out = brandify(html)
  out = applyPhrases(out)
  // second pass for Explore lines after brandify
  out = applyPhrases(out)
  return tidyHtml(out)
}

function paraphrasePlain(text = '') {
  if (!text || !String(text).trim()) return text
  return tidyHtml(applyPhrases(brandify(text))).replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim()
}

function isRudrakshaCategory(slug = '', title = '') {
  const s = `${slug} ${title}`.toLowerCase()
  return (
    /rudraksha|mukhi|gauri-shankar|gauri shankar|trijuti|garbh-gauri|savar|siddha|indrakshi|ganesh-rudraksha|kantha/.test(s)
    || slug === 'c/rudraksha'
    || slug.startsWith('p/rudraksha')
    || slug === 'p/divine-rudraksha-rings'
    || slug === 'p/spiritual-malas'
  )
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
  if (!raw || Number(raw.mainprodtype) !== 3) return false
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
    if (v.description) {
      const next = paraphraseHtml(v.description)
      if (next !== v.description) {
        v.description = next
        changed = true
      }
    }
  }
  return changed
}

const SHORT_CATEGORY = {
  'c/rudraksha':
    'Discover authentic Rudraksha beads, malas, and sacred combinations from Gems & Jewels, selected for purity and traditional use.',
  'p/rudraksha-1-mukhi---21-mukhi':
    'Explore Nepal Rudraksha beads from 1 to 21 mukhi, valued for clear faces and strong spiritual presence.',
  'p/rudraksha-1-mukhi-21-mukhi-java-indonesia':
    'Browse Java (Indonesian) Rudraksha across mukhi counts—compact beads suited to daily wear, malas, and bracelets.',
  'p/rudraksha-bracelets':
    'Rudraksha bracelets from Gems & Jewels, carefully strung for comfort, devotion, and everyday wear.',
  'p/rudraksha-kantha-rudraksha-mala':
    'Rudraksha malas and kanthas for japa, worship, and protective wear, finished with care and traditional intent.',
  'p/spiritual-malas':
    'Spiritual malas from Gems & Jewels for japa, meditation, and sacred adornment.',
}

// --- load catalog ---
const catalog = JSON.parse(fs.readFileSync(CATALOG, 'utf8'))

let catShards = 0
let catCatalog = 0
for (const [slug, page] of Object.entries(catalog.pages || {})) {
  const title = page.intro?.title || ''
  if (!isRudrakshaCategory(slug, title) && Number(page.mainprodtype) !== 3) continue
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

console.log('categories catalog', catCatalog, 'shards', catShards)

// --- products ---
let prodCatalog = 0
const yantraLikeSlugs = []
for (const [slug, entry] of Object.entries(catalog.products || {})) {
  if (Number(entry?.raw?.mainprodtype) !== 3) continue
  if (patchProductRaw(entry.raw)) {
    prodCatalog += 1
    yantraLikeSlugs.push(slug)
  }
}
fs.writeFileSync(CATALOG, JSON.stringify(catalog))
console.log('catalog products updated', prodCatalog)

let detailUpdated = 0
for (const slug of yantraLikeSlugs) {
  const file = path.join(DETAILS, `${slug.replace(/\//g, '__')}.json`)
  if (!fs.existsSync(file)) continue
  const data = JSON.parse(fs.readFileSync(file, 'utf8'))
  const raw = data.raw || data
  if (patchProductRaw(raw)) {
    if (data.raw) data.raw = raw
    fs.writeFileSync(file, JSON.stringify(data))
    detailUpdated += 1
  }
}
console.log('product-details updated', detailUpdated)

// spot checks
for (const slug of ['c/rudraksha', 'k/5-mukhi-rudraksha', 'k/gauri-shankar-rudraksha']) {
  console.log(slug, '=>', catalog.pages[slug]?.intro?.description?.slice(0, 140))
}
const five = catalog.products['buy/five-mukhi-from-nepal']?.raw?.long_description || ''
console.log('five mukhi head =>', five.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 280))
console.log('still Rudra Centre?', /Rudra\s*Centre|Rudra\s*Tattva/i.test(five))
