import { isGemstoneOnDemand } from './gemstoneOnDemand'
import {
  BRACELET_RUDRAKSHA_FIXED_PRICES,
  JAVA_RUDRAKSHA_FIXED_PRICES,
  MALA_RUDRAKSHA_FIXED_PRICES,
  NEPAL_RUDRAKSHA_FIXED_PRICES,
  getRudrakshaFixedPrice,
} from './rudrakshaRegular'
import { listedEurPrice } from './usdPricing'

/** Catalogue EUR UP above this → On Demand (no online payment). */
export const ON_DEMAND_EUR_MIN = 500
/** @deprecated Use ON_DEMAND_EUR_MIN */
export const ON_DEMAND_USD_MIN = ON_DEMAND_EUR_MIN

export const ON_DEMAND_NOTE =
  'This product is available on demand. Share your details and we will prepare it and deliver it to your address.'

/** Highest INR price slug from a fixed-price map. */
function highestPriceSlug(priceMap = {}) {
  let bestSlug = ''
  let bestPrice = -1
  for (const [slug, price] of Object.entries(priceMap)) {
    const n = Number(price)
    if (!Number.isFinite(n)) continue
    if (n > bestPrice) {
      bestPrice = n
      bestSlug = slug
    }
  }
  return bestSlug
}

/**
 * Highest-priced Rudraksha Regular in each line (Nepal / Java / Bracelets / Malas).
 */
export const ON_DEMAND_RUDRAKSHA_SLUGS = new Set(
  [
    highestPriceSlug(NEPAL_RUDRAKSHA_FIXED_PRICES),
    highestPriceSlug(JAVA_RUDRAKSHA_FIXED_PRICES),
    highestPriceSlug(BRACELET_RUDRAKSHA_FIXED_PRICES),
    highestPriceSlug(MALA_RUDRAKSHA_FIXED_PRICES),
  ].filter(Boolean),
)

export function isRudrakshaOnDemand(slug = '') {
  const key = String(slug || '').replace(/^\//, '').trim()
  if (ON_DEMAND_RUDRAKSHA_SLUGS.has(key)) return true
  return false
}

export function isHighPriceOnDemand(priceInr = 0, slug = '') {
  return listedEurPrice(slug, priceInr) > ON_DEMAND_EUR_MIN
}

/** True for curated gemstone / highest Rudraksha / high catalogue price. */
export function isProductOnDemand(slug = '', priceInr = 0) {
  if (isGemstoneOnDemand(slug)) return true
  if (isRudrakshaOnDemand(slug)) return true
  // Rudraksha Regular: only the highest-priced item per line (Nepal / Java / Bracelet / Mala)
  if (getRudrakshaFixedPrice(slug) != null) return false
  return isHighPriceOnDemand(priceInr, slug)
}

/**
 * Among a product listing, also flag the single highest-priced row as On Demand
 * (same idea as highest-carat gemstones).
 */
export function markHighestPriceOnDemand(products = []) {
  if (!Array.isArray(products) || products.length === 0) return products || []

  let bestIdx = -1
  let bestPrice = -1
  products.forEach((p, i) => {
    const slug = String(p.to || p.slug || '').replace(/^\//, '')
    const price = Number(
      getRudrakshaFixedPrice(slug)
      ?? p.price
      ?? p.priceMin
      ?? 0,
    )
    if (Number.isFinite(price) && price > 0 && price > bestPrice) {
      bestPrice = price
      bestIdx = i
    }
  })

  return products.map((p, i) => {
    const slug = String(p.to || p.slug || '').replace(/^\//, '')
    const price = Number(
      getRudrakshaFixedPrice(slug)
      ?? p.price
      ?? p.priceMin
      ?? 0,
    )
    const onDemand =
      (bestIdx >= 0 && i === bestIdx)
      || p.onDemand === true
      || isProductOnDemand(slug, price)
    return { ...p, onDemand }
  })
}
