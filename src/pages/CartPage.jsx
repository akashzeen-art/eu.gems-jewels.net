import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  energyOptionLabelForChoice,
  useCart,
} from '../context/CartContext'
import { useCurrency } from '../context/CurrencyContext'
import { getProductThumb } from '../data/productThumb'
import { OPEN_BOX_DELIVERY_TEXT, showsOpenBoxDelivery } from '../data/openBoxDelivery'
import { CURATED_PUJA_BY_SLUG } from '../data/curatedPujas'
import ShippingDetailsModal from '../components/ShippingDetailsModal'
import BuyNowModal from '../components/BuyNowModal'
import OnDemandRequestModal from '../components/OnDemandRequestModal'
import ShareProduct from '../components/ShareProduct'
import { onBrandLogoFallback } from '../data/brand'
import { blessedAddOnPrice, blessedAddOnEur } from '../api/product'
import { isProductOnDemand } from '../data/onDemand'
import {
  EUR_COURIER,
  EUR_TRANSFER_CRYPTO_NOTE,
  finalEurPrice,
  formatEur,
  inrToEurUp,
  listedEurPrice,
  requiresTransferOrCrypto,
} from '../data/usdPricing'

function itemIsOnDemand(item) {
  if (item?.onDemand === true) return true
  const base = item?.baseUnitPrice > 0 ? item.baseUnitPrice : item?.unitPrice
  return isProductOnDemand(item?.slug, base)
}

function lineEur(item) {
  const qty = Math.max(1, Number(item.quantity) || 1)
  const base = item.baseUnitPrice > 0 ? item.baseUnitPrice : item.unitPrice
  const blessedInr = item.energyChoice === 'blessed' ? blessedAddOnPrice(base) : 0
  const blessedEur = item.energyChoice === 'blessed' ? blessedAddOnEur(base) : 0
  const extrasInr = Math.max(0, Number(item.unitPrice) - Number(base) - blessedInr)
  return (listedEurPrice(item.slug, base) + blessedEur + inrToEurUp(extrasInr)) * qty
}

function canOfferEnergization(item) {
  if (CURATED_PUJA_BY_SLUG[item.slug]) return false
  if (item.allowsEnergization === false) return false
  if (item.allowsEnergization === true) return true
  return !CURATED_PUJA_BY_SLUG[item.slug]
}

function hasEnergyChoice(item) {
  return item.energyChoice === 'energized'
    || item.energyChoice === 'blessed'
    || item.energyChoice === 'none'
}

function displayOptions(item) {
  return (item.options || []).filter((opt) => !/^Energisation:/i.test(String(opt)))
}

