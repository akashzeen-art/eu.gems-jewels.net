import { BRASS_IDOL_CATEGORY_IMAGES } from './brassIdolImages.js'

/** Header banner overrides for category pages (keyed by slug, no leading slash). */
const YANTRA_OUTER = 'https://gems.b-cdn.net/yantra%20outer/'

export const CATEGORY_BANNER_OVERRIDES = {
  'c/rudraksha': 'https://gems.b-cdn.net/01-nepal-rudraksha.jpg',
  'p/rudraksha-1-mukhi---21-mukhi': 'https://gems.b-cdn.net/01-nepal-rudraksha.jpg',
  'p/rudraksha-1-mukhi-21-mukhi-java-indonesia': 'https://gems.b-cdn.net/02-java-indonesian-rudraksha.jpg',
  'p/rudraksha-bracelets': 'https://gems.b-cdn.net/03-rudraksha-bracelets.jpg',
  'p/rudraksha-kantha-rudraksha-mala': 'https://gems.b-cdn.net/Malasndkanthas.png',
  'c/god-and-goddess-idols': 'https://gems.b-cdn.net/brassidolsnew/01_Shiva_Idol.jpg',
  'c/yantras-and-mahayantras': `${YANTRA_OUTER}yantra-sheets-banner.png`,
  'p/yantras': `${YANTRA_OUTER}yantra-sheets-banner.png`,
  'p/siddh-meru-yantras': 'https://gems.b-cdn.net/siddh%20meru%20yantras/Siddh%20Meru%20Shiva%20Yantra.png',
  'k/silver-yantra': `${YANTRA_OUTER}Silver%20Sri%20Yantra%20Plaque%20on%20Red%20Velvet-3.png`,
  'c/online-puja-services': 'https://gems.b-cdn.net/pujas/06_Navagraha_Shanti_Puja.jpg',
  'p/god-statues-and-idols': 'https://gems.b-cdn.net/idols/01_Brass_Idols.jpg',
  'p/bronze-idols-of-gods-and-goddesses': 'https://gems.b-cdn.net/idols/02_Bronze_Idols.jpg',
  'p/silver-idols-gods-goddesses': 'https://gems.b-cdn.net/idols/03_Silver_Idols.jpg',
  // Brass deity subcategory pages — brassidolsnew CDN
  ...BRASS_IDOL_CATEGORY_IMAGES,
}

export function getCategoryBannerOverride(slug = '') {
  const key = String(slug || '').replace(/^\//, '').trim()
  return CATEGORY_BANNER_OVERRIDES[key] || ''
}
