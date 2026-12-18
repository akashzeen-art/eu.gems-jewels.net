import { useEffect, useMemo, useRef, useState } from 'react'
import { lookupPincode } from '../api/pincodeLookup'
import {
  COUNTRIES,
  DEFAULT_COUNTRY_ISO,
  countryFlagUrl,
  getCountry,
  isPostalComplete,
  isValidPhoneForCountry,
  normalizePhoneForCountry,
  normalizePostalForCountry,
} from '../data/countries'
import { readShippingAddress, saveShippingAddress } from '../data/shippingAddress'

const EMPTY = {
  fullName: '',
  countryIso: DEFAULT_COUNTRY_ISO,
  dialCode: getCountry(DEFAULT_COUNTRY_ISO).dial,
  mobile: '',
  pincode: '',
  city: '',
  state: '',
  address: '',
}

export default function ShippingDetailsModal({
  open,
  title = 'Shipping details',
  subtitle = '',
  onClose,
  onContinue,
}) {
  const [form, setForm] = useState(EMPTY)
  const [error, setError] = useState('')
  const [pinStatus, setPinStatus] = useState('') // '', looking, ok, fail, manual
  const [submitting, setSubmitting] = useState(false)
  const pinReqId = useRef(0)

  const country = useMemo(() => getCountry(form.countryIso), [form.countryIso])
  const autoLookup = country.lookup !== 'manual'
  const cityStateEditable = !autoLookup || pinStatus === 'fail' || pinStatus === 'manual'

  useEffect(() => {
    if (!open) return
    const saved = readShippingAddress()
    setForm(saved ? { ...EMPTY, ...saved } : EMPTY)
    setError('')
    setPinStatus(saved?.city && saved?.state ? 'ok' : '')
    setSubmitting(false)
  }, [open])

  useEffect(() => {
    if (!open) return undefined
    const onKey = (e) => {
      if (e.key === 'Escape' && !submitting) onClose?.()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, submitting, onClose])

  useEffect(() => {
    if (!open) return undefined
    if (!autoLookup) {
      setPinStatus('manual')
      return undefined
    }

    const pin = form.pincode
    if (!isPostalComplete(pin, country.iso)) {
      if (String(pin).trim().length === 0) setPinStatus('')
      return undefined
    }

    const reqId = ++pinReqId.current
    setPinStatus('looking')
    const timer = window.setTimeout(async () => {
      try {
        const place = await lookupPincode(pin, country.iso)
        if (pinReqId.current !== reqId) return
        setForm((prev) => ({
          ...prev,
          city: place.city,
          state: place.state,
        }))
        setPinStatus('ok')
        setError('')
      } catch (err) {
        if (pinReqId.current !== reqId) return
        setForm((prev) => ({ ...prev, city: '', state: '' }))
        setPinStatus(err.code === 'MANUAL' ? 'manual' : 'fail')
        if (err.code !== 'MANUAL') {
          setError(err.message || 'Invalid postal code — enter city & state manually')
        }
      }
    }, 350)

    return () => window.clearTimeout(timer)
  }, [form.pincode, form.countryIso, open, autoLookup, country.iso])

  if (!open) return null

  const setField = (key, value) => {
    setForm((prev) => ({ ...prev, [key]: value }))
    if (error) setError('')
  }

  const setCountryIso = (iso) => {
    const next = getCountry(iso)
    pinReqId.current += 1
    setForm((prev) => ({
      ...prev,
      countryIso: next.iso,
      dialCode: next.dial,
      mobile: normalizePhoneForCountry(prev.mobile, next.iso),
      pincode: '',
      city: '',
      state: '',
    }))
    setPinStatus(next.lookup === 'manual' ? 'manual' : '')
    setError('')
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    const fullName = form.fullName.trim()
    const mobile = normalizePhoneForCountry(form.mobile, country.iso)
    const pincode = normalizePostalForCountry(form.pincode, country.iso)
    const city = form.city.trim()
    const state = form.state.trim()
    const address = form.address.trim()

    if (fullName.length < 2) {
      setError('Enter your full name')
      return
    }
    if (!isValidPhoneForCountry(mobile, country.iso)) {
      setError(`Enter a valid mobile number for ${country.name}`)
      return
    }
    if (country.postalLen[0] > 0 && !isPostalComplete(pincode, country.iso)) {
      setError(`Enter a valid ${country.postalLabel.toLowerCase()}`)
      return
    }
    if (!city || !state) {
      if (pinStatus === 'looking') {
        setError('Looking up city and state…')
        return
      }
      setError(autoLookup
        ? `Enter a valid ${country.postalLabel.toLowerCase()} or fill city and state`
        : 'Enter city and state')
      return
    }
    if (address.length < 8) {
      setError('Enter a complete shipping address')
      return
    }

    const shipping = saveShippingAddress({
      fullName,
      countryIso: country.iso,
      dialCode: country.dial,
      mobile,
      pincode,
      city,
      state,
      address,
    })
    setSubmitting(true)
    onContinue?.(shipping)
  }

  return (
    <div className="bn-modal-overlay" role="presentation" onClick={() => !submitting && onClose?.()}>
      <div
        className="bn-modal bn-modal--shipping"
        role="dialog"
        aria-modal="true"
        aria-labelledby="ship-modal-title"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          className="bn-modal-close"
          aria-label="Close"
          disabled={submitting}
          onClick={onClose}
        >
          <i className="fa-solid fa-xmark" />
        </button>

        <h2 id="ship-modal-title" className="bn-modal-title">{title}</h2>
        {subtitle ? <p className="bn-modal-sub">{subtitle}</p> : (
          <p className="bn-modal-sub">Required before payment</p>
        )}

        <form className="bn-modal-form" onSubmit={handleSubmit}>
          <label className="bn-field" htmlFor="ship-name">
            Full name
            <input
              id="ship-name"
              className="bn-input"
              type="text"
              autoComplete="name"
              placeholder="Name on package"
              value={form.fullName}
              onChange={(e) => setField('fullName', e.target.value)}
              disabled={submitting}
              autoFocus
            />
          </label>

          <label className="bn-field" htmlFor="ship-mobile">
            Mobile number
            <div className="bn-mobile-row">
              <div className="bn-prefix bn-prefix--dial bn-prefix--select">
                <img src={countryFlagUrl(country.iso)} alt="" width={18} height={12} />
                <select
                  id="ship-country"
                  className="bn-dial-select"
                  value={country.iso}
                  aria-label="Country code"
                  onChange={(e) => setCountryIso(e.target.value)}
                  disabled={submitting}
                >
                  {COUNTRIES.map((c) => (
                    <option key={c.iso} value={c.iso}>
                      {c.name} (+{c.dial})
                    </option>
                  ))}
                </select>
              </div>
              <input
                id="ship-mobile"
                type="tel"
                inputMode="numeric"
                autoComplete="tel-national"
                placeholder={`${country.phoneLen[0]}-digit number`}
                value={form.mobile}
                onChange={(e) => setField('mobile', normalizePhoneForCountry(e.target.value, country.iso))}
                disabled={submitting}
              />
            </div>
          </label>

          <label className="bn-field" htmlFor="ship-pincode">
            {country.postalLabel}
            <input
              id="ship-pincode"
              className="bn-input"
              type="text"
              inputMode={country.iso === 'GB' || country.iso === 'CA' ? 'text' : 'numeric'}
              autoComplete="postal-code"
              placeholder={
                country.postalLen[0] === 0
                  ? 'Optional'
                  : country.iso === 'IN'
                    ? '6-digit pincode'
                    : country.postalLabel
              }
              value={form.pincode}
              onChange={(e) => setField('pincode', normalizePostalForCountry(e.target.value, country.iso))}
              disabled={submitting}
            />
            {pinStatus === 'looking' ? (
              <span className="bn-hint">Finding city &amp; state…</span>
            ) : null}
            {pinStatus === 'ok' && form.city ? (
              <span className="bn-hint bn-hint--ok">{form.city}, {form.state}</span>
            ) : null}
            {pinStatus === 'manual' ? (
              <span className="bn-hint">Enter city and state for {country.name}</span>
            ) : null}
            {pinStatus === 'fail' ? (
              <span className="bn-hint">Lookup failed — enter city and state below</span>
            ) : null}
          </label>

          <div className="bn-field-row">
            <label className="bn-field" htmlFor="ship-city">
              City
              <input
                id="ship-city"
                className="bn-input"
                type="text"
                autoComplete="address-level2"
                value={form.city}
                readOnly={!cityStateEditable}
                placeholder={autoLookup ? 'Auto from postal code' : 'City'}
                onChange={(e) => cityStateEditable && setField('city', e.target.value)}
                disabled={submitting}
              />
            </label>
            <label className="bn-field" htmlFor="ship-state">
              State / Region
              <input
                id="ship-state"
                className="bn-input"
                type="text"
                autoComplete="address-level1"
                value={form.state}
                readOnly={!cityStateEditable}
                placeholder={autoLookup ? 'Auto from postal code' : 'State / region'}
                onChange={(e) => cityStateEditable && setField('state', e.target.value)}
                disabled={submitting}
              />
            </label>
          </div>

          <label className="bn-field" htmlFor="ship-address">
            Shipping address
            <textarea
              id="ship-address"
              className="bn-textarea"
              rows={3}
              autoComplete="street-address"
              placeholder="House / flat, street, landmark"
              value={form.address}
              onChange={(e) => setField('address', e.target.value)}
              disabled={submitting}
            />
          </label>

          {error ? <p className="bn-error">{error}</p> : null}

          <button type="submit" className="pd-btn pd-btn-solid bn-submit" disabled={submitting}>
            Continue to payment
          </button>
        </form>
      </div>
    </div>
  )
}
