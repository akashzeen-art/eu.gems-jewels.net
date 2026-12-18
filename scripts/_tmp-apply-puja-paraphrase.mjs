import fs from 'node:fs'

/** Paraphrased intros — same meaning, different wording. */
const REWRITES = {
  'c/online-puja-services':
    'Discover sincere Vedic puja offerings from Gems & Jewels, arranged with care for devotion, balance, and spiritual well-being.',

  'p/navgraha-dosh-nivaran-pujas':
    'Browse planetary and dosha-focused rituals from Gems & Jewels, prepared to support harmony where natal chart influences feel challenging.',

  'p/hindu-puja-services':
    'Explore deity-centred worship services from Gems & Jewels, honouring gods and goddesses through classical Vedic observance.',

  'p/purpose-wise-pujas':
    'Choose purpose-led rituals from Gems & Jewels, aligned to intentions such as prosperity, protection, learning, relationships, and home harmony.',

  'k/brahmin-bhoj-and-charity':
    'In Vedic culture, feeding Brahmins, offering charity, and caring for animals are regarded as meaningful acts of giving. These practices are believed to invite grace, soften planetary afflictions, and purify accumulated karma. They are especially valued by those seeking progress with gratitude and compassion. Through Gems & Jewels you can arrange Brahmin bhoj, donations, and animal seva aimed at easing malefic influences, supporting prosperity, clearing past burdens, and nurturing spiritual uplift.',

  'p/cow-donation-charity':
    'Gau Daan and related dakshina are among the most respected forms of dana in dharma. Sacred texts praise offering a cow to a deserving Brahmin as a noble deed said to purify past karma and please the Divine. Through such charity, devotees seek to release negativity and walk a path of virtue.',

  'k/special-celebration-pujas':
    'Occasion-based and festival rituals are a way to express gratitude and honour the Divine on meaningful days. Gems & Jewels presents a curated set of ceremonies suited to festivals, birthdays, pran pratishtha of sacred items, and other special milestones.',

  'k/daan-dakshina-and-pran-prathistha':
    'Dedicated pran pratishtha services for Rudraksha, gemstones, yantras, and idols, together with Brahmin bhoj to energise your item with personal sankalp. Our priests conduct these rites according to classical Vedic procedure.',

  'k/pujas-for-festivals':
    'Festival-time Vedic ceremonies meant to draw divine grace when celebration energy is strong. Observances held on festive days are regarded as especially auspicious. Book festival pujas and yajnas and join through our live streaming option.',

  'k/pujas-for-navgraha':
    'Online Navagraha rituals dedicated to the nine Vedic planets, intended to ease difficulties that arise when planetary positions in a birth chart are unfavourable. As a long-established puja service, we arrange Nakshatra rites, Kumbha Vivah, Mangal and Shani observances, and other planetary ceremonies. Learned priests trained in the Kashi Gurukul tradition perform each rite in our temple, following classical Vedic guidelines with care.',

  'k/pujas-for-planetary-and-other-doshas':
    'Chart-focused Vedic services addressing planetary doshas and difficult combinations. Rituals are arranged to soften harsh planetary effects and to work with concerns such as Chandal Yog, Vish Yog, Raj Yog Bhanga, and related afflictions. Seasoned Kashi karmakandi priests conduct these rites by traditional Vedic standards.',

  'k/krishna-pujas':
    'Heartfelt worship of Lord Krishna, known for divine love, insight, and guidance. Devotees turn to Him for relief from sorrow, clearer choices, and deeper bhakti. Our trained priests perform these rites with authentic Vedic discipline.',

  'k/hanuman-pujas':
    'Strong observances for Lord Hanuman, sought for courage, steadfastness, and shielding from harmful forces. Worshippers ask His grace to face fear and hurdles while deepening devotion. Each ceremony follows careful Vedic procedure under experienced priests.',

  'k/devi-pujas':
    'Worship of the Goddess in her many forms, celebrated as strength, shelter, and fulfilment. These rites help devotees release fear, receive nurturing grace, and welcome courage, calm, and abundance. Conducted with genuine Vedic rites by trained priests.',

  'k/ganesh-pujas':
    'Ceremonies for Lord Ganesha, remover of obstacles and patron of wisdom and fresh starts. Performed before auspicious work begins, these rituals seek His favour for clarity, success, and smooth progress. Led with full Vedic care by our experienced priests.',

  'k/laxmi-pujas':
    'Sacred worship of Goddess Lakshmi, bestower of prosperity and abundance. Devotees approach Her to clear money-related blocks and invite lasting fortune into home and enterprise. Offered strictly along Vedic lines by rigorously trained priests.',

  'k/vishnu-and-deva-pujas':
    'Rituals for Lord Vishnu, the Preserver, sought for protection, balance, and well-being. These observances call His grace to ease hardship, restore harmony, and bless devotees with peace. Conducted with complete Vedic precision by our priests.',

  'k/shiva-pujas':
    'A wide selection of Vedic Shiva ceremonies seeking Lord Shiva’s grace—including Shiv Parivar, Bhairav, Shravan Maas, Mahamrityunjaya, Rudram, Rudra Abhishek, Ati Rudra Maha Yagna, and related yajnas. These rites are undertaken for relief from planetary fears, protection, success, spiritual growth, health, and positive energy.',

  'k/ram-pujas':
    'Devotional rites for Lord Rama, ideal of dharma and noble conduct. Worshippers seek strength of character, harmony in bonds, and courage through life’s struggles, guided by His example. Performed strictly as per Vedic custom by our trained priests.',

  'k/lord-kuber-pujas':
    'Ceremonies honouring Lord Kubera for prosperity, resources, and material comfort. Regarded as guardian and distributor of Goddess Lakshmi’s wealth, Kubera was widely revered in the Vedic age and is also known as lord of the Yakshas and guardian of the North.',

  'k/pujas-for-dus-mahavidya':
    'Intense observances for the Dus Mahavidya goddesses—such as Baglamukhi for contests and legal strength, and Bhuvaneshwari for abundance—among other forms. These Mahavidya pujas and yajnas are led by our highly experienced, carefully trained priests.',

  'k/durga-puja-and-other-devi-pujas':
    'Goddess Durga ceremonies offered by qualified pandits with full Vedic rites, seeking Mother’s blessings for protection, courage, health, prosperity, wisdom, spiritual growth, relief from Rahu’s harsh effects, and fulfilment of sincere wishes.',

  'k/pujas-for-wealth-and-success':
    'Prosperity-focused rituals intended to support income growth, career movement, and overall abundance. Experienced karmakandi priests follow Vedic tradition while honouring deities such as Goddess Lakshmi, Lord Kubera, and Lord Ganesha—associated with wealth, obstacle removal, and success. Suited to individuals and businesses seeking stability and advancement.',

  'k/pujas-for-protection-and-victory':
    'Protective rites meant to shield against hostility, harmful influence, and recurring obstacles. Our karmakandi priests perform these ceremonies by Vedic custom to clear blocks, reduce negativity, and ease fear. Helpful during legal strain, rivalry, or unsettled energy, they aim to restore calm, spiritual cover, and confidence.',

  'k/pujas-for-property-and-vastu':
    'Property and Vastu ceremonies designed to encourage balance, prosperity, and smoother ownership. Rooted in Vedic practice, they seek to clear disruptive energies, doshas, and hurdles around land and homes. Experienced priests conduct rites such as Vastu Shanti, Griha Pravesh, and Bhoomi Puja—useful for new purchases, renovations, or correcting Vastu concerns.',

  'k/pujas-for-health-protection':
    'Health and protection offerings including Dhanvantri, Pratyangira Devi, Dashavatar, Sudarshan Homa, Bagalamukhi, and related yajnas. These rites are sought for resilience against illness, hostility, and adverse forces. Scholarly karmakandi priests perform them in our Mumbai temple with live streaming, keeping mantra, invocation, abhisheka, aarti, and homa aligned to Vedic procedure.',

  'k/pujas-for-family-children-relations':
    'Family-focused Vedic pujas and yajnas that seek divine support for stronger bonds—such as Greh Klesh Nivaran for household harmony, Mangal Gauri, anniversary worship, Santan Gopal for progeny, Shiv Parivar for unity, and Ark/Kumbh Vivah for marital alignment. Conducted in our temple by learned priests with mantra, deity invocation, homa, aarti, kalash and panchang sthapana, and related rites as given in the scriptures, with online booking and live viewing available.',

  'k/pujas-for-education':
    'Education-centred ceremonies seeking grace for studies and competitive exams. Goddess Saraswati is honoured for knowledge and arts, Lord Ganesha for wisdom and obstacle removal, and Lord Kartikeya for success. In these rites the deities associated with learning are invoked and worshipped with devotion.',

  'k/pujas-for-love-and-attraction':
    'Love and marriage rituals seeking timely alliance and a compatible partner. Observances such as Mangal Gauri, Akarshan, love-and-relationship success rites, and Kamdev–Rati yajna are arranged to support attraction of the right companion and a peaceful married life, helping clear blocks on the path to partnership.',
}

