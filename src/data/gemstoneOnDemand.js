/** Auto-generated: highest-carat gemstone per stone → On Demand. */
/** Run: node scripts/_build-gemstone-on-demand.mjs */

export function parseCaratWeight(...parts) {
  const text = parts.filter(Boolean).join(' ')
  if (!text) return 0
  let m = text.match(/(\d+(?:\.\d+)?)\s*carats?\b/i)
  if (m) return Number(m[1])
  m = text.match(/(\d+(?:\.\d+)?)\s*cents?\b/i)
  if (m) return Number(m[1]) / 100
  m = text.match(/(\d+)[-.](\d+)-carats?\b/i)
  if (m) return Number(`${m[1]}.${m[2]}`)
  m = text.match(/(\d+(?:\.\d+)?)-carats?\b/i)
  if (m) return Number(m[1])
  m = text.match(/(\d+(?:\.\d+)?)-to-(\d+(?:\.\d+)?)-carats?\b/i)
  if (m) return Math.max(Number(m[1]), Number(m[2]))
  return 0
}

/** Product slugs (no leading slash) that should show "On Demand". */
export const ON_DEMAND_GEMSTONE_SLUGS = new Set([
  'buy/golden-honey-baltic-amber-10-20-carats', // k/amber-stone · 10.2 ct
  'buy/amethyst-10-35-carats', // k/amethyst-stone · 10.35 ct
  'buy/black-cats-eye-22-carats', // k/black-cats-eye-ceylon-stone · 22 ct
  'buy/blue-jade-13-30-carat', // k/blue-jade-stone · 13.3 ct
  'buy/blue-sapphire-10-32-carats', // k/blue-sapphire-stone · 10.32 ct
  'buy/cats-eye-orissa-bihar-stone-7-carats', // k/cats-eye-india-stone · 7 ct
  'buy/cats-eye-lehsunia-10-35-carats', // k/cats-eye-kanak-kheth-stone · 10.35 ct
  'buy/diamond-heera-90-cents', // k/diamond-stone · 0.9 ct
  'buy/emerald-zambian-10-90-carats', // k/emerald-stone · 10.9 ct
  'buy/green-jade-25-21-carats', // k/green-jade-stone · 25.21 ct
  'buy/indian-gomed-12-carats', // k/hessonite-gomed-garnet-stone · 12 ct
  'buy/mozambique-ruby-10-93-carats', // k/manik-ruby-stone · 10.93 ct
  'buy/moon-stone-chandramani-6-50-carats', // k/moon-stone · 6.5 ct
  'buy/basra-pearl-stone-9-44-carats', // k/natural-basra-pearl-stone · 9.44 ct
  'buy/opal-10-15-carats', // k/opal-stone · 10.15 ct
  'buy/red-carnelian-stone-9-carats', // k/red-carnelian-stone · 9 ct
  'buy/red-italian-coral-gemstone-4-25-carats', // k/red-coral-italy-stone · 4.25 ct
  'buy/red-japanese-coral-11-13-carats', // k/red-coral-japan-stone · 11.13 ct
  'buy/red-garnet-8-05-carats', // k/red-garnet-stone · 8.05 ct
  'buy/serpentine---12-90-carats', // k/serpentine-stone · 12.9 ct
  'buy/tiger-eye-stone-11-30-carats', // k/tiger-eye-stone · 11.3 ct
  'buy/white-coral-11-70-carats', // k/white-coral-stone · 11.7 ct
  'buy/white-topaz-10-19-carats', // k/white-topaz-stone · 10.19 ct
  'buy/yellow-citrine-stone-4-05-carats', // k/yellow-citrine-stone · 4.05 ct
  'buy/yellow-sapphire-stone-11-59-carats', // k/yellow-sapphire-stone · 11.59 ct
])

export function isGemstoneOnDemand(slug = '') {
  const key = String(slug || '').replace(/^\//, '').trim()
  return ON_DEMAND_GEMSTONE_SLUGS.has(key)
}

/** Among a listing of gemstone products, flag the highest-carat row(s). */
export function markHighestCaratOnDemand(products = []) {
  if (!Array.isArray(products) || products.length === 0) return products || []
  let bestIdx = -1
  let bestCarat = -1
  products.forEach((p, i) => {
    const carat = parseCaratWeight(p.name, p.slug, p.to)
    if (carat > bestCarat) {
      bestCarat = carat
      bestIdx = i
    }
  })
  if (bestIdx < 0 || bestCarat <= 0) return products.map((p) => ({ ...p, onDemand: isGemstoneOnDemand(p.to || p.slug) }))
  return products.map((p, i) => {
    const slug = String(p.to || p.slug || '').replace(/^\//, '')
    const onDemand = i === bestIdx || isGemstoneOnDemand(slug)
    return { ...p, onDemand }
  })
}
