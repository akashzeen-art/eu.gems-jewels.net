/** Category heading images for Yantras home (CDN for silver + siddh meru). */
const SILVER_CDN = 'https://gems.b-cdn.net/silver%20yantras/'
const SIDDH_CDN = 'https://gems.b-cdn.net/siddh%20meru%20yantras/'

const YANTRA_OUTER = 'https://gems.b-cdn.net/yantra%20outer/'

export const YANTRA_SECTION_IMAGES = {
  'p/yantras': `${YANTRA_OUTER}yantra-sheets-banner.png`,
  'p/siddh-meru-yantras': `${SIDDH_CDN}Siddh%20Meru%20Shiva%20Yantra.png`,
  'k/silver-yantra': `${YANTRA_OUTER}Silver%20Sri%20Yantra%20Plaque%20on%20Red%20Velvet-3.png`,
}

/** Force Yantra Sheets / Siddh Meru / Silver cards onto mapped heading images. */
export function mapYantraSectionImages(children = [], pageSlug = '') {
  const parent = String(pageSlug || '').replace(/^\//, '')
  if (parent !== 'c/yantras-and-mahayantras' && parent !== 'yantra') return children || []
  return (children || []).map((child) => {
    const slug = String(child.slug || child.to || '')
      .replace(/^\//, '')
      .trim()
    const img = YANTRA_SECTION_IMAGES[slug]
    if (!img) return child
    return { ...child, img, image: img }
  })
}
