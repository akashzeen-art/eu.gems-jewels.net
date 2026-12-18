import {
  ASTRO_API_BASE,
  CALL_PENDING_MAKE_KEY,
  DEFAULT_CALL_DATA_PORTAL_ID,
  KNOWLARITY_CONFIG_ID,
  normalizeMobile,
} from './astroConfig'

const QUEUE_STATUSES = new Set(['QUEUED', 'IN_QUEUE', 'IN QUEUE'])
const LIVE_STATUSES = new Set([
  'CALLING',
  'RINGING',
  'CONNECTED',
  'ANSWERED',
  'IN_CALL',
  'IN CALL',
  'CALL STARTED',
  // Knowlarity make-call success payload: { status: "success", message: "Call placed successfully" }
  'SUCCESS',
])
const ENDED_STATUSES = new Set([
  'CALL ENDED',
  'ENDED',
  'DISCONNECTED',
  'HANGUP',
  'COMPLETED',
])

export function classifyCallStatus(status = '') {
  const key = String(status || '').trim().toUpperCase()
  if (QUEUE_STATUSES.has(key)) return 'queued'
  if (LIVE_STATUSES.has(key)) return 'live'
  if (ENDED_STATUSES.has(key)) return 'ended'
  if (key === 'OK' || key === '') return 'placed'
  return 'unknown'
}

export function markPendingMakeCall(token = '') {
  const value = token || `${Date.now()}`
  try {
    sessionStorage.setItem(CALL_PENDING_MAKE_KEY, value)
  } catch {
    /* ignore */
  }
  return value
}

export function consumePendingMakeCall() {
  try {
    const value = sessionStorage.getItem(CALL_PENDING_MAKE_KEY)
    sessionStorage.removeItem(CALL_PENDING_MAKE_KEY)
    return value
  } catch {
    return null
  }
}

export function hasPendingMakeCall() {
  try {
    return Boolean(sessionStorage.getItem(CALL_PENDING_MAKE_KEY))
  } catch {
    return false
  }
}

function friendlyMakeCallError(res, bodyText = '') {
  const text = String(bodyText || '')
  if (
    res.status === 429
    || /too\s*many\s*requests/i.test(text)
  ) {
    return 'Please Try Again After 5 Mins.'
  }
  if (
    res.status === 400
    && /do\s*not\s*call|dnd|knowlarity call api failed|error occurred while making call/i.test(text)
  ) {
    return 'Pandit Ji is busy right now. Please try again later or talk with an available Pandit Ji.'
  }
  return 'Unable to place the call right now. Please try again.'
}

/**
 * POST https://myastrosutra.live/api/knowlarity/make-call
 * Body format (same as talk.myastrosutra.live Click to call):
 *   { "agent":"10digit", "customer":"10digit", "configId":1, "portalId":1030 }
 * Only call after markPendingMakeCall() for this attempt.
 */
export async function makeKnowlarityCall({
  agent,
  customer,
  configId = KNOWLARITY_CONFIG_ID,
  portalId = DEFAULT_CALL_DATA_PORTAL_ID,
} = {}) {
  if (!consumePendingMakeCall()) {
    const err = new Error('Call was not started from Click to call')
    err.code = 'NO_PENDING_MAKE_CALL'
    throw err
  }

  const agentMobile = normalizeMobile(agent)
  const customerMobile = normalizeMobile(customer)
  if (!agentMobile || !customerMobile) {
    throw new Error('Pandit and customer mobile numbers are required')
  }
  if (!/^[6-9]\d{9}$/.test(agentMobile) || !/^[6-9]\d{9}$/.test(customerMobile)) {
    throw new Error('Valid 10-digit agent and customer mobiles are required')
  }

  // Match talk.myastrosutra.live curl: configId 1, portalId 1030.
  const payload = {
    agent: agentMobile,
    customer: customerMobile,
    configId: Number(configId) || 1,
    portalId: Number(portalId) || DEFAULT_CALL_DATA_PORTAL_ID,
  }

  const res = await fetch(`${ASTRO_API_BASE}knowlarity/make-call`, {
    method: 'POST',
    headers: {
      Accept: 'application/json',
      'Content-Type': 'application/json',
    },
    mode: 'cors',
    credentials: 'omit',
    body: JSON.stringify(payload),
  })

  const bodyText = await res.text().catch(() => '')
  let data = null
  try {
    data = bodyText ? JSON.parse(bodyText) : null
  } catch {
    data = null
  }

  if (!res.ok) {
    const err = new Error(friendlyMakeCallError(res, bodyText))
    err.status = res.status
    err.code = 'MAKE_CALL_FAILED'
    throw err
  }

  const status = String(data?.status || data?.callStatus || '').trim()
  const message = String(data?.message || '').trim()
  const placedOk = /call\s*placed\s*successfully/i.test(message)
    || /^success$/i.test(status)
  const phase = placedOk ? 'live' : classifyCallStatus(status)
  const ok = res.status >= 200 && res.status < 300
    && (phase === 'queued' || phase === 'live' || phase === 'placed' || phase === 'unknown')

  if (!ok) {
    const err = new Error(friendlyMakeCallError(res, bodyText))
    err.status = res.status
    err.code = 'MAKE_CALL_FAILED'
    throw err
  }

  // status:"success" / "Call placed successfully" → connected (live).
  // Only real QUEUED statuses map to 'queued'.
  let nextPhase = phase
  if (phase === 'unknown' || phase === 'placed') nextPhase = 'dialing'
  return {
    status: placedOk || nextPhase === 'live'
      ? 'CONNECTED'
      : (status || (nextPhase === 'dialing' ? 'CALLING' : status)),
    phase: nextPhase,
    uuid: data?.uuid || '',
    message: message || '',
    raw: data,
  }
}

/**
 * GET /api/astro/queue/cancel?agent=&customer=
 */
export async function cancelQueuedCall({ agent, customer } = {}) {
  const agentMobile = normalizeMobile(agent)
  const customerMobile = normalizeMobile(customer)
  if (!agentMobile || !customerMobile) return { ok: false }

  const url =
    `${ASTRO_API_BASE}astro/queue/cancel`
    + `?agent=${encodeURIComponent(agentMobile)}`
    + `&customer=${encodeURIComponent(customerMobile)}`

  const res = await fetch(url, {
    method: 'GET',
    headers: { Accept: 'application/json, text/plain' },
    mode: 'cors',
    credentials: 'omit',
  })
  const text = await res.text().catch(() => '')
  let data = null
  try {
    data = text ? JSON.parse(text) : null
  } catch {
    data = { message: text }
  }
  return { ok: res.ok, message: data?.message || text || '', raw: data }
}
