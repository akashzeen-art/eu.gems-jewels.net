/** CDN card / banner images for Natural Loose Gemstones (gems.b-cdn.net/gemstones/). */
export const GEMSTONE_SECTION_IMAGES = {
  'k/yellow-sapphire-stone': 'https://gems.b-cdn.net/gemstones/Yellow%20Sapphire%20Stone%20.png',
  'k/blue-sapphire-stone': 'https://gems.b-cdn.net/gemstones/Blue%20Sapphire%20Stone.png',
  'k/diamond-stone': 'https://gems.b-cdn.net/gemstones/Diamond%20Stone.png',
  'k/emerald-stone': 'https://gems.b-cdn.net/gemstones/Emerald%20Stone.png',
  'k/manik-ruby-stone': 'https://gems.b-cdn.net/gemstones/Ruby%20Stone.png',
  'k/red-coral-italy-stone': 'https://gems.b-cdn.net/gemstones/Red%20Coral%20(Italy).png',
  'k/hessonite-gomed-garnet-stone': 'https://gems.b-cdn.net/gemstones/Gomed%20Stone.jpg',
  'k/natural-basra-pearl-stone': 'https://gems.b-cdn.net/gemstones/Natural%20Basra%20Pearl%20Stone.jpg',
  'k/cats-eye-kanak-kheth-stone': 'https://gems.b-cdn.net/gemstones/Kanak%20Kheth%20Cats%20Eye%20Stone.jpg',
  'k/amethyst-stone': 'https://gems.b-cdn.net/gemstones/Amethyst%20Stone.jpg',
  'k/opal-stone': 'https://gems.b-cdn.net/gemstones/Opal%20Stone.jpg',
  'k/yellow-citrine-stone': 'https://gems.b-cdn.net/gemstones/Yellow%20Citrine%20Stone.jpg',
  'k/imperial-yellow-topaz-stone': 'https://gems.b-cdn.net/gemstones/Imperial%20Golden%20Yellow%20Topaz%20Stone.jpg',
  'k/moon-stone': 'https://gems.b-cdn.net/gemstones/Moonstone.jpg',
  'k/tiger-eye-stone': 'https://gems.b-cdn.net/gemstones/Tiger%20Eye%20Stone.jpg',
  'k/red-garnet-stone': 'https://gems.b-cdn.net/gemstones/Red%20Garnet%20Stone.jpg',
  'k/amber-stone': 'https://gems.b-cdn.net/gemstones/Amber%20Stone.jpg',
  'k/blue-jade-stone': 'https://gems.b-cdn.net/gemstones/Blue%20Jade%20Stone.jpg',
  'k/green-jade-stone': 'https://gems.b-cdn.net/gemstones/Green%20Jade%20Stone.jpg',
  'k/red-carnelian-stone': 'https://gems.b-cdn.net/gemstones/Red%20Carnelian%20Stone.jpg',
  'k/serpentine-stone': 'https://gems.b-cdn.net/gemstones/Serpentine%20Stone.jpg',
  'k/white-coral-stone': 'https://gems.b-cdn.net/gemstones/White%20Coral%20Stone.jpg',
  'k/white-topaz-stone': 'https://gems.b-cdn.net/gemstones/White%20Topaz%20Stone.jpg',
  'k/red-coral-japan-stone': 'https://gems.b-cdn.net/gemstones/Red%20Coral%20(Japan).jpg',
  'k/black-cats-eye-ceylon-stone': 'https://gems.b-cdn.net/gemstones/Black%20Cats%20Eye.jpg',
  'k/cats-eye-india-stone': 'https://gems.b-cdn.net/gemstones/Cats%20Eye%20India%20Stone.jpg',
  'k/pink-sapphire-stone': 'https://gems.b-cdn.net/gemstones/Pink%20Sapphire%20Stone.jpg',
  'k/purple-sapphire-khooni-neelam': 'https://gems.b-cdn.net/gemstones/Purple%20Sapphire%20(Khooni%20Neelam).jpg',
  'p/natural-jyotish-gemstones': 'https://gems.b-cdn.net/gemstones/Yellow%20Sapphire%20Stone%20.png',
}

/** Force Natural Loose stone cards onto the mapped CDN images. */
export function mapGemstoneSectionImages(children = [], pageSlug = '') {
  const parent = String(pageSlug || '').replace(/^\//, '')
  if (
    parent !== 'p/natural-jyotish-gemstones'
    && parent !== 'c/ratna-vedic-gemstones'
    && parent !== 'gemstones'
  ) {
    return children || []
  }
  return (children || []).map((child) => {
    const slug = String(child.slug || child.to || '')
      .replace(/^\//, '')
      .trim()
    const img = GEMSTONE_SECTION_IMAGES[slug]
    if (!img) return child
    return { ...child, img, image: img }
  })
}

export function getGemstoneSectionImage(slug = '') {
  const key = String(slug || '').replace(/^\//, '').trim()
  return GEMSTONE_SECTION_IMAGES[key] || ''
}
