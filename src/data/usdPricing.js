/** Live EUR pricing. Catalogue products use Excel `final price (EUR)` when present. */
import { getExcelFinalEur } from './excelEurPrices'

export const EUR_COURIER = 22
export const EUR_FX = 93
/** Orders above this EUR final total are bank transfer / crypto only. */
export const EUR_TRANSFER_CRYPTO_MIN = 500
export const EUR_TRANSFER_CRYPTO_NOTE =
  'Via transfer / crypto only — choose a method at checkout to see our payment details'

/** @deprecated Use EUR_* names */
export const USD_COURIER = EUR_COURIER
/** @deprecated Use EUR_* names */
export const USD_FX = EUR_FX
/** @deprecated Use EUR_* names */
export const USD_TRANSFER_CRYPTO_MIN = EUR_TRANSFER_CRYPTO_MIN
/** @deprecated Use EUR_* names */
export const USD_TRANSFER_CRYPTO_NOTE = EUR_TRANSFER_CRYPTO_NOTE

export function requiresTransferOrCrypto(amountEur) {
  const n = Number(amountEur)
  return Number.isFinite(n) && n > EUR_TRANSFER_CRYPTO_MIN
}

/**
 * EUR UP from catalogue Price (INR).
 * ≥ ₹1000 → (INR × 1.1) / 93
 * < ₹1000 → (INR × 1.5) / 93
 */
export function inrToEurUp(priceInr) {
  const p = Number(priceInr)
  if (!Number.isFinite(p) || p <= 0) return 0
  const raw = p >= 1000 ? (p * 1.1) / EUR_FX : (p * 1.5) / EUR_FX
  return Math.round(raw)
}

/** @deprecated Use inrToEurUp */
export const inrToUsdUp = inrToEurUp

/**
 * Website EUR price shown on product / cart lines.
 * Excel `final price (EUR)` already includes courier, so display that minus €22.
 */
export function listedEurPrice(slug, priceInr) {
  const excel = getExcelFinalEur(slug)
  if (excel != null) return Math.max(0, excel - EUR_COURIER)
  return inrToEurUp(priceInr)
}

export function hasExcelFinalEur(slug) {
  return getExcelFinalEur(slug) != null
}

/** Order total charged to the customer: product EUR (+ qty) + flat courier €22. */
export function finalEurPrice(productEurUp) {
  const n = Number(productEurUp)
  const products = Number.isFinite(n) && n > 0 ? Math.round(n) : 0
  return products + EUR_COURIER
}

/** @deprecated Use finalEurPrice */
export const finalUsdPrice = finalEurPrice

export function formatEur(amountEur) {
  const n = Number(amountEur)
  if (!Number.isFinite(n)) return `€${amountEur}`
  return `€${Math.round(n).toLocaleString('en-IE')}`
}

/** @deprecated Use formatEur */
export const formatUsd = formatEur
