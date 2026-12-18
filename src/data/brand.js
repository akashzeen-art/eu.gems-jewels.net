export const BRAND_NAME = 'Gems & Jewels'
export const BRAND_LOGO = 'https://gems.b-cdn.net/gems-and-jewels-logo.png'
export const PRELOADER_LOGO = 'https://gems.b-cdn.net/gems_and_jewels.webp'
export const INDIA_FLAG = 'https://gems.b-cdn.net/india.svg'

/**
 * Image onError → brand logo once. If the logo itself fails, stop (no loop).
 */
export function onBrandLogoFallback(event) {
  const img = event?.currentTarget || event?.target
  if (!img || typeof img !== 'object') return
  if (img.dataset?.fallbackApplied === '1' || img.getAttribute?.('src') === BRAND_LOGO) {
    img.onerror = null
    try {
      img.removeAttribute('src')
    } catch {
      /* ignore */
    }
    img.alt = img.alt || BRAND_NAME
    img.style.visibility = 'hidden'
    return
  }
  if (img.dataset) img.dataset.fallbackApplied = '1'
  img.src = BRAND_LOGO
}
