import { createContext, useContext, useEffect, useMemo, useRef, useState } from 'react'
import {
  clearSession,
  getAccount,
  getSessionMobile,
  mergeCartLines,
  mergeWishlistItems,
  saveAccount,
  setSessionMobile,
} from '../data/accountStore'
import { readShippingAddress, saveShippingAddress } from '../data/shippingAddress'
import { useCart } from './CartContext'
import { useWishlist } from './WishlistContext'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const { items: cartItems, replaceItems: replaceCart } = useCart()
  const { items: wishItems, replaceItems: replaceWishlist } = useWishlist()
  const [user, setUser] = useState(() => {
    const mobile = getSessionMobile()
    if (!mobile) return null
    return getAccount(mobile)?.profile || null
  })
  const hydratingRef = useRef(false)
  const skipSyncRef = useRef(false)

  const persistSnapshot = (mobile, profileOverride) => {
    const account = getAccount(mobile)
    const profile = {
      fullName: profileOverride?.fullName ?? user?.fullName ?? account?.profile?.fullName ?? '',
      email: profileOverride?.email ?? user?.email ?? account?.profile?.email ?? '',
      mobile,
    }
    return saveAccount(mobile, {
      profile,
      cart: cartItems,
      wishlist: wishItems,
      shipping: readShippingAddress(),
    })
  }

  const login = ({ fullName = '', mobile, email = '' }) => {
    const phone = String(mobile || '').replace(/\D/g, '').slice(0, 10)
    if (phone.length !== 10) {
      return { ok: false, error: 'Enter a valid 10-digit mobile number' }
    }
    const name = String(fullName || '').trim()
    const mail = String(email || '').trim()
    const existing = getAccount(phone)

    skipSyncRef.current = true
    hydratingRef.current = true

    const nextProfile = {
      fullName: name || existing?.profile?.fullName || '',
      email: mail || existing?.profile?.email || '',
      mobile: phone,
    }

    const mergedCart = mergeCartLines(existing?.cart || [], cartItems)
    const mergedWish = mergeWishlistItems(existing?.wishlist || [], wishItems)
    const shipping = existing?.shipping || readShippingAddress()

    saveAccount(phone, {
      profile: nextProfile,
      cart: mergedCart,
      wishlist: mergedWish,
      shipping,
    })
    setSessionMobile(phone)

    replaceCart(mergedCart)
    replaceWishlist(mergedWish)
    if (shipping) saveShippingAddress(shipping)

    setUser(nextProfile)

    queueMicrotask(() => {
      hydratingRef.current = false
      skipSyncRef.current = false
    })

    return { ok: true, isNew: !existing }
  }

  const updateProfile = (patch) => {
    if (!user?.mobile) return { ok: false, error: 'Not logged in' }
    const next = {
      fullName: String(patch?.fullName ?? user.fullName ?? '').trim(),
      email: String(patch?.email ?? user.email ?? '').trim(),
      mobile: user.mobile,
    }
    saveAccount(user.mobile, {
      profile: next,
      cart: cartItems,
      wishlist: wishItems,
      shipping: readShippingAddress(),
    })
    setUser(next)
    return { ok: true }
  }

  const logout = () => {
    if (user?.mobile) persistSnapshot(user.mobile)
    clearSession()
    setUser(null)
  }

  // While logged in, keep account vault in sync with live cart / wishlist / shipping.
  useEffect(() => {
    if (!user?.mobile || hydratingRef.current || skipSyncRef.current) return
    persistSnapshot(user.mobile)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.mobile, cartItems, wishItems])

  useEffect(() => {
    if (!user?.mobile) return undefined
    const sync = () => {
      if (hydratingRef.current || skipSyncRef.current) return
      persistSnapshot(user.mobile)
    }
    window.addEventListener('rudra:shipping-updated', sync)
    window.addEventListener('focus', sync)
    return () => {
      window.removeEventListener('rudra:shipping-updated', sync)
      window.removeEventListener('focus', sync)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.mobile, cartItems, wishItems])

  // Rehydrate session profile if storage was updated elsewhere.
  useEffect(() => {
    const mobile = getSessionMobile()
    if (!mobile) return
    const account = getAccount(mobile)
    if (!account) return
    setUser(account.profile)
  }, [])

  const value = useMemo(
    () => ({
      user,
      isLoggedIn: Boolean(user?.mobile),
      login,
      logout,
      updateProfile,
    }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [user, cartItems, wishItems],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}
