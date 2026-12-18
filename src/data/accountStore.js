const ACCOUNTS_KEY = 'rudra-tattva-accounts'
const SESSION_KEY = 'rudra-tattva-session'

function safeParse(raw, fallback) {
  try {
    return raw ? JSON.parse(raw) : fallback
  } catch {
    return fallback
  }
}

function normalizeMobile(value) {
  return String(value || '').replace(/\D/g, '').slice(0, 10)
}

function readAllAccounts() {
  const parsed = safeParse(localStorage.getItem(ACCOUNTS_KEY), {})
  return parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? parsed : {}
}

function writeAllAccounts(map) {
  localStorage.setItem(ACCOUNTS_KEY, JSON.stringify(map))
}

export function getSessionMobile() {
  const session = safeParse(localStorage.getItem(SESSION_KEY), null)
  const mobile = normalizeMobile(session?.mobile)
  return mobile.length === 10 ? mobile : null
}

export function setSessionMobile(mobile) {
  const next = normalizeMobile(mobile)
  if (next.length !== 10) return null
  localStorage.setItem(SESSION_KEY, JSON.stringify({ mobile: next }))
  return next
}

export function clearSession() {
  localStorage.removeItem(SESSION_KEY)
}

export function getAccount(mobile) {
  const key = normalizeMobile(mobile)
  if (key.length !== 10) return null
  const all = readAllAccounts()
  const account = all[key]
  if (!account || typeof account !== 'object') return null
  return {
    mobile: key,
    profile: {
      fullName: String(account.profile?.fullName || ''),
      email: String(account.profile?.email || ''),
      mobile: key,
    },
    cart: Array.isArray(account.cart) ? account.cart : [],
    wishlist: Array.isArray(account.wishlist) ? account.wishlist : [],
    shipping: account.shipping && typeof account.shipping === 'object' ? account.shipping : null,
    updatedAt: account.updatedAt || null,
  }
}

export function saveAccount(mobile, data) {
  const key = normalizeMobile(mobile)
  if (key.length !== 10) return null
  const all = readAllAccounts()
  const prev = all[key] || {}
  const next = {
    profile: {
      fullName: String(data?.profile?.fullName ?? prev.profile?.fullName ?? '').trim(),
      email: String(data?.profile?.email ?? prev.profile?.email ?? '').trim(),
      mobile: key,
    },
    cart: Array.isArray(data?.cart) ? data.cart : (Array.isArray(prev.cart) ? prev.cart : []),
    wishlist: Array.isArray(data?.wishlist) ? data.wishlist : (Array.isArray(prev.wishlist) ? prev.wishlist : []),
    shipping: data?.shipping !== undefined ? data.shipping : (prev.shipping || null),
    updatedAt: new Date().toISOString(),
  }
  all[key] = next
  writeAllAccounts(all)
  return getAccount(key)
}

export function mergeCartLines(saved = [], current = []) {
  const map = new Map()
  for (const item of [...saved, ...current]) {
    if (!item || typeof item !== 'object') continue
    const key = String(item.lineKey || item.slug || '')
    if (!key) continue
    const prev = map.get(key)
    if (!prev) {
      map.set(key, { ...item })
      continue
    }
    map.set(key, {
      ...prev,
      ...item,
      quantity: Math.max(Number(prev.quantity) || 1, Number(item.quantity) || 1),
    })
  }
  return [...map.values()]
}

export function mergeWishlistItems(saved = [], current = []) {
  const map = new Map()
  for (const item of [...saved, ...current]) {
    if (!item || typeof item !== 'object') continue
    const key = String(item.key || item.slug || '').replace(/^\//, '')
    if (!key) continue
    map.set(key, { ...map.get(key), ...item, key, slug: key })
  }
  return [...map.values()]
}
