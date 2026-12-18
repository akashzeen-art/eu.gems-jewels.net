import { createContext, useContext, useMemo } from 'react'
import { CURRENCIES, convertFromInr, formatMoney } from '../data/currency'
import { formatEur, inrToEurUp } from '../data/usdPricing'

const CurrencyContext = createContext(null)

export function CurrencyProvider({ children }) {
  const value = useMemo(() => ({
    currency: 'EUR',
    meta: CURRENCIES.EUR,
    setCurrency: () => {},
    toggleCurrency: () => {},
    /** Catalogue INR → "€60" style EUR UP */
    formatPrice: (amountInr) => formatMoney(amountInr),
    convert: (amountInr) => convertFromInr(amountInr),
    inrToEurUp,
    formatEur,
    /** @deprecated Use inrToEurUp / formatEur */
    inrToUsdUp: inrToEurUp,
    formatUsd: formatEur,
  }), [])

  return (
    <CurrencyContext.Provider value={value}>
      {children}
    </CurrencyContext.Provider>
  )
}

export function useCurrency() {
  const ctx = useContext(CurrencyContext)
  if (!ctx) {
    throw new Error('useCurrency must be used within CurrencyProvider')
  }
  return ctx
}
