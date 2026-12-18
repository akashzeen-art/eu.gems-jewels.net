/**
 * Natural Loose Gemstones: stone types open their /k/ product listings
 * (multi-SKU grid like the live site). Direct /buy redirects disabled.
 */
import map from './gemstoneBuyMap.js'

export const GEMSTONE_BUY_BY_CATEGORY = map.byCategory || {}
export const GEMSTONE_BUY_BY_PRODUCT = map.byProduct || {}

export const GEMSTONE_BUY_PARENT_SLUG = 'p/natural-jyotish-gemstones'

export function isGemstoneBuyParent(slug = '') {
  return String(slug || '').replace(/^\//, '') === GEMSTONE_BUY_PARENT_SLUG
}

/** Disabled — stone categories show product grids, not a single buy SKU. */
export function getGemstoneBuyRedirect(_slug = '') {
  return null
}

/** Disabled with buy redirects — keep real product name/image (incl. carats). */
export function getGemstoneDisplayForProduct(_slug = '') {
  return null
}

/** Keep stone subcategory cards pointing at /k/ listings (no buy remap). */
export function mapGemstoneChildrenToBuy(children = [], _pageSlug = '') {
  return children || []
}

/** Strip carat / weight sizing phrases from gemstone copy. */
export function stripGemstoneCaratCopy(text = '') {
  return String(text || '')
    .replace(/\s*[-–—|(]\s*\d+(?:\.\d+)?(?:\s*to\s*\d+(?:\.\d+)?)?\s*(?:carats?|cts?|cents?|ratti)\b[^)<]*/gi, '')
    .replace(/\b\d+(?:\.\d+)?(?:\s*to\s*\d+(?:\.\d+)?)?\s*(?:carats?|cts?|cents?|ratti)\b/gi, '')
    .replace(/\b(?:carat|ratti)\s*weight\s*:?\s*[^\n<]*/gi, '')
    .replace(/\bprice\s*\/?\s*carat\s*:?\s*[^\n<]*/gi, '')
    .replace(/\(\s*\)/g, '')
    .replace(/\s{2,}/g, ' ')
    .replace(/\s*[-–—|]\s*$/g, '')
    .trim()
}
