import { useEffect, useMemo, useState } from 'react'
import { Link, Navigate, useParams } from 'react-router-dom'
import { blessedAddOnPrice, blessedAddOnEur, loadProductPage } from '../api/product'
import { useCart } from '../context/CartContext'
import { useWishlist } from '../context/WishlistContext'
import BuyNowModal from '../components/BuyNowModal'
import OnDemandRequestModal from '../components/OnDemandRequestModal'
import ShippingDetailsModal from '../components/ShippingDetailsModal'
import ShareProduct from '../components/ShareProduct'
import { CURATED_PUJA_BY_SLUG, PUJA_PRICE_OVERRIDES } from '../data/curatedPujas'
import { getRudrakshaFixedPrice } from '../data/rudrakshaRegular'
import { getIdolFixedPrice } from '../data/idolFixedPrices'
import { getYantraFixedPrice } from '../data/yantraFixedPrices'
import { getGemstoneFixedPrice } from '../data/gemstoneFixedPrices'
import { OPEN_BOX_DELIVERY_TEXT, showsOpenBoxDelivery } from '../data/openBoxDelivery'
import { isProductOnDemand } from '../data/onDemand'
import { formatEur, hasExcelFinalEur, inrToEurUp, listedEurPrice } from '../data/usdPricing'

function isBlessedOption(opt) {
  return /blessed|abhimantrit/i.test(String(opt?.name || ''))
}

function energyOptionPrice(opt, productBasePrice) {
  if (!opt) return 0
  if (isBlessedOption(opt)) return blessedAddOnPrice(productBasePrice)
  return Number(opt.price) || 0
}

function energyOptionLabel(opt, productBasePrice) {
  if (!opt) return ''
  if (isBlessedOption(opt)) {
    return `Blessed (+${formatEur(blessedAddOnEur(productBasePrice))})`
  }
  return opt.name
}

function StarRating({ rating = 0 }) {
  const stars = []
  for (let i = 1; i <= 5; i += 1) {
    if (rating >= i) stars.push(<i key={i} className="fa-solid fa-star" />)
    else if (rating >= i - 0.5) stars.push(<i key={i} className="fa-solid fa-star-half-stroke" />)
    else stars.push(<i key={i} className="fa-regular fa-star" />)
  }
  return <div className="pd-stars" aria-label={`Rated ${rating} out of 5`}>{stars}</div>
}

