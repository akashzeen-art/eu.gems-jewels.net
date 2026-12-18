/**
 * Checkout countries: flag + dial code + postal rules.
 * Flags via flagcdn.com (ISO 3166-1 alpha-2).
 */

export const COUNTRIES = [
  { iso: 'IN', name: 'India', dial: '91', phoneLen: [10, 10], postalLen: [6, 6], postalLabel: 'Pincode', lookup: 'in' },
  { iso: 'US', name: 'United States', dial: '1', phoneLen: [10, 10], postalLen: [5, 10], postalLabel: 'ZIP code', lookup: 'zip' },
  { iso: 'GB', name: 'United Kingdom', dial: '44', phoneLen: [10, 11], postalLen: [5, 8], postalLabel: 'Postcode', lookup: 'zip' },
  { iso: 'AE', name: 'United Arab Emirates', dial: '971', phoneLen: [9, 9], postalLen: [0, 10], postalLabel: 'Postal code', lookup: 'manual' },
  { iso: 'AU', name: 'Australia', dial: '61', phoneLen: [9, 9], postalLen: [4, 4], postalLabel: 'Postcode', lookup: 'zip' },
  { iso: 'CA', name: 'Canada', dial: '1', phoneLen: [10, 10], postalLen: [6, 7], postalLabel: 'Postal code', lookup: 'zip' },
  { iso: 'SG', name: 'Singapore', dial: '65', phoneLen: [8, 8], postalLen: [6, 6], postalLabel: 'Postal code', lookup: 'zip' },
  { iso: 'MY', name: 'Malaysia', dial: '60', phoneLen: [9, 11], postalLen: [5, 5], postalLabel: 'Postcode', lookup: 'zip' },
  { iso: 'NP', name: 'Nepal', dial: '977', phoneLen: [10, 10], postalLen: [5, 5], postalLabel: 'Postal code', lookup: 'manual' },
  { iso: 'LK', name: 'Sri Lanka', dial: '94', phoneLen: [9, 9], postalLen: [5, 5], postalLabel: 'Postal code', lookup: 'manual' },
  { iso: 'BD', name: 'Bangladesh', dial: '880', phoneLen: [10, 10], postalLen: [4, 4], postalLabel: 'Postcode', lookup: 'manual' },
  { iso: 'PK', name: 'Pakistan', dial: '92', phoneLen: [10, 10], postalLen: [5, 5], postalLabel: 'Postal code', lookup: 'manual' },
  { iso: 'SA', name: 'Saudi Arabia', dial: '966', phoneLen: [9, 9], postalLen: [5, 5], postalLabel: 'Postal code', lookup: 'manual' },
  { iso: 'QA', name: 'Qatar', dial: '974', phoneLen: [8, 8], postalLen: [0, 10], postalLabel: 'Postal code', lookup: 'manual' },
  { iso: 'KW', name: 'Kuwait', dial: '965', phoneLen: [8, 8], postalLen: [5, 5], postalLabel: 'Postal code', lookup: 'manual' },
  { iso: 'OM', name: 'Oman', dial: '968', phoneLen: [8, 8], postalLen: [3, 3], postalLabel: 'Postal code', lookup: 'manual' },
  { iso: 'BH', name: 'Bahrain', dial: '973', phoneLen: [8, 8], postalLen: [3, 4], postalLabel: 'Postal code', lookup: 'manual' },
  { iso: 'DE', name: 'Germany', dial: '49', phoneLen: [10, 12], postalLen: [5, 5], postalLabel: 'Postcode', lookup: 'zip' },
  { iso: 'FR', name: 'France', dial: '33', phoneLen: [9, 9], postalLen: [5, 5], postalLabel: 'Postcode', lookup: 'zip' },
  { iso: 'NL', name: 'Netherlands', dial: '31', phoneLen: [9, 9], postalLen: [6, 7], postalLabel: 'Postcode', lookup: 'zip' },
  { iso: 'NZ', name: 'New Zealand', dial: '64', phoneLen: [8, 10], postalLen: [4, 4], postalLabel: 'Postcode', lookup: 'zip' },
  { iso: 'ZA', name: 'South Africa', dial: '27', phoneLen: [9, 9], postalLen: [4, 4], postalLabel: 'Postal code', lookup: 'zip' },
  { iso: 'JP', name: 'Japan', dial: '81', phoneLen: [10, 11], postalLen: [7, 8], postalLabel: 'Postal code', lookup: 'zip' },
  { iso: 'CN', name: 'China', dial: '86', phoneLen: [11, 11], postalLen: [6, 6], postalLabel: 'Postal code', lookup: 'manual' },
  { iso: 'HK', name: 'Hong Kong', dial: '852', phoneLen: [8, 8], postalLen: [0, 10], postalLabel: 'Postal code', lookup: 'manual' },
  { iso: 'PH', name: 'Philippines', dial: '63', phoneLen: [10, 10], postalLen: [4, 4], postalLabel: 'ZIP code', lookup: 'manual' },
  { iso: 'TH', name: 'Thailand', dial: '66', phoneLen: [9, 9], postalLen: [5, 5], postalLabel: 'Postal code', lookup: 'manual' },
  { iso: 'ID', name: 'Indonesia', dial: '62', phoneLen: [9, 12], postalLen: [5, 5], postalLabel: 'Postcode', lookup: 'manual' },
  { iso: 'IT', name: 'Italy', dial: '39', phoneLen: [9, 10], postalLen: [5, 5], postalLabel: 'CAP', lookup: 'zip' },
  { iso: 'ES', name: 'Spain', dial: '34', phoneLen: [9, 9], postalLen: [5, 5], postalLabel: 'Postcode', lookup: 'zip' },
]

