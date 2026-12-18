import {
  filterPujaChildren,
  filterPujaProducts,
} from './pujaFilters.js'
import {
  KEPT_RUDRAKSHA_CATEGORY_SLUGS,
  KEPT_RUDRAKSHA_PRODUCT_SLUGS,
  RUDRAKSHA_HOME_SECTION_SLUGS,
  RUDRAKSHA_REGULAR_PARENT_SLUGS,
} from './rudrakshaRegular.js'

/** Idols home — keep only these top-level material categories. */
export const KEPT_IDOL_CATEGORY_SLUGS = new Set([
  'p/god-statues-and-idols', // Brass Idols
  'p/bronze-idols-of-gods-and-goddesses',
  'p/silver-idols-gods-goddesses',
])

/**
 * Idol category pages that should skip deity sub-category cards
 * and show priced products directly. Brass keeps its deity grid;
 * Bronze / Silver are flat product listings (real site).
 */
export const FLATTEN_IDOL_TO_PRODUCTS_SLUGS = new Set([])

/** Brass (and other) idol subcategories to hide from the deity grid. */
export const HIDDEN_IDOL_CATEGORY_SLUGS = new Set([
  'k/other-idols',
  'k/lord-buddha-idols',
  'k/lord-dattatreya-idols',
  'k/indra-idols',
  'k/lord-kartikeya-idols',
  'k/navagrahas-idols',
  'k/panchayatana-deities',
  'k/sai-baba-idols',
  'k/brass-shankh',
  'k/vastu-animal-figurines',
])

/** Brass Idols page (p/god-statues-and-idols): only these deity categories are shown. */
export const BRASS_IDOL_KEPT_CATEGORY_SLUGS = new Set([
  'k/shiva-idols',
  'k/goddess-idols', // Durga
  'k/ganesha-idols', // Ganesh
  'k/ganesh-laxmi-saraswati-idols',
  'k/kurma-tortoise-idols',
  'k/lord-hanuman-idols',
  'k/laxmi-idols',
  'k/lord-tirupati-balaji-idols',
  'k/nandi-bull-idols',
  'k/lord-kuber-idols',
])

/** Specific idol products to hide (e.g. from Silver Idols). */
export const HIDDEN_IDOL_PRODUCT_SLUGS = new Set([
  'buy/925-silver-modak-for-ganesh-puja',
  'buy/925-silver-naag-snake',
  'buy/925-silver-tirupati-balaji-paduka',
  'buy/sheshnag-925-sterling-silver',
  'buy/majestic-peacock-925-sterling-silver-idol',
  'buy/kurma-925-sterling-silver',
  'buy/925-silver-naag-naagin-pair',
  'buy/raja-rajeshwari-devi-brass-idol',
  'buy/ganesh-laxmi-saraswati-idol-i',
])

/** Yantras home — keep only these top-level categories. */
export const KEPT_YANTRA_CATEGORY_SLUGS = new Set([
  'p/yantras', // Yantra Sheets
  'p/siddh-meru-yantras', // Siddh Meru Yantras
  'k/silver-yantra', // Silver Yantras
])

/** Nested yantra categories still hidden when browsing kept sections. */
export const HIDDEN_YANTRA_CATEGORY_SLUGS = new Set([
  'p/siddh-shree-yantra', // Meru Shree Yantra
  'p/gemstone-shree-yantra', // Gemstone Meru Shree Yantra
  'k/golden-sheet-yantra',
  'p/pocket-yantras',
  'p/yantra-sticker',
  'k/yantras-on-silk',
])

/** Gemstones home — keep only Natural Loose Gemstones. */
export const KEPT_GEMSTONE_CATEGORY_SLUGS = new Set([
  'p/natural-jyotish-gemstones',
])

/** Natural Loose Gemstone stone types to hide. */
/** Removed from the site: menu, listing and direct links all redirect to Gemstones. */
export const REMOVED_GEMSTONE_SLUGS = new Set([
  'k/south-sea-pearl-stone',
  'k/crystal-stone', // Sphatik (Crystal Quartz)
  'k/white-sapphire-gemstone',
  'k/turquoise-stone',
  'k/pink-tourmaline-stone',
  'k/imperial-yellow-topaz-stone',
])

