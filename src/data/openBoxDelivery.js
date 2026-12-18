import { CURATED_PUJA_BY_SLUG } from './curatedPujas'
import { getGemstoneProductImage } from './gemstoneProductImages'
import { getIdolProductImage } from './idolProductImages'
import { getYantraProductImage } from './yantraProductImages'
import { getRudrakshaFixedPrice, isKeptRudrakshaProduct } from './rudrakshaRegular'

/** Show Open Box Delivery when catalogue price is above this (INR). */
export const OPEN_BOX_MIN_PRICE = 1100

export const OPEN_BOX_DELIVERY_TEXT = 'Open Box Delivery'

/**
 * Physical catalogue categories only (not pujas).
 * Accepts product flags from the PDP, or falls back to slug maps for cart lines.
 */
export function isOpenBoxCategory({
  slug = '',
  mainprodtype = null,
  isGemstoneProduct = false,
  isIdolProduct = false,
  isYantraProduct = false,
  openBoxEligible = null,
} = {}) {
  if (openBoxEligible === true) return true
  if (openBoxEligible === false) return false

  const s = String(slug || '').replace(/^\//, '')
  if (!s || CURATED_PUJA_BY_SLUG[s]) return false

  if (isGemstoneProduct || isIdolProduct || isYantraProduct) return true

  const main = Number(mainprodtype)
  if (main === 2 || main === 3 || main === 4) return true

  if (getGemstoneProductImage(s)) return true
  if (getIdolProductImage(s)) return true
  if (getYantraProductImage(s)) return true
  if (getRudrakshaFixedPrice(s) != null || isKeptRudrakshaProduct(s)) return true
  if (/rudraksh|bracelet|mala|yantra|idol|gemstone|sapphire|ruby|emerald|coral|pearl|gomed|citrine|amethyst|opal|moonstone|garnet|jade|topaz|carnelian|amber|diamond/i.test(s)) {
    return true
  }
  return false
}

export function showsOpenBoxDelivery(price, meta = {}) {
  const n = Number(price)
  if (!Number.isFinite(n) || n <= OPEN_BOX_MIN_PRICE) return false
  return isOpenBoxCategory(meta)
}