export const DEFAULT_COUNTRY_ISO = 'US'

export function getCountry(iso = DEFAULT_COUNTRY_ISO) {
  const code = String(iso || DEFAULT_COUNTRY_ISO).toUpperCase()
  return COUNTRIES.find((c) => c.iso === code) || COUNTRIES[0]
}

export function countryFlagUrl(iso) {
  return `https://flagcdn.com/w40/${String(iso || 'in').toLowerCase()}.png`
}

export function normalizePhoneForCountry(value = '', iso = DEFAULT_COUNTRY_ISO) {
  const country = getCountry(iso)
  const max = country.phoneLen[1] || 15
  return String(value).replace(/\D/g, '').slice(0, max)
}

export function isValidPhoneForCountry(value = '', iso = DEFAULT_COUNTRY_ISO) {
  const country = getCountry(iso)
  const digits = String(value).replace(/\D/g, '')
  const [min, max] = country.phoneLen
  if (digits.length < min || digits.length > max) return false
  if (country.iso === 'IN') return /^[6-9]\d{9}$/.test(digits)
  return true
}

export function normalizePostalForCountry(value = '', iso = DEFAULT_COUNTRY_ISO) {
  const country = getCountry(iso)
  const max = Math.max(country.postalLen[1] || 12, 12)
  // Keep letters for GB/CA style codes; strip other punctuation
  const cleaned = String(value).toUpperCase().replace(/[^A-Z0-9\s-]/g, '')
  if (country.iso === 'IN' || country.iso === 'US' || country.lookup === 'in') {
    return cleaned.replace(/\D/g, '').slice(0, country.postalLen[1] || 6)
  }
  return cleaned.slice(0, max)
}

export function isPostalComplete(value = '', iso = DEFAULT_COUNTRY_ISO) {
  const country = getCountry(iso)
  const [min, max] = country.postalLen
  if (min === 0) return String(value).trim().length >= 0 // optional — allow empty, user fills city
  const raw = String(value).trim()
  if (country.iso === 'IN') return /^\d{6}$/.test(raw)
  if (country.iso === 'US') return /^\d{5}(-\d{4})?$/.test(raw) || /^\d{5}$/.test(raw)
  const compact = raw.replace(/\s+/g, '')
  return compact.length >= min && compact.length <= max + 2
}

export function formatIntlMobile(dial, mobile) {
  const d = String(dial || '').replace(/\D/g, '')
  const m = String(mobile || '').replace(/\D/g, '')
  if (!m) return ''
  return d ? `+${d} ${m}` : m
}