function wrapHtml(text) {
  return `<p>${String(text).replace(/&/g, '&amp;')}</p>`
}

function applyToBundle(data, slug, text) {
  if (!data?.page?.intro) return false
  const html = wrapHtml(text)
  data.page.intro.description = text
  data.page.intro.descriptionHtml = html
  if (data.page.intro.rawIntro) {
    data.page.intro.rawIntro.intro_content = html
    if (data.page.intro.rawIntro.meta_description != null) {
      data.page.intro.rawIntro.meta_description = text.slice(0, 160)
    }
  }
  return true
}

let pageCount = 0
for (const [slug, text] of Object.entries(REWRITES)) {
  const pageFile = `public/data/pages/${slug.replace(/\//g, '__')}.json`
  if (!fs.existsSync(pageFile)) {
    console.log('missing page', slug)
    continue
  }
  const data = JSON.parse(fs.readFileSync(pageFile, 'utf8'))
  if (applyToBundle(data, slug, text)) {
    fs.writeFileSync(pageFile, JSON.stringify(data))
    pageCount += 1
    console.log('updated', slug)
  }
}

const catFile = 'public/data/local-catalog.json'
if (fs.existsSync(catFile)) {
  const c = JSON.parse(fs.readFileSync(catFile, 'utf8'))
  let n = 0
  for (const [slug, text] of Object.entries(REWRITES)) {
    if (!c.pages?.[slug]) continue
    if (applyToBundle(c.pages[slug], slug, text)) n += 1
  }
  fs.writeFileSync(catFile, JSON.stringify(c))
  console.log('local-catalog pages updated', n)
}

console.log('page files updated', pageCount)
