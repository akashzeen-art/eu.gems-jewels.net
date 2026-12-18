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
import { ON_DEMAND_NOTE } from '../data/onDemand'
import { formatHistoryDate, readLastOnDemandRequest, readOnDemandRequests } from '../data/orderHistory'
import { readShippingAddress, saveShippingAddress } from '../data/shippingAddress'
import { formatEur } from '../data/usdPricing'

function saveOnDemandRequest(entry) {
  try {
    const raw = localStorage.getItem('rudra-tattva-ondemand')
    const list = raw ? JSON.parse(raw) : []
    const next = Array.isArray(list) ? list : []
    next.unshift(entry)
    localStorage.setItem('rudra-tattva-ondemand', JSON.stringify(next.slice(0, 50)))
  } catch {
    /* ignore */
  }
}

/**
 * High-price / on-demand products: collect details — no payment checkout.
 * Postal / ZIP lookup fills city & state from the selected country.
 */
export default function OnDemandRequestModal({
  open,
  productName = '',
  amountEur = 0,
  /** @deprecated Use amountEur */
  amountUsd = 0,
  onClose,
  onComplete,
}) {
  const listedAmount = Number(amountEur) || Number(amountUsd) || 0
  const [step, setStep] = useState('form') // form | done
  const [fullName, setFullName] = useState('')
  const [countryIso, setCountryIso] = useState(DEFAULT_COUNTRY_ISO)
  const [mobile, setMobile] = useState('')
  const [pincode, setPincode] = useState('')
  const [city, setCity] = useState('')
  const [state, setState] = useState('')
  const [address, setAddress] = useState('')
  const [pinStatus, setPinStatus] = useState('') // '', looking, ok, fail, manual
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [pastRequests, setPastRequests] = useState([])
  const pinReqId = useRef(0)

  const country = useMemo(() => getCountry(countryIso), [countryIso])
  const autoLookup = country.lookup !== 'manual'
  const cityStateEditable = !autoLookup || pinStatus === 'fail' || pinStatus === 'manual'

  useEffect(() => {
    if (!open) return undefined
    const prev = readLastOnDemandRequest()
    const saved = readShippingAddress()
    const seed = prev || saved || null
    const iso = seed?.countryIso || DEFAULT_COUNTRY_ISO
    setStep('form')
    setFullName(seed?.fullName || '')
    setCountryIso(iso)
    setMobile(seed?.mobile || '')
    setPincode(seed?.pincode || '')
    setCity(seed?.city || '')
    setState(seed?.state || '')
    setAddress(seed?.address || '')
    setPinStatus(
      seed?.city && seed?.state
        ? 'ok'
        : (getCountry(iso).lookup === 'manual' ? 'manual' : ''),
    )
    setError('')
    setLoading(false)
    setPastRequests(readOnDemandRequests().slice(0, 5))
    pinReqId.current += 1
    return undefined
  }, [open, productName])

  useEffect(() => {
    if (!open) return undefined
    const onKey = (e) => {
      if (e.key === 'Escape' && !loading && step !== 'done') onClose?.()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, loading, step, onClose])

  useEffect(() => {
    if (!open || step !== 'form') return undefined
    if (!autoLookup) {
      setPinStatus('manual')
      return undefined
    }

    if (!isPostalComplete(pincode, country.iso)) {
      if (String(pincode).trim().length === 0) setPinStatus('')
      return undefined
    }

    const reqId = ++pinReqId.current
    setPinStatus('looking')
    const timer = window.setTimeout(async () => {
      try {
        const place = await lookupPincode(pincode, country.iso)
        if (pinReqId.current !== reqId) return
        setCity(place.city)
        setState(place.state)
        setPinStatus('ok')
        setError('')
      } catch (err) {
        if (pinReqId.current !== reqId) return
        setCity('')
        setState('')
        setPinStatus(err.code === 'MANUAL' ? 'manual' : 'fail')
        if (err.code !== 'MANUAL') {
          setError(err.message || 'Invalid postal code — enter city & state manually')
        }
      }
    }, 350)

    return () => window.clearTimeout(timer)
  }, [pincode, countryIso, open, step, autoLookup, country.iso])

  if (!open) return null

  const changeCountry = (iso) => {
    const next = getCountry(iso)
    pinReqId.current += 1
    setCountryIso(next.iso)
    setMobile((prev) => normalizePhoneForCountry(prev, next.iso))
    setPincode('')
    setCity('')
    setState('')
    setPinStatus(next.lookup === 'manual' ? 'manual' : '')
    setError('')
  }

  const submit = (e) => {
    e.preventDefault()
    const name = fullName.trim()
    const phone = normalizePhoneForCountry(mobile, countryIso)
    const pin = normalizePostalForCountry(pincode, countryIso)
    const cityVal = city.trim()
    const stateVal = state.trim()
    const addr = address.trim()

    if (name.length < 2) {
      setError('Enter your full name')
      return
    }
    if (!isValidPhoneForCountry(phone, countryIso)) {
      setError(`Enter a valid mobile number for ${country.name}`)
      return
    }
    if (country.postalLen[0] > 0 && !isPostalComplete(pin, country.iso)) {
      setError(`Enter a valid ${country.postalLabel.toLowerCase()}`)
      return
    }
    if (!cityVal || !stateVal) {
      if (pinStatus === 'looking') {
        setError('Looking up city and state…')
        return
      }
      setError(autoLookup
        ? `Enter a valid ${country.postalLabel.toLowerCase()} or fill city and state`
        : 'Enter city and state')
      return
    }
    if (addr.length < 8) {
      setError('Enter a complete delivery address')
      return
    }

    setLoading(true)
    setError('')
    const entry = {
      id: `OD-${Date.now()}`,
      createdAt: new Date().toISOString(),
      productName: productName || 'On-demand request',
      amountEur: listedAmount,
      amountUsd: listedAmount,
      fullName: name,
      countryIso: country.iso,
      countryName: country.name,
      dialCode: country.dial,
      mobile: phone,
      pincode: pin,
      city: cityVal,
      state: stateVal,
      address: addr,
      status: 'requested',
    }
    saveOnDemandRequest(entry)
    saveShippingAddress({
      fullName: name,
      countryIso: country.iso,
      dialCode: country.dial,
      countryName: country.name,
      mobile: phone,
      pincode: pin,
      city: cityVal,
      state: stateVal,
      address: addr,
    })
    setLoading(false)
    setStep('done')
    onComplete?.(entry)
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
        aria-labelledby="od-modal-title"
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

        <h2 id="od-modal-title" className="bn-modal-title">
          {step === 'done' ? 'Request received' : 'On demand request'}
        </h2>
        {productName && step !== 'done' ? (
          <p className="bn-modal-sub">{productName}</p>
        ) : null}
        {step !== 'done' && listedAmount > 0 ? (
          <p className="bn-modal-sub">Listed at {formatEur(listedAmount)}</p>
        ) : null}

        {step === 'form' && (
          <form className="bn-modal-form" onSubmit={submit}>
            <p className="bn-hint bn-hint--ok od-note">{ON_DEMAND_NOTE}</p>

            {pastRequests.length > 0 ? (
              <div className="od-history">
                <p className="od-history-title">Your previous requests</p>
                <ul className="od-history-list">
                  {pastRequests.map((r) => (
                    <li key={r.id}>
                      <button
                        type="button"
                        className="od-history-item"
                        disabled={loading}
                        onClick={() => {
                          const iso = r.countryIso || DEFAULT_COUNTRY_ISO
                          pinReqId.current += 1
                          setFullName(r.fullName || '')
                          setCountryIso(iso)
                          setMobile(r.mobile || '')
                          setPincode(r.pincode || '')
                          setCity(r.city || '')
                          setState(r.state || '')
                          setAddress(r.address || '')
                          setPinStatus(r.city && r.state ? 'ok' : (getCountry(iso).lookup === 'manual' ? 'manual' : ''))
                          setError('')
                        }}
                      >
                        <strong>{r.productName || 'On-demand request'}</strong>
                        <span>
                          {formatHistoryDate(r.createdAt)}
                          {r.city ? ` · ${r.city}` : ''}
                        </span>
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}

            <label className="bn-field" htmlFor="od-name">
              Full name
              <input
                id="od-name"
                className="bn-input"
                type="text"
                autoComplete="name"
                value={fullName}
                onChange={(e) => {
                  setFullName(e.target.value)
                  if (error) setError('')
                }}
                disabled={loading}
                autoFocus
              />
            </label>

            <label className="bn-field" htmlFor="od-mobile">
              Mobile number
              <div className="bn-mobile-row">
                <div className="bn-prefix bn-prefix--dial bn-prefix--select">
                  <img src={countryFlagUrl(country.iso)} alt="" width={18} height={12} />
                  <select
                    id="od-country"
                    className="bn-dial-select"
                    value={country.iso}
                    aria-label="Country code"
                    onChange={(e) => changeCountry(e.target.value)}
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
                  id="od-mobile"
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
                />
              </div>
            </label>

            <label className="bn-field" htmlFor="od-pincode">
              {country.postalLabel}
              <input
                id="od-pincode"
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
                value={pincode}
                onChange={(e) => {
                  setPincode(normalizePostalForCountry(e.target.value, country.iso))
                  if (error) setError('')
                }}
                disabled={loading}
              />
              {pinStatus === 'looking' ? (
                <span className="bn-hint">Finding city &amp; state…</span>
              ) : null}
              {pinStatus === 'ok' && city ? (
                <span className="bn-hint bn-hint--ok">{city}, {state}</span>
              ) : null}
              {pinStatus === 'manual' ? (
                <span className="bn-hint">Enter city and state for {country.name}</span>
              ) : null}
              {pinStatus === 'fail' ? (
                <span className="bn-hint">Lookup failed — enter city and state below</span>
              ) : null}
            </label>

            <div className="bn-field-row">
              <label className="bn-field" htmlFor="od-city">
                City
                <input
                  id="od-city"
                  className="bn-input"
                  type="text"
                  autoComplete="address-level2"
                  value={city}
                  readOnly={!cityStateEditable}
                  placeholder={autoLookup ? 'Auto from postal code' : 'City'}
                  onChange={(e) => cityStateEditable && setCity(e.target.value)}
                  disabled={loading}
                />
              </label>
              <label className="bn-field" htmlFor="od-state">
                State / Region
                <input
                  id="od-state"
                  className="bn-input"
                  type="text"
                  autoComplete="address-level1"
                  value={state}
                  readOnly={!cityStateEditable}
                  placeholder={autoLookup ? 'Auto from postal code' : 'State / region'}
                  onChange={(e) => cityStateEditable && setState(e.target.value)}
                  disabled={loading}
                />
              </label>
            </div>

            <label className="bn-field" htmlFor="od-address">
              Delivery address
              <textarea
                id="od-address"
                className="bn-textarea"
                rows={3}
                autoComplete="street-address"
                placeholder="House / flat, street, landmark"
                value={address}
                onChange={(e) => {
                  setAddress(e.target.value)
                  if (error) setError('')
                }}
                disabled={loading}
              />
            </label>

            {error ? <p className="bn-error">{error}</p> : null}

            <button type="submit" className="pd-btn pd-btn-solid bn-submit" disabled={loading}>
              {loading ? 'Submitting…' : 'Submit request'}
            </button>
          </form>
        )}

        {step === 'done' && (
          <div className="bn-done">
            <p className="bn-done-msg">
              Thank you. Your on-demand request is saved. We will prepare the item and deliver it to
              your address shortly.
            </p>
            <button type="button" className="pd-btn pd-btn-solid bn-submit" onClick={onClose}>
              Done
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
