/**
 * Fixed INR prices for Brass / Bronze / Silver idols (product page only).
 */
export const IDOL_FIXED_PRICES = {
  // Brass — Shiva
  'buy/natraja-dancing-shiva-brass-idol': 950,
  'buy/meditation-shiva-in-brass-i': 7100,
  // Brass — Durga / Other Goddesses
  'buy/annapurna-statue-in-brass': 710,
  'buy/santoshi-maa-statue-in-brass---iv': 3100,
  'buy/maa-durga-in-brass---design-iv': 3100,
  // Brass — Ganesh Laxmi Saraswati
  'buy/ganesh-laxmi-brass-idol-set': 1100,
  'buy/ganesh-lakshmi-brass-idol': 2100,
  // Brass — Ganesha
  'buy/vignaharta-ganesha-brass-murti': 1100,
  'buy/chaturbhuj-kamal-ganesh-brass-statue': 2100,
  // Brass — Kurma
  'buy/kurma-in-brass-small': 175,
  'buy/kurma-avatar-with-plate-brass': 475,
  // Brass — Laxmi
  'buy/chaturbhuj-goddess-lakshmi-brass-idol': 2100,
  'buy/laxmi-statue': 9100,
  // Brass — Hanuman
  'buy/punchmukhi-hanuman-iii': 1100,
  'buy/brass-hanuman-gada-mace': 1100,
  'buy/hanuman-brass-idol': 5100,
  // Brass — Kuber
  'buy/lord-kuber-brass-murti': 1100,
  'buy/kubera-idol-in-brass-iii': 2100,
  // Brass — Tirupati Balaji
  'buy/brass-tirupati-balaji-murti': 1100,
  'buy/tirupati-balaji-brass-idol-iii': 1100,
  // Brass — Nandi
  'buy/nandi-maharaj-brass-idol': 1100,
  'buy/shiv-vahan-nandi-brass-idol': 1100,
  // Bronze
  'buy/mangal-the-mars-in-bronze': 6100,
  'buy/surya-the-sun-in-bronze': 6100,
  'buy/shani-the-saturn-in-bronze': 6100,
  'buy/shukra-the-venus-in-bronze': 6100,
  'buy/budha-the-mercury-in-bronze': 6100,
  'buy/lord-kaal-bhairav-in-bronze': 7100,
  'buy/ardhanarishvara-in-panchadhatu': 7100,
  'buy/nandi-the-bull-in-bronze-ii': 8100,
  'buy/standing-shivan-with-deer-axe-bronze-idol': 8100,
  'buy/rahu-the-dragons-head-in-bronze': 8100,
  'buy/uchishta-ganapathi-bronze-idol': 8100,
  'buy/bhagwan-varaha-with-lakshmi-bronze-idol': 8100,
  // Silver
  'buy/925-silver-small-laxmi-devi-oxidized-idol': 2100,
  'buy/925-silver-small-ganesh-oxidized-idol': 3100,
  'buy/laxmi-on-lotus-925-sterling-silver': 3100,
  'buy/laxmi-idol-925-sterling-silver-i': 4100,
  'buy/kamal-laxmi-925-sterling-silver-idol-oxidized': 6100,
  'buy/saraswati-devi-925-silver-idol': 6100,
  'buy/designer-annapurna-devi-idol-925-sterling-silver': 6100,
  'buy/ganesha-925-sterling-silver-idol': 6100,
}

export function getIdolFixedPrice(slug = '') {
  const s = String(slug || '').replace(/^\//, '')
  const n = IDOL_FIXED_PRICES[s]
  return Number.isFinite(n) ? n : null
}
