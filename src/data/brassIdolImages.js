/** Brass Idols page (p/god-statues-and-idols): deity card images, hosted on the CDN. */
const BRASS_IDOL_BASE = 'https://gems.b-cdn.net/brassidolsnew/'

export const BRASS_IDOL_CATEGORY_IMAGES = {
  'k/shiva-idols': `${BRASS_IDOL_BASE}01_Shiva_Idol.jpg`,
  'k/goddess-idols': 'https://gems.b-cdn.net/brassidolsnew/Brass%20Durga%20Idol%20with%20Lion%20and%20Diya.png',
  'k/ganesha-idols': `${BRASS_IDOL_BASE}03_Ganesha_Idol.jpg`,
  'k/ganesh-laxmi-saraswati-idols': `${BRASS_IDOL_BASE}04_Ganesh_Lakshmi_Idols.jpg`,
  'k/kurma-tortoise-idols': `${BRASS_IDOL_BASE}05_Kurma_Tortoise_Idol.jpg`,
  'k/lord-hanuman-idols': `${BRASS_IDOL_BASE}06_Lord_Hanuman_Idol.jpg`,
  'k/laxmi-idols': `${BRASS_IDOL_BASE}07_Lakshmi_Idol.jpg`,
  'k/lord-tirupati-balaji-idols': `${BRASS_IDOL_BASE}08_Tirupati_Balaji_Idol.jpg`,
  'k/nandi-bull-idols': `${BRASS_IDOL_BASE}09_Nandi_Bull_Idol.jpg`,
  'k/lord-kuber-idols': `${BRASS_IDOL_BASE}10_Lord_Kuber_Idol.jpg`,
}

/** Display names on the Brass Idols cards (slug stays the same so the link still works). */
export const BRASS_IDOL_CATEGORY_NAMES = {
  'k/ganesh-laxmi-saraswati-idols': 'Ganesh Laxmi Idols',
}

/** Set each Brass Idols deity card's image and display name. */
export function mapBrassIdolSectionImages(children = [], pageSlug = '') {
  const parent = String(pageSlug || '').replace(/^\//, '')
  if (parent !== 'p/god-statues-and-idols') return children || []
  return (children || []).map((child) => {
    const slug = String(child.slug || child.to || '')
      .replace(/^\//, '')
      .trim()
    const img = BRASS_IDOL_CATEGORY_IMAGES[slug]
    const name = BRASS_IDOL_CATEGORY_NAMES[slug]
    if (!img && !name) return child
    return {
      ...child,
      ...(img ? { img, image: img } : {}),
      ...(name ? { name, label: name } : {}),
    }
  })
}
