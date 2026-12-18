import { ASTRO_API_BASE, normalizeMobile } from './astroConfig'

/**
 * POST /api/astro/pandit/status?mobile=&status=AVAILABLE|BUSY|BREAK
 * No JSON body.
 */
export async function updatePanditStatus({ mobile, status } = {}) {
  const msisdn = normalizeMobile(mobile)
  const next = String(status || '').trim().toUpperCase()
  if (!msisdn) throw new Error('Pandit mobile required')
  if (!['AVAILABLE', 'BUSY', 'BREAK'].includes(next)) {
    throw new Error('Invalid pandit status')
  }

  const url =
    `${ASTRO_API_BASE}astro/pandit/status`
    + `?mobile=${encodeURIComponent(msisdn)}`
    + `&status=${encodeURIComponent(next)}`

  const res = await fetch(url, {
    method: 'POST',
    headers: { Accept: 'application/json' },
    mode: 'cors',
    credentials: 'omit',
  })
  if (!res.ok) {
    throw new Error(`Unable to update pandit status (${res.status})`)
  }
  const data = await res.json().catch(() => null)
  return { ok: true, raw: data }
}
