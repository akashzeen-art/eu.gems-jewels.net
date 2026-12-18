import {
  ASTRO_API_BASE,
  ASTRO_API_ORIGIN,
  CALL_BALANCE_STORAGE_KEY,
  CALL_MOBILE_STORAGE_KEY,
  CALL_PORTAL_ID,
  DEFAULT_CALL_DATA_PORTAL_ID,
  SUBSCRIPTION_PORTAL_ID,
  createClickId,
  normalizeMobile,
} from './astroConfig'

function cacheBalance(balance) {
  try {
    if (!balance) {
      localStorage.removeItem(CALL_BALANCE_STORAGE_KEY)
      return
    }
    localStorage.setItem(CALL_BALANCE_STORAGE_KEY, JSON.stringify({
      ...balance,
      cachedAt: Date.now(),
    }))
  } catch {
    /* ignore quota / private mode */
  }
}

export function readCachedCallBalance() {
  try {
    const raw = localStorage.getItem(CALL_BALANCE_STORAGE_KEY)
    if (!raw) return null
    return JSON.parse(raw)
  } catch {
    return null
  }
}

export function saveCallMobile(mobile) {
  const msisdn = normalizeMobile(mobile)
  try {
    if (msisdn) localStorage.setItem(CALL_MOBILE_STORAGE_KEY, msisdn)
  } catch {
    /* ignore */
  }
  return msisdn
}

export function readCallMobile() {
  try {
    return normalizeMobile(localStorage.getItem(CALL_MOBILE_STORAGE_KEY) || '')
  } catch {
    return ''
  }
}

/**
 * GET /api/astro/call-data?msisdn={mobile}
 * 404 → no balance record.
 * subscribed=false with remainingSecs=0 → subscription gate.
 */
export async function fetchCallBalance(mobile) {
  const msisdn = normalizeMobile(mobile)
  if (!msisdn) throw new Error('Mobile number required')

  const url = `${ASTRO_API_BASE}astro/call-data?msisdn=${encodeURIComponent(msisdn)}`
  const res = await fetch(url, {
    method: 'GET',
    headers: { Accept: 'application/json' },
    mode: 'cors',
    credentials: 'omit',
  })

  if (res.status === 404) {
    const empty = {
      totalSecs: 0,
      remainingSecs: 0,
      usedSecs: 0,
      portalId: null,
      msisdn,
      subscribed: false,
      missing: true,
    }
    cacheBalance(empty)
    return empty
  }

  if (!res.ok) {
    throw new Error(`Unable to load talk-time balance (${res.status})`)
  }

  const data = await res.json().catch(() => ({}))
  const balance = {
    totalSecs: Number(data.totalSecs) || 0,
    remainingSecs: Number(data.remainingSecs) || 0,
    usedSecs: Number(data.usedSecs) || 0,
    portalId: data.portalId != null ? Number(data.portalId) : null,
    msisdn: normalizeMobile(data.msisdn || msisdn),
    subscribed: Boolean(data.subscribed),
    missing: false,
    raw: data,
  }
  cacheBalance(balance)
  return balance
}

/**
 * GET /api/payment/portal/1031?clickid={clickId}
 */
export async function fetchCallPortalPricing({
  portalId = CALL_PORTAL_ID,
  clickId = createClickId(),
} = {}) {
  const url =
    `${ASTRO_API_BASE}payment/portal/${encodeURIComponent(portalId)}`
    + `?clickid=${encodeURIComponent(clickId)}`

  const res = await fetch(url, {
    method: 'GET',
    headers: { Accept: 'application/json' },
    mode: 'cors',
    credentials: 'omit',
  })
  if (!res.ok) {
    throw new Error(`Talk-pack prices unavailable (${res.status})`)
  }
  const data = await res.json()
  return {
    portalId: Number(data.portalId ?? portalId),
    clickId,
    currencyCode: data.currencyCode || 'INR',
    packs: parseMinutePacks(data),
    raw: data,
  }
}

/**
 * POST /api/payment/initiate — HTML form submit (avoids CORS).
 */
export function initiateCallPayment({
  portalId = CALL_PORTAL_ID,
  mobile,
  email = '',
  clickId,
  servicePack,
  amount,
} = {}) {
  const msisdn = normalizeMobile(mobile)
  if (!msisdn) throw new Error('Mobile number required')
  if (!clickId) throw new Error('Click ID required')
  if (!servicePack) throw new Error('Talk pack required')
  if (amount == null || amount === '') throw new Error('Amount required')

  const form = document.createElement('form')
  form.method = 'POST'
  form.action = `${ASTRO_API_ORIGIN}/api/payment/initiate`
  form.acceptCharset = 'UTF-8'
  form.style.display = 'none'

  const fields = {
    portalId: String(portalId),
    mobile: msisdn,
    email: email == null ? '' : String(email),
    clickId: String(clickId),
    servicePack: String(servicePack),
    amount: String(amount),
  }

  for (const [name, value] of Object.entries(fields)) {
    const input = document.createElement('input')
    input.type = 'hidden'
    input.name = name
    input.value = value
    form.appendChild(input)
  }

  document.body.appendChild(form)
  form.submit()
}