export const HIDDEN_GEMSTONE_CATEGORY_SLUGS = new Set([
  ...REMOVED_GEMSTONE_SLUGS,
  'k/white-zircon-stone',
  'k/heliodor-stone',
  'k/green-tourmaline-stone',
  'k/kidney-stone',
  'k/peridot-stone',
  'k/blue-topaz-stone',
  'k/aquamarine-stone',
  'k/lapis-lazuli-stone',
  'k/agate-stone',
  'k/rose-quartz-stone',
])

/** Rudraksha categories to hide. */
export const HIDDEN_RUDRAKSHA_CATEGORY_SLUGS = new Set([
  'k/indrakshi-mala',
  'k/siddha-rudraksha',
  'p/rudraksha-ratna-chakra-jewellery',
  'p/divine-rudraksha-rings',
  'p/rudraksha-beading-kit',
  'p/rudraksha-ratna-chakra-therapy',
  'k/gauri-shankar-rudraksha-bracelets',
  'k/17-mukhi-rudraksha-mala',
  'k/gauri-shankar-rudraksha-mala',
  'k/rudraksha-japa-mala',
  'k/rudraksha-silver-mala',
  'k/rudraksha-copper-mala',
  'k/rudraksha-gold-mala',
  // Remapped Regular product slugs (same items)
  'buy/gauri-shankar-wrist-mala',
  'buy/17-mukhi-rudraksha-925-silver-plain-caps-mala',
  'buy/gauri-shankar-kantha--java-beads',
  'buy/rudraksha-sumarni-mala---10-mm',
  'buy/rudraksha-mala--6mm-with-silver-flowers',
  'buy/kriya-mala',
  'buy/rudraksha-and-crystal-beads-in-pure-gold---7mm',
])

