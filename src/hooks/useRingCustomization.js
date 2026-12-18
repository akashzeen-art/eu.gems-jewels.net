import { useCallback, useMemo, useState } from 'react'

export const GOLD_FINISHES = [
  { id: 'yellow', label: 'Yellow Gold', color: '#D4AF37', metal: '#C9A227' },
  { id: 'white', label: 'White Gold', color: '#E8E6E3', metal: '#D8D6D2' },
  { id: 'rose', label: 'Rose Gold', color: '#B76E79', metal: '#A85C68' },
]

export const DIAMOND_SHAPES = [
  { id: 'round', label: 'Round' },
  { id: 'princess', label: 'Princess' },
  { id: 'emerald', label: 'Emerald' },
]

export const PRODUCT = {
  eyebrow: 'THE ART OF FOREVER',
  heading: 'A love worth keeping.',
  description:
    'An extraordinary expression of love. Discover the brilliance of timeless craftsmanship and exceptional diamonds.',
  collection: 'The Solitaire Collection',
  product: 'Celestial Diamond Ring',
  material: '18K Gold',
  price: 124999,
  priceLabel: '₹1,24,999',
  slug: 'buy/maison-celestial-diamond-ring',
}

export function useRingCustomization() {
  const [goldId, setGoldId] = useState('yellow')
  const [diamondId, setDiamondId] = useState('round')
  const [wish, setWish] = useState(false)

  const gold = useMemo(
    () => GOLD_FINISHES.find(g => g.id === goldId) || GOLD_FINISHES[0],
    [goldId],
  )
  const diamond = useMemo(
    () => DIAMOND_SHAPES.find(d => d.id === diamondId) || DIAMOND_SHAPES[0],
    [diamondId],
  )

  const selectGold = useCallback(id => setGoldId(id), [])
  const selectDiamond = useCallback(id => setDiamondId(id), [])
  const toggleWish = useCallback(() => setWish(w => !w), [])

  return {
    gold,
    diamond,
    goldId,
    diamondId,
    wish,
    selectGold,
    selectDiamond,
    toggleWish,
  }
}
