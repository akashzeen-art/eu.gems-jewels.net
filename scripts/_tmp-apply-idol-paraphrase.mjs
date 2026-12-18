import fs from 'node:fs'

/** Paraphrased idol intros — same meaning, different wording. */
const REWRITES = {
  'c/god-and-goddess-idols':
    'Browse sacred deity murtis from Gems & Jewels, crafted for worship, devotion, and a serene home shrine.',

  'p/god-statues-and-idols':
    'Explore finely finished brass deity idols from Gems & Jewels, suited for puja altars and everyday reverence.',

  'p/bronze-idols-of-gods-and-goddesses':
    'A refined selection of bronze murtis of gods and goddesses, shaped by traditional craftspeople with careful detail. Each piece adds a sense of sanctity and lasting grace to your sacred corner. Place them on your altar to welcome divine presence and uplifting energy into the home.',

  'p/silver-idols-gods-goddesses':
    'A broad range of pure-silver idols of deities, finished with precision and clear artistry. Ideal for the puja space, and equally fitting as thoughtful gifts for festivals and special occasions.',

  'k/shiva-idols':
    'Select from a wide array of Lord Shiva brass murtis—from Shiva Parivar and Chandramouli Shiva to Kaal Bhairav—honouring His many forms. Order online with worldwide shipping.',

  'k/goddess-idols':
    'Invite the Goddess’s grace with brass idols of Durga, Lakshmi, Saraswati, and other Devi forms, shaped by skilled hands. Suitable for the altar or as lasting gifts; durable, finely made brass pieces you can order online.',

  'k/ganesh-laxmi-saraswati-idols':
    'Bring wisdom and prosperity home with brass idols of Ganesha, Lakshmi, and Saraswati. Together they evoke protection, abundance, and learning—filling a space with calm and auspicious energy. Ideal for the shrine, décor, or meaningful gifting at new beginnings.',

  'k/ganesha-idols':
    'Welcome auspicious beginnings with brass Ganesh murtis, carefully shaped by expert artisans. Lord Ganesha is honoured first in Hindu worship before fresh undertakings. These graceful statues are a natural choice for inviting prosperity and smooth progress into daily life.',

  'k/gau-mata':
    'A rich range of shining brass Gau Mata idols that embody maternal blessing. Hand-finished in varied styles, they add sacred beauty to any space. Revered as the divine cow-mother, these murtis are associated with abundance, positivity, and easing Vastu concerns—suited to home, office, or desk.',

  'k/goddess-saraswati-idols':
    'Elegant brass idols of Goddess Saraswati, bestower of wisdom, speech, learning, arts, and memory. Fashioned in multiple styles from quality brass, they serve as a refined spiritual accent while inviting Her uplifting presence.',

  'k/krishna-vishnu-ram':
    'Brass idols of Lord Krishna, Lord Vishnu, and Lord Rama, finished with care for altar use or gifting. Krishna murtis are sought for peace and creative energy, Vishnu for steady growth, and Rama for protection.',

  'k/kurma-tortoise-idols':
    'Assorted brass Kurma (tortoise) idols, the Vishnu avatar linked with good fortune at home or work. Precisely crafted pieces; placing Kurma facing west is traditionally associated with wealth, abundance, and pacifying Shani. A thoughtful auspicious gift.',

  'k/laxmi-idols':
    'Brass Lakshmi idols for blessings of abundance and prosperity. Explore forms such as Gajalakshmi, varied mudras and vahanas, stonework accents, and multiple sizes—creatively finished by skilled artisans.',

  'k/lord-dhanavantri-idols':
    'A selection of Lord Dhanvantri murtis in solid polished brass, well suited to the puja altar. Honoured as the father of Ayurveda, He is worshipped for healing and freedom from fear. These statues show Him on a pedestal holding a kalash of amrit; keeping His murti at home is believed to bless the household with health and well-being.',

  'k/lord-hanuman-idols':
    'Skillfully made Hanuman idols in brass and fibre with coloured stone detail, expressing faith, courage, and loyalty. Energised by our priests, they belong on the altar or in living spaces to invite His blessings.',

  'k/lord-kuber-idols':
    'Invite prosperity with shining brass Lord Kubera idols. Traditionally placed in the north to welcome fresh income and opportunity, each piece is finished to a high standard by experienced artisans.',

  'k/lord-tirupati-balaji-idols':
    'Heavy polished brass idols of Lord Tirupati Balaji, revered for fulfilling wishes around career, wealth, and happiness. Intricately carved with classic adornments and postures, including stonework options across several designs.',

  'k/nandi-bull-idols':
    'Devotional Nandi bull idols in quality brass with clear carving, ideal for the puja altar. Facing the Shivalinga, Nandi embodies patience, alertness, and surrender in worship.',

  'k/ayyappa-idols':
    'A focused collection of Lord Ayyappa idols seeking His grace. Revered for unity, devotion, and dharma, these carefully crafted murtis reflect His noble presence. Keeping an Ayyappa idol in the home shrine can deepen bhakti, support spiritual growth, and foster harmony.',
}

function wrapHtml(text) {
  return `<p>${String(text).replace(/&/g, '&amp;')}</p>`
}

function applyIntro(intro, text) {
  if (!intro) return false
  const html = wrapHtml(text)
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

let pageCount = 0
for (const [slug, text] of Object.entries(REWRITES)) {
  const pageFile = `public/data/pages/${slug.replace(/\//g, '__')}.json`
  if (!fs.existsSync(pageFile)) {
    console.log('missing page shard', slug)
    continue
  }
  const data = JSON.parse(fs.readFileSync(pageFile, 'utf8'))
  const intro = data.page?.intro || data.intro
  if (applyIntro(intro, text)) {
    fs.writeFileSync(pageFile, JSON.stringify(data))
    pageCount += 1
    console.log('shard', slug)
  }
}

const catFile = 'public/data/local-catalog.json'
const c = JSON.parse(fs.readFileSync(catFile, 'utf8'))
let n = 0
for (const [slug, text] of Object.entries(REWRITES)) {
  const page = c.pages?.[slug]
  if (!page?.intro) {
    console.log('missing catalog', slug)
    continue
  }
  if (applyIntro(page.intro, text)) n += 1
}
fs.writeFileSync(catFile, JSON.stringify(c))
console.log('local-catalog updated', n)
console.log('page shards updated', pageCount)
