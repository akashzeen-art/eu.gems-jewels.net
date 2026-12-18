import { useEffect, useMemo, useRef, useState } from 'react'
import { useCurrency } from '../context/CurrencyContext'
import {
  COUNTRIES,
  DEFAULT_COUNTRY_ISO,
  countryFlagUrl,
  formatIntlMobile,
  getCountry,
  isValidPhoneForCountry,
  normalizePhoneForCountry,
} from '../data/countries'
import {
  CRYPTO_PAYMENT_DETAILS,
  PAY_METHOD_CRYPTO,
  PAY_METHOD_TRANSFER,
  TRANSFER_PAYMENT_DETAILS,
} from '../data/transferPayment'
import {
  EUR_COURIER,
  EUR_TRANSFER_CRYPTO_NOTE,
  finalEurPrice,
  formatEur,
  inrToEurUp,
  requiresTransferOrCrypto,
} from '../data/usdPricing'

function saveLocalOrder(order) {
  try {
    const raw = localStorage.getItem('rudra-tattva-orders')
    const list = raw ? JSON.parse(raw) : []
    const next = Array.isArray(list) ? list : []
    next.unshift(order)
    localStorage.setItem('rudra-tattva-orders', JSON.stringify(next.slice(0, 50)))
  } catch {
    /* ignore */
  }
}

function digitsOnly(value = '') {
  return String(value || '').replace(/\D/g, '')
}

function formatCardInput(value = '') {
  const digits = digitsOnly(value).slice(0, 19)
  return digits.replace(/(\d{4})(?=\d)/g, '$1 ').trim()
}

/**
 * Local order only — save product total + thank-you. No payment gateway / Easebuzz.
 *
 * Pass either:
 * - amountEur: precomputed product EUR UP (cart: sum of lines)
 * - productAmount: catalogue INR (Buy Now on PDP) → converted with EUR UP formula
 *
 * Confirm step shows final price = product EUR UP + courier (€22).
 * Over €500 → choose Via transfer / Via crypto, show our details, card number, Pay.
 */
