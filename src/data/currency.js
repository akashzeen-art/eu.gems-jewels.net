import { formatEur, inrToEurUp } from './usdPricing'

/** Storefront displays EUR UP converted from INR catalogue amounts. */
export const CURRENCIES = {
  EUR: {
    code: 'EUR',
    label: 'EUR',
    menuLabel: 'EUR',
    symbol: '€',
    flag: 'https://gems.b-cdn.net/india.svg',
    flagAlt: 'EUR',
  },
  INR: {
    code: 'INR',
    label: 'INR',
    menuLabel: 'India INR',
    symbol: '₹',
    flag: 'https://gems.b-cdn.net/india.svg',
    flagAlt: 'India',
  },
}

export const CURRENCY_OPTIONS = [CURRENCIES.EUR]

export function normalizeCurrency() {
  return 'EUR'
}

/** Convert catalogue INR → display EUR UP. */
export function convertFromInr(amountInr) {
  return inrToEurUp(amountInr)
}

/** Format a catalogue INR amount as EUR UP (e.g. €60). */
export function formatMoney(amountInr) {
  return formatEur(inrToEurUp(amountInr))
}
