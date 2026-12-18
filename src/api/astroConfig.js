/** Shared MyAstroSutra / call-stack endpoints (talk-time, Knowlarity, WS). */
export const ASTRO_API_ORIGIN =
  import.meta.env.VITE_API_UPSTREAM
  || import.meta.env.VITE_ASTRO_API_ORIGIN
  || 'https://myastrosutra.live'

export const ASTRO_API_BASE =
  import.meta.env.VITE_ASTRO_API_BASE
  || `${String(ASTRO_API_ORIGIN).replace(/\/$/, '')}/api/`

/**
 * All call APIs (including pandit/all) use myastrosutra.live unless overridden.
 * Optional VITE_API_UPSTREAM mirrors aOTP's apiUrl() host override.
 */
export const PANDIT_API_BASE =
  import.meta.env.VITE_PANDIT_API_BASE
  || import.meta.env.VITE_ASTRO_API_BASE
  || (import.meta.env.VITE_API_UPSTREAM
    ? `${String(import.meta.env.VITE_API_UPSTREAM).replace(/\/$/, '')}/api/`
    : null)
  || `${ASTRO_API_ORIGIN}/api/`

/** Talk-pack / add-minutes payment portal (minutes → INR). Doc: portal 1031. */
export const CALL_PORTAL_ID = Number(import.meta.env.VITE_CALL_PORTAL_ID || 1031)

/** Subscription payment portal when subStatus is not ACTIVE. */
export const SUBSCRIPTION_PORTAL_ID = Number(
  import.meta.env.VITE_SUBSCRIPTION_PORTAL_ID || 1030,
)

/** Default portal for make-call / subStatus when call-data has none (doc: 1030). */
export const DEFAULT_CALL_DATA_PORTAL_ID = Number(
  import.meta.env.VITE_CALL_DATA_PORTAL_ID || 1030,
)

export const KNOWLARITY_CONFIG_ID = Number(
  import.meta.env.VITE_KNOWLARITY_CONFIG_ID || 1,
)

export const CALL_BALANCE_STORAGE_KEY = 'call_balance'
export const CALL_MOBILE_STORAGE_KEY = 'call_user_mobile'
export const CALL_PENDING_MAKE_KEY = 'call_pending_make'

export function normalizeMobile(value = '') {
  return String(value || '').replace(/\D/g, '').slice(-10)
}

export function isValidMobile(value = '') {
  return /^[6-9]\d{9}$/.test(normalizeMobile(value))
}

export function createClickId() {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID()
  }
  return `click-${Date.now()}-${Math.random().toString(16).slice(2)}`
}

export function formatSecs(total = 0) {
  const n = Math.max(0, Math.floor(Number(total) || 0))
  const m = Math.floor(n / 60)
  const s = n % 60
  if (m <= 0) return `${s}s`
  return `${m}m ${String(s).padStart(2, '0')}s`
}