export default function ProductPage() {
  const { '*': rest } = useParams()
  const slugValue = `buy/${rest || ''}`.replace(/\/$/, '')
  const { addItem } = useCart()
  const { has: isWishlisted, toggleItem: toggleWishlist } = useWishlist()

  const [state, setState] = useState({ loading: true, error: '', product: null })
  const [activeImage, setActiveImage] = useState(0)
  const [qty, setQty] = useState(1)
  const [energyId, setEnergyId] = useState(null)
  const [certId, setCertId] = useState(null)
  const [variantId, setVariantId] = useState(null)
  const [bundleIds, setBundleIds] = useState([])
  const [lightbox, setLightbox] = useState(false)
  const [toast, setToast] = useState('')
  const [shippingOpen, setShippingOpen] = useState(false)
  const [buyNowOpen, setBuyNowOpen] = useState(false)
  const [onDemandOpen, setOnDemandOpen] = useState(false)
  const [shipping, setShipping] = useState(null)

  useEffect(() => {
    let cancelled = false
    setState({ loading: true, error: '', product: null })
    loadProductPage(slugValue)
      .then(product => {
        if (cancelled) return
        setState({ loading: false, error: '', product })
        setActiveImage(0)
        setQty(1)
        const defaultEnergy =
          product.energization.find((e) => /energized/i.test(String(e.name || '')))
          || product.energization[0]
          || null
        setEnergyId(defaultEnergy?.id ?? null)
        setCertId(product.certification[0]?.id ?? null)
        setVariantId(product.autoSelectVariant ? product.variants[0]?.id ?? null : null)
        setBundleIds([])
      })
      .catch(err => {
        if (!cancelled) setState({ loading: false, error: err.message || 'Product not found', code: err.code, product: null })
      })
    return () => { cancelled = true }
  }, [slugValue])

  const product = state.product

  // Curated pujas: one hard-coded price, no product code, no variation picker.
  const isPujaProduct = Boolean(CURATED_PUJA_BY_SLUG[slugValue])
  const pujaFixedPrice = PUJA_PRICE_OVERRIDES[slugValue] ?? 0

  // Product codes are shown only for gemstones.
  const hideProductCode = !product?.isGemstoneProduct

  const selectedVariant = useMemo(
    () => product?.variants.find(v => v.id === variantId) || null,
    [product, variantId]
  )

  const energy = useMemo(
    () => product?.energization.find(e => e.id === energyId) || null,
    [product, energyId]
  )
  const cert = useMemo(
    () => product?.certification.find(c => c.id === certId) || null,
    [product, certId]
  )

  const selectedBundles = useMemo(
    () => (product?.bundles || []).filter(b => !b.infoOnly && bundleIds.includes(b.id)),
    [product, bundleIds]
  )

  const galleryImages = selectedVariant?.images?.length
    ? selectedVariant.images
    : (product?.images || [])

  const productBasePrice = useMemo(() => {
    if (!product) return 0
    if (isPujaProduct) return pujaFixedPrice
    // Fixed catalogue prices (Rudraksha / Idols / Yantras / Gemstones) — product page only
    const fixedRudraksha = getRudrakshaFixedPrice(slugValue)
    if (fixedRudraksha != null) return fixedRudraksha
    const fixedIdol = getIdolFixedPrice(slugValue)
    if (fixedIdol != null) return fixedIdol
    const fixedYantra = getYantraFixedPrice(slugValue)
    if (fixedYantra != null) return fixedYantra
    const fixedGemstone = getGemstoneFixedPrice(slugValue)
    if (fixedGemstone != null) return fixedGemstone
    const base = selectedVariant
      ? Number(selectedVariant.price)
      : Number(product.price)
    return Number.isFinite(base) ? base : 0
  }, [product, selectedVariant, isPujaProduct, pujaFixedPrice, slugValue])

  const extrasInr = useMemo(() => {
    return (Number(cert?.price) || 0)
      + selectedBundles.reduce((sum, b) => sum + (Number(b.price) || 0), 0)
  }, [cert, selectedBundles])

  const unitPrice = useMemo(() => {
    if (!product) return 0
    return productBasePrice
      + energyOptionPrice(energy, productBasePrice)
      + extrasInr
  }, [product, productBasePrice, energy, extrasInr])

  const displayPrice = isPujaProduct ? pujaFixedPrice : productBasePrice

  /** Product EUR = Excel final − €22 when available; otherwise INR → EUR UP. Plus Blessed / extras. */
  const displayEur = useMemo(() => {
    const baseInr = isPujaProduct ? pujaFixedPrice : productBasePrice
    if (!(baseInr > 0) && !hasExcelFinalEur(slugValue)) return 0
    const blessed = isBlessedOption(energy)
    return listedEurPrice(slugValue, baseInr)
      + (blessed ? blessedAddOnEur(baseInr) : 0)
      + inrToEurUp(extrasInr)
  }, [isPujaProduct, pujaFixedPrice, productBasePrice, energy, extrasInr, slugValue])

  const isOnDemand = Boolean(
    product?.onDemand
    || isProductOnDemand(slugValue, displayPrice),
  )

  const openBoxMeta = useMemo(() => ({
    slug: slugValue,
    mainprodtype: product?.mainprodtype,
    isGemstoneProduct: Boolean(product?.isGemstoneProduct),
    isIdolProduct: Boolean(product?.isIdolProduct),
    isYantraProduct: Boolean(product?.isYantraProduct),
    openBoxEligible: isPujaProduct ? false : null,
  }), [slugValue, product, isPujaProduct])
  const showOpenBox = showsOpenBoxDelivery(displayPrice, openBoxMeta)

  useEffect(() => {
    setActiveImage(0)
  }, [variantId])

  const showToast = (msg) => {
    setToast(msg)
    window.setTimeout(() => setToast(''), 2200)
  }

  // Pujas have one fixed price and no variation picker, so they never wait for a variation.
  const variantMissing = () => !isPujaProduct && Boolean(product?.requiresVariant) && !selectedVariant

  const canCheckout = () => {
    if (variantMissing()) return false
    return true
  }

  const buildCartItem = () => {
    const options = []
    const showVariantLabel = Boolean(selectedVariant) && !product.hideVariantPicker
    if (showVariantLabel) options.push(`${product.variantTypeName}: ${selectedVariant.label}`)
    if (energy) options.push(`Energisation: ${energyOptionLabel(energy, productBasePrice)}`)
    if (cert) options.push(`Certification: ${cert.name}`)
    selectedBundles.forEach(b => options.push(`Add-on: ${b.name}`))

    const price = Number(unitPrice)
    const base = Number(productBasePrice)
    const allowsEnergization = !isPujaProduct && (product.energization?.length > 0)
    let energyChoice = null
    if (energy) {
      energyChoice = isBlessedOption(energy) ? 'blessed' : 'energized'
    }
    return {
      lineKey: [
        product.slug,
        variantId || selectedVariant?.id || 'v0',
        energyChoice || 'e0',
        certId || 'c0',
        [...bundleIds].sort().join('-') || 'b0',
      ].join('|'),
      productId: selectedVariant?.id || product.id,
      slug: product.slug,
      name: showVariantLabel ? `${product.name} (${selectedVariant.label})` : product.name,
      code: hideProductCode ? '' : product.code,
      image: galleryImages[0]?.src || product.images[0]?.src || 'https://gems.b-cdn.net/gems-and-jewels-logo.png',
      unitPrice: Number.isFinite(price) ? price : 0,
      baseUnitPrice: Number.isFinite(base) ? base : 0,
      quantity: qty,
      options,
      openBoxEligible: !isPujaProduct,
      mainprodtype: product.mainprodtype ?? null,
      allowsEnergization,
      energyChoice,
      onDemand: isOnDemand,
    }
  }

  const handleAddToCart = () => {
    if (!canCheckout()) {
      if (variantMissing()) showToast(`Please select a ${product.variantTypeName}`)
      else showToast('Unable to add this product')
      return false
    }
    if (isOnDemand) {
      setOnDemandOpen(true)
      return true
    }
    addItem(buildCartItem())
    showToast('Added to cart')
    return true
  }

  const handleBuyNow = () => {
    if (!canCheckout()) {
      if (variantMissing()) showToast(`Please select a ${product.variantTypeName}`)
      else showToast('Unable to buy this product')
      return
    }
    if (isOnDemand) {
      setOnDemandOpen(true)
      return
    }
    setShippingOpen(true)
  }

  const toggleBundle = (id) => {
    setBundleIds(prev => (prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]))
  }

  const selectVariant = (id) => {
    setVariantId(id)
  }

  if (state.loading) {
    return (
      <section className="pd-section">
        <p className="pd-loading">Loading product…</p>
      </section>
    )
  }

  if (state.code === 'PUJA_REMOVED') {
    return <Navigate to="/" replace />
  }

  if (state.error || !product) {
    return (
      <section className="pd-section">
        <p className="pd-loading">{state.error || 'Product not found'}</p>
      </section>
    )
  }

  const currentImage = galleryImages[activeImage] || galleryImages[0]

  return (
    <div className="pd-page">
      <div className="pd-breadcrumb-wrap">
        <nav aria-label="Breadcrumb">
          <ol className="rc-breadcrumb">
            <li><Link to="/">Home</Link></li>
            {product.breadcrumbs.map((b, i) => (
              <li key={b.to || b.label} className={i === product.breadcrumbs.length - 1 ? 'active' : ''}>
                {i === product.breadcrumbs.length - 1 || !b.to
                  ? <span>{b.label}</span>
                  : <Link to={b.to}>{b.label}</Link>}
              </li>
            ))}
          </ol>
        </nav>
      </div>

      <section className="pd-section">
        <div className="pd-grid">
          <div className="pd-gallery">
            <button
              type="button"
              className="pd-main-image"
              onClick={() => setLightbox(true)}
              aria-label="Expand image"
            >
              <img
                src={currentImage?.src}
                alt={currentImage?.alt || product.name}
                onError={e => { e.target.src = 'https://gems.b-cdn.net/gems-and-jewels-logo.png' }}
              />
              <span className="pd-expand-hint">Click to expand</span>
            </button>

            {galleryImages.length > 1 && (
              <div className="pd-thumbs">
                <div className="pd-thumb-track">
                  {galleryImages.map((img, i) => (
                    <button
                      type="button"
                      key={`${img.src}-${i}`}
                      className={`pd-thumb${activeImage === i ? ' active' : ''}`}
                      aria-current={activeImage === i ? 'true' : undefined}
                      aria-label={`Image ${i + 1}`}
                      onClick={() => setActiveImage(i)}
                    >
                      <img
                        src={img.src}
                        alt={img.alt || product.name}
                        loading="lazy"
                        onError={e => { e.target.src = 'https://gems.b-cdn.net/gems-and-jewels-logo.png' }}
                      />
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div className="pd-info">
            <div className="pd-title-row">
              <h1 className="pd-name">{product.name}</h1>
              <div className="pd-title-actions">
                <ShareProduct slug={product.slug} title={product.name} variant="icon" />
                <button
                  type="button"
                  className="pd-wish"
                  aria-label={isWishlisted(product.slug) ? 'Remove from wishlist' : 'Save to wishlist'}
                  onClick={() => {
                    const saved = toggleWishlist({
                      slug: product.slug,
                      name: product.name,
                      code: hideProductCode ? '' : product.code,
                      image: galleryImages[0]?.src || product.images[0]?.src || '',
                    })
                    showToast(saved ? 'Saved to wishlist' : 'Removed from wishlist')
                  }}
                >
                  <i className={isWishlisted(product.slug) ? 'fa-solid fa-heart' : 'fa-regular fa-heart'} />
                </button>
              </div>
            </div>

            {isOnDemand ? <p className="pd-on-demand">On Demand</p> : null}

            {displayEur > 0 ? (
              <p className="pd-fixed-price">
                {formatEur(displayEur)}
              </p>
            ) : null}

            {isPujaProduct ? (
              <p className="pd-puja-delivery-note">
                Delivery of the pujas will be done through WhatsApp via video.
              </p>
            ) : null}

            {showOpenBox ? (
              <p className="pd-open-box-note">{OPEN_BOX_DELIVERY_TEXT}</p>
            ) : null}

            {product.rating > 0 && (
              <div className="pd-rating-row">
                <StarRating rating={product.rating} />
                {product.reviewCount > 0 && <span>({product.reviewCount})</span>}
              </div>
            )}

            {(product.shortDescription || selectedVariant?.descriptionHtml) && (
              <div
                className="pd-short-desc"
                dangerouslySetInnerHTML={{
                  __html: selectedVariant?.descriptionHtml || product.shortDescription,
                }}
              />
            )}

            <div className="pd-details">
              {product.origin && <p><span className="pd-prop">Origin: </span>{product.origin}</p>}
            </div>

            {product.variants.length > 0 && !isPujaProduct && !product.hideVariantPicker && (
              <div className="pd-block">
                <p className="pd-selection-heading">Select {product.variantTypeName}</p>
                <div className="pd-chip-row">
                  {product.variants.map(opt => (
                    <button
                      type="button"
                      key={opt.id}
                      className={`pd-chip${variantId === opt.id ? ' active' : ''}`}
                      onClick={() => selectVariant(opt.id)}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {product.energization.length > 0 && (
              <div className="pd-block">
                <p className="pd-selection-heading">Energisation</p>
                <div className="pd-chip-row">
                  {product.energization.map(opt => (
                    <button
                      type="button"
                      key={opt.id}
                      className={`pd-chip${energyId === opt.id ? ' active' : ''}`}
                      onClick={() => setEnergyId(opt.id)}
                    >
                      {energyOptionLabel(opt, productBasePrice)}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {product.bundles.map(bundle => (
              bundle.infoOnly ? (
                <div className="pd-block pd-cleaning-info" key={bundle.id}>
                  <p className="pd-selection-heading">{bundle.name}</p>
                  {bundle.description ? (
                    <p className="pd-cleaning-copy">{bundle.description}</p>
                  ) : null}
                </div>
              ) : (
                <div className="pd-block" key={bundle.id}>
                  <p className="pd-selection-heading">Add: {bundle.name}</p>
                  <button
                    type="button"
                    className={`pd-bundle${bundle.image ? '' : ' pd-bundle--no-img'}${bundleIds.includes(bundle.id) ? ' active' : ''}`}
                    onClick={() => toggleBundle(bundle.id)}
                  >
                    <span className="pd-wear-marker" />
                    {bundle.image ? (
                      <img src={bundle.image} alt={bundle.name} loading="lazy" />
                    ) : null}
                    <div>
                      <p className="pd-design-name">{bundle.name}</p>
                      {bundle.description && <p className="pd-bundle-desc">{bundle.description}</p>}
                    </div>
                  </button>
                </div>
              )
            ))}

            {product.certification.length > 0 && (
              <div className="pd-block">
                <p className="pd-selection-heading">Certification</p>
                <div className="pd-chip-row">
                  {product.certification.map(opt => (
                    <button
                      type="button"
                      key={opt.id}
                      className={`pd-chip${certId === opt.id ? ' active' : ''}`}
                      onClick={() => setCertId(opt.id)}
                    >
                      {opt.name}
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div className="pd-actions">
                <div className="pd-qty-wrap">
                  <p className="pd-selection-heading">Quantity:</p>
                  <div className="pd-qty">
                    <button type="button" className="pd-qty-btn" onClick={() => setQty(q => Math.max(1, q - 1))} aria-label="Decrease quantity">
                      <i className="fa-solid fa-minus" />
                    </button>
                    <input type="text" readOnly value={qty} aria-label="Quantity" />
                    <button type="button" className="pd-qty-btn" onClick={() => setQty(q => q + 1)} aria-label="Increase quantity">
                      <i className="fa-solid fa-plus" />
                    </button>
                  </div>
                </div>

                <div className="pd-cta-row">
                  {!isOnDemand ? (
                    <button
                      type="button"
                      className="pd-btn pd-btn-outline"
                      onClick={handleAddToCart}
                    >
                      Add to Cart
                    </button>
                  ) : null}
                  <button
                    type="button"
                    className="pd-btn pd-btn-buy"
                    onClick={handleBuyNow}
                  >
                    {isOnDemand ? 'Request on demand' : 'Buy Now'}
                  </button>
                </div>
              </div>

          </div>
        </div>
      </section>

      {(product.longDescription || product.isIdolProduct) && (
        <section className="pd-long-desc">
          <h2>Description</h2>
          {product.longDescription && (
            <div className="rc-tab-html" dangerouslySetInnerHTML={{ __html: product.longDescription }} />
          )}
          {product.isIdolProduct && (
            <p className="pd-idol-disclaimer">
              <strong>Disclaimer:</strong> Please note, the weight and height of the item may vary a bit as per availability.
            </p>
          )}
        </section>
      )}

      {lightbox && currentImage && (
        <div className="pd-lightbox" onClick={() => setLightbox(false)} role="presentation">
          <button type="button" className="pd-lightbox-close" aria-label="Close" onClick={() => setLightbox(false)}>
            <i className="fa-solid fa-xmark" />
          </button>
          <img
            src={currentImage.src}
            alt={currentImage.alt}
            onClick={e => e.stopPropagation()}
          />
        </div>
      )}

      {toast && <div className="pd-toast" role="status">{toast}</div>}

      <ShippingDetailsModal
        open={shippingOpen}
        title="Shipping details"
        subtitle="Choose country — postal code fills city & state when available"
        onClose={() => setShippingOpen(false)}
        onContinue={(ship) => {
          setShipping(ship)
          setShippingOpen(false)
          setBuyNowOpen(true)
        }}
      />

      <BuyNowModal
        open={buyNowOpen}
        productName={product.name}
        amountEur={displayEur * Math.max(1, qty)}
        initialMobile={shipping?.mobile || ''}
        shipping={shipping}
        onClose={() => setBuyNowOpen(false)}
      />

      <OnDemandRequestModal
        open={onDemandOpen}
        productName={product.name}
        amountEur={displayEur * Math.max(1, qty)}
        onClose={() => setOnDemandOpen(false)}
      />
    </div>
  )
}
