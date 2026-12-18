import {
  DEFAULT_COUNTRY_ISO,
  formatIntlMobile,
  getCountry,
  normalizePhoneForCountry,
  normalizePostalForCountry,
} from './countries'

const STORAGE_KEY = 'rudra-tattva-shipping'

export function readShippingAddress() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    const parsed = raw ? JSON.parse(raw) : null
    if (!parsed || typeof parsed !== 'object') return null
    const countryIso = String(parsed.countryIso || DEFAULT_COUNTRY_ISO).toUpperCase()
    const country = getCountry(countryIso)
    return {
      fullName: String(parsed.fullName || ''),
      countryIso: country.iso,
      countryName: country.name,
      dialCode: String(parsed.dialCode || country.dial),
      mobile: normalizePhoneForCountry(parsed.mobile || '', country.iso),
      pincode: normalizePostalForCountry(parsed.pincode || '', country.iso),
      city: String(parsed.city || ''),
      state: String(parsed.state || ''),
      address: String(parsed.address || ''),
    }
  } catch {
    return null
  }
}

export function saveShippingAddress(data) {
  const country = getCountry(data?.countryIso || DEFAULT_COUNTRY_ISO)
  const next = {
    fullName: String(data?.fullName || '').trim(),
    countryIso: country.iso,
    countryName: country.name,
    dialCode: String(data?.dialCode || country.dial).replace(/\D/g, ''),
    mobile: normalizePhoneForCountry(data?.mobile || '', country.iso),
    pincode: normalizePostalForCountry(data?.pincode || '', country.iso),
    city: String(data?.city || '').trim(),
    state: String(data?.state || '').trim(),
    address: String(data?.address || '').trim(),
  }
  localStorage.setItem(STORAGE_KEY, JSON.stringify(next))
  try {
    window.dispatchEvent(new CustomEvent('rudra:shipping-updated', { detail: next }))
  } catch {
    /* ignore */
  }
  return next
}

export function formatShippingSummary(ship) {
  if (!ship) return ''
  return [
    ship.fullName,
    ship.address,
    [ship.city, ship.state, ship.pincode].filter(Boolean).join(', '),
    ship.countryName || getCountry(ship.countryIso).name,
    formatIntlMobile(ship.dialCode || getCountry(ship.countryIso).dial, ship.mobile),
  ].filter(Boolean).join('\n')
}
