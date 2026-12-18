import { brandify } from './catalog'
import { fetchProductBundle } from './localStore'
import {
  getRegularParentForProduct,
  getRudrakshaFixedPrice,
  isCatalogImageSrc,
  isKeptRudrakshaProduct,
} from '../data/rudrakshaRegular'
import { JAVA_RUDRAKSHA_CHILD_IMAGES } from '../data/javaRudrakshaImages'
import {
  getGemstoneDisplayForProduct,
  stripGemstoneCaratCopy,
} from '../data/gemstoneBuy'
import { getYantraProductImage } from '../data/yantraProductImages'
import { getGemstoneProductImage } from '../data/gemstoneProductImages'
import { isProductOnDemand } from '../data/onDemand'
import { getPujaProductImage } from '../data/pujaImages'
import { CURATED_PUJA_BY_SLUG } from '../data/curatedPujas'
import { getIdolProductImage } from '../data/idolProductImages'
import { getIdolFixedPrice } from '../data/idolFixedPrices'
import { getYantraFixedPrice } from '../data/yantraFixedPrices'
import { getGemstoneFixedPrice } from '../data/gemstoneFixedPrices'

const MAIN_NAV = {
  1: { label: 'Pujas', to: '/pujas' },
  2: { label: 'Gemstones', to: '/p/natural-jyotish-gemstones' },
  3: { label: 'Rudraksha', to: '/rudraksha' },
  4: { label: 'Yantras', to: '/yantra' },
  5: { label: 'Idols', to: '/idols' },
}

/** Prefer API hierarchy (first_level_*) over mainprodtype — many Rudraksha/jewellery items are typed as 5 (other). */
function firstLevelNav(d = {}) {
  const slug = String(d.first_level_slug || '').toLowerCase()
  const name = String(d.first_level_name || '')
  if (slug.includes('rudraksha') || /rudraksha/i.test(name)) return { label: 'Rudraksha', to: '/rudraksha' }
  if (slug.includes('gemstone') || slug.includes('ratna-vedic') || /gemstone/i.test(name)) {
    return { label: 'Gemstones', to: '/p/natural-jyotish-gemstones' }
  }
  if (slug.includes('yantra') || /yantra/i.test(name)) return { label: 'Yantras', to: '/yantra' }
  if (slug.includes('idol') || slug.includes('god-and-goddess') || /idol|goddess|gods/i.test(name)) {
    return { label: 'Idols', to: '/idols' }
  }
  if (slug.includes('puja') || /puja/i.test(name)) return { label: 'Pujas', to: '/pujas' }
  if (name) {
    const fallback = MAIN_NAV[Number(d.mainprodtype)]
    return { label: name, to: fallback?.to || `/${String(d.first_level_slug || '').replace(/^\//, '')}` }
  }
  return MAIN_NAV[Number(d.mainprodtype)] || null
}

function asArray(value) {
  if (!value) return []
  if (Array.isArray(value)) return value
  if (typeof value === 'object') return [value]
  return []
}