function itemSlug(item = {}) {
  return String(item.slug || item.to || '')
    .replace(/^\//, '')
    .trim()
}

function isIdolContext(pageSlug = '', mainprodtype) {
  const slug = String(pageSlug || '').replace(/^\//, '')
  return Number(mainprodtype) === 5 || /idol|god-statues|goddess|silver-idols|bronze-idols/i.test(slug)
}

function isYantraContext(pageSlug = '', mainprodtype) {
  const slug = String(pageSlug || '').replace(/^\//, '')
  return Number(mainprodtype) === 4 || /yantra/i.test(slug)
}

export function isGemstoneContext(pageSlug = '', mainprodtype) {
  const mt = Number(mainprodtype)
  if (mt === 2) return true
  // Explicit other sections must not be treated as gemstones (e.g. gemstone yantras).
  if (mt === 1 || mt === 3 || mt === 4 || mt === 5) return false
  const slug = String(pageSlug || '').replace(/^\//, '')
  if (/yantra/i.test(slug)) return false
  return /gemstone|jyotish|ratna|sapphire|ruby|emerald|pearl|coral|stone/i.test(slug)
}

function isGemstoneRoot(pageSlug = '') {
  return String(pageSlug || '').replace(/^\//, '') === 'c/ratna-vedic-gemstones'
}

function isRudrakshaContext(pageSlug = '', mainprodtype) {
  const slug = String(pageSlug || '').replace(/^\//, '')
  return Number(mainprodtype) === 3 || /rudraksha|mukhi|mala|kantha|siddha|indrakshi/i.test(slug)
}

export function filterIdolChildren(children = [], pageSlug = '', mainprodtype) {
  let list = children || []
  const slug = String(pageSlug || '').replace(/^\//, '')

  if (slug === 'c/god-and-goddess-idols') {
    list = list.filter(c => KEPT_IDOL_CATEGORY_SLUGS.has(itemSlug(c)))
  }

  if (isIdolContext(slug, mainprodtype)) {
    list = list.filter(c => !HIDDEN_IDOL_CATEGORY_SLUGS.has(itemSlug(c)))
  }

  if (slug === 'p/god-statues-and-idols') {
    list = list.filter(c => BRASS_IDOL_KEPT_CATEGORY_SLUGS.has(itemSlug(c)))
  }

  // Flattened idol materials: hide deity sub-category cards (products listed instead).
  if (FLATTEN_IDOL_TO_PRODUCTS_SLUGS.has(slug)) {
    return []
  }

  return list
}

/** Collect priced products from child idol categories (for flattened Brass listing). */
export function collectFlattenedIdolProducts(pageSlug = '', pagesBySlug = {}) {
  const slug = String(pageSlug || '').replace(/^\//, '')
  if (!FLATTEN_IDOL_TO_PRODUCTS_SLUGS.has(slug)) return null

  const parent = pagesBySlug[slug]
  const childSlugs = (parent?.children || [])
    .map(c => itemSlug(c))
    .filter(s => s && !HIDDEN_IDOL_CATEGORY_SLUGS.has(s))

  const seen = new Set()
  const products = []
  for (const childSlug of childSlugs) {
    const childPage = pagesBySlug[childSlug]
    for (const item of childPage?.products || []) {
      const key = itemSlug(item) || String(item.id || '') || String(item.sku || '')
      if (!key || seen.has(key)) continue
      if (HIDDEN_IDOL_PRODUCT_SLUGS.has(itemSlug(item))) continue
      seen.add(key)
      products.push(item)
    }
  }
  return products
}

/** Durga & Other Goddesses page (k/goddess-idols): only these products are shown. */
export const GODDESS_IDOL_KEPT_PRODUCT_SLUGS = new Set([
  'buy/annapurna-statue-in-brass', // Maa Annapurna Devi Brass Murti
  'buy/santoshi-maa-statue-in-brass---iv', // Jai Santoshi Mata Brass Statue
  'buy/maa-durga-in-brass---design-iv', // Durga Mata Brass Murti
])

/** Ganesh Laxmi Idols page (k/ganesh-laxmi-saraswati-idols): only these products are shown. */
export const GANESH_LAXMI_IDOL_KEPT_PRODUCT_SLUGS = new Set([
  'buy/ganesh-laxmi-brass-idol-set', // Ganesh Laxmi Brass Idol Set
  'buy/ganesh-lakshmi-brass-idol', // Ganesh Lakshmi Brass Idol
])

/** Brass Ganesha (Ganpati) Idol page (k/ganesha-idols): only these products are shown. */
export const GANESHA_IDOL_KEPT_PRODUCT_SLUGS = new Set([
  'buy/vignaharta-ganesha-brass-murti', // Vignaharta Ganesha Brass Murti
  'buy/chaturbhuj-kamal-ganesh-brass-statue', // Chaturbhuj Kamal Ganesh Brass Statue
])

/** Brass Kurma (Tortoise) Idols page (k/kurma-tortoise-idols): only these products are shown. */
export const KURMA_IDOL_KEPT_PRODUCT_SLUGS = new Set([
  'buy/kurma-in-brass-small', // Kurma Brass Idol (BR38)
  'buy/kurma-avatar-with-plate-brass', // Brass Vastu Kurma on Plate (PT08)
])

/** Brass Lakshmi Idol page (k/laxmi-idols): only these products are shown. */
export const LAXMI_IDOL_KEPT_PRODUCT_SLUGS = new Set([
  'buy/chaturbhuj-goddess-lakshmi-brass-idol', // Chaturbhuj Goddess Lakshmi Brass Idol
  'buy/laxmi-statue', // Laxmi on Lotus Brass Idol
])

/** Lord Hanuman Brass Idols page (k/lord-hanuman-idols): only these products are shown. */
export const HANUMAN_IDOL_KEPT_PRODUCT_SLUGS = new Set([
  'buy/punchmukhi-hanuman-iii', // Punchmukhi Hanuman Brass Statue
  'buy/brass-hanuman-gada-mace', // Brass Hanuman Gada (Mace)
  'buy/hanuman-brass-idol', // Brass Hanuman Idol
])

/** Brass Kuber Statue page (k/lord-kuber-idols): only these products are shown (SKU MPB23, PDM225). */
export const KUBER_IDOL_KEPT_PRODUCT_SLUGS = new Set([
  'buy/lord-kuber-brass-murti', // Lord Kuber Brass Murti (MPB23)
  'buy/kubera-idol-in-brass-iii', // Kuber Brass Murti (PDM225)
])

/** Lord Tirupati Balaji Brass Idols page (k/lord-tirupati-balaji-idols): only these products are shown. */
export const TIRUPATI_BALAJI_IDOL_KEPT_PRODUCT_SLUGS = new Set([
  'buy/brass-tirupati-balaji-murti', // Brass Tirupati Balaji Murti (MPB29)
  'buy/tirupati-balaji-brass-idol-iii', // Tirupati Balaji Brass Idol (PDM265)
])

/** Brass Nandi (Bull) Idols page (k/nandi-bull-idols): only these products are shown. */
export const NANDI_IDOL_KEPT_PRODUCT_SLUGS = new Set([
  'buy/nandi-maharaj-brass-idol', // Nandi Maharaj Brass Idol (PDM354)
  'buy/shiv-vahan-nandi-brass-idol', // Shiv Vahan Nandi Brass Idol (MPB31)
])

/** Shiva Idols page (k/shiva-idols): only these products are shown. */
export const SHIVA_IDOL_KEPT_PRODUCT_SLUGS = new Set([
  'buy/meditation-shiva-in-brass-i', // Meditating Shiva Brass Murti
  'buy/natraja-dancing-shiva-brass-idol', // Natraja Dancing Shiva Brass Idol
])

/**
 * Idol listings that show a fixed number of products (applied after out-of-stock removal).
 * Desktop grid is 4 per row: Bronze 3 rows = 12, Silver 2 rows = 8.
 */
export const IDOL_SECTION_PRODUCT_LIMITS = {
  'p/bronze-idols-of-gods-and-goddesses': 12,
  'p/silver-idols-gods-goddesses': 8,
}

export function filterIdolProducts(products = [], pageSlug = '', mainprodtype) {
  if (!isIdolContext(pageSlug, mainprodtype)) return products || []
  const slug = String(pageSlug || '').replace(/^\//, '')
  let list = (products || []).filter(p => !HIDDEN_IDOL_PRODUCT_SLUGS.has(itemSlug(p)))
  // Bronze / Silver idol listings (parents + deity subcats): hide out-of-stock
  if (
    slug === 'p/bronze-idols-of-gods-and-goddesses' ||
    slug === 'p/silver-idols-gods-goddesses' ||
    /^k\/bronze-/.test(slug) ||
    /^k\/silver-/.test(slug)
  ) {
    list = list.filter(p => p.inStock !== false && !p.out_of_stock)
  }
  if (slug === 'k/shiva-idols') {
    list = list.filter(p => SHIVA_IDOL_KEPT_PRODUCT_SLUGS.has(itemSlug(p)))
  }
  if (slug === 'k/goddess-idols') {
    list = list.filter(p => GODDESS_IDOL_KEPT_PRODUCT_SLUGS.has(itemSlug(p)))
  }
  if (slug === 'k/ganesh-laxmi-saraswati-idols') {
    list = list.filter(p => GANESH_LAXMI_IDOL_KEPT_PRODUCT_SLUGS.has(itemSlug(p)))
  }
  if (slug === 'k/ganesha-idols') {
    list = list.filter(p => GANESHA_IDOL_KEPT_PRODUCT_SLUGS.has(itemSlug(p)))
  }
  if (slug === 'k/kurma-tortoise-idols') {
    list = list.filter(p => KURMA_IDOL_KEPT_PRODUCT_SLUGS.has(itemSlug(p)))
  }
  if (slug === 'k/laxmi-idols') {
    list = list.filter(p => LAXMI_IDOL_KEPT_PRODUCT_SLUGS.has(itemSlug(p)))
  }
  if (slug === 'k/lord-hanuman-idols') {
    list = list.filter(p => HANUMAN_IDOL_KEPT_PRODUCT_SLUGS.has(itemSlug(p)))
  }
  if (slug === 'k/lord-kuber-idols') {
    list = list.filter(p => KUBER_IDOL_KEPT_PRODUCT_SLUGS.has(itemSlug(p)))
  }
  if (slug === 'k/lord-tirupati-balaji-idols') {
    list = list.filter(p => TIRUPATI_BALAJI_IDOL_KEPT_PRODUCT_SLUGS.has(itemSlug(p)))
  }
  if (slug === 'k/nandi-bull-idols') {
    list = list.filter(p => NANDI_IDOL_KEPT_PRODUCT_SLUGS.has(itemSlug(p)))
  }
  const limit = IDOL_SECTION_PRODUCT_LIMITS[slug]
  if (limit) list = list.slice(0, limit)
  return list
}

function isYantraRoot(pageSlug = '') {
  return String(pageSlug || '').replace(/^\//, '') === 'c/yantras-and-mahayantras'
}

export function filterYantraChildren(children = [], pageSlug = '', mainprodtype) {
  let list = children || []
  const slug = String(pageSlug || '').replace(/^\//, '')
  if (isYantraRoot(slug)) {
    list = list.filter(c => KEPT_YANTRA_CATEGORY_SLUGS.has(itemSlug(c)))
  }
  if (!isYantraContext(slug, mainprodtype)) return list
  return list.filter(c => !HIDDEN_YANTRA_CATEGORY_SLUGS.has(itemSlug(c)))
}

/** Max yantra products shown per category listing (0 = no cap). */
export const YANTRA_PRODUCT_CAP = 0

/** Yantras: keep synced SKUs (including out of stock); optional listing cap. */
/** Yantra sections that show only a fixed number of products. */
export const YANTRA_SECTION_PRODUCT_LIMIT = 16
export const LIMITED_YANTRA_SECTION_SLUGS = new Set([
  'p/yantras', // Yantra Sheets
  'p/siddh-meru-yantras', // Siddh Meru Yantras
  'k/silver-yantra', // Silver Yantras
])

export function filterYantraProducts(products = [], pageSlug = '', mainprodtype) {
  if (!isYantraContext(pageSlug, mainprodtype)) return products || []
  let list = products || []
  if (YANTRA_PRODUCT_CAP > 0 && list.length > YANTRA_PRODUCT_CAP) {
    list = list.slice(0, YANTRA_PRODUCT_CAP)
  }
  const slug = String(pageSlug || '').replace(/^\//, '')
  if (LIMITED_YANTRA_SECTION_SLUGS.has(slug)) {
    list = list.slice(0, YANTRA_SECTION_PRODUCT_LIMIT)
  }
  return list
}

export function filterGemstoneChildren(children = [], pageSlug = '', mainprodtype) {
  let list = children || []
  if (isGemstoneRoot(pageSlug)) {
    list = list.filter(c => KEPT_GEMSTONE_CATEGORY_SLUGS.has(itemSlug(c)))
  }
  if (isGemstoneContext(pageSlug, mainprodtype)) {
    list = list.filter(c => !HIDDEN_GEMSTONE_CATEGORY_SLUGS.has(itemSlug(c)))
  }
  return list
}

/** Max in-stock gemstone products shown per stone category listing (0 = no cap). */
export const GEMSTONE_PRODUCT_CAP = 0

/** Specific gemstone products to hide from stone category listings. */
export const HIDDEN_GEMSTONE_PRODUCT_SLUGS = new Set([
  'buy/cats-eye-orissa-bihar-2-25-carats',
  'buy/cats-eye-orissa-bihar-3-85-carats',
  'buy/cats-eye-orissa-bihar-gemstone-3-85-carats',
  'buy/cats-eye-stone-orissa-bihar-4-05-carats',
  'buy/cats-eye-orissa-bihar-4-05-carats',
  'buy/cats-eye-orissa-bihar-4-10-carats',
  'buy/cats-eye-orissa-bihar-4-10-carats-i',
  'buy/cats-eye-orissa-bihar-4-15-carats',
  'buy/cats-eye-orissa-bihar-stone-4-15-carats',
  'buy/cats-eye-orissa-bihar-4-25-carats',
  'buy/cats-eye-orissa-bihar-stone-4-30-carats',
  'buy/cats-eye-orissa-bihar-4-35-carats',
  'buy/cats-eye-orissa-bihar-stone-4-35-carats',
  'buy/cats-eye-orissa-gemstone-bihar-4-35-carat',
  'buy/cats-eye-orissa-bihar-5-6-carats',
  'buy/cats-eye-orissa-bihar-4-40-carats',
  'buy/cats-eye-orissa-bihar-stone-4-40-carats',
  'buy/cats-eye-orissa-bihar-4-45-carats',
  'buy/cats-eye-stone-orissa-bihar-4-50-carats',
  'buy/cats-eye-orissa-bihar-4-50-carats',
  'buy/cats-eye-orissa-bihar-stone-4-50-carats',
  'buy/cats-eye-orissa-bihar-stone-4-55-carats',
  'buy/cats-eye-orissa-bihar-4-55-carats',
  'buy/cats-eye-orissa-bihar-gemstone-4-55-carats',
  'buy/cats-eye-orissa-bihar-4-60-carats',
  'buy/cats-eye-orissa-bihar-stone-4-60-carats',
  'buy/cats-eye-stone-orissa-bihar-4-60-carats',
  'buy/cats-eye-orissa-bihar-4-65-carat',
  'buy/cats-eye-orissa-bihar-4-70-carats',
  'buy/cats-eye-stone-orissa-bihar-4-70-carats',
])

/** Stone listings: keep only these product codes (on-demand items included). */
export const GEMSTONE_STONE_KEPT_PRODUCT_CODES = {
  'k/yellow-sapphire-stone': new Set([
    'YS580', 'YS569', 'YS570', 'YS481', 'YS578', 'YS536', 'YS538', 'YS310', 'YS404',
    'YS539', 'YS532', 'YS457', 'YS456', 'YS512', 'YS458', 'YS528',
  ]),
  'k/blue-sapphire-stone': new Set([
    'BS481', 'BS474', 'BS466', 'BS460', 'BS459', 'BS360', 'BS263', 'BS337', 'BS351', 'BS364',
  ]),
  'k/diamond-stone': new Set([
    'GDS227', 'GDS222', 'GDS200', 'GDS208', 'GDS148', 'GDS219', 'GDS128', 'GDS205',
  ]),
  'k/emerald-stone': new Set([
    'ES515', 'ES518', 'ES517', 'ES509', 'ES525', 'ES534', 'ES559', 'ES497', 'ES556',
  ]),
  'k/manik-ruby-stone': new Set([
    'RS287', 'RS295', 'RS380', 'RS391', 'RS385', 'RS358', 'RS343', 'MRG128', 'MRG90',
  ]),
  'k/red-coral-italy-stone': new Set(['ICS68', 'ICS15', 'ICS57', 'RC288']),
  'k/hessonite-gomed-garnet-stone': new Set([
    'IGS08', 'IGS09', 'IGS03', 'AGH74', 'IGS25', 'IGS33', 'GHI148', 'AGH52', 'GHI128',
  ]),
  'k/natural-basra-pearl-stone': new Set(['NBP279', 'NBP261', 'NBP250', 'NBP255', 'NBP248']),
  'k/cats-eye-kanak-kheth-stone': new Set([
    'CE41', 'CE143', 'CE144', 'CE146', 'CE147', 'CE142', 'CE148', 'CEO108',
  ]),
  'k/amethyst-stone': new Set([
    'AMT60', 'AMT65', 'AMT123', 'AMT141', 'AG165', 'AMT139', 'AG49',
  ]),
  'k/opal-stone': new Set([
    'OP95', 'OP137', 'OP231', 'OP232', 'OP222', 'OP157', 'OP182', 'OP168', 'OP53',
  ]),
  'k/yellow-citrine-stone': new Set(['YCS76', 'YTG128']),
  'k/moon-stone': new Set(['GMS69', 'GMS74', 'GMS82', 'GMS106', 'GMS113', 'GMS48']),
  'k/tiger-eye-stone': new Set([
    'TE75', 'TE146', 'TE111', 'TE117', 'TE150', 'TE151', 'TE132', 'TE133', 'TE148', 'TE152',
  ]),
  'k/red-garnet-stone': new Set([
    'GS12CP', 'GS12BO', 'GS12CS', 'GS12CW', 'GS12CZ', 'GS12CH', 'GS12JK', 'GS12CI',
  ]),
  'k/amber-stone': new Set(['HBA37', 'HBA38', 'HBA342', 'HBA343', 'HBA31', 'HBA350']),
  'k/cats-eye-india-stone': new Set(['CEO96', 'CEO93', 'CEO65', 'CEO18', 'CEO92', 'CG267']),
  'k/black-cats-eye-ceylon-stone': new Set([
    'GS16Q', 'GS16R', 'GS16AN', 'GS16S', 'GS16X', 'GS16AS', 'GS16J',
  ]),
  'k/red-coral-japan-stone': new Set([
    'RJC03', 'RCJ27', 'RCJ29', 'RC173', 'RCJ28', 'RC170', 'RCJ02', 'RC230', 'RC184',
  ]),
  'k/white-topaz-stone': new Set([
    'GWT12', 'WT137', 'WT200', 'WT215', 'WT42', 'WT108', 'WT58', 'WT41',
  ]),
  'k/white-coral-stone': new Set([
    'WC41', 'WC83', 'WC87', 'WC106', 'WC28', 'WC72', 'WC67', 'WC25', 'WC79',
  ]),
  'k/blue-jade-stone': new Set(['GBJ38', 'GBJ41', 'GBJ47', 'GBJ70', 'GBJ37']),
  'k/green-jade-stone': new Set([
    'GS26SU', 'GS26SV', 'GS26SW', 'GS25AK', 'GS25W', 'GS25BV', 'GS25X',
  ]),
  'k/red-carnelian-stone': new Set(['RC10BI', 'RC10DH', 'RC10DJ', 'RC10DM']),
  'k/serpentine-stone': new Set(['SG15', 'SG16', 'SG17', 'SG07']),
}

function productCodeOf(item = {}) {
  return String(item.sku || item.code || item.product_code || '').trim().toUpperCase()
}

/** Gemstones: keep synced SKUs (including out of stock); hide listed SKUs; optional cap. */
export function filterGemstoneProducts(products = [], pageSlug = '', mainprodtype) {
  const keptCodes = GEMSTONE_STONE_KEPT_PRODUCT_CODES[String(pageSlug || '').replace(/^\//, '')]
  if (keptCodes) {
    return (products || []).filter(p => keptCodes.has(productCodeOf(p)))
  }
  if (!isGemstoneContext(pageSlug, mainprodtype)) return products || []
  let list = (products || []).filter(p => !HIDDEN_GEMSTONE_PRODUCT_SLUGS.has(itemSlug(p)))
  if (GEMSTONE_PRODUCT_CAP > 0 && list.length > GEMSTONE_PRODUCT_CAP) {
    list = list.slice(0, GEMSTONE_PRODUCT_CAP)
  }
  return list
}

export function filterRudrakshaChildren(children = [], pageSlug = '', mainprodtype) {
  if (!isRudrakshaContext(pageSlug, mainprodtype)) return children || []
  const slug = String(pageSlug || '').replace(/^\//, '')
  let list = (children || []).filter(c => !HIDDEN_RUDRAKSHA_CATEGORY_SLUGS.has(itemSlug(c)))

  // Rudraksha home: only the 4 section cards
  if (slug === 'c/rudraksha' || slug === 'rudraksha') {
    return list.filter(c => RUDRAKSHA_HOME_SECTION_SLUGS.has(itemSlug(c)))
  }

  // Nepal / Java / Malas / Bracelets: keep Regular category cards (k/…)
  // or already-remapped Regular product cards (buy/…).
  if (RUDRAKSHA_REGULAR_PARENT_SLUGS.has(slug)) {
    return list.filter((c) => {
      const s = itemSlug(c)
      return KEPT_RUDRAKSHA_CATEGORY_SLUGS.has(s) || KEPT_RUDRAKSHA_PRODUCT_SLUGS.has(s)
    })
  }

  // Any other rudraksha listing: only cards that map to Regular products
  return list.filter(c => {
    const s = itemSlug(c)
    return KEPT_RUDRAKSHA_CATEGORY_SLUGS.has(s) || KEPT_RUDRAKSHA_PRODUCT_SLUGS.has(s)
  })
}

export function filterRudrakshaProducts(products = [], pageSlug = '', mainprodtype) {
  if (!isRudrakshaContext(pageSlug, mainprodtype)) return products || []
  return (products || []).filter(p => KEPT_RUDRAKSHA_PRODUCT_SLUGS.has(itemSlug(p)))
}

/** Apply section-specific catalogue filters. */
export function filterCatalogChildren(children = [], pageSlug = '', mainprodtype) {
  let list = children || []
  const slug = String(pageSlug || '').replace(/^\//, '')
  const isPuja = Number(mainprodtype) === 1 || /puja|gau|cow-donation/i.test(slug)

  if (isPuja) list = filterPujaChildren(list)
  list = filterIdolChildren(list, slug, mainprodtype)
  list = filterYantraChildren(list, slug, mainprodtype)
  list = filterGemstoneChildren(list, slug, mainprodtype)
  list = filterRudrakshaChildren(list, slug, mainprodtype)
  return list
}

export function filterCatalogProducts(products = [], pageSlug = '', mainprodtype) {
  const slug = String(pageSlug || '').replace(/^\//, '')
  const isPuja = Number(mainprodtype) === 1 || /puja|gau|cow-donation/i.test(slug)
  let list = products || []
  if (isPuja) list = filterPujaProducts(list, slug)
  list = filterIdolProducts(list, slug, mainprodtype)
  list = filterYantraProducts(list, slug, mainprodtype)
  list = filterGemstoneProducts(list, slug, mainprodtype)
  list = filterRudrakshaProducts(list, slug, mainprodtype)
  return list
}

export { filterPujaChildren, filterPujaProducts }
