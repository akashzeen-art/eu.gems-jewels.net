import { createContext, useContext, useEffect, useMemo, useState } from 'react'
import { getProductThumb } from '../data/productThumb'
import { blessedAddOnPrice, blessedAddOnEur } from '../api/product'
import { formatEur } from '../data/usdPricing'

const CartContext = createContext(null)
const STORAGE_KEY = 'rudra-tattva-cart'

function toMoney(value) {
  const n = Number(value)
  return Number.isFinite(n) && n >= 0 ? n : 0
}

function normalizeEnergyChoice(value) {
  const v = String(value || '').toLowerCase()
  if (v === 'energized' || v === 'blessed' || v === 'none') return v
  return null
}

export function energyAddOnForChoice(baseUnitPrice, choice) {
  if (choice === 'blessed') return blessedAddOnPrice(baseUnitPrice)
  return 0
}

export function energyOptionLabelForChoice(baseUnitPrice, choice, currency = 'EUR') {
  if (choice === 'blessed') {
    return `Blessed (+${formatEur(blessedAddOnEur(baseUnitPrice))})`
  }
  if (choice === 'energized') return 'Energized (Free)'
  if (choice === 'none') return 'No energisation'
  return ''
}

function stripEnergyOptions(options = []) {
  return (Array.isArray(options) ? options : []).filter((o) => !/^Energisation:/i.test(String(o)))
}

function normalizeItem(item) {
  if (!item || typeof item !== 'object') return null
  const quantity = Math.max(1, Number(item.quantity) || 1)
  const slug = item.slug || ''
  const options = Array.isArray(item.options) ? item.options.filter(Boolean) : []
  let energyChoice = normalizeEnergyChoice(item.energyChoice)
  if (!energyChoice) {
    const energyOpt = options.find((o) => /^Energisation:/i.test(String(o)))
    if (energyOpt) {
      if (/blessed/i.test(energyOpt)) energyChoice = 'blessed'
      else if (/no\s*energisation|none/i.test(energyOpt)) energyChoice = 'none'
      else energyChoice = 'energized'
    }
  }
  const unitPrice = toMoney(item.unitPrice)
  let baseUnitPrice = item.baseUnitPrice != null ? toMoney(item.baseUnitPrice) : null
  if (baseUnitPrice == null) {
    if (energyChoice === 'blessed') {
      const as1000 = unitPrice - 1000
      const as500 = unitPrice - 500
      if (as1000 >= 0 && blessedAddOnPrice(as1000) === 1000) baseUnitPrice = as1000
      else if (as500 >= 0 && blessedAddOnPrice(as500) === 500) baseUnitPrice = as500
      else baseUnitPrice = Math.max(0, unitPrice - 1000)
    } else {
      baseUnitPrice = unitPrice
    }
  }
  return {
    lineKey: String(item.lineKey || `${slug || 'item'}|${item.productId || 'p'}`),
    productId: item.productId ?? null,
    slug,
    name: item.name || 'Product',
    code: item.code || '',
    image: getProductThumb(slug, item.image),
    unitPrice,
    baseUnitPrice,
    quantity,
    options,
    openBoxEligible: typeof item.openBoxEligible === 'boolean' ? item.openBoxEligible : null,
    mainprodtype: item.mainprodtype ?? null,
    allowsEnergization: typeof item.allowsEnergization === 'boolean' ? item.allowsEnergization : null,
    energyChoice,
    onDemand: item.onDemand === true,
  }
}

function readCart() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    const parsed = raw ? JSON.parse(raw) : []
    if (!Array.isArray(parsed)) return []
    return parsed.map(normalizeItem).filter(Boolean)
  } catch {
    return []
  }
}

export function CartProvider({ children }) {
  const [items, setItems] = useState(() => {
    // Drop legacy lines saved without a valid price so cart totals stay correct
    return readCart().filter(item => item.unitPrice > 0)
  })

  // Re-resolve thumbs whenever cart is loaded so old CloudFront URLs are replaced.
  useEffect(() => {
    setItems(prev => {
      let changed = false
      const next = prev.map(item => {
        const image = getProductThumb(item.slug, item.image)
        if (image === item.image) return item
        changed = true
        return { ...item, image }
      })
      return changed ? next : prev
    })
  }, [])

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items))
  }, [items])

  const addItem = (raw) => {
    const item = normalizeItem(raw)
    if (!item) return false
    if (!item.slug || !item.name) return false

    setItems(prev => {
      const existing = prev.find(p => p.lineKey === item.lineKey)
      if (existing) {
        return prev.map(p =>
          p.lineKey === item.lineKey
            ? {
                ...p,
                ...item,
                quantity: p.quantity + item.quantity,
                // Prefer a real price if an older line was saved as 0
                unitPrice: item.unitPrice > 0 ? item.unitPrice : p.unitPrice,
              }
            : p
        )
      }
      return [...prev, item]
    })
    return true
  }

  const updateQuantity = (lineKey, quantity) => {
    const nextQty = Number(quantity)
    setItems(prev =>
      prev
        .map(p => (p.lineKey === lineKey ? { ...p, quantity: Math.max(1, nextQty || 1) } : p))
        .filter(p => p.quantity > 0)
    )
  }

  const removeItem = (lineKey) => {
    setItems(prev => prev.filter(p => p.lineKey !== lineKey))
  }

  const clearCart = () => setItems([])

  const replaceItems = (nextItems) => {
    const list = Array.isArray(nextItems) ? nextItems : []
    setItems(list.map(normalizeItem).filter(Boolean).filter((item) => item.unitPrice > 0))
  }

  const updateEnergization = (lineKey, choice) => {
    const nextChoice = normalizeEnergyChoice(choice)
    if (!nextChoice) return
    setItems((prev) => prev.map((p) => {
      if (p.lineKey !== lineKey) return p
      const base = p.baseUnitPrice > 0 ? p.baseUnitPrice : p.unitPrice
      const add = energyAddOnForChoice(base, nextChoice)
      const label = energyOptionLabelForChoice(base, nextChoice)
      const options = stripEnergyOptions(p.options)
      if (nextChoice !== 'none' && label) {
        options.unshift(`Energisation: ${label}`)
      }
      return {
        ...p,
        baseUnitPrice: base,
        energyChoice: nextChoice,
        unitPrice: base + add,
        options,
      }
    }))
  }

  const count = useMemo(
    () => items.reduce((sum, item) => sum + (item.quantity || 0), 0),
    [items]
  )

  const subtotal = useMemo(
    () => items.reduce((sum, item) => sum + toMoney(item.unitPrice) * (item.quantity || 0), 0),
    [items]
  )

  const value = useMemo(
    () => ({
      items,
      addItem,
      updateQuantity,
      updateEnergization,
      removeItem,
      clearCart,
      replaceItems,
      count,
      subtotal,
    }),
    [items, count, subtotal]
  )

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>
}

export function useCart() {
  const ctx = useContext(CartContext)
  if (!ctx) throw new Error('useCart must be used within CartProvider')
  return ctx
}
