import { useEffect, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { useWishlist } from '../context/WishlistContext'
import { isGemstoneContext } from '../data/catalogFilters'
import { BRAND_LOGO, onBrandLogoFallback } from '../data/brand'
import '../App.css'

function formatBound(n) {
  if (n == null || Number.isNaN(Number(n))) return ''
  return Number(n).toLocaleString('en-IN')
}

function RangeFilter({
  label,
  open,
  onToggle,
  minBound,
  maxBound,
  minValue,
  maxValue,
  onMinChange,
  onMaxChange,
  onApply,
  onClear,
  unit = '',
}) {
  const hasValue = minValue !== '' || maxValue !== ''
  const summary = hasValue
    ? `${minValue !== '' ? minValue : formatBound(minBound)}${unit} – ${maxValue !== '' ? maxValue : formatBound(maxBound)}${unit}`
    : label

  return (
    <div className={`rc-filter-col rc-range-filter${open ? ' open' : ''}`}>
      <button type="button" className="rc-custom-filter" onClick={onToggle} aria-expanded={open}>
        <p className="rc-filter-label">{summary}</p>
        <span className="rc-ng-arrow-wrapper"><span className="rc-ng-arrow" /></span>
      </button>
      {open && (
        <div className="rc-filter-panel">
          <p className="rc-filter-panel-hint">
            Range: {formatBound(minBound)}{unit} – {formatBound(maxBound)}{unit}
          </p>
          <div className="rc-filter-range-inputs">
            <label>
              <span>Min</span>
              <input
                type="number"
                min={minBound}
                max={maxBound}
                value={minValue}
                placeholder={String(minBound)}
                onChange={e => onMinChange(e.target.value)}
              />
            </label>
            <label>
              <span>Max</span>
              <input
                type="number"
                min={minBound}
                max={maxBound}
                value={maxValue}
                placeholder={String(maxBound)}
                onChange={e => onMaxChange(e.target.value)}
              />
            </label>
          </div>
          <div className="rc-filter-panel-actions">
            <button type="button" className="rc-filter-clear" onClick={onClear}>Clear</button>
            <button type="button" className="rc-filter-btn" onClick={onApply}>Apply</button>
          </div>
        </div>
      )}
    </div>
  )
}

/**
 * Matches rudraksha-ratna.com category / subcategory listing UI:
 * grey header, breadcrumb, title, description, tabs, filters, product grid
 */
const HIDE_CHILD_NAMES_SLUGS = new Set([
  // Rudraksha sections (Nepal / Java / Bracelets / Malas) now show names under images
  'c/online-puja-services',
  'idols',
])

/** Short, consistent card names (e.g. "3 Mukhi Nepal", "Ganesh Java (Indonesia)"). */
function cleanCardLabel(label = '') {
  const cleaned = String(label || '')
    .replace(/\bNepali\s+Rudraksha\b/gi, 'Nepal')
    .replace(/\s*[-–—]\s*Ganesh\s*Trunk\b/gi, '')
    .replace(/\s*[-–—]?\s*\bRegular\b/gi, '')
    .replace(/\s{2,}/g, ' ')
    .trim()
  return cleaned || label
}

const HIDE_PRODUCT_NAMES_SLUGS = new Set([])
export default function CategoryListingPage({
  slug = '',
  mainprodtype = null,
  title,
  breadcrumbs = [],
  description,
  descriptionHtml,
  tabs,
  childrenCards = [],
  products = [],
  keyFacts,
  faqs = [],
  bannerImage,
  loading = false,
  loadingMore = false,
  error = '',
  hasMore = false,
  onLoadMore,
  filterMeta = null,
  filters = {},
  onFiltersChange,
}) {
  const cleanSlug = String(slug || '').replace(/^\//, '')
  const isPujaPage =
    Number(mainprodtype) === 1
    || /^c\/online-puja-services$|^p\/.*puja|^k\/.*puja/i.test(cleanSlug)
  const hideChildNames = isPujaPage || HIDE_CHILD_NAMES_SLUGS.has(cleanSlug)
  // Yantra cards: the block takes the image's own height (no square letterbox).
  const isYantraPage = Number(mainprodtype) === 4 || /yantra/i.test(cleanSlug)
  const hideProductNames = HIDE_PRODUCT_NAMES_SLUGS.has(cleanSlug)
  // Product codes are not shown under cards in Rudraksha, Idols, Pujas or Yantras listings.
  const isRudrakshaPage = Number(mainprodtype) === 3 || /rudraksh/i.test(cleanSlug)
  const isIdolPage = Number(mainprodtype) === 5 || /idol|god-statues|goddess/i.test(cleanSlug)
  // Product codes are shown only on gemstone listings.
  const hideProductCodes =
    isPujaPage || isYantraPage || isRudrakshaPage || isIdolPage || !isGemstoneContext(cleanSlug, mainprodtype)
  const [activeTab, setActiveTab] = useState(null)
  const [openFaq, setOpenFaq] = useState(null)
  const [openRange, setOpenRange] = useState(null)
  const [draftMinPrice, setDraftMinPrice] = useState('')
  const [draftMaxPrice, setDraftMaxPrice] = useState('')
  const filtersRef = useRef(null)
  const { has: isWishlisted, toggleItem: toggleWishlist } = useWishlist()

  useEffect(() => {
    setDraftMinPrice(filters.minPrice ?? '')
    setDraftMaxPrice(filters.maxPrice ?? '')
  }, [filters.minPrice, filters.maxPrice])

  useEffect(() => {
    const onDoc = (e) => {
      if (filtersRef.current && !filtersRef.current.contains(e.target)) setOpenRange(null)
    }
    document.addEventListener('mousedown', onDoc)
    return () => document.removeEventListener('mousedown', onDoc)
  }, [])

  const contentTabs = useMemo(
    () => (tabs || []).filter(t => {
      const heading = String(t.heading || '').trim()
      if (/size\s*grade|bead\s*size|carat|dimension|ratti|size\s*guide/i.test(heading)) return false
      const text = String(t.html || '')
        .replace(/<[^>]+>/g, ' ')
        .replace(/&nbsp;/gi, ' ')
        .replace(/\s+/g, ' ')
        .trim()
      return Boolean(heading && text)
    }),
    [tabs]
  )

  const tabItems = useMemo(() => {
    const items = contentTabs.map(t => ({
      type: 'content',
      label: String(t.heading).trim(),
      html: t.html || '',
    }))
    if (faqs?.length) {
      items.push({ type: 'faqs', label: 'FAQs' })
    }
    return items
  }, [contentTabs, faqs])

  // Prices are only shown for puja listings (and energized add-ons on product pages).
  const showPriceFilter = isPujaPage && Boolean(filterMeta?.price)
  const showFilterBar = products.length > 0 || showPriceFilter || Boolean(filterMeta)

  const sortedProducts = useMemo(() => {
    let list = [...products]

    // Client-side safety net (API ignores some filters, e.g. price-only)
    if (filters.minPrice !== '' && filters.minPrice != null) {
      const min = Number(filters.minPrice)
      if (Number.isFinite(min)) list = list.filter(p => Number(p.price) >= min)
    }
    if (filters.maxPrice !== '' && filters.maxPrice != null) {
      const max = Number(filters.maxPrice)
      if (Number.isFinite(max)) list = list.filter(p => Number(p.price) <= max)
    }

    const sortBy = filters.sortBy || ''
    if (sortBy === 'price-asc') list.sort((a, b) => (a.price || 0) - (b.price || 0))
    if (sortBy === 'price-desc') list.sort((a, b) => (b.price || 0) - (a.price || 0))
    if (sortBy === 'name-asc') list.sort((a, b) => (a.name || '').localeCompare(b.name || ''))
    return list
  }, [products, filters])

  const showProducts = products.length > 0 || (showFilterBar && !loading)
  const showChildren = childrenCards.length > 0 && products.length === 0 && !showFilterBar

  const updateFilters = (patch) => {
    onFiltersChange?.({ ...filters, ...patch })
  }

  const applyPrice = () => {
    updateFilters({
      minPrice: draftMinPrice,
      maxPrice: draftMaxPrice,
    })
    setOpenRange(null)
  }

  const renderTabBody = (item) => {
    if (item.type === 'faqs') {
      return (
        <div className="rc-tab-panel">
          <div className="rc-accordion">
            {faqs.map((f, i) => (
              <div className="rc-accordion-item" key={i}>
                <h2 className="rc-accordion-header">
                  <button
                    type="button"
                    className={`rc-accordion-btn${openFaq === i ? '' : ' collapsed'}`}
                    onClick={() => setOpenFaq(openFaq === i ? null : i)}
                  >
                    <p className="rc-accordion-head">{f.q}</p>
                  </button>
                </h2>
                {openFaq === i && (
                  <div className="rc-accordion-body">
                    {f.aHtml
                      ? <div dangerouslySetInnerHTML={{ __html: f.aHtml }} />
                      : <p>{f.a}</p>}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )
    }

    const htmlHasHeading = /<h[1-6][\s>]/i.test(item.html || '')

    return (
      <div className="rc-tab-panel">
        {item.label && !htmlHasHeading && <h2>{item.label}</h2>}
        {item.html
          ? <div className="rc-tab-html" dangerouslySetInnerHTML={{ __html: item.html }} />
          : (
            <>
              {descriptionHtml
                ? <div className="rc-tab-html" dangerouslySetInnerHTML={{ __html: descriptionHtml }} />
                : <p>{description}</p>}
              {keyFacts && (
                <table className="rc-facts-table">
                  <tbody>
                    {keyFacts.map((f, i) => {
                      const [label, value] = f.split(':')
                      return (
                        <tr key={i}>
                          <th><strong>{label}:</strong></th>
                          <td>{value}</td>
                        </tr>
                      )
                    })}
                  </tbody>
                </table>
              )}
            </>
          )}
      </div>
    )
  }

  return (
    <div>
      <div className="rc-page-header">
        <div className="rc-page-header-inner">
          <div className="rc-header-left">
            <nav aria-label="Breadcrumb">
              <ol className="rc-breadcrumb">
                <li><Link to="/">Home</Link></li>
                {breadcrumbs.map((b, i) => (
                  <li key={b.to || b.label} className={i === breadcrumbs.length - 1 ? 'active' : ''}>
                    {i === breadcrumbs.length - 1 || !b.to
                      ? <span>{b.label}</span>
                      : <Link to={b.to}>{b.label}</Link>}
                  </li>
                ))}
              </ol>
            </nav>
            <h1 className="rc-page-title">{title}</h1>
            {description && <p className="rc-page-desc">{description}</p>}
          </div>
          <div className="rc-cat-banner">
            <img
              key={bannerImage || 'default-banner'}
              src={bannerImage || BRAND_LOGO}
              alt=""
              onError={onBrandLogoFallback}
            />
          </div>
        </div>

        {tabItems.length > 0 && (
          <ul className="rc-tab-list">
            {tabItems.map((t, i) => (
              <li
                key={`${t.label}-${i}`}
                className={activeTab === i ? 'active' : ''}
                onClick={() => setActiveTab(activeTab === i ? null : i)}
              >{t.label}</li>
            ))}
          </ul>
        )}
      </div>

      {activeTab != null && tabItems[activeTab] && renderTabBody(tabItems[activeTab])}

      {loading && products.length === 0 && (
        <section className="rc-products">
          <p className="rc-page-desc" style={{ textAlign: 'center', padding: '2rem' }}>Loading collection…</p>
        </section>
      )}

      {error && !loading && (
        <section className="rc-products">
          <p className="rc-page-desc" style={{ textAlign: 'center', padding: '2rem' }}>{error}</p>
        </section>
      )}

      {showProducts && (
        <>
          <section className="rc-filters mt-4" ref={filtersRef}>
            <div className="rc-filters-container">
              {showFilterBar && (
                <div className="rc-filters-row">
                  <div className="rc-filter-col">
                    <div className="rc-ng-select-wrap">
                      <div className="rc-ng-select-container">
                        <div className="rc-ng-value-container">
                          <div className="rc-ng-placeholder">
                            {filters.sortBy === 'name-asc' ? 'Name: A to Z' : 'Sort By'}
                          </div>
                        </div>
                        <span className="rc-ng-arrow-wrapper"><span className="rc-ng-arrow" /></span>
                      </div>
                      <select
                        className="rc-ng-select-native"
                        value={filters.sortBy || ''}
                        onChange={e => updateFilters({ sortBy: e.target.value })}
                      >
                        <option value="">Sort By</option>
                        <option value="name-asc">Name: A to Z</option>
                      </select>
                    </div>
                  </div>
                </div>
              )}
              <h2 className="rc-collection-heading">Gems & Jewels Online Collection</h2>
            </div>
          </section>

          <section className="rc-products">
            {loading && products.length === 0 ? null : sortedProducts.length === 0 ? (
              <p className="rc-page-desc" style={{ textAlign: 'center', padding: '1.5rem 0 2.5rem' }}>
                No products match these filters.
              </p>
            ) : (
              <div className={`rc-products-grid${isYantraPage ? ' rc-products-grid--fit-image' : ''}`}>
                {sortedProducts.map(p => {
                  const ProductTag = p.to && p.to !== '#' ? Link : 'a'
                  const linkProps = p.to && p.to !== '#'
                    ? { to: p.to }
                    : { href: '#' }
                  return (
                    <div className={`rc-product${p.onDemand ? ' is-on-demand' : ''}`} key={p.sku || p.id || p.name}>
                      <ProductTag className="rc-product-img-wrap" {...linkProps}>
                        {p.onDemand ? <span className="prod-badge prod-badge--on-demand">On Demand</span> : null}
                        <img
                          src={p.img}
                          alt={p.name}
                          className="rc-product-img"
                          loading="lazy"
                          onError={onBrandLogoFallback}
                        />
                      </ProductTag>
                      <button
                        type="button"
                        className={`rc-wishlist-btn${isWishlisted(p.to || p.slug) ? ' is-active' : ''}`}
                        aria-label={isWishlisted(p.to || p.slug) ? 'Remove from wishlist' : 'Save to wishlist'}
                        onClick={(e) => {
                          e.preventDefault()
                          e.stopPropagation()
                          toggleWishlist({
                            slug: p.to || p.slug,
                            name: p.name,
                            code: hideProductCodes ? '' : (p.sku || p.code),
                            image: p.img || p.image,
                          })
                        }}
                      >
                        <i className={isWishlisted(p.to || p.slug) ? 'fa-solid fa-heart' : 'fa-regular fa-heart'} />
                      </button>
                      {!hideProductNames && (
                        <ProductTag className="rc-product-name" {...linkProps}>{p.name}</ProductTag>
                      )}
                    </div>
                  )
                })}
              </div>
            )}
            {hasMore && (
              <div style={{ textAlign: 'center', padding: '1.5rem 0 2.5rem' }}>
                <button
                  type="button"
                  className="rc-filter-btn"
                  onClick={onLoadMore}
                  disabled={loadingMore}
                >
                  {loadingMore ? 'Loading…' : 'Load More'}
                </button>
              </div>
            )}
          </section>
        </>
      )}

      {showChildren && (
        <section className="rc-products">
          <h2 className="rc-collection-heading">Gems & Jewels Online Collection</h2>
          <div className="rc-products-grid">
            {childrenCards.map(c => (
              <Link
                to={c.to}
                className={`rc-product${c.onDemand ? ' is-on-demand' : ''}`}
                key={c.to}
              >
                <span className="rc-product-img-wrap">
                  {c.onDemand ? (
                    <span className="prod-badge prod-badge--on-demand">On Demand</span>
                  ) : null}
                  <img
                    src={c.img || BRAND_LOGO}
                    alt={c.label}
                    className="rc-product-img"
                    loading="lazy"
                    onError={onBrandLogoFallback}
                  />
                </span>
                {!hideChildNames && (
                  <span className="rc-product-name">
                    {cleanCardLabel(c.label)}
                  </span>
                )}
              </Link>
            ))}
          </div>
        </section>
      )}

      {!loading && !error && !showProducts && !showChildren && (
        <section className="rc-products">
          <h2 className="rc-collection-heading">Gems & Jewels Online Collection</h2>
          <div className="rc-products-grid">
            <div className="rc-product">
              <div className="rc-product-img-wrap">
                <img src={BRAND_LOGO} alt={title} className="rc-product-img" onError={onBrandLogoFallback} />
              </div>
              <p className="rc-product-name">{title}</p>
              <div className="rc-product-details">
                <p>Products for this category will appear here. Contact us with the category name to enquire.</p>
              </div>
            </div>
          </div>
        </section>
      )}
    </div>
  )
}
