/** Idols home (/idols → c/god-and-goddess-idols): material cards, images hosted on the CDN. */
const IDOLS_HOME_BASE = 'https://gems.b-cdn.net/idols/'

export const IDOLS_HOME_CATEGORY_IMAGES = {
  'p/god-statues-and-idols': `${IDOLS_HOME_BASE}01_Brass_Idols.jpg`,
  'p/bronze-idols-of-gods-and-goddesses': `${IDOLS_HOME_BASE}02_Bronze_Idols.jpg`,
  'p/silver-idols-gods-goddesses': `${IDOLS_HOME_BASE}03_Silver_Idols.jpg`,
}

/** Set each Idols home material card's image from the CDN map. */
export function mapIdolsHomeSectionImages(children = [], pageSlug = '') {
  const parent = String(pageSlug || '').replace(/^\//, '')
  if (parent !== 'c/god-and-goddess-idols') return children || []
  return (children || []).map((child) => {
    const slug = String(child.slug || child.to || '')
      .replace(/^\//, '')
      .trim()
    const img = IDOLS_HOME_CATEGORY_IMAGES[slug]
    if (!img) return child
    return { ...child, img, image: img }
  })
}
