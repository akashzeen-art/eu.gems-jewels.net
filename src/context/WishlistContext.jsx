import { createContext, useContext, useEffect, useMemo, useState } from 'react'
import { getProductThumb } from '../data/productThumb'

const WishlistContext = createContext(null)
const STORAGE_KEY = 'rudra-tattva-wishlist'

function toSlug(value = '') {
  return String(value || '').replace(/^\//, '').trim()
}

function normalizeItem(item) {
  if (!item || typeof item !== 'object') return null
  const slug = toSlug(item.slug || item.to || '')
  if (!slug) return null
  return {
    key: slug,
    slug,
    name: String(item.name || item.label || 'Product').trim() || 'Product',
    code: String(item.code || item.sku || '').trim(),
    image: getProductThumb(slug, item.image || item.img || ''),
  }
}

function readWishlist() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    const parsed = raw ? JSON.parse(raw) : []
    if (!Array.isArray(parsed)) return []
    const seen = new Set()
    const out = []
    for (const entry of parsed) {
      const item = normalizeItem(entry)
      if (!item || seen.has(item.key)) continue
      seen.add(item.key)
      out.push(item)
    }
    return out
  } catch {
    return []
  }
}

export function WishlistProvider({ children }) {
  const [items, setItems] = useState(() => readWishlist())

  // Re-resolve thumbs on load so old CloudFront URLs are replaced.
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

  const has = (slugOrTo) => {
    const key = toSlug(slugOrTo)
    if (!key) return false
    return items.some(item => item.key === key)
  }

  const addItem = (raw) => {
    const item = normalizeItem(raw)
    if (!item) return false
    setItems(prev => {
      if (prev.some(p => p.key === item.key)) {
        return prev.map(p => (p.key === item.key ? { ...p, ...item } : p))
      }
      return [...prev, item]
    })
    return true
  }

  const removeItem = (slugOrTo) => {
    const key = toSlug(slugOrTo)
    if (!key) return
    setItems(prev => prev.filter(p => p.key !== key))
  }

  const toggleItem = (raw) => {
    const item = normalizeItem(raw)
    if (!item) return false
    const exists = items.some(p => p.key === item.key)
    setItems(prev => {
      if (prev.some(p => p.key === item.key)) {
        return prev.filter(p => p.key !== item.key)
      }
      return [...prev, item]
    })
    return !exists
  }

  const clearWishlist = () => setItems([])

  const replaceItems = (nextItems) => {
    const list = Array.isArray(nextItems) ? nextItems : []
    const seen = new Set()
    const out = []
    for (const entry of list) {
      const item = normalizeItem(entry)
      if (!item || seen.has(item.key)) continue
      seen.add(item.key)
      out.push(item)
    }
    setItems(out)
  }

  const count = useMemo(() => items.length, [items])

  const value = {
    items,
    count,
    has,
    addItem,
    removeItem,
    toggleItem,
    clearWishlist,
    replaceItems,
  }

  return <WishlistContext.Provider value={value}>{children}</WishlistContext.Provider>
}

export function useWishlist() {
  const ctx = useContext(WishlistContext)
  if (!ctx) throw new Error('useWishlist must be used within WishlistProvider')
  return ctx
}
