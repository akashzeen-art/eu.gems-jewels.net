import { getCountry, isPostalComplete } from '../data/countries'

/**
 * Resolve postal / ZIP / pincode → city + state for the selected country.
 * India → India Post API; others → Zippopotam.us when supported.
 */
export async function lookupPincode(pincode, countryIso = 'IN') {
  const country = getCountry(countryIso)
  const pin = String(pincode || '').trim()

  if (country.lookup === 'manual') {
    const err = new Error(`Enter city and state for ${country.name}`)
    err.code = 'MANUAL'
    throw err
  }

  if (!isPostalComplete(pin, country.iso) && country.postalLen[0] > 0) {
    const err = new Error(`Enter a valid ${country.postalLabel.toLowerCase()}`)
    err.code = 'INVALID'
    throw err
  }

  if (country.lookup === 'in' || country.iso === 'IN') {
    return lookupIndia(pin)
  }

  return lookupZippopotam(country.iso, pin)
}

async function lookupIndia(pincode) {
  const pin = String(pincode || '').replace(/\D/g, '').slice(0, 6)
  if (!/^\d{6}$/.test(pin)) {
    const err = new Error('Enter a valid 6-digit pincode')
    err.code = 'INVALID'
    throw err
  }

  const res = await fetch(`https://api.postalpincode.in/pincode/${pin}`)
  if (!res.ok) {
    const err = new Error('Could not look up pincode. Please try again.')
    err.code = 'NETWORK'
    throw err
  }

  const data = await res.json()
  const row = Array.isArray(data) ? data[0] : null
  if (!row || row.Status !== 'Success' || !Array.isArray(row.PostOffice) || !row.PostOffice.length) {
    const err = new Error('Pincode not found')
    err.code = 'NOT_FOUND'
    throw err
  }

  const office = row.PostOffice.find((o) => o.DeliveryStatus === 'Delivery') || row.PostOffice[0]
  return {
    pincode: pin,
    city: String(office.District || office.Block || office.Name || '').trim(),
    state: String(office.State || '').trim(),
    country: String(office.Country || 'India').trim(),
  }
}

async function lookupZippopotam(iso, postal) {
  const code = String(iso || '').toLowerCase()
  const pin = String(postal || '').trim()
  const candidates = [...new Set([pin, pin.replace(/\s+/g, '')].filter(Boolean))]

  let lastErr = null
  for (const candidate of candidates) {
    try {
      const res = await fetch(`https://api.zippopotam.us/${code}/${encodeURIComponent(candidate)}`)
      if (res.status === 404) {
        lastErr = Object.assign(new Error('Postal code not found'), { code: 'NOT_FOUND' })
        continue
      }
      if (!res.ok) {
        lastErr = Object.assign(new Error('Could not look up postal code. Please try again.'), { code: 'NETWORK' })
        continue
      }
      const data = await res.json()
      const place = Array.isArray(data?.places) ? data.places[0] : null
      if (!place) {
        lastErr = Object.assign(new Error('Postal code not found'), { code: 'NOT_FOUND' })
        continue
      }
      return {
        pincode: String(data['post code'] || pin).trim(),
        city: String(place['place name'] || '').trim(),
        state: String(place.state || place['state abbreviation'] || '').trim(),
        country: String(data.country || '').trim(),
      }
    } catch (err) {
      lastErr = Object.assign(new Error('Could not look up postal code. Please try again.'), {
        code: 'NETWORK',
        cause: err,
      })
    }
  }

  throw lastErr || Object.assign(new Error('Postal code not found'), { code: 'NOT_FOUND' })
}
