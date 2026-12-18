/**
 * Fixed INR prices for Yantra Sheets / Siddh Meru / Silver Yantras (product page only).
 */
export const YANTRA_FIXED_PRICES = {
  // Yantra Sheets
  'buy/annapurna-yantra': 2100,
  'buy/dattatreya-yantra': 2100,
  'buy/dhan-akarshan-yantra': 2100,
  'buy/dhanvantri-yantra': 5100,
  'buy/durga-yantra': 5100,
  'buy/ganesh-yantra': 5100,
  'buy/gayatri-yantra': 5100,
  'buy/hanuman-yantra': 2100,
  'buy/indrakshi-yantra': 5100,
  'buy/kailash-dhanraksha-yantra': 2100,
  'buy/kanakdhara-yantra': 2100,
  'buy/katyayani-yantra': 2100,
  'buy/krishna-yantra': 2100,
  'buy/lagna-yog-yantra': 5100,
  'buy/mahakali-yantra': 7100,
  'buy/mahalaxmi-yantra': 2100,
  // Siddh Meru Yantras
  'buy/siddh-meru-kamdev-yantra': 8100,
  'buy/siddh-meru-krishna-yantra': 8100,
  'buy/siddh-meru-santan-gopal-yantra': 8100,
  'buy/siddh-meru-shiva-yantra': 8100,
  'buy/siddh-meru-saraswati-yantra': 8100,
  'buy/siddh-meru-mahamrityunjaya-yantra': 8100,
  'buy/siddh-meru-gayatri-yantra': 11000,
  'buy/siddh-meru-katyayani-yantra': 11000,
  'buy/siddh-meru-vishnu-yantra': 11000,
  'buy/maha-siddh-baglamukhi-yantra': 51000,
  'buy/maha-siddh-sudarshan-yantra': 51000,
  'buy/maha-siddh-mahamrityunjaya-yantra': 51000,
  'buy/siddh-meru-dhan-akarshan-yantra-on-lotus': 51000,
  'buy/siddh-meru-ganesh-yantra-on-lotus': 51000,
  'buy/siddh-meru-gayatri-yantra-on-lotus': 51000,
  'buy/siddh-meru-kamdev-yantra-on-lotus': 51000,
  // Silver Yantras
  'buy/budha-yantra-in-pure-silver': 1100,
  'buy/surya-yantra-in-pure-silver': 1100,
  'buy/mangal-yantra-in-pure-silver': 1100,
  'buy/ketu-yantra-in-pure-silver': 1100,
  'buy/shani-yantra-in-pure-silver': 1100,
  'buy/shukra-yantra-in-pure-silver': 1100,
  'buy/kuber-yantra-in-pure-silver': 15100,
  'buy/chandra-yantra-in-pure-silver': 16100,
  'buy/rahu-yantra-in-pure-silver': 12100,
  'buy/siddh-shani-yantra-in-pure-silver': 12100,
  'buy/vastu-devata-yantra-in-pure-silver': 900,
  'buy/kanak-dhara-laxmi-yantra-in-pure-silver': 16100,
  'buy/shri-navgraha-yantra-in-pure-silver': 16100,
  'buy/mahamrityunjaya-yantra-in-pure-silver': 16100,
  'buy/mangal-yantra-in-pure-silver-999': 12100,
  'buy/siddh-buddh-yantra-in-pure-silver-999': 1100,
}

export function getYantraFixedPrice(slug = '') {
  const s = String(slug || '').replace(/^\//, '')
  const n = YANTRA_FIXED_PRICES[s]
  return Number.isFinite(n) ? n : null
}
