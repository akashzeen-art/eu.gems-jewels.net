import { getRegularParentForProduct, isCatalogImageSrc } from './rudrakshaRegular'
import { getGemstoneDisplayForProduct } from './gemstoneBuy'
import { getPujaProductImage } from './pujaImages'
import { getYantraProductImage } from './yantraProductImages'
import { getGemstoneProductImage } from './gemstoneProductImages'
import { getIdolProductImage } from './idolProductImages'
import { JAVA_RUDRAKSHA_CHILD_IMAGES } from './javaRudrakshaImages'

import { BRAND_LOGO } from './brand'

const LOGO = BRAND_LOGO

/** Reject legacy CloudFront / admin / live-site thumbs. */
export function isLegacyRemoteImage(src = '') {
  return /cloudfront\.net|rudraksha-ratna\.com|admin\.rudraksha/i.test(String(src || ''))
}

/**
 * Resolve a cart/wishlist/product thumb: prefer our product CDN maps,
 * then gems.b-cdn.net maps, never old remote catalog thumbs.
 */
export function getProductThumb(slug = '', fallback = '') {
  const s = String(slug || '').replace(/^\//, '').trim()

  const gemProduct = getGemstoneProductImage(s)
  if (gemProduct) return gemProduct

  const idol = getIdolProductImage(s)
  if (idol) return idol

  const yantra = getYantraProductImage(s)
  if (yantra) return yantra

  const puja = getPujaProductImage(s)
  if (puja) return puja

  // Prefer Java CDN product photos over older local branded stills.
  const javaCdn = JAVA_RUDRAKSHA_CHILD_IMAGES[s]
  if (javaCdn) return javaCdn

  const rudra = getRegularParentForProduct(s)
  if (isCatalogImageSrc(rudra?.img)) return rudra.img

  const gem = getGemstoneDisplayForProduct(s)
  if (isCatalogImageSrc(gem?.img)) return gem.img

  const fb = String(fallback || '').trim()
  if (fb && isCatalogImageSrc(fb) && !isLegacyRemoteImage(fb)) return fb

  return LOGO
}
