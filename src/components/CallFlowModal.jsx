import { useEffect, useMemo, useRef, useState } from 'react'
import {
  CALL_PORTAL_ID,
  DEFAULT_CALL_DATA_PORTAL_ID,
  SUBSCRIPTION_PORTAL_ID,
  formatSecs,
  isValidMobile,
  normalizeMobile,
} from '../api/astroConfig'
import {
  checkUserStatus,
  fetchCallBalance,
  fetchCallPortalPricing,
  filterSubscriptionPacks,
  hasRemainingTalkTime,
  initiateCallPayment,
  needsTalkPackGate,
  readCallMobile,
  resolveCallGate,
  saveCallMobile,
} from '../api/callPaymentApi'
import {
  cancelQueuedCall,
  classifyCallStatus,
  makeKnowlarityCall,
  markPendingMakeCall,
} from '../api/knowlarityApi'
import { updatePanditStatus } from '../api/panditCallApi'
import { startPanditStatusSocket } from '../api/panditStatusSocket'

function formatAmount(amount, currency = 'INR') {
  const n = Number(amount)
  if (!Number.isFinite(n)) return `${currency} ${amount}`
  return `${currency} ${n.toLocaleString('en-IN')}`
}

/**
 * Click-to-call flow: balance → talk packs / dial → queue / live → hangup.
 */
