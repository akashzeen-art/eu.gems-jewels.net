import { Client } from '@stomp/stompjs'
import SockJS from 'sockjs-client'
import { ASTRO_API_ORIGIN, normalizeMobile } from './astroConfig'

function normalizePanditPresence(status = '') {
  const key = String(status || '').trim().toLowerCase()
  if (['available', 'online', 'free'].includes(key)) return 'AVAILABLE'
  if (key === 'busy') return 'BUSY'
  if (key === 'break') return 'BREAK'
  if (key === 'offline') return 'OFFLINE'
  return String(status || '').toUpperCase() || 'OFFLINE'
}

/**
 * Shared STOMP over SockJS → https://myastrosutra.live/api/ws
 * One browser connection for Consultation + CallFlow (avoids reconnect spam).
 * Skip iframe/htmlfile transports — server returns 404 for iframe.html and
 * those transports also trigger "unload is not allowed" Permissions-Policy noise.
 */
const SOCKJS_URL = `${String(ASTRO_API_ORIGIN).replace(/\/$/, '')}/api/ws`
// Prefer HTTP streaming/polling. Native websocket often fails cross-origin
// (localhost / other domains → myastrosutra.live) and SockJS then hammers
// iframe.html (404) which also triggers Permissions-Policy unload warnings.
const SOCKJS_TRANSPORTS = ['xhr-streaming', 'xhr-polling']

let sharedClient = null
let refCount = 0
const panditListeners = new Set()
const callListeners = new Set()
const qrListeners = new Set()
const errorListeners = new Set()

function ensureClient() {
  if (sharedClient) return sharedClient

  const client = new Client({
    webSocketFactory: () => new SockJS(SOCKJS_URL, null, {
      transports: SOCKJS_TRANSPORTS,
      // Avoid cookie/iframe side-channels that break cross-origin localhost → myastrosutra
      sessionId: () => Math.random().toString(36).slice(2, 10),
    }),
    reconnectDelay: 10000,
    heartbeatIncoming: 20000,
    heartbeatOutgoing: 20000,
    debug: () => {},
    onConnect: () => {
      client.subscribe('/topic/pandit/status', (message) => {
        let payload = null
        try {
          payload = JSON.parse(message.body || '{}')
        } catch {
          return
        }
        const event = {
          mobile: normalizeMobile(payload.mobile || payload.phoneNumber || ''),
          status: normalizePanditPresence(payload.status),
          raw: payload,
        }
        panditListeners.forEach((fn) => {
          try { fn(event) } catch { /* ignore listener errors */ }
        })
      })
      client.subscribe('/topic/call/status', (message) => {
        let payload = null
        try {
          payload = JSON.parse(message.body || '{}')
        } catch {
          return
        }
        const event = {
          mobile: normalizeMobile(payload.mobile || payload.customer || ''),
          agent: normalizeMobile(payload.agent || ''),
          status: String(payload.status || '').trim(),
          message: String(payload.message || '').trim(),
          uuid: String(payload.uuid || payload.callUuid || '').trim(),
          raw: payload,
        }
        callListeners.forEach((fn) => {
          try { fn(event) } catch { /* ignore */ }
        })
      })
      client.subscribe('/topic/show-qr', (message) => {
        let payload = null
        try {
          payload = JSON.parse(message.body || '{}')
        } catch {
          return
        }
        const event = {
          customer: normalizeMobile(payload.customer || payload.mobile || ''),
          status: String(payload.status || ''),
          raw: payload,
        }
        qrListeners.forEach((fn) => {
          try { fn(event) } catch { /* ignore */ }
        })
      })
    },
    onStompError: (frame) => {
      const err = new Error(frame?.headers?.message || 'Realtime connection error')
      errorListeners.forEach((fn) => {
        try { fn(err) } catch { /* ignore */ }
      })
    },
    onWebSocketError: () => {
      // Quiet: SockJS will retry with xhr-streaming / xhr-polling.
      // Avoid flooding the console with duplicate listener errors.
    },
  })

  client.activate()
  sharedClient = client
  return client
}

function releaseClient() {
  if (refCount > 0) return
  if (!sharedClient) return
  try {
    sharedClient.deactivate()
  } catch {
    /* ignore */
  }
  sharedClient = null
}

/**
 * Subscribe to live pandit / call status. Call the returned function to unsubscribe.
 */
export function startPanditStatusSocket({
  onPanditStatus,
  onCallStatus,
  onShowQr,
  onError,
} = {}) {
  if (typeof onPanditStatus === 'function') panditListeners.add(onPanditStatus)
  if (typeof onCallStatus === 'function') callListeners.add(onCallStatus)
  if (typeof onShowQr === 'function') qrListeners.add(onShowQr)
  if (typeof onError === 'function') errorListeners.add(onError)

  refCount += 1
  ensureClient()

  return () => {
    if (typeof onPanditStatus === 'function') panditListeners.delete(onPanditStatus)
    if (typeof onCallStatus === 'function') callListeners.delete(onCallStatus)
    if (typeof onShowQr === 'function') qrListeners.delete(onShowQr)
    if (typeof onError === 'function') errorListeners.delete(onError)
    refCount = Math.max(0, refCount - 1)
    releaseClient()
  }
}