/** Strip bead size / size grade / carat / dimension / weight / price lines from product HTML. */
function sanitizeProductHtml(html = '') {
  let out = String(html || '')
  // Drop legacy catalogue font overrides so site brand fonts apply.
  out = out.replace(/\s*font-family\s*:\s*[^;:"']+;?/gi, '')
  out = out.replace(/\s*font-family\s*:\s*[^;"']+/gi, '')
  const blockLabels = [
    'Dimension\\s+of\\s+Box',
    'Dimensions\\s+of\\s+Box',
    'Base\\s*Dimension',
    'Base\\s*Dimensions',
    'Weight\\s+of\\s+Set',
    'Weight\\s+of\\s+the\\s+Set',
    'Dimension',
    'Dimensions',
    'Height',
    'Width',
    'Depth',
    'Breadth',
    'Base',
    'Weight',
    'Bead Size',
    'Nepal Bead Size',
    'Java Bead Size',
    'Rudraksha\\s*Bead\\s*Size',
    'No\\.?\\s+of\\s+Beads?',
    'Number\\s+of\\s+Beads?',
    'Beads?\\s+Count',
    'Total\\s+Beads?',
    'White\\s+Sandal(?:\\s+Bead\\s+Size)?',
    'Sandal(?:wood)?(?:\\s+Bead\\s+Size)?',
    'Length\\s*\\(\\s*Circumference\\s*\\)',
    'Length',
    'Circumference',
    'Size Grade',
    'Size Grade Guide',
    'Carat',
    'Carat Weight',
    'Ratti',
    'Ratti Weight',
    'Price\\s*/?\\s*Carats?',
    'Price\\s+per\\s+Carats?',
    'Price\\s+Per\\s+Carats?',
    'Selling\\s*Price',
    'Display\\s*Price',
    'Ordering\\s*Price',
    'MRP',
    'Offer\\s*Price',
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
    'Available\\s*Quantity',
    'Availability',
    'No\\.?(?:\\s*of)?\\s*Pieces',
    'Number\\s+of\\s+Pieces',
    'Silver\\s+Used',
    'Silver\\s+Purity',
    'Silver\\s+Weight',
    'Metal\\s+Used',
    'Metal\\s+Purity',
    'Purity',
  ]
  for (const label of blockLabels) {
    // Label may be wrapped in strong/b/span; value often sits in a following sibling span.
    out = out.replace(
      new RegExp(
        `(?:<br\\s*/?>|\\n|\\s)*` +
          `(?:<(?:strong|b|span|em|font)[^>]*>\\s*)+${label}\\s*:?\\s*(?:</(?:strong|b|span|em|font)>\\s*)+` +
          `[\\s\\S]*?(?=(?:<br\\s*/?>|\\n|\\s)*(?:<(?:strong|b)[^>]*>|<ul>|<ol>|</p>|<h[1-6]|</div>|$))`,
        'gi',
      ),
      '',
    )
    out = out.replace(
      new RegExp(
        `(?:<br\\s*/?>|\\n|\\s)*<strong>\\s*${label}\\s*:?\\s*</strong>[\\s\\S]*?(?=(?:<br\\s*/?>|\\n|\\s)*<strong>|<ul>|<ol>|</p>|<h[1-6]|</div>|$)`,
        'gi',
      ),
      '',
    )
  }
  // Description sections use <h3>Size Grade Guide</h3>… (not only <strong> labels)
  const headingLabels = [
    'Size Grade Guide',
    'Size Grade',
    'Bead Size',
    'Nepal Bead Size',
    'Java Bead Size',
    'Carat Weight',
    'Ratti Weight',
    'Price\\s+Per\\s+Carats?',
    'Price\\s+per\\s+Carats?',
    'Dimension\\s+of\\s+Box',
    'Base\\s*Dimensions?',
    'Weight\\s+of\\s+Set',
    'Dimensions?',
    'Height',
    'Width',
    'Depth',
    'Breadth',
    'Base',
    'Weight',
  ]
  for (const label of headingLabels) {
    out = out.replace(
      new RegExp(
        `<h([1-6])[^>]*>\\s*(?:<[^>]+>\\s*)*${label}\\s*(?:<[^>]+>\\s*)*</h\\1>[\\s\\S]*?(?=<h[1-6]\\b|$)`,
        'gi',
      ),
      '',
    )
  }
  out = out.replace(/\bDimension(?:s)?(?:\s+of\s+Box)?\s*:?\s*[^\n<]*/gi, '')
  out = out.replace(/\bBase\s*Dimensions?\s*:?\s*[^\n<]*/gi, '')
  out = out.replace(/\bHeight\s*:?\s*[^\n<]*/gi, '')
  out = out.replace(/\bWidth\s*:?\s*[^\n<]*/gi, '')
  out = out.replace(/\bDepth\s*:?\s*[^\n<]*/gi, '')
  out = out.replace(/\bBreadth\s*:?\s*[^\n<]*/gi, '')
  // "Base 1.3 (W) inches" / "Base: 2.4 (L) x 1.3 (W) inches"
  out = out.replace(
    /\bBase\s*:?\s*(?:approx\.?\s*)?\d+(?:\.\d+)?(?:\s*\(\s*[LWBHDlwbhd]\s*\))?(?:\s*[x×]\s*\d+(?:\.\d+)?(?:\s*\(\s*[LWBHDlwbhd]\s*\))?)*\s*(?:inches?|inch|cm|mm)?\.?/gi,
    '',
  )
  out = out.replace(/\bWeight(?:\s+of\s+(?:the\s+)?Set)?\s*:?\s*[^\n<]*/gi, '')
  out = out.replace(/\bAvailable\s*Quantity\s*:?\s*[^\n<]*/gi, '')
  out = out.replace(/\bAvailability\s*:?\s*[^\n<]*/gi, '')
  out = out.replace(/\bNo\.?\s*(?:of\s+)?Pieces\s*:?\s*[^\n<]*/gi, '')
  out = out.replace(/\bNumber\s+of\s+Pieces\s*:?\s*[^\n<]*/gi, '')
  out = out.replace(/\b(?:Rudraksha\s+)?Bead\s*Size\s*:?\s*[^\n<]*/gi, '')
  out = out.replace(/\bNo\.?(?:\s*umber)?\s+of\s+Beads?\s*:?\s*[^\n<]*/gi, '')
  out = out.replace(/\bNumber\s+of\s+Beads?\s*:?\s*[^\n<]*/gi, '')
  out = out.replace(/\bBeads?\s+Count\s*:?\s*[^\n<]*/gi, '')
  out = out.replace(/\bTotal\s+Beads?\s*:?\s*[^\n<]*/gi, '')
  out = out.replace(/\bWhite\s+Sandal(?:\s+Bead\s+Size)?\s*:?\s*[^\n<]*/gi, '')
  out = out.replace(/\bWhite\s+Sandal(?:wood)?(?:\s+\d+(?:\.\d+)?\s*mm)\b/gi, '')
  out = out.replace(/\bSandal(?:wood)?(?:\s+Bead\s+Size)?\s*:?\s*[^\n<]*/gi, '')
  // Length (Circumference): 31 Inches (Approx) — strip fully (with or without wrapping tags)
  out = out.replace(
    /(?:<(?:strong|b|span|em|font)[^>]*>\s*)*Length\s*\(\s*Circumference\s*\)\s*:?\s*(?:<\/(?:strong|b|span|em|font)>\s*)*:?\s*[^\n<]*/gi,
    '',
  )
  out = out.replace(/\bLength\s*\(\s*Circumference\s*\)\s*:?\s*[^\n<]*/gi, '')
  out = out.replace(/\bCircumference\s*:?\s*[^\n<]*/gi, '')
  out = out.replace(/\bLength\s*:\s*[^\n<]*/gi, '')
  out = out.replace(/\bSize\s*Grade(?:\s*Guide)?\s*:\s*[^\n<]*/gi, '')
  out = out.replace(/\bCarat(?:\s*Weight)?\s*:\s*[^\n<]*/gi, '')
  out = out.replace(/\bRatti(?:\s*Weight)?\s*:\s*[^\n<]*/gi, '')
  out = out.replace(/\bPrice\s*(?:per|\/)?\s*Carats?\s*:?\s*[^\n<]*/gi, '')
  out = out.replace(/\b(?:Selling|Display|Ordering|Offer)\s*Price\s*:?\s*[^\n<]*/gi, '')
  out = out.replace(/\bMRP\s*:?\s*[^\n<]*/gi, '')
  // Plain-text gemstone / yantra meta rows (colon required so prose "quality" is kept)
  out = out.replace(/\bQuality\s*:\s*[^\n<]*/gi, '')
  out = out.replace(/\bColou?rs?\s*:\s*[^\n<]*/gi, '')
  out = out.replace(/\bShape\s*:\s*[^\n<]*/gi, '')
  out = out.replace(/\bCut\s*:\s*[^\n<]*/gi, '')
  out = out.replace(/\bLust(?:er|re)\s*:\s*[^\n<]*/gi, '')
  out = out.replace(/\bOrigin\s*:\s*[^\n<]*/gi, '')
  out = out.replace(/\bTreatment\s*:\s*[^\n<]*/gi, '')
  out = out.replace(/\bClarity\s*:\s*[^\n<]*/gi, '')
  out = out.replace(/\bDesign\s*:\s*[^\n<]*/gi, '')
  out = out.replace(/\bSilver\s+Used\s*:?\s*[^\n<]*/gi, '')
  out = out.replace(/\bSilver\s+Purity\s*:?\s*[^\n<]*/gi, '')
  out = out.replace(/\bSilver\s+Weight\s*:?\s*[^\n<]*/gi, '')
  out = out.replace(/\bMetal\s+Used\s*:?\s*[^\n<]*/gi, '')
  out = out.replace(/\bMetal\s+Purity\s*:?\s*[^\n<]*/gi, '')
  out = out.replace(/\bPurity\s*:\s*[^\n<]*/gi, '')
  out = out.replace(/\b92\.?\s*5\s*%(?:\s*(?:pure\s*)?silver)?/gi, '')
  out = out.replace(/\bPrice\s*per\s*\.?\s*/gi, '')
  out = out.replace(/\bPrice\s*Per\s*\.?\s*/gi, '')
  out = out.replace(/\bapprox\.?\s*\d+(?:\.\d+)?\s*[x×]\s*\d+(?:\.\d+)?(?:\s*[x×]\s*\d+(?:\.\d+)?)?\s*(?:mm|cm|inches?)?/gi, '')
  out = out.replace(/You may also wear this as a bracelet\.?/gi, '')
  out = out.replace(
    /(?:<br\s*\/?>|\s)*[^<]{0,80}set in ring\/bracelet\/pendant according to\s*(?:<\/p>)?/gi,
    '',
  )
  out = out.replace(/<(?:strong|b)[^>]*>\s*\.\s*<\/(?:strong|b)>/gi, '')
  // Bare leftover box-dimension fragments like "6.4 (H) x" / "1.3 (W) inches"
  out = out.replace(/\b\d+(?:\.\d+)?\s*\(\s*[HWDLhwdlBb]\s*\)\s*[x×]\s*/gi, '')
  out = out.replace(
    /\b\d+(?:\.\d+)?\s*\(\s*[HWDLhwdlBb]\s*\)\s*(?:inches?|inch|cm|mm)?\.?/gi,
    '',
  )
  // Bare currency amounts left after labels were stripped (e.g. "Rs.135000", "₹ 1,35,000")
  out = out.replace(/(?:Rs\.?|INR|₹)\s*[\d,]+(?:\.\d+)?/gi, '')
  out = out.replace(/\b\d+(?:\.\d+)?\s*(?:gm|gms|grams?|kg|kgs)\b/gi, '')
  out = out.replace(
    /\b\d+(?:\.\d+)?\s*\(\s*[LWlwBb]\s*\)\s*[x×]\s*\d+(?:\.\d+)?\s*\(\s*[LWlwBb]\s*\)\s*(?:Inches?|inch|cm|mm)?\.?/gi,
    '',
  )
  // Dead "Read more" article links from legacy catalogue HTML
  out = out.replace(/<a\b[^>]*>[\s\S]*?read\s*more[\s\S]*?<\/a>/gi, '')
  out = out.replace(/(?:<br\s*\/?>|\s)*read\s*more(?:\s*<br\s*\/?>)?/gi, '')
  // Remove legacy "Blessed and Energized/Energised" CTAs and plain text
  out = out.replace(/<a\b[^>]*>[\s\S]*?Blessed\s*(?:&|&amp;|and)\s*Energi[sz]ed[\s\S]*?<\/a>/gi, '')
  out = out.replace(/<(strong|b|em|span)[^>]*>\s*Blessed\s*(?:&|&amp;|and)\s*Energi[sz]ed\s*<\/\1>/gi, '')
  out = out.replace(/\bBlessed\s*(?:&|&amp;|and)\s*Energi[sz]ed\b/gi, '')
  // Empty "Mantra:" rows (label only, no mantra text)
  out = out.replace(
    /<(p|div|li)[^>]*>\s*(?:<(?:b|strong|span|em|font)[^>]*>\s*)*Mantra\s*:?\s*(?:<\/(?:b|strong|span|em|font)>\s*)*(?:<(?:span|em|font|b|strong)[^>]*>\s*<\/(?:span|em|font|b|strong)>\s*|&nbsp;|\s|<br\s*\/?>)*<\/\1>/gi,
    '',
  )
  out = out.replace(
    /(?:<(?:b|strong|span|em|font)[^>]*>\s*)+Mantra\s*:?\s*(?:<\/(?:b|strong|span|em|font)>\s*)+(?:<(?:span|em|font|b|strong)[^>]*>\s*<\/(?:span|em|font|b|strong)>\s*|&nbsp;|\s|<br\s*\/?>)*(?=<br\s*\/?>|<\/p>|<\/div>|<p\b|<h[1-6]\b|$)/gi,
    '',
  )
  out = out.replace(/<p[^>]*>\s*(?:&nbsp;|\s|<br\s*\/?>)*<\/p>/gi, '')
  // "Click to see video of …" CTAs
  out = out.replace(
    /(?:<br\s*\/?>|\s|&nbsp;)*click\s+to\s+see\s+video\s+of\s*(?:<a\b[^>]*>[\s\S]*?<\/a>)?/gi,
    '',
  )
  out = out.replace(/(?:<br\s*\/?>|\s|&nbsp;)*click\s+to\s+see\s+video(?:\s+of)?(?:\s*<br\s*\/?>)?/gi, '')
  // Gemstone meta leftovers
  out = out.replace(/<p[^>]*>\s*(?:<(?:strong|b)[^>]*>\s*)?Certificate will be provided\.?\s*(?:<\/(?:strong|b)>\s*)?(?:<br\s*\/?>|\s)*<\/p>/gi, '')
  out = out.replace(/(?:<br\s*\/?>|\s)*<strong>\s*Certificate will be provided\.?\s*<\/strong>/gi, '')
  out = out.replace(/\bCertificate will be provided\.?\b/gi, '')
  out = out.replace(/Wear on (?:middle finger|thumb|little finger|index finger|ring finger)[^\n<]*/gi, '')
  out = out.replace(/Alternatively wear this as a bracelet\.?/gi, '')
  out = out.replace(/You may also wear this as a bracelet\.?/gi, '')
  out = out.replace(/Ring would be sent adjustable\.?/gi, '')
  out = out.replace(/[^<.]{0,120}set in ring(?:\/(?:bracelet|pendant)){1,2} according to\s*/gi, '')
  out = out.replace(/\baccording to\s*(?=<|The stone|$)/gi, '')
  out = out.replace(/\s+\.\s*(?=<)/g, ' ')
  out = out.replace(/<a\b[^>]*>[\s\S]*?rudraksha-ratna\.com\/articles[\s\S]*?<\/a>/gi, '')
  out = out.replace(/<p[^>]*>\s*(?:&nbsp;|\s|<br\s*\/?>|\.)*\s*<\/p>/gi, '')
  out = stripGemstoneCaratCopy(out)
  return out
}

/** Rudraksha only: drop leftover size/circumference lines; force any mm mention to 10 mm. */
function normalizeRudrakshaSizeCopy(html = '') {
  let out = String(html || '')
  out = out.replace(
    /(?:<(?:strong|b|span|em|font)[^>]*>\s*)*Length\s*\(\s*Circumference\s*\)\s*:?\s*(?:<\/(?:strong|b|span|em|font)>\s*)*:?\s*[^\n<]*/gi,
    '',
  )
  out = out.replace(/\bLength\s*\(\s*Circumference\s*\)\s*:?\s*[^\n<]*/gi, '')
  out = out.replace(/\b(?:Rudraksha\s+)?Bead\s*Size\s*:?\s*[^\n<]*/gi, '')
  out = out.replace(/\bNo\.?(?:\s*umber)?\s+of\s+Beads?\s*:?\s*[^\n<]*/gi, '')
  out = out.replace(/\bNumber\s+of\s+Beads?\s*:?\s*[^\n<]*/gi, '')
  out = out.replace(/\bBeads?\s+Count\s*:?\s*[^\n<]*/gi, '')
  out = out.replace(/\bTotal\s+Beads?\s*:?\s*[^\n<]*/gi, '')
  out = out.replace(/\bRudraksha\s*\d+(?:\.\d+)?\s*mm\b/gi, 'Rudraksha 10 mm')
  out = out.replace(/([-\s])\d+(?:\.\d+)?\s*mm\b/gi, '$110 mm')
  out = out.replace(/\b\d+(?:\.\d+)?\s*mm\b/gi, '10 mm')
  out = out.replace(/<p[^>]*>\s*(?:&nbsp;|\s|<br\s*\/?>)*<\/p>/gi, '')
  return out
}

function formatInr(value) {
  if (value == null || value === '') return ''
  if (typeof value === 'string' && /[-–]/.test(value) && Number.isNaN(Number(value))) {
    return String(value)
      .split(/\s*[-–]\s*/)
      .map(part => {
        const n = Number(String(part).replace(/[^\d.]/g, ''))
        return Number.isFinite(n) ? n.toLocaleString('en-IN') : part.trim()
      })
      .join(' - ')
  }
  const n = Number(value)
  if (!Number.isFinite(n)) return String(value)
  return n.toLocaleString('en-IN')
}

function isLocalCatalogSrc(src = '') {
  return /^\/image\/(idol|yantra|pujas|nepal_rudraksh|javarudrakhs|bracelet|rudrakshmalas|rudraksh)\//i.test(String(src))
}

function isRemoteCdnSrc(src = '') {
  return /cloudfront\.net|rudraksha-ratna\.com|admin\.rudraksha/i.test(String(src))
}

function mapImages(list, fallbackAlt = 'Product') {
  const mapped = asArray(list)
    .map(img => {
      if (typeof img === 'string') return { src: img, alt: fallbackAlt }
      return {
        src: img?.path || img?.image || img?.url || '',
        alt: brandify(img?.img_alt_text || img?.alt_text || fallbackAlt),
      }
    })
    .filter(img => img.src && !/youtube\.com|youtu\.be|ytimg\.com/i.test(img.src))

  const locals = mapped.filter(img => isLocalCatalogSrc(img.src))
  if (!locals.length) return mapped

  // Prefer local idol/yantra assets; drop legacy CDN frames when a local thumb exists
  const rest = mapped.filter(img => !isLocalCatalogSrc(img.src) && !isRemoteCdnSrc(img.src))
  return [...locals, ...rest]
}

const FINISH_LABEL_RE = /\b(?:copper|gold|silver|antique|brass)\s*finish\b/i

function stripFinishFromLabel(text = '') {
  return String(text || '')
    .replace(/[-–—]?\s*(?:copper|gold|silver|antique|brass)\s*finish\b/gi, '')
    .replace(/\s{2,}/g, ' ')
    .replace(/^[-–—\s]+|[-–—\s]+$/g, '')
    .trim()
}

function variantLabel(item) {
  let name = String(item.variant_name || item.name || '')
  const type = String(item.variant_type_name || '')
  // Hide bead-count copy (e.g. "No of Bead: 55") from variation chips.
  name = name
    .replace(/\bNo\.?(?:\s*umber)?\s+of\s+Beads?\s*:?\s*\d+\b/gi, '')
    .replace(/\bNumber\s+of\s+Beads?\s*:?\s*\d+\b/gi, '')
    .replace(/\s{2,}/g, ' ')
    .replace(/\s*[-–|]\s*$/g, '')
    .trim()
  // Prefer explicit size in the full name (malas: "...-10 mm Metal-Bead Size")
  // so we don't collapse 8/10/12 mm into a useless "Bead Size" label.
  const sizeMatch = name.match(/(\d+(?:\.\d+)?\s*(?:inches?|inch|mm|cm)\b)/i)
  if (
    sizeMatch
    && (/mm|bead\s*size|metal-?bead|size[-\s]?finish/i.test(`${type} ${name}`)
      || FINISH_LABEL_RE.test(name))
  ) {
    return sizeMatch[1].replace(/\binch\b/i, 'inches')
  }
  // Size-Finish variants: show size only (never "Copper Finish" / "Gold Finish")
  if (/size[-\s]?finish/i.test(type) || FINISH_LABEL_RE.test(name)) {
    const withoutFinish = stripFinishFromLabel(name)
    const dash = withoutFinish.lastIndexOf('-')
    if (dash > -1) {
      const tail = withoutFinish.slice(dash + 1).trim()
      if (tail && !FINISH_LABEL_RE.test(tail)) return tail
    }
    return withoutFinish || 'Option'
  }
  const dash = name.lastIndexOf('-')
  if (dash > -1) {
    const tail = name.slice(dash + 1).trim()
    if (tail) return stripFinishFromLabel(tail) || tail
  }
  return stripFinishFromLabel(name) || name || 'Option'
}

/** Collapse Copper/Gold finish pairs that share the same size label. */
function collapseFinishVariants(variants) {
  const byLabel = new Map()
  for (const v of variants) {
    const key = String(v.label || '').toLowerCase()
    const prev = byLabel.get(key)
    if (!prev) {
      byLabel.set(key, v)
      continue
    }
    const preferNew =
      (!prev.inStock && v.inStock)
      || (Boolean(prev.inStock) === Boolean(v.inStock) && (Number(v.price) || 0) < (Number(prev.price) || 0))
    if (preferNew) byLabel.set(key, v)
  }
  return [...byLabel.values()]
}

/**
 * Blessed energisation add-on from the product's original catalogue price (INR):
 * - original price < ₹1000 → +₹500 (display / charge as €10)
 * - original price ≥ ₹1000 → +₹1000 (display / charge as €50)
 */
export function blessedAddOnPrice(productPrice = 0) {
  const base = Number(productPrice)
  const safe = Number.isFinite(base) ? base : 0
  return safe < 1000 ? 500 : 1000
}

/** Fixed EUR charge for Blessed (not converted via EUR UP FX). */
export function blessedAddOnEur(productPrice = 0) {
  return blessedAddOnPrice(productPrice) >= 1000 ? 50 : 10
}

/** @deprecated Use blessedAddOnEur */
export const blessedAddOnUsd = blessedAddOnEur

function parsePrice(raw) {
  if (typeof raw === 'number') return Number.isFinite(raw) ? raw : 0
  if (typeof raw === 'string' && raw.trim()) {
    const first = Number(String(raw).split(/[-–]/)[0].replace(/[^\d.]/g, ''))
    return Number.isFinite(first) ? first : 0
  }
  return 0
}

function priceRangeFromVariants(variants, fallbackRaw) {
  if (!variants.length) {
    const n = parsePrice(fallbackRaw)
    return { min: n, max: n, label: formatInr(fallbackRaw ?? n) }
  }
  const prices = variants.map(v => Number(v.price) || 0)
  const min = Math.min(...prices)
  const max = Math.max(...prices)
  return {
    min,
    max,
    label: min === max ? formatInr(min) : `${formatInr(min)} - ${formatInr(max)}`,
  }
}

export async function loadProductPage(slugValue) {
  const local = await fetchProductBundle(slugValue)
  const info = local?.info
  if (!info || Number(info.level) !== 4) {
    throw new Error('Product not found')
  }

  const d = local?.raw
  if (!d) {
    throw new Error('This product is not in the local catalogue yet')
  }
  const productSlug = String(slugValue || '').replace(/^\//, '')
  // Only the curated pujas are offered; any other puja product is gone.
  if (Number(info.mainprodtype || d.mainprodtype) === 1 && !CURATED_PUJA_BY_SLUG[productSlug]) {
    const err = new Error('This puja is no longer available')
    err.code = 'PUJA_REMOVED'
    throw err
  }
  const regularParent = getRegularParentForProduct(productSlug)
  // Rudraksha: only Nepal/Java/Malas/Bracelets Regular SKUs
  // Word-bound mala/bracelet so "maha…" / Punchmukhi idols are not treated as Rudraksha.
  const isRudrakshaProduct = Number(info.mainprodtype || d.mainprodtype) === 3
    || (
      /rudraksha|(?:^|\/|-)\d+-mukhi(?:-|$)|trijuti|savar|(?<![a-z])(?:mala|kantha|bracelet)(?![a-z])/i.test(productSlug)
      && !/yantra|puja|yajna|yagna|idol|statue|murti|homam/i.test(productSlug)
    )
  if (isRudrakshaProduct && !isKeptRudrakshaProduct(productSlug)) {
    const err = new Error('This product is no longer available')
    err.code = 'RUDRAKSHA_REMOVED'
    throw err
  }
  const gemDisplay = getGemstoneDisplayForProduct(productSlug)
  const crumbs = []
  const main = firstLevelNav({ ...d, mainprodtype: d.mainprodtype || info.mainprodtype })
  if (regularParent) {
    crumbs.push({ label: 'Rudraksha', to: '/rudraksha' })
    crumbs.push({
      label: regularParent.parentLabel,
      to: `/${regularParent.parentSlug}`,
    })
    crumbs.push({ label: regularParent.productLabel || d.product_name || d.mainheadingtext || 'Product' })
  } else if (gemDisplay) {
    crumbs.push({ label: 'Gemstones', to: '/p/natural-jyotish-gemstones' })
    crumbs.push({ label: 'Natural Loose Gemstones', to: '/p/natural-jyotish-gemstones' })
    crumbs.push({ label: gemDisplay.displayName })
  } else {
    if (main) crumbs.push(main)
    if (d.second_level_name && d.second_level_slug) {
      crumbs.push({ label: d.second_level_name, to: `/${String(d.second_level_slug).replace(/^\//, '')}` })
    }
    if (d.third_level_name && d.third_level_slug) {
      crumbs.push({ label: d.third_level_name, to: `/${String(d.third_level_slug).replace(/^\//, '')}` })
    }
    crumbs.push({ label: d.product_name || d.mainheadingtext || 'Product' })
  }

  const rawProductName =
    gemDisplay?.displayName
    || regularParent?.productLabel
    || d.product_name
    || d.mainheadingtext
    || 'Product'
  const productName = brandify(
    Number(d.mainprodtype || info.mainprodtype) === 4
      ? String(rawProductName)
          .replace(/\s*[-–—]?\s*\d+(?:\.\d+)?\s*(?:gm|gms|grams?|kg|mm|cm|inch(?:es)?)\b/gi, '')
          .replace(/\s{2,}/g, ' ')
          .trim() || rawProductName
      : gemDisplay
        ? stripGemstoneCaratCopy(rawProductName) || rawProductName
        : rawProductName
  )
  const gemstoneLocalImg = getGemstoneProductImage(productSlug)
  const yantraLocalImg = getYantraProductImage(productSlug)
  const pujaLocalImg = getPujaProductImage(productSlug)
  const idolLocalImg = getIdolProductImage(productSlug)
  const localProductImg = gemstoneLocalImg || yantraLocalImg || pujaLocalImg || idolLocalImg
  // Java (Indonesian) Rudraksha products use their CDN image on the page, variants and cart.
  const javaCdnImg = JAVA_RUDRAKSHA_CHILD_IMAGES[productSlug] || ''
  let images = gemDisplay?.img
    ? [{ src: gemDisplay.img, alt: productName }]
    : isCatalogImageSrc(regularParent?.img)
      ? [{ src: regularParent.img, alt: productName }]
      : localProductImg
        ? [{ src: localProductImg, alt: productName }]
        : mapImages(d.image_url, productName)
  // Prefer local rudraksha folder assets over remote CDN / CloudFront galleries
  if (!gemDisplay && isCatalogImageSrc(regularParent?.img) && images.length) {
    const primary = { src: regularParent.img, alt: productName }
    const rest = images.filter((img) => (
      img.src !== regularParent.img
      && !isRemoteCdnSrc(img.src)
      && !/gems\.b-cdn\.net/i.test(img.src)
    ))
    images = isLocalCatalogSrc(regularParent.img)
      ? [primary]
      : [primary, ...rest]
  }
  // Prefer local yantra / puja assets over legacy CDN galleries
  if (!gemDisplay && !regularParent && localProductImg) {
    images = [
      { src: localProductImg, alt: productName },
      ...mapImages(d.image_url, productName).filter(
        (img) => img.src !== localProductImg && !isRemoteCdnSrc(img.src),
      ),
    ]
  }
  if (javaCdnImg) images = [{ src: javaCdnImg, alt: productName }]
  if (!images.length) {
    images = [{ src: 'https://gems.b-cdn.net/gems-and-jewels-logo.png', alt: 'Gems & Jewels' }]
  }

  const collapsedVariants = collapseFinishVariants(
    asArray(d.product_variant_data).map(item => {
      let vImages = mapImages(item.image_url, productName)
      if (localProductImg) {
        vImages = [
          { src: localProductImg, alt: productName },
          ...vImages.filter((img) => img.src !== localProductImg && !isRemoteCdnSrc(img.src)),
        ]
      }
      if (javaCdnImg) vImages = [{ src: javaCdnImg, alt: productName }]
      // Malas / bracelets / Nepal regular map: never keep legacy CloudFront gallery
      // on the auto-selected size variant (that was showing the old PDP photo).
      if (isCatalogImageSrc(regularParent?.img)) {
        vImages = [{ src: regularParent.img, alt: productName }]
      }
      const variantPrice = parsePrice(item.display_price ?? item.selling_price ?? item.price)
      const typeName = String(item.variant_type_name || 'Variation')
        .replace(/size[-\s]?finish/i, 'Size')
        .trim() || 'Variation'
      return {
        id: item.id,
        label: variantLabel(item),
        typeName,
        name: brandify(stripFinishFromLabel(item.variant_name || item.name || productName) || productName),
        price: variantPrice,
        images: vImages.length ? vImages : images,
        descriptionHtml: brandify(
          isRudrakshaProduct
            ? normalizeRudrakshaSizeCopy(sanitizeProductHtml(item.description || ''))
            : sanitizeProductHtml(item.description || ''),
        ),
        inStock: !item.out_of_stock,
        // Design picker removed site-wide
        designs: [],
      }
    }),
  )

  // Yantras: always 6" x 6" only. Hide size picker. Prefer Only Yantra over framed options.
  const isYantraProduct = Boolean(yantraLocalImg) || Number(d.mainprodtype || info.mainprodtype) === 4
  const isIdolProduct = Boolean(idolLocalImg)
    || /idol|statue|murti|god-statues|bronze-idol|silver-idol/i.test(productSlug)
    || (
      Number(d.mainprodtype || info.mainprodtype) === 5
      && /idol|statue|murti|goddess|gods/i.test(`${productSlug} ${productName}`)
    )
  let variants = collapsedVariants
  let autoSelectVariant = false
  let hideVariantPicker = false
  if (isYantraProduct) {
    const isSixBySix = (label = '') =>
      /(?:^|[^0-9])6\s*(?:inches?|inch|”|"|″|in)?\s*[x×]\s*6(?:\s*(?:inches?|inch|”|"|″|in))?/i
        .test(String(label))
    const isSixteenBySixteen = (label = '') =>
      /(?:^|[^0-9])16\s*(?:inches?|inch|”|"|″|in)?\s*[x×]\s*16(?:\s*(?:inches?|inch|”|"|″|in))?/i
        .test(String(label))
    const withoutHuge = collapsedVariants.filter(
      (v) => !isSixteenBySixteen(v.label) && !isSixteenBySixteen(v.name),
    )
    const pool = withoutHuge.length ? withoutHuge : collapsedVariants
    const sixBySix = pool.find(v => isSixBySix(v.label) || isSixBySix(v.name))
    const onlyYantra = pool.find(v => /only\s*yantra/i.test(String(v.label || v.name || '')))
    const chosen = sixBySix || onlyYantra || pool[0]
    if (chosen) {
      variants = [{
        ...chosen,
        label: sixBySix || isSixBySix(chosen.label) || isSixBySix(chosen.name)
          ? '6" x 6"'
          : (isSixteenBySixteen(chosen.label) || isSixteenBySixteen(chosen.name) ? '6" x 6"' : chosen.label),
        typeName: 'Size',
        // Never surface stock/qty copy from legacy catalogue variants.
        descriptionHtml: sanitizeProductHtml(chosen.descriptionHtml || ''),
      }]
      autoSelectVariant = true
      hideVariantPicker = true
    } else {
      variants = []
      hideVariantPicker = true
    }
  } else if (isRudrakshaProduct) {
    // Rudraksha: always lock to 10 mm — never offer 8 / 12 mm or other bead sizes.
    const isTenMm = (label = '') => /(?:^|[^0-9.])10\s*mm\b/i.test(String(label))
    const tenMm = collapsedVariants.find(v => isTenMm(v.label) || isTenMm(v.name))
      || collapsedVariants.find(v => /\b10\s*mm\b/i.test(String(v.name || '')))
      || collapsedVariants[0]
    if (tenMm) {
      variants = [{
        ...tenMm,
        label: '10 mm',
        typeName: 'Bead Size',
        name: String(tenMm.name || productName).replace(/\b\d+(?:\.\d+)?\s*mm\b/gi, '10 mm'),
        descriptionHtml: normalizeRudrakshaSizeCopy(tenMm.descriptionHtml || ''),
      }]
      autoSelectVariant = true
      hideVariantPicker = true
    } else {
      hideVariantPicker = true
    }
  }

  let range = priceRangeFromVariants(variants, d.display_price ?? d.selling_price)
  let basePrice = variants.length ? range.min : parsePrice(d.display_price ?? d.selling_price)

  // Nepal / Java / Bracelet / Mala Rudraksha: fixed catalogue price points.
  const fixedRudrakshaPrice = getRudrakshaFixedPrice(productSlug)
  // Brass / Bronze / Silver idols + Yantras: fixed catalogue price points.
  const fixedIdolPrice = getIdolFixedPrice(productSlug)
  const fixedYantraPrice = getYantraFixedPrice(productSlug)
  const fixedGemstonePrice = getGemstoneFixedPrice(productSlug)
  const fixedCataloguePrice = fixedRudrakshaPrice ?? fixedIdolPrice ?? fixedYantraPrice ?? fixedGemstonePrice
  if (fixedCataloguePrice != null) {
    basePrice = fixedCataloguePrice
    range = {
      min: fixedCataloguePrice,
      max: fixedCataloguePrice,
      label: fixedCataloguePrice.toLocaleString('en-IN'),
    }
    if (variants.length) {
      variants = variants.map((v) => ({ ...v, price: fixedCataloguePrice }))
    }
  }

  let energization = asArray(d.puja_energization_list)
    .filter(item => !/no\s*energization/i.test(String(item.name || '')))
    .map(item => {
      const rawName = String(item.name || '')
      let name = rawName
      let price = Number(item.price) || 0
      if (/basic\s*energization|energized/i.test(rawName)) {
        name = 'Energized (Free)'
        price = 0
      } else if (/pran\s*pratishtha|vedic\s*pran|abhimantrit|blessed/i.test(rawName)) {
        // Blessed add-on: under ₹1000 → +₹500; ₹1000+ → +₹1000
        name = 'Blessed'
        price = blessedAddOnPrice(basePrice)
      }
      return {
        id: item.id,
        name: brandify(name),
        price,
      }
    })

  const isPujaForEnergy = Number(d.mainprodtype || info.mainprodtype) === 1
    || Boolean(pujaLocalImg)
    || Boolean(CURATED_PUJA_BY_SLUG[productSlug])
  // Catalogue products often have an empty energisation list — still offer both choices.
  if (!isPujaForEnergy) {
    const hasEnergized = energization.some((e) => /energized/i.test(e.name))
    const hasBlessed = energization.some((e) => /blessed/i.test(e.name))
    if (!hasEnergized) {
      energization = [{ id: 'energized-free', name: 'Energized (Free)', price: 0 }, ...energization]
    }
    if (!hasBlessed) {
      energization = [
        ...energization,
        { id: 'blessed', name: 'Blessed', price: blessedAddOnPrice(basePrice) },
      ]
    }
  }

  const FREE_LAB_CERT = {
    id: 'authorized-lab-tested-free',
    name: 'Authorized Lab Tested Certificate (Free)',
    price: 0,
  }
  let certification = asArray(d.certification_list)
    .filter(item => !/x[\s-]*ray/i.test(String(item.name || '')))
    .map(item => {
      const rawName = String(item.name || '')
      let name = rawName
      let price = Number(item.price) || 0
      if (/free\s*certificate|lab\s*tested|authorized|autorized/i.test(rawName)) {
        name = FREE_LAB_CERT.name
        price = 0
      }
      return {
        id: item.id,
        name: brandify(name),
        price,
      }
    })
  const isPujaProduct = Number(d.mainprodtype || info.mainprodtype) === 1
    || Boolean(pujaLocalImg)
    || Boolean(CURATED_PUJA_BY_SLUG[productSlug])

  // Always offer free lab certificate — except idols and pujas (no certification).
  if (
    !isIdolProduct
    && !isPujaProduct
    && !certification.some(c => /authorized\s*lab\s*tested\s*certificate/i.test(c.name))
  ) {
    certification = [FREE_LAB_CERT, ...certification]
  }
  if (isIdolProduct || isPujaProduct) certification = []

  const isYantra = Number(d.mainprodtype || info.mainprodtype) === 4

  const CLEANING_RECOMMENDATION_DESC = isYantra
    ? 'Clean your Yantra gently using a soft cloth to remove dust and dirt. For metal Yantras, apply a small amount of herbal polish and gently wipe the surface using a melamine sponge, avoiding excessive pressure. Use Gangajal for ritual purification, and apply Kumkum or sandal paste as part of your daily puja. Keep the Yantra on a clean altar cloth and avoid harsh chemicals or abrasive materials to preserve its shine, sacredness, and longevity.'
    : 'Clean your Rudraksha gently using a soft brush to remove accumulated dust and dirt. Apply a small amount of sandalwood oil to keep the beads moisturised and prevent them from drying out. Use a clean cotton cloth to wipe the beads and allow them to air-dry naturally. Avoid harsh chemicals, excessive water, and direct sunlight to maintain the natural beauty, purity, and longevity of your Rudraksha.'

  const bundles = asArray(d.bundleproduct).map(item => {
    const rawName = String(item.product_name || item.name || '')
    const isCleaning = /cleaning\s*kit|cleaning\s*recommendation/i.test(rawName)
    return {
      id: item.id,
      name: brandify(isCleaning ? 'Cleaning recommendation' : rawName),
      price: isCleaning ? 0 : Number(item.price) || 0,
      image: isCleaning ? '' : (item.image || ''),
      description: brandify(isCleaning ? CLEANING_RECOMMENDATION_DESC : (item.description || '')),
      // Info-only: do not treat as a selectable cart add-on / radio.
      infoOnly: isCleaning,
    }
  })

  const necklaceDesigns = asArray(d.pendentgroup).map(item => ({
    id: item.id,
    name: brandify(item.name || ''),
    price: Number(item.price) || 0,
    image: item.image || '',
    description: brandify(item.short_description || ''),
  }))

  const braceletDesigns = asArray(d.braceletgroup).map(item => ({
    id: item.id,
    name: brandify(item.name || ''),
    price: Number(item.price) || 0,
    image: item.image || '',
    description: brandify(item.short_description || ''),
  }))

  // Design picker (Select Design) removed site-wide.
  const topDesigns = []

  // Wear / mount picker (Loose Bead / Necklace / Bracelet) removed site-wide.
  const wearOptions = []

  const rawTypeName = String(variants[0]?.typeName || '')
    .replace(/size[-\s]?finish/i, 'Size')
    .trim()
  const variantTypeName = rawTypeName
    || (variants.some(v => /\bmm\b|”|"|inch|x\s*\d/i.test(v.label))
      ? 'Size'
      : variants.some(v => /\b(monday|tuesday|wednesday|thursday|friday|saturday|sunday|day|kunda|package)\b/i.test(v.label))
        ? 'Package'
        : 'Variation')

  let shortRaw = sanitizeProductHtml(d.short_description || '')
  let longRaw = sanitizeProductHtml(d.long_description || '')
  if (isRudrakshaProduct) {
    shortRaw = normalizeRudrakshaSizeCopy(shortRaw)
    longRaw = normalizeRudrakshaSizeCopy(longRaw)
  }
  // Rudraksha / catalogue: keep Description content-only — drop certificate /
  // illustration notes that are not part of the editorial description.
  const shortPlain = shortRaw.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim()
  if (
    /x-?ray certificate|illustration only|personally select a healthy|wear as bracelet on wrist/i.test(
      shortPlain,
    )
  ) {
    shortRaw = ''
  }

  const mainTypeNum = Number(d.mainprodtype || info.mainprodtype)
  const isGemDesc = mainTypeNum === 2 || Boolean(gemstoneLocalImg)
  const isYantraDesc = mainTypeNum === 4 || Boolean(yantraLocalImg) || /yantra/i.test(productSlug)
  const isPujaDesc = mainTypeNum === 1 || Boolean(pujaLocalImg) || /puja|yajna|yagna|jaap|homam/i.test(productSlug)

  const stripDispatchAndNepal = (html) => String(html || '')
    .replace(
      /<p>\s*(?:<strong>\s*)?The (?:bead|stone|yantra|item) depicted in the above image will be dispatched to you\.?\s*(?:<\/strong>\s*)?<\/p>/gi,
      '',
    )
    .replace(/<h([1-6])[^>]*>\s*Nepal\s*vs\.?\s*Java\s*<\/h\1>[\s\S]*$/i, '')
    .replace(/<p[^>]*>\s*(?:&nbsp;|\s|<br\s*\/?>)*<\/p>/gi, '')
    .trim()

  if (longRaw) {
    // Category wins over slug heuristics so gems / pujas / yantras never get Nepal-vs-Java.
    if (isGemDesc) {
      longRaw = stripDispatchAndNepal(longRaw)
      longRaw +=
        '<p><strong>The stone depicted in the above image will be dispatched to you.</strong></p>'
    } else if (isYantraDesc) {
      longRaw = stripDispatchAndNepal(longRaw)
      longRaw +=
        '<p><strong>The yantra depicted in the above image will be dispatched to you.</strong></p>'
    } else if (isPujaDesc) {
      // Pujas: no physical dispatch / Nepal-vs-Java — delivery is via WhatsApp video.
      longRaw = stripDispatchAndNepal(longRaw)
      longRaw +=
        '<p><strong>Delivery of the pujas will be done through WhatsApp via video.</strong></p>'
    } else if (isRudrakshaProduct) {
      longRaw = stripDispatchAndNepal(longRaw)
      longRaw +=
        '<p><strong>The bead depicted in the above image will be dispatched to you.</strong></p>' +
        '<h3>Nepal vs. Java</h3>' +
        '<p>Nepal beads are larger, with deeply etched mukhi lines and pronounced thorns, giving them a textured surface and a higher intensity of healing frequency. Java beads are smaller, with softer thorns and a smoother surface, and their mukhi lines are less deeply etched. As a result, they may take slightly longer to show results. However, both types of Rudraksha provide nearly identical benefits over time when worn the right way.</p>' +
        '<p><strong>Nepal Rudraksha</strong> may be a better choice for those seeking faster effects, while <strong>Java beads</strong> appeal to those who prefer a smaller, more fashionable option for daily wear, such as in bracelets, pendants, or rings. Due to their convenience, many people choose Java beads for therapeutic purposes. Ultimately, the choice depends on personal preference and lifestyle.</p>'
    } else {
      longRaw = stripDispatchAndNepal(longRaw)
    }
  }

  return {
    id: d.id || d.product_id,
    slug: slugValue,
    name: productName,
    code: d.product_code || '',
    price: basePrice,
    priceLabel: range.label,
    priceMin: range.min,
    priceMax: range.max,
    hasPriceRange: range.min !== range.max,
    shortDescription: brandify(shortRaw),
    longDescription: brandify(longRaw),
    beadSize: '',
    grade: '',
    origin: isYantra
      ? ''
      : (d.origin
        || (Number(d.mainprodtype || info.mainprodtype) === 3
          ? String(d.second_level_name || '')
              .replace(/\s*Rudraksha\s*$/i, '')
              .trim()
          : '')),
    caratWeight: '',
    rattiWeight: '',
    pricePerCarat: '',
    images,
    breadcrumbs: crumbs.map(c => ({ ...c, label: brandify(c.label) })),
    inStock: !d.out_of_stock,
    onDemand: isProductOnDemand(slugValue, basePrice),
    rating: Number(d.overall_rating) || 0,
    reviewCount: Number(d.review_count) || 0,
    energization,
    certification,
    bundles,
    wearOptions,
    necklaceDesigns,
    braceletDesigns,
    topDesigns,
    variants,
    variantTypeName,
    requiresVariant: variants.length > 0,
    isYantraProduct,
    isIdolProduct,
    // Product codes are shown only for gemstones.
    isGemstoneProduct: !isYantraProduct && (Number(d.mainprodtype || info.mainprodtype) === 2 || Boolean(gemstoneLocalImg)),
    autoSelectVariant,
    hideVariantPicker,
    mainprodtype: Number(d.mainprodtype || info.mainprodtype),
    raw: d,
  }
}

export { formatInr }
