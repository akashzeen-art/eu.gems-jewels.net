import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { useCart } from '../context/CartContext'
import { useWishlist } from '../context/WishlistContext'
import { formatShippingSummary, readShippingAddress, saveShippingAddress } from '../data/shippingAddress'
import { getAccount } from '../data/accountStore'
import { formatHistoryDate, readUserHistory } from '../data/orderHistory'

export default function AccountPage() {
  const { user, isLoggedIn, login, logout, updateProfile } = useAuth()
  const { count: cartCount } = useCart()
  const { count: wishCount } = useWishlist()

  const [fullName, setFullName] = useState('')
  const [mobile, setMobile] = useState('')
  const [email, setEmail] = useState('')
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [shipping, setShipping] = useState(() => readShippingAddress())
  const [history, setHistory] = useState([])
  const [shipForm, setShipForm] = useState(() => readShippingAddress() || {
    fullName: '',
    mobile: '',
    pincode: '',
    city: '',
    state: '',
    address: '',
  })

  useEffect(() => {
    if (!user) return
    setFullName(user.fullName || '')
    setMobile(user.mobile || '')
    setEmail(user.email || '')
    const account = getAccount(user.mobile)
    const ship = account?.shipping || readShippingAddress()
    setShipping(ship)
    if (ship) setShipForm(ship)
    setHistory(readUserHistory(user.mobile))
  }, [user])

  const onLogin = (e) => {
    e.preventDefault()
    setError('')
    setNotice('')
    const result = login({ fullName, mobile, email })
    if (!result.ok) {
      setError(result.error || 'Could not sign in')
      return
    }
    setNotice(result.isNew
      ? 'Account created. Your cart, wishlist and address will stay saved for this mobile.'
      : 'Welcome back. Your saved cart, wishlist and address are restored.')
  }

  const onSaveProfile = (e) => {
    e.preventDefault()
    setError('')
    setNotice('')
    const result = updateProfile({ fullName, email })
    if (!result.ok) {
      setError(result.error || 'Could not save profile')
      return
    }
    setNotice('Profile saved.')
  }

  const onSaveShipping = (e) => {
    e.preventDefault()
    setError('')
    setNotice('')
    const next = saveShippingAddress(shipForm)
    setShipping(next)
    if (user?.mobile) {
      updateProfile({})
    }
    setNotice('Address saved to your account.')
  }

  if (!isLoggedIn) {
    return (
      <section className="account-page">
        <div className="account-shell">
          <p className="account-eyebrow">My Account</p>
          <h1>Sign in to save your data</h1>
          <p className="account-lead">
            Use your mobile number. Cart, wishlist and shipping address stay linked to this account —
            even if you come back later.
          </p>

          <form className="account-card" onSubmit={onLogin}>
            <label>
              Full name
              <input
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Your name"
                autoComplete="name"
              />
            </label>
            <label>
              Mobile number
              <input
                value={mobile}
                onChange={(e) => setMobile(e.target.value.replace(/\D/g, '').slice(0, 10))}
                placeholder="10-digit mobile"
                inputMode="numeric"
                autoComplete="tel"
                required
              />
            </label>
            <label>
              Email <span>(optional)</span>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@email.com"
                autoComplete="email"
              />
            </label>
            {error ? <p className="account-error">{error}</p> : null}
            {notice ? <p className="account-notice">{notice}</p> : null}
            <button type="submit" className="pd-btn pd-btn-solid account-submit">
              Continue
            </button>
            <p className="account-hint">
              First time? We create your account automatically. Returning? Your saved data comes back.
            </p>
          </form>
        </div>
      </section>
    )
  }

  return (
    <section className="account-page">
      <div className="account-shell">
        <div className="account-head">
          <div>
            <p className="account-eyebrow">My Account</p>
            <h1>{user.fullName || 'Your profile'}</h1>
            <p className="account-lead">+91 {user.mobile}</p>
          </div>
          <button type="button" className="pd-link-btn" onClick={logout}>
            Log out
          </button>
        </div>

        {notice ? <p className="account-notice">{notice}</p> : null}
        {error ? <p className="account-error">{error}</p> : null}

        <div className="account-grid">
          <form className="account-card" onSubmit={onSaveProfile}>
            <h2>Profile</h2>
            <label>
              Full name
              <input
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                autoComplete="name"
              />
            </label>
            <label>
              Mobile
              <input value={mobile} disabled readOnly />
            </label>
            <label>
              Email
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                autoComplete="email"
              />
            </label>
            <button type="submit" className="pd-btn pd-btn-solid account-submit">
              Save profile
            </button>
          </form>

          <div className="account-card">
            <h2>Saved with this account</h2>
            <div className="account-stats">
              <Link to="/cart" className="account-stat">
                <strong>{cartCount}</strong>
                <span>Cart items</span>
              </Link>
              <Link to="/wishlist" className="account-stat">
                <strong>{wishCount}</strong>
                <span>Wishlist</span>
              </Link>
            </div>
            <p className="account-hint">
              Changes to cart and wishlist are saved automatically while you are signed in.
            </p>
          </div>

          <div className="account-card account-card-wide">
            <h2>Previous history</h2>
            {history.length === 0 ? (
              <p className="account-hint">No past orders or on-demand requests on this device yet.</p>
            ) : (
              <ul className="account-history">
                {history.map((item) => (
                  <li key={item.id} className="account-history-item">
                    <div className="account-history-top">
                      <strong>{item.title}</strong>
                      <span className={`account-history-type account-history-type--${item.type}`}>
                        {item.type === 'ondemand' ? 'On demand' : 'Order'}
                      </span>
                    </div>
                    <div className="account-history-meta">
                      {formatHistoryDate(item.createdAt)}
                      {item.amountLabel ? ` · ${item.amountLabel}` : ''}
                      {item.status ? ` · ${item.status}` : ''}
                    </div>
                    {item.addressSummary ? (
                      <p className="account-history-addr">{item.addressSummary}</p>
                    ) : null}
                  </li>
                ))}
              </ul>
            )}
          </div>

          <form className="account-card account-card-wide" onSubmit={onSaveShipping}>
            <h2>Shipping address</h2>
            {shipping ? (
              <pre className="account-ship-preview">{formatShippingSummary(shipping)}</pre>
            ) : (
              <p className="account-hint">No address saved yet.</p>
            )}
            <div className="account-ship-grid">
              <label>
                Full name
                <input
                  value={shipForm.fullName || ''}
                  onChange={(e) => setShipForm((s) => ({ ...s, fullName: e.target.value }))}
                />
              </label>
              <label>
                Mobile
                <input
                  value={shipForm.mobile || ''}
                  onChange={(e) => setShipForm((s) => ({
                    ...s,
                    mobile: e.target.value.replace(/\D/g, '').slice(0, 10),
                  }))}
                />
              </label>
              <label>
                Pincode
                <input
                  value={shipForm.pincode || ''}
                  onChange={(e) => setShipForm((s) => ({
                    ...s,
                    pincode: e.target.value.replace(/\D/g, '').slice(0, 6),
                  }))}
                />
              </label>
              <label>
                City
                <input
                  value={shipForm.city || ''}
                  onChange={(e) => setShipForm((s) => ({ ...s, city: e.target.value }))}
                />
              </label>
              <label>
                State
                <input
                  value={shipForm.state || ''}
                  onChange={(e) => setShipForm((s) => ({ ...s, state: e.target.value }))}
                />
              </label>
              <label className="account-span-2">
                Address
                <textarea
                  rows={3}
                  value={shipForm.address || ''}
                  onChange={(e) => setShipForm((s) => ({ ...s, address: e.target.value }))}
                />
              </label>
            </div>
            <button type="submit" className="pd-btn pd-btn-solid account-submit">
              Save address
            </button>
          </form>
        </div>
      </div>
    </section>
  )
}