/**
 * GET /api/payment/subStatus?mobile=&portalId=
 * ACTIVE → subscribed.
 */
export async function checkUserStatus({
  mobile,
  portalId = DEFAULT_CALL_DATA_PORTAL_ID,
} = {}) {
  const msisdn = normalizeMobile(mobile)
  if (!msisdn) throw new Error('Mobile number required')
  const pid = portalId == null || portalId === '' ? DEFAULT_CALL_DATA_PORTAL_ID : portalId

  const url =
    `${ASTRO_API_BASE}payment/subStatus`
    + `?mobile=${encodeURIComponent(msisdn)}`
    + `&portalId=${encodeURIComponent(pid)}`

  const res = await fetch(url, {
    method: 'GET',
    headers: { Accept: 'application/json' },
    mode: 'cors',
    credentials: 'omit',
  })
  if (!res.ok) {
    throw new Error(`Subscription status unavailable (${res.status})`)
  }
  const data = await res.json().catch(() => ({}))
  const status = String(data.status || data.subStatus || data.subscriptionStatus || '').toUpperCase()
  const active = status === 'ACTIVE'
    || data.active === true
    || data.subscribed === true
    || String(data.subscribed || '').toLowerCase() === 'true'
  return {
    status,
    active,
    portalId: Number(data.portalId ?? pid) || Number(pid),
    raw: data,
  }
}

function packLabel(key = '') {
  const k = String(key).trim().toUpperCase()
  if (k === 'WEEKLY') return 'Weekly'
  if (k === 'MONTHLY') return 'Monthly'
  if (k === 'DAILY') return 'Daily'
  if (k === 'YEARLY' || k === 'ANNUAL') return 'Yearly'
  if (/^\d+$/.test(k)) return `${k} min`
  return String(key)
}

function packSortRank(key = '') {
  const k = String(key).trim().toUpperCase()
  if (k === 'WEEKLY') return 1
  if (k === 'MONTHLY') return 2
  if (/^\d+$/.test(k)) return 100 + Number(k)
  return 500
}

function parseMinutePacks(data = {}) {
  let packs = data.multiplePackType
  if (!packs && data.multiplePackTypeJson) {
    try {
      packs = typeof data.multiplePackTypeJson === 'string'
        ? JSON.parse(data.multiplePackTypeJson)
        : data.multiplePackTypeJson
    } catch {
      packs = null
    }
  }
  if (!packs || typeof packs !== 'object') return []
  return Object.entries(packs)
    .map(([key, amount]) => ({
      key: String(key),
      minutes: Number(key) || 0,
      amount: String(amount),
      label: packLabel(key),
    }))
    .sort((a, b) => packSortRank(a.key) - packSortRank(b.key))
}

/** Portal 1030 subscription: keep only Weekly + Monthly plans. */
export function filterSubscriptionPacks(packs = []) {
  return (Array.isArray(packs) ? packs : []).filter((p) =>
    /^(weekly|monthly)$/i.test(String(p?.key || '')),
  )
}

export function hasRemainingTalkTime(balance) {
  return (Number(balance?.remainingSecs) || 0) > 0
}

/** Empty talk time — need subscribe or add-minutes before dialing. */
export function needsTalkPackGate(balance) {
  if (!balance) return true
  if (balance.missing) return true
  return !hasRemainingTalkTime(balance)
}

/**
 * Decide gate after call-data + subStatus (aOTP talk flow):
 * - remainingSecs > 0 → dial
 * - not subscribed (call-data.subscribed=false, or subStatus ≠ ACTIVE) → subscribe
 * - subscribed + 0 remaining → add minutes (portal 1031)
 *
 * Dial access comes from call-data; subStatus confirms the payment gate when
 * talk time is finished.
 */
export function resolveCallGate({ balance, subscription } = {}) {
  if (hasRemainingTalkTime(balance)) return 'dial'
  // Prefer live subStatus when present; fall back to call-data.subscribed.
  const subscribed = subscription && Object.prototype.hasOwnProperty.call(subscription, 'active')
    ? Boolean(subscription.active)
    : Boolean(balance?.subscribed)
  if (!subscribed) return 'subscribe'
  return 'add-mins'
}

export { SUBSCRIPTION_PORTAL_ID, CALL_PORTAL_ID }