export default function BuyNowModal({
  open,
  productName = '',
  productAmount = 0,
  amountEur = null,
  /** @deprecated Use amountEur */
  amountUsd = null,
  initialMobile = '',
  shipping = null,
  onClose,
  onComplete,
}) {
  const { currency } = useCurrency()
  // mobile | confirm | payMethod | payDetails | done
  const [step, setStep] = useState('mobile')
  const [countryIso, setCountryIso] = useState(DEFAULT_COUNTRY_ISO)
  const [mobile, setMobile] = useState('')
  const [savedMobile, setSavedMobile] = useState('')
  const [savedDial, setSavedDial] = useState('')
  const [payMethod, setPayMethod] = useState('')
  const [cardNumber, setCardNumber] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const orderSavedRef = useRef(false)

  const country = useMemo(() => getCountry(countryIso), [countryIso])

  const productEur = useMemo(() => {
    const preset = amountEur ?? amountUsd
    if (preset != null && Number.isFinite(Number(preset))) {
      return Math.max(0, Math.round(Number(preset)))
    }
    return inrToEurUp(productAmount)
  }, [amountEur, amountUsd, productAmount])

  const finalAmount = useMemo(() => finalEurPrice(productEur), [productEur])
  const needsTransferOrCrypto = requiresTransferOrCrypto(finalAmount)

  const payDetails = payMethod === PAY_METHOD_CRYPTO
    ? CRYPTO_PAYMENT_DETAILS
    : TRANSFER_PAYMENT_DETAILS

  useEffect(() => {
    if (!open) {
      orderSavedRef.current = false
      return undefined
    }
    if (orderSavedRef.current || step === 'done') return undefined

    const iso = shipping?.countryIso || DEFAULT_COUNTRY_ISO
    const seedMobile = normalizePhoneForCountry(
      initialMobile || shipping?.mobile || '',
      iso,
    )
    setCountryIso(iso)
    setMobile(seedMobile)
    setSavedMobile('')
    setSavedDial('')
    setPayMethod('')
    setCardNumber('')
    setError('')
    setLoading(false)
    setStep(isValidPhoneForCountry(seedMobile, iso) ? 'confirm' : 'mobile')
    return undefined
    // eslint-disable-next-line react-hooks/exhaustive-deps -- don't reset while thank-you is showing
  }, [open, productAmount, amountEur, amountUsd, initialMobile, shipping])

  useEffect(() => {
    if (!open) return undefined
    const onKey = (e) => {
      if (e.key === 'Escape' && !loading && step !== 'done') onClose?.()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, loading, step, onClose])

  if (!open) return null

  const displayDial = shipping?.dialCode || country.dial
  const canConfirm = isValidPhoneForCountry(mobile, countryIso) && finalAmount >= 1
  const cardDigits = digitsOnly(cardNumber)
  const canPay = cardDigits.length >= 12 && cardDigits.length <= 19

  const submitMobile = (e) => {
    e.preventDefault()
    const msisdn = normalizePhoneForCountry(mobile, countryIso)
    if (!isValidPhoneForCountry(msisdn, countryIso)) {
      setError(`Enter a valid mobile number for ${country.name}`)
      return
    }
    setMobile(msisdn)
    setError('')
    setStep('confirm')
  }

  const goToPaymentOrSave = (e) => {
    e.preventDefault()
    if (!canConfirm) {
      setError('Enter a valid mobile and amount')
      return
    }
    setError('')
    if (needsTransferOrCrypto) {
      setStep('payMethod')
      return
    }
    finalizeOrder({ method: 'standard', card: '' })
  }

  const choosePayMethod = (method) => {
    setPayMethod(method)
    setCardNumber('')
    setError('')
    setStep('payDetails')
  }

  const submitPay = (e) => {
    e.preventDefault()
    if (!canPay) {
      setError('Enter a valid card number (12–19 digits)')
      return
    }
    finalizeOrder({ method: payMethod || PAY_METHOD_TRANSFER, card: cardDigits })
  }

  const finalizeOrder = ({ method, card }) => {
    setLoading(true)
    setError('')
    const msisdn = normalizePhoneForCountry(mobile, countryIso)
    const order = {
      id: `ORD-${Date.now()}`,
      createdAt: new Date().toISOString(),
      mobile: msisdn,
      dialCode: displayDial,
      countryIso: country.iso,
      countryName: shipping?.countryName || country.name,
      productName: productName || 'Order',
      amount: finalAmount,
      productEur,
      productUsd: productEur,
      courierEur: EUR_COURIER,
      courierUsd: EUR_COURIER,
      currency: 'EUR',
      displayCurrency: currency,
      displayAmount: formatEur(finalAmount),
      shipping: shipping || null,
      payMethod: method || 'standard',
      cardLast4: card ? card.slice(-4) : '',
      status: method === 'standard' ? 'saved' : 'payment_submitted',
    }
    saveLocalOrder(order)
    orderSavedRef.current = true
    setSavedMobile(msisdn)
    setSavedDial(displayDial)
    setLoading(false)
    setStep('done')
    onComplete?.(order)
  }

  const titleForStep = () => {
    if (step === 'mobile') return 'Enter mobile number'
    if (step === 'confirm') return 'Confirm order'
    if (step === 'payMethod') return 'Choose payment method'
    if (step === 'payDetails') {
      return payMethod === PAY_METHOD_CRYPTO ? 'Pay via crypto' : 'Pay via transfer'
    }
    return 'Thank you for purchasing'
  }

  return (
    <div
      className="bn-modal-overlay"
      role="presentation"
      onClick={() => !loading && step !== 'done' && onClose?.()}
    >
      <div
        className="bn-modal bn-modal--shipping"
        role="dialog"
        aria-modal="true"
        aria-labelledby="bn-modal-title"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          className="bn-modal-close"
          aria-label="Close"
          disabled={loading}
          onClick={onClose}
        >
          <i className="fa-solid fa-xmark" />
        </button>

        <h2 id="bn-modal-title" className="bn-modal-title">
          {titleForStep()}
        </h2>
        {productName && step !== 'done' ? <p className="bn-modal-sub">{productName}</p> : null}

        {step === 'mobile' && (
          <form className="bn-modal-form" onSubmit={submitMobile}>
            <label className="bn-field" htmlFor="bn-mobile">
              Mobile number
              <div className="bn-mobile-row">
                <div className="bn-prefix bn-prefix--dial bn-prefix--select">
                  <img src={countryFlagUrl(country.iso)} alt="" width={18} height={12} />
                  <select
                    id="bn-country"
                    className="bn-dial-select"
                    value={country.iso}
                    aria-label="Country code"
                    onChange={(e) => {
                      const next = getCountry(e.target.value)
                      setCountryIso(next.iso)
                      setMobile((prev) => normalizePhoneForCountry(prev, next.iso))
                      if (error) setError('')
                    }}
                    disabled={loading}
                  >
                    {COUNTRIES.map((c) => (
                      <option key={c.iso} value={c.iso}>
                        {c.name} (+{c.dial})
                      </option>
                    ))}
                  </select>
                </div>
                <input
                  id="bn-mobile"
                  type="tel"
                  inputMode="numeric"
                  autoComplete="tel-national"
                  placeholder={`${country.phoneLen[0]}-digit number`}
                  value={mobile}
                  onChange={(e) => {
                    setMobile(normalizePhoneForCountry(e.target.value, countryIso))
                    if (error) setError('')
                  }}
                  disabled={loading}
                  autoFocus
                />
              </div>
            </label>
            {error ? <p className="bn-error">{error}</p> : null}
            <button type="submit" className="pd-btn pd-btn-solid bn-submit" disabled={loading}>
              Continue
            </button>
          </form>
        )}

        {step === 'confirm' && (
          <form className="bn-plans" onSubmit={goToPaymentOrSave}>
            <div className="bn-meta">
              <p><span>Mobile</span> {formatIntlMobile(displayDial, mobile)}</p>
              {shipping?.countryName || country.name ? (
                <p><span>Country</span> {shipping?.countryName || country.name}</p>
              ) : null}
              <p><span>Items</span> {formatEur(productEur)}</p>
              <p><span>Courier</span> {formatEur(EUR_COURIER)}</p>
              <p><span>Final price</span> {formatEur(finalAmount)}</p>
              {needsTransferOrCrypto ? (
                <p className="bn-pay-note">{EUR_TRANSFER_CRYPTO_NOTE}</p>
              ) : null}
              {shipping?.fullName ? <p><span>Ship to</span> {shipping.fullName}</p> : null}
              {shipping?.address ? (
                <p>
                  <span>Address</span>{' '}
                  {shipping.address}
                  {shipping.city ? `, ${shipping.city}` : ''}
                  {shipping.state ? `, ${shipping.state}` : ''}
                  {shipping.pincode ? ` — ${shipping.pincode}` : ''}
                </p>
              ) : null}
            </div>

            {error ? <p className="bn-error">{error}</p> : null}

            <button
              type="submit"
              className="pd-btn pd-btn-solid bn-submit"
              disabled={loading || !canConfirm}
            >
              {loading
                ? 'Saving…'
                : needsTransferOrCrypto
                  ? `Continue to pay ${formatEur(finalAmount)}`
                  : `Confirm ${formatEur(finalAmount)}`}
            </button>
            <button
              type="button"
              className="pd-btn pd-btn-outline bn-submit"
              disabled={loading}
              onClick={() => setStep('mobile')}
            >
              Change number
            </button>
          </form>
        )}

        {step === 'payMethod' && (
          <div className="bn-plans">
            <p className="bn-hint bn-hint--ok">
              Orders over €500 are paid via transfer or crypto only. Final amount:{' '}
              <strong>{formatEur(finalAmount)}</strong>
            </p>
            <div className="bn-plan-list">
              <button
                type="button"
                className="bn-plan-card"
                disabled={loading}
                onClick={() => choosePayMethod(PAY_METHOD_TRANSFER)}
              >
                <span>
                  <strong>Via transfer</strong>
                  <em>Bank / wire — our account details next</em>
                </span>
                <i className="fa-solid fa-building-columns" aria-hidden />
              </button>
              <button
                type="button"
                className="bn-plan-card"
                disabled={loading}
                onClick={() => choosePayMethod(PAY_METHOD_CRYPTO)}
              >
                <span>
                  <strong>Via crypto</strong>
                  <em>USDT wallet — our address next</em>
                </span>
                <i className="fa-brands fa-bitcoin" aria-hidden />
              </button>
            </div>
            <button
              type="button"
              className="pd-btn pd-btn-outline bn-submit"
              disabled={loading}
              onClick={() => setStep('confirm')}
            >
              Back
            </button>
          </div>
        )}

        {step === 'payDetails' && (
          <form className="bn-modal-form" onSubmit={submitPay}>
            <button
              type="button"
              className="bn-back-link"
              disabled={loading}
              onClick={() => {
                setCardNumber('')
                setError('')
                setStep('payMethod')
              }}
            >
              <i className="fa-solid fa-arrow-left" aria-hidden />
              Back — change payment method
            </button>
            <div className="bn-pay-details">
              <p className="bn-pay-details-title">{payDetails.title}</p>
              {payMethod === PAY_METHOD_CRYPTO ? (
                <dl className="bn-pay-dl">
                  <div><dt>Network</dt><dd>{CRYPTO_PAYMENT_DETAILS.network}</dd></div>
                  <div><dt>Address</dt><dd className="bn-pay-mono">{CRYPTO_PAYMENT_DETAILS.address}</dd></div>
                  <div><dt>Amount</dt><dd>{formatEur(finalAmount)}</dd></div>
                </dl>
              ) : (
                <dl className="bn-pay-dl">
                  <div><dt>Beneficiary</dt><dd>{TRANSFER_PAYMENT_DETAILS.beneficiary}</dd></div>
                  <div><dt>Bank</dt><dd>{TRANSFER_PAYMENT_DETAILS.bankName}</dd></div>
                  <div><dt>Account name</dt><dd>{TRANSFER_PAYMENT_DETAILS.accountName}</dd></div>
                  <div><dt>Account no.</dt><dd className="bn-pay-mono">{TRANSFER_PAYMENT_DETAILS.accountNumber}</dd></div>
                  <div><dt>IFSC</dt><dd className="bn-pay-mono">{TRANSFER_PAYMENT_DETAILS.ifsc}</dd></div>
                  <div><dt>SWIFT</dt><dd className="bn-pay-mono">{TRANSFER_PAYMENT_DETAILS.swift}</dd></div>
                  <div><dt>Type</dt><dd>{TRANSFER_PAYMENT_DETAILS.accountType}</dd></div>
                  <div><dt>Amount</dt><dd>{formatEur(finalAmount)}</dd></div>
                </dl>
              )}
              <p className="bn-hint">{payDetails.note}</p>
            </div>

            <label className="bn-field" htmlFor="bn-card">
              Card number
              <input
                id="bn-card"
                className="bn-input"
                type="text"
                inputMode="numeric"
                autoComplete="cc-number"
                placeholder="Enter card number"
                value={cardNumber}
                onChange={(e) => {
                  setCardNumber(formatCardInput(e.target.value))
                  if (error) setError('')
                }}
                disabled={loading}
                autoFocus
              />
            </label>

            {error ? <p className="bn-error">{error}</p> : null}

            <button
              type="submit"
              className="pd-btn pd-btn-solid bn-submit"
              disabled={loading || !canPay}
            >
              {loading ? 'Submitting…' : `Pay ${formatEur(finalAmount)}`}
            </button>
            <button
              type="button"
              className="pd-btn pd-btn-outline bn-submit"
              disabled={loading}
              onClick={() => {
                setCardNumber('')
                setError('')
                setStep('payMethod')
              }}
            >
              Back
            </button>
          </form>
        )}

        {step === 'done' && (
          <div className="bn-done">
            <p className="bn-done-msg">
              Thank you for purchasing. Your order is saved with us — we will contact you on{' '}
              <strong>{formatIntlMobile(savedDial || displayDial, savedMobile || mobile)}</strong> shortly.
            </p>
            {finalAmount > 0 ? (
              <p className="bn-modal-sub">Order total: {formatEur(finalAmount)}</p>
            ) : null}
            {needsTransferOrCrypto ? (
              <p className="bn-pay-note">
                {payMethod === PAY_METHOD_CRYPTO ? 'Paid via crypto' : 'Paid via transfer'}
                {cardDigits ? ` · card ending ${cardDigits.slice(-4)}` : ''}
              </p>
            ) : null}
            <button type="button" className="pd-btn pd-btn-solid bn-submit" onClick={onClose}>
              Done
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