export default function CartPage() {
  const {
    items,
    updateEnergization,
    updateQuantity,
    removeItem,
    clearCart,
    count,
    subtotal,
  } = useCart()
  const { currency } = useCurrency()
  const [shippingOpen, setShippingOpen] = useState(false)
  const [payOpen, setPayOpen] = useState(false)
  const [onDemandOpen, setOnDemandOpen] = useState(false)
  const [shipping, setShipping] = useState(null)
  const [savedProductEur, setSavedProductEur] = useState(0)
  const [savedOrderLabel, setSavedOrderLabel] = useState('')
  const [clearAfterClose, setClearAfterClose] = useState(false)

  const eurSubtotal = useMemo(
    () => items.reduce((sum, item) => sum + lineEur(item), 0),
    [items],
  )

  const cartTotalEur = useMemo(() => finalEurPrice(eurSubtotal), [eurSubtotal])
  const cartHasOnDemand = useMemo(
    () => items.some((item) => itemIsOnDemand(item)),
    [items],
  )

  const orderLabel = items.length === 1
    ? items[0].name
    : items.length > 1
      ? `Cart order (${items.length} items)`
      : (savedOrderLabel || 'Your order')

  // Product EUR UP only — BuyNowModal adds courier for final price.
  const payAmountEur = payOpen && clearAfterClose
    ? (savedProductEur || eurSubtotal)
    : eurSubtotal

  const closePayModal = () => {
    setPayOpen(false)
    if (clearAfterClose) {
      clearCart()
      setClearAfterClose(false)
      setSavedProductEur(0)
      setSavedOrderLabel('')
      setShipping(null)
    } else {
      setShipping(null)
    }
  }

  if (!items.length && !payOpen) {
    return (
      <section className="pd-cart-page">
        <h1>Your Cart</h1>
        <p className="pd-cart-empty">Your cart is empty.</p>
        <div className="pd-cart-empty-actions">
          <Link to="/rudraksha" className="pd-btn pd-btn-solid">Shop Rudraksha</Link>
          <Link to="/p/natural-jyotish-gemstones" className="pd-btn pd-btn-outline">Shop Gemstones</Link>
        </div>
      </section>
    )
  }

  return (
    <section className="pd-cart-page">
      <div className="pd-cart-head">
        <h1>Your Cart ({count})</h1>
        <button type="button" className="pd-link-btn" onClick={clearCart}>Clear cart</button>
      </div>

      <div className="pd-cart-list">
        {items.map((item, index) => {
          const lineInr = Number(item.unitPrice) * Math.max(1, Number(item.quantity) || 1)
          const lineTotalEur = lineEur(item)
          const showOpenBox = showsOpenBoxDelivery(item.unitPrice, {
            slug: item.slug,
            mainprodtype: item.mainprodtype,
            openBoxEligible: item.openBoxEligible,
          })
          const isLast = index === items.length - 1
          const base = item.baseUnitPrice > 0 ? item.baseUnitPrice : item.unitPrice
          const blessedAddEur = blessedAddOnEur(base)
          const offerEnergy = canOfferEnergization(item)
          const energySet = hasEnergyChoice(item)
          const opts = displayOptions(item)

          return (
            <article className={`pd-cart-row${isLast ? ' pd-cart-row--checkout' : ''}`} key={item.lineKey}>
              <div className="pd-cart-row-main">
                <Link to={`/${item.slug}`} className="pd-cart-thumb">
                  <img
                    src={getProductThumb(item.slug, item.image)}
                    alt={item.name}
                    onError={onBrandLogoFallback}
                  />
                </Link>
                <div className="pd-cart-info">
                  <Link to={`/${item.slug}`} className="pd-cart-name">{item.name}</Link>

                  {opts.length > 0 ? (
                    <ul className="pd-cart-options">
                      {opts.map((opt) => <li key={opt}>{opt}</li>)}
                    </ul>
                  ) : null}

                  {offerEnergy && energySet ? (
                    <div className="pd-cart-attr">
                      <label className="pd-cart-attr-label" htmlFor={`energy-${item.lineKey}`}>
                        Energisation
                      </label>
                      <select
                        id={`energy-${item.lineKey}`}
                        className="pd-cart-attr-select"
                        value={item.energyChoice || 'energized'}
                        onChange={(e) => updateEnergization(item.lineKey, e.target.value)}
                      >
                        <option value="energized">
                          {energyOptionLabelForChoice(base, 'energized', currency)}
                        </option>
                        <option value="blessed">
                          {energyOptionLabelForChoice(base, 'blessed', currency)}
                        </option>
                      </select>
                    </div>
                  ) : null}

                  {showOpenBox ? (
                    <p className="pd-open-box-note pd-open-box-note--cart">{OPEN_BOX_DELIVERY_TEXT}</p>
                  ) : null}

                  <div className="pd-cart-qty">
                    <span className="pd-cart-qty-label">Qty</span>
                    <div className="pd-qty">
                      <button
                        type="button"
                        className="pd-qty-btn"
                        aria-label="Decrease quantity"
                        onClick={() => updateQuantity(item.lineKey, Math.max(1, Number(item.quantity || 1) - 1))}
                      >
                        <i className="fa-solid fa-minus" />
                      </button>
                      <input
                        type="text"
                        readOnly
                        value={Math.max(1, Number(item.quantity) || 1)}
                        aria-label="Quantity"
                      />
                      <button
                        type="button"
                        className="pd-qty-btn"
                        aria-label="Increase quantity"
                        onClick={() => updateQuantity(item.lineKey, Math.max(1, Number(item.quantity || 1) + 1))}
                      >
                        <i className="fa-solid fa-plus" />
                      </button>
                    </div>
                  </div>
                </div>
                <div className="pd-cart-side">
                  {lineInr > 0 ? (
                    <p className="pd-cart-price">{formatEur(lineTotalEur)}</p>
                  ) : null}
                  <div className="pd-cart-side-actions">
                    <ShareProduct slug={item.slug} title={item.name} />
                    <button
                      type="button"
                      className="pd-link-btn"
                      onClick={() => removeItem(item.lineKey)}
                    >
                      Remove
                    </button>
                  </div>
                </div>
              </div>

              {offerEnergy && !energySet ? (
                <aside className="pd-cart-suggest" aria-label="Suggested add-on">
                  <p className="pd-cart-suggest-eyebrow">Suggested for you</p>
                  <p className="pd-cart-suggest-title">Add energisation to this item</p>
                  <p className="pd-cart-suggest-copy">
                    Recommended before shipping — pick free Energized, or Blessed for deeper Vedic charging.
                  </p>
                  <div className="pd-cart-suggest-actions">
                    <button
                      type="button"
                      className="pd-cart-suggest-btn"
                      onClick={() => updateEnergization(item.lineKey, 'energized')}
                    >
                      Add Energized <span>Free</span>
                    </button>
                    <button
                      type="button"
                      className="pd-cart-suggest-btn pd-cart-suggest-btn--accent"
                      onClick={() => updateEnergization(item.lineKey, 'blessed')}
                    >
                      Add Blessed <span>+{formatEur(blessedAddEur)}</span>
                    </button>
                  </div>
                </aside>
              ) : null}

              {isLast ? (
                <div className="pd-cart-summary">
                  {eurSubtotal > 0 ? (
                    <>
                      <p className="pd-cart-subtotal">
                        Subtotal: {formatEur(eurSubtotal)}
                      </p>
                      <p className="pd-cart-subtotal">
                        Courier: {formatEur(EUR_COURIER)}
                      </p>
                      <p className="pd-cart-subtotal">
                        Total: {formatEur(cartTotalEur)}
                      </p>
                      {requiresTransferOrCrypto(cartTotalEur) ? (
                        <p className="pd-cart-pay-note">{EUR_TRANSFER_CRYPTO_NOTE}</p>
                      ) : null}
                    </>
                  ) : null}
                  <p className="pd-cart-summary-note">
                    {cartHasOnDemand
                      ? 'High-value items are on demand — submit your details (no online payment)'
                      : 'Enter shipping details to place your order'}
                  </p>
                  <button
                    type="button"
                    className={`pd-btn pd-btn-solid${!(subtotal > 0) ? ' is-disabled' : ''}`}
                    disabled={!(subtotal > 0)}
                    onClick={() => {
                      if (cartHasOnDemand) setOnDemandOpen(true)
                      else setShippingOpen(true)
                    }}
                  >
                    {cartHasOnDemand ? 'Request on demand' : 'Proceed to Checkout'}
                  </button>
                  <Link to="/" className="pd-link-btn">Continue Shopping</Link>
                </div>
              ) : null}
            </article>
          )
        })}
      </div>

      <ShippingDetailsModal
        open={shippingOpen}
        title="Shipping details"
        subtitle="Choose country — postal code fills city & state when available"
        onClose={() => setShippingOpen(false)}
        onContinue={(ship) => {
          setShipping(ship)
          setShippingOpen(false)
          setPayOpen(true)
        }}
      />

      <BuyNowModal
        open={payOpen}
        productName={orderLabel}
        amountEur={payAmountEur}
        initialMobile={shipping?.mobile || ''}
        shipping={shipping}
        onClose={closePayModal}
        onComplete={(order) => {
          // Local order thank-you: keep modal open, clear cart on Done/close.
          setSavedProductEur(Number(order?.productEur ?? order?.productUsd) || eurSubtotal)
          setSavedOrderLabel(orderLabel)
          setClearAfterClose(true)
        }}
      />

      <OnDemandRequestModal
        open={onDemandOpen}
        productName={orderLabel}
        amountEur={eurSubtotal}
        onClose={() => {
          setOnDemandOpen(false)
          if (clearAfterClose) {
            clearCart()
            setClearAfterClose(false)
            setSavedOrderLabel('')
          }
        }}
        onComplete={() => {
          setSavedOrderLabel(orderLabel)
          setClearAfterClose(true)
        }}
      />
    </section>
  )
}