export default function CallFlowModal({ open, pandit, onClose }) {
  // mobile | subscribe | packs (add mins) | dialing | queued | live | ended | error
  const [step, setStep] = useState('mobile')
  const [mobile, setMobile] = useState('')
  const [balance, setBalance] = useState(null)
  const [subscribed, setSubscribed] = useState(false)
  const [packs, setPacks] = useState([])
  const [portalId, setPortalId] = useState(CALL_PORTAL_ID)
  const [clickId, setClickId] = useState('')
  const [currency, setCurrency] = useState('INR')
  const [selectedPack, setSelectedPack] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [callStatus, setCallStatus] = useState('')
  const [callMessage, setCallMessage] = useState('')
  const [showQr, setShowQr] = useState(false)

  const phaseRef = useRef('idle')
  const mobileRef = useRef('')
  const panditPhoneRef = useRef('')
  const cancelledRef = useRef(false)

  const panditPhone = normalizeMobile(pandit?.phone || '')
  const panditName = pandit?.name || 'Panditji'

  useEffect(() => {
    if (!open) return
    cancelledRef.current = false
    phaseRef.current = 'idle'
    setError('')
    setShowQr(false)
    setCallStatus('')
    setCallMessage('')
    setPacks([])
    setSelectedPack('')
    setClickId('')
    setSubscribed(false)
    setPortalId(CALL_PORTAL_ID)
    const stored = readCallMobile()
    setMobile(stored)
    mobileRef.current = stored
    panditPhoneRef.current = panditPhone
    if (stored && isValidMobile(stored)) {
      void runBalanceCheck(stored)
    } else {
      setStep('mobile')
      setLoading(false)
    }
  }, [open, panditPhone, pandit?.id])

  useEffect(() => {
    mobileRef.current = normalizeMobile(mobile)
  }, [mobile])

  useEffect(() => {
    if (!open) return undefined
    const onKey = (e) => {
      if (e.key === 'Escape' && !loading && step !== 'dialing') onClose?.()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, loading, step, onClose])

  const inCallSession = step === 'dialing' || step === 'queued' || step === 'live'

  // Realtime call / QR updates for the active dial session (one socket).
  useEffect(() => {
    if (!open || !inCallSession) return undefined

    const stop = startPanditStatusSocket({
      onCallStatus: ({ mobile: cust, agent, status, message }) => {
        const me = mobileRef.current
        if (me && cust && cust !== me) return
        if (panditPhoneRef.current && agent && agent !== panditPhoneRef.current) return
        const phase = classifyCallStatus(status)
        setCallStatus(status || '')
        if (message) setCallMessage(String(message))
        if (phase === 'queued') {
          phaseRef.current = 'queued'
          setStep('queued')
        } else if (phase === 'live') {
          phaseRef.current = 'live'
          setStep('live')
        } else if (phase === 'ended') {
          phaseRef.current = 'ended'
          setStep('ended')
          void refreshBalance()
        }
      },
      onShowQr: ({ customer }) => {
        const me = mobileRef.current
        if (me && customer && customer !== me) return
        setShowQr(true)
      },
    })

    const onHide = () => {
      if (phaseRef.current === 'queued') {
        void cancelQueuedCall({
          agent: panditPhoneRef.current,
          customer: mobileRef.current,
        })
      }
    }
    const onVisibility = () => {
      if (document.visibilityState === 'hidden') onHide()
    }
    window.addEventListener('pagehide', onHide)
    document.addEventListener('visibilitychange', onVisibility)

    return () => {
      stop()
      window.removeEventListener('pagehide', onHide)
      document.removeEventListener('visibilitychange', onVisibility)
    }
  }, [open, inCallSession])

  async function refreshBalance() {
    const msisdn = mobileRef.current
    if (!isValidMobile(msisdn)) return null
    try {
      const next = await fetchCallBalance(msisdn)
      if (!cancelledRef.current) setBalance(next)
      return next
    } catch {
      return null
    }
  }

  async function openPackCheckout(whichPortal, nextStep) {
    const pricing = await fetchCallPortalPricing({ portalId: whichPortal })
    if (cancelledRef.current) return
    const packs = nextStep === 'subscribe'
      ? filterSubscriptionPacks(pricing.packs)
      : pricing.packs
    setPortalId(pricing.portalId)
    setClickId(pricing.clickId)
    setCurrency(pricing.currencyCode || 'INR')
    setPacks(packs)
    setSelectedPack(packs[0]?.key || '')
    setStep(nextStep)
  }

  async function runBalanceCheck(msisdnInput) {
    const msisdn = normalizeMobile(msisdnInput)
    if (!isValidMobile(msisdn)) {
      setError('Enter a valid 10-digit mobile number')
      setStep('mobile')
      return
    }
    setLoading(true)
    setError('')
    saveCallMobile(msisdn)
    mobileRef.current = msisdn
    try {
      const next = await fetchCallBalance(msisdn)
      if (cancelledRef.current) return
      setBalance(next)

      // Enough talk time → dial immediately.
      if (hasRemainingTalkTime(next)) {
        setSubscribed(true)
        await placeCall(msisdn)
        return
      }

      // No remainingSecs → subStatus decides Subscribe vs Add minutes.
      // call-data.subscribed=false with 0 secs also opens the subscription gate.
      const statusPortal = next.portalId || DEFAULT_CALL_DATA_PORTAL_ID
      let subscription = { active: Boolean(next.subscribed), status: '' }
      try {
        subscription = await checkUserStatus({
          mobile: msisdn,
          portalId: statusPortal,
        })
      } catch {
        // Fall back to call-data.subscribed if subStatus is unreachable.
      }
      if (cancelledRef.current) return

      const gate = resolveCallGate({ balance: next, subscription })
      setSubscribed(gate !== 'subscribe')

      if (gate === 'subscribe') {
        await openPackCheckout(SUBSCRIPTION_PORTAL_ID, 'subscribe')
        return
      }

      // Subscribed (subStatus ACTIVE) but 0 minutes → add-minutes packs (portal 1031).
      await openPackCheckout(CALL_PORTAL_ID, 'packs')
    } catch (err) {
      if (cancelledRef.current) return
      setError(err.message || 'Unable to start the call')
      setStep('error')
    } finally {
      if (!cancelledRef.current) setLoading(false)
    }
  }

  async function placeCall(msisdn) {
    if (!panditPhone) {
      setError('This Pandit Ji has no phone number on file.')
      setStep('error')
      return
    }
    setStep('dialing')
    setCallStatus('CONNECTING')
    phaseRef.current = 'dialing'
    markPendingMakeCall(`${msisdn}-${panditPhone}-${Date.now()}`)

    try {
      // Same payload as talk.myastrosutra.live Click to call:
      // { agent, customer, configId: 1, portalId: 1030 }
      // Do NOT mark pandit BUSY before make-call — that forced queue.
      const result = await makeKnowlarityCall({
        agent: panditPhone,
        customer: msisdn,
        configId: 1,
        portalId: DEFAULT_CALL_DATA_PORTAL_ID,
      })
      if (cancelledRef.current) return
      // Map make-call response onto UI:
      // { status:"success", message:"Call placed successfully", uuid } → live / CONNECTED
      // real QUEUED → queue; otherwise stay on dialing until socket updates
      setCallMessage(result.message || '')
      if (result.phase === 'live') {
        phaseRef.current = 'live'
        setCallStatus(result.status || 'CONNECTED')
        setStep('live')
      } else if (result.phase === 'queued') {
        phaseRef.current = 'queued'
        setCallStatus(result.status || 'QUEUED')
        setStep('queued')
      } else {
        phaseRef.current = 'dialing'
        setCallStatus(result.status || 'CALLING')
        setStep('dialing')
      }
    } catch (err) {
      if (cancelledRef.current) return
      setError(err.message || 'Unable to place the call')
      setStep('error')
    }
  }

  async function hangUp() {
    const wasQueued = phaseRef.current === 'queued' || step === 'queued'
    setLoading(true)
    try {
      if (wasQueued) {
        await cancelQueuedCall({
          agent: panditPhone,
          customer: mobileRef.current,
        })
      }
      try {
        await updatePanditStatus({ mobile: panditPhone, status: 'AVAILABLE' })
      } catch {
        /* ignore */
      }
      await refreshBalance()
      phaseRef.current = 'ended'
      setStep('ended')
    } finally {
      setLoading(false)
    }
  }

  function closeAll() {
    cancelledRef.current = true
    if (phaseRef.current === 'queued' || step === 'queued') {
      void cancelQueuedCall({
        agent: panditPhoneRef.current,
        customer: mobileRef.current,
      })
    }
    onClose?.()
  }

  const selected = useMemo(
    () => packs.find(p => p.key === selectedPack) || null,
    [packs, selectedPack],
  )

  if (!open || !pandit) return null

  return (
    <div className="call-modal-backdrop" role="presentation" onClick={closeAll}>
      <div
        className="call-modal"
        role="dialog"
        aria-modal="true"
        aria-label={`Call ${panditName}`}
        onClick={e => e.stopPropagation()}
      >
        <button type="button" className="call-modal-close" onClick={closeAll} aria-label="Close">
          ×
        </button>

        <div className="call-modal-head">
          <img
            src={pandit.image || 'https://gems.b-cdn.net/gems-and-jewels-logo.png'}
            alt=""
            onError={e => { e.target.src = 'https://gems.b-cdn.net/gems-and-jewels-logo.png' }}
          />
          <div>
            <p className="call-modal-kicker">Talk to Panditji</p>
            <h2>{panditName}</h2>
            {pandit.title && <p className="call-modal-sub">{pandit.title}</p>}
          </div>
        </div>

        {balance && hasRemainingTalkTime(balance) && step !== 'packs' && step !== 'subscribe' && (
          <p className="call-balance-line">
            Talk time left: <strong>{formatSecs(balance.remainingSecs)}</strong>
          </p>
        )}

        {step === 'mobile' && (
          <form
            className="call-form"
            onSubmit={(e) => {
              e.preventDefault()
              void runBalanceCheck(mobile)
            }}
          >
            <label htmlFor="call-mobile">Your mobile number</label>
            <input
              id="call-mobile"
              type="tel"
              inputMode="numeric"
              autoComplete="tel"
              placeholder="10-digit mobile"
              value={mobile}
              onChange={e => setMobile(normalizeMobile(e.target.value))}
              maxLength={10}
              disabled={loading}
            />
            {error && <p className="call-error">{error}</p>}
            <button type="submit" className="call-primary-btn" disabled={loading}>
              {loading ? 'Checking…' : 'Continue'}
            </button>
          </form>
        )}

        {(step === 'subscribe' || step === 'packs') && (
          <div className="call-packs">
            <p className="call-packs-intro">
              {step === 'subscribe'
                ? `Subscribe to start talking with ${panditName}.`
                : `No talk time left. Add minutes to continue with ${panditName}.`}
            </p>
            {packs.length === 0 && (
              <p className="call-error">
                {step === 'subscribe'
                  ? 'No subscription plans are available right now.'
                  : 'No talk packs are available right now.'}
              </p>
            )}
            <ul className="call-pack-list">
              {packs.map(pack => (
                <li key={pack.key}>
                  <button
                    type="button"
                    className={`call-pack${selectedPack === pack.key ? ' is-selected' : ''}`}
                    onClick={() => setSelectedPack(pack.key)}
                  >
                    <span>{pack.label}</span>
                    <strong>{formatAmount(pack.amount, currency)}</strong>
                  </button>
                </li>
              ))}
            </ul>
            {error && <p className="call-error">{error}</p>}
            <button
              type="button"
              className="call-primary-btn"
              disabled={!selected || !clickId || loading}
              onClick={() => {
                try {
                  initiateCallPayment({
                    portalId,
                    mobile: mobileRef.current,
                    clickId,
                    servicePack: selected.key,
                    amount: selected.amount,
                  })
                } catch (err) {
                  setError(err.message || 'Unable to start payment')
                }
              }}
            >
              {step === 'subscribe' ? 'Subscribe & pay' : 'Add minutes & pay'}
            </button>
          </div>
        )}

        {(step === 'dialing' || step === 'queued' || step === 'live') && (
          <div className="call-live">
            <div className={`call-pulse${step === 'live' ? ' is-live' : ''}`} aria-hidden />
            <p className="call-live-title">
              {step === 'dialing' && 'Connecting your call…'}
              {step === 'queued' && 'You are in the queue'}
              {step === 'live' && 'Call connected'}
            </p>
            <p className="call-live-sub">
              {step === 'queued'
                ? 'Please stay on this screen. We will connect you when Pandit Ji is free.'
                : step === 'live'
                  ? (callMessage || 'Call placed successfully. Please answer your phone if it rings.')
                  : 'Placing the call through our secure bridge…'}
            </p>
            {callStatus && (
              <p className="call-status-chip">
                Status: {String(callStatus).replace(/_/g, ' ')}
              </p>
            )}
            {showQr && (
              <p className="call-qr-note">
                Pandit Ji requested a payment QR — please complete payment on your phone if prompted.
              </p>
            )}
            <button
              type="button"
              className="call-hangup-btn"
              disabled={loading || step === 'dialing'}
              onClick={() => void hangUp()}
            >
              {step === 'queued' ? 'Leave queue' : 'End call'}
            </button>
          </div>
        )}

        {step === 'ended' && (
          <div className="call-ended">
            <p className="call-live-title">Call ended</p>
            {balance && (
              <p className="call-balance-line">
                Remaining talk time: <strong>{formatSecs(balance.remainingSecs)}</strong>
              </p>
            )}
            <button type="button" className="call-primary-btn" onClick={closeAll}>
              Close
            </button>
            {needsTalkPackGate(balance) && (
              <button
                type="button"
                className="call-secondary-btn"
                onClick={() => void runBalanceCheck(mobileRef.current)}
              >
                {subscribed ? 'Add minutes' : 'Subscribe'}
              </button>
            )}
          </div>
        )}

        {step === 'error' && (
          <div className="call-ended">
            <p className="call-error">{error || 'Something went wrong'}</p>
            <button
              type="button"
              className="call-primary-btn"
              onClick={() => void runBalanceCheck(mobileRef.current || mobile)}
            >
              Try again
            </button>
            <button type="button" className="call-secondary-btn" onClick={closeAll}>
              Close
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
