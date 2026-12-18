import { CURATED_PUJA_IMAGES } from './curatedPujas'

/**
 * Pujas now consist only of the curated list in curatedPujas.js
 * (images on gems.b-cdn.net/pujas/). No category cards remain.
 */
export const PUJA_SECTION_IMAGES = {}

/** Product thumbs for the curated pujas. */
export const PUJA_PRODUCT_IMAGES = { ...CURATED_PUJA_IMAGES }

export function getPujaProductImage(slug = '') {
  const s = String(slug || '').replace(/^\//, '').trim()
  return PUJA_PRODUCT_IMAGES[s] || null
}

/** Kept for API compatibility – there are no puja category cards any more. */
export function mapPujaSectionImages(children = []) {
  return children || []
}
