import { useEffect, useRef, useState } from 'react'
import { NavLink, Link, useNavigate } from 'react-router-dom'
import { navLinks } from '../data/categories'
import { useCart } from '../context/CartContext'
import { useWishlist } from '../context/WishlistContext'
import { useAuth } from '../context/AuthContext'
import { searchProductsByName } from '../api/productSearch'
import { getProductThumb } from '../data/productThumb'
import { BRAND_LOGO, onBrandLogoFallback } from '../data/brand'
import '../App.css'

const PREVIEW_COUNT = 8
const HEADER_PREVIEW = 6
const SECTION_PREVIEW = 5

function LinkList({ links, onNavigate, preview, linkClassName }) {
  const list = links || []
  const visible = list.slice(0, preview)
  return (
    <ul>
      {visible.map(item => (
        <li key={item.to}>
          <Link to={item.to} className={linkClassName} onClick={onNavigate}>
            {item.label}
          </Link>
        </li>
      ))}
    </ul>
  )
}

function MegaColumn({ col, onNavigate }) {
  if (col.sections?.length) {
    return (
      <div className="mega-col">
        {col.sections.map(sec => {
          const total = (sec.links || []).length
          const hasMore = total > SECTION_PREVIEW
          return (
            <div className="mega-section" key={sec.title}>
              <Link to={sec.to || '#'} className="mega-col-title" onClick={onNavigate}>
                {sec.title}
              </Link>
              <LinkList
                links={sec.links}
                onNavigate={onNavigate}
                preview={SECTION_PREVIEW}
              />
              {(hasMore || sec.to) && (
                <Link to={sec.to || '#'} className="mega-view-all" onClick={onNavigate}>
                  View All{hasMore ? ` (${total})` : ''}
                </Link>
              )}
            </div>
          )
        })}
      </div>
    )
  }

  if (col.headerOnly) {
    return (
      <div className="mega-col mega-col-headers">
        <LinkList
          links={col.links}
          onNavigate={onNavigate}
          preview={HEADER_PREVIEW}
          linkClassName="mega-header-link"
        />
      </div>
    )
  }

  const total = (col.links || []).length
  const hasMore = total > PREVIEW_COUNT

  return (
    <div className="mega-col">
      {col.to ? (
        <Link to={col.to} className="mega-col-title" onClick={onNavigate}>{col.title}</Link>
      ) : col.title ? (
        <p className="mega-col-title">{col.title}</p>
      ) : null}
      <LinkList links={col.links} onNavigate={onNavigate} preview={PREVIEW_COUNT} />
      {(col.showViewAll || hasMore) && col.to && (
        <Link to={col.to} className="mega-view-all" onClick={onNavigate}>
          View All{hasMore ? ` (${total})` : ''}
        </Link>
      )}
    </div>
  )
}

export default function Navbar() {
  const navigate = useNavigate()
  const [menuOpen, setMenuOpen] = useState(false)
  const [openDropdown, setOpenDropdown] = useState(null)
  const [mobileOpenCat, setMobileOpenCat] = useState(null)
  const [searchOpen, setSearchOpen] = useState(false)
  const [query, setQuery] = useState('')
  const [results, setResults] = useState([])
  const [searching, setSearching] = useState(false)
  const [showResults, setShowResults] = useState(false)
  const searchWrapRef = useRef(null)
  const inputRef = useRef(null)
  const { count } = useCart()
  const { count: wishCount } = useWishlist()
  const { user, isLoggedIn } = useAuth()

  const close = () => setOpenDropdown(null)

  const closeSearch = () => {
    setShowResults(false)
    setSearchOpen(false)
  }

  useEffect(() => {
    const q = query.trim()
    if (q.length < 2) {
      setResults([])
      setSearching(false)
      return undefined
    }

    let active = true
    setSearching(true)
    const timer = window.setTimeout(() => {
      searchProductsByName(q, 12)
        .then((rows) => {
          if (!active) return
          setResults(rows)
          setShowResults(true)
        })
        .catch(() => {
          if (!active) return
          setResults([])
        })
        .finally(() => {
          if (active) setSearching(false)
        })
    }, 220)

    return () => {
      active = false
      window.clearTimeout(timer)
    }
  }, [query])

  useEffect(() => {
    if (!searchOpen) return undefined
    const t = window.setTimeout(() => inputRef.current?.focus(), 30)
    return () => window.clearTimeout(t)
  }, [searchOpen])

  useEffect(() => {
    const onDoc = (e) => {
      if (!searchWrapRef.current?.contains(e.target)) setShowResults(false)
    }
    document.addEventListener('mousedown', onDoc)
    return () => document.removeEventListener('mousedown', onDoc)
  }, [])

  const goToResult = (to) => {
    setQuery('')
    setResults([])
    closeSearch()
    setMenuOpen(false)
    navigate(to)
  }

  const onSearchSubmit = (e) => {
    e.preventDefault()
    if (results[0]) goToResult(results[0].to)
  }

  return (
    <nav className="navbar">
      <div className="nav-middle">
        <NavLink to="/" className="nav-logo" onClick={() => setMenuOpen(false)}>
          <img src={BRAND_LOGO} alt="Gems & Jewels" className="logo-desk" onError={onBrandLogoFallback} />
          <img src={BRAND_LOGO} alt="Gems & Jewels" className="logo-mob" onError={onBrandLogoFallback} />
        </NavLink>

        <div className={`nav-search-wrap${searchOpen ? ' open' : ''}`} ref={searchWrapRef}>
          <form className={`nav-search${searchOpen ? ' open' : ''}`} onSubmit={onSearchSubmit} role="search">
            <input
              ref={inputRef}
              type="search"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value)
                setShowResults(true)
              }}
              onFocus={() => {
                if (query.trim().length >= 2) setShowResults(true)
              }}
              placeholder="Search products by name"
              aria-label="Search products by name"
              autoComplete="off"
            />
            <button type="submit" aria-label="Search">
              <i className="fa-solid fa-magnifying-glass" />
            </button>
          </form>

          {showResults && query.trim().length >= 2 && (
            <div className="nav-search-results" role="listbox">
              {searching && <p className="nav-search-status">Searching…</p>}
              {!searching && results.length === 0 && (
                <p className="nav-search-status">No products found for “{query.trim()}”</p>
              )}
              {!searching && results.map((item) => (
                <button
                  type="button"
                  key={item.slug}
                  className="nav-search-item"
                  role="option"
                  onClick={() => goToResult(item.to)}
                >
                  <img
                    src={getProductThumb(item.slug)}
                    alt=""
                    onError={onBrandLogoFallback}
                  />
                  <span>{item.name}</span>
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="nav-icons">
          <button
            type="button"
            className="icon-btn search-toggle"
            aria-label="Search"
            onClick={() => setSearchOpen((o) => !o)}
          >
            <i className="fa-solid fa-magnifying-glass" />
          </button>
          <Link to="/wishlist" className="nav-cart" aria-label="Wishlist">
            <i className={wishCount > 0 ? 'fa-solid fa-heart' : 'fa-regular fa-heart'} />
            {wishCount > 0 && <span className="nav-cart-count">{wishCount}</span>}
          </Link>
          <Link to="/cart" className="nav-cart" aria-label="Cart">
            <i className="fa-solid fa-cart-shopping" />
            {count > 0 && <span className="nav-cart-count">{count}</span>}
          </Link>
          <Link
            to="/account"
            className={`nav-cart nav-account${isLoggedIn ? ' is-active' : ''}`}
            aria-label={isLoggedIn ? 'My Account' : 'Sign in'}
            title={isLoggedIn ? (user?.fullName || 'My Account') : 'My Account'}
          >
            <i className={`fa-${isLoggedIn ? 'solid' : 'regular'} fa-user`} />
          </Link>
          <button
            type="button"
            className="hamburger"
            aria-label="Menu"
            onClick={() => {
              setMenuOpen((o) => {
                if (o) setMobileOpenCat(null)
                return !o
              })
            }}
          >
            <i className={`fa-solid ${menuOpen ? 'fa-xmark' : 'fa-bars'}`} />
          </button>
        </div>
      </div>

      <div className="nav-bottom">
        <div className="nav-bottom-inner">
          {navLinks.map(l => {
            const cols = l.dropdown?.columns || []
            const hasDropdown = cols.length > 0
            const isOpen = hasDropdown && openDropdown === l.to
            if (!hasDropdown) {
              return (
                <NavLink
                  key={l.to}
                  to={l.to}
                  className={`nav-dropdown-trigger nav-simple-link${l.blink ? ' nav-blink' : ''}`}
                >
                  {l.label}
                </NavLink>
              )
            }
            return (
              <div
                key={l.to}
                className={`nav-item-dropdown${isOpen ? ' is-open' : ''}`}
                onMouseEnter={() => setOpenDropdown(l.to)}
                onMouseLeave={() => setOpenDropdown(null)}
              >
                <NavLink to={l.to} className="nav-dropdown-trigger">
                  {l.label} <i className="fa-solid fa-angle-down nav-arrow-icon" />
                </NavLink>

                {isOpen && (
                  <div className="mega-dropdown" style={{ '--mega-cols': cols.length }}>
                    <div className="mega-dropdown-inner">
                      {cols.map((col, i) => (
                        <MegaColumn
                          key={`${l.to}-${col.title || col.sections?.[0]?.title || i}`}
                          col={col}
                          onNavigate={close}
                        />
                      ))}
                    </div>
                    {l.dropdown?.footerLink && (
                      <div className="mega-footer-link">
                        <Link to={l.dropdown.footerLink.to} onClick={close}>
                          {l.dropdown.footerLink.label}
                        </Link>
                      </div>
                    )}
                  </div>
                )}
              </div>
            )
          })}
        </div>
      </div>

      {menuOpen && (
        <div className="mobile-menu">
          {navLinks.map((l) => {
            const cols = l.dropdown?.columns || []
            const hasDropdown = cols.length > 0
            const isOpen = mobileOpenCat === l.to

            // Subcategory titles only (not every product link).
            const subcats = []
            for (const col of cols) {
              if (col.sections?.length) {
                for (const sec of col.sections) {
                  if (sec.title) subcats.push({ label: sec.title, to: sec.to || l.to })
                }
              } else if (col.headerOnly && col.links?.length) {
                for (const item of col.links) {
                  if (item.label && item.to) subcats.push({ label: item.label, to: item.to })
                }
              } else if (col.title) {
                subcats.push({ label: col.title, to: col.to || l.to })
              }
            }

            if (!hasDropdown) {
              return (
                <div key={l.to} className="mobile-menu-group">
                  <NavLink
                    to={l.to}
                    onClick={() => {
                      setMenuOpen(false)
                      setMobileOpenCat(null)
                    }}
                    className={`mobile-menu-parent${l.blink ? ' nav-blink' : ''}`}
                  >
                    {l.label}
                  </NavLink>
                </div>
              )
            }

            return (
              <div key={l.to} className={`mobile-menu-group${isOpen ? ' is-open' : ''}`}>
                <button
                  type="button"
                  className={`mobile-menu-parent mobile-menu-toggle${l.blink ? ' nav-blink' : ''}`}
                  aria-expanded={isOpen}
                  onClick={() => setMobileOpenCat(isOpen ? null : l.to)}
                >
                  <span>{l.label}</span>
                  <i className={`fa-solid fa-angle-${isOpen ? 'up' : 'down'}`} aria-hidden="true" />
                </button>
                {isOpen ? (
                  <div className="mobile-menu-panel">
                    {subcats.map((item) => (
                      <Link
                        key={`${l.to}-${item.to}`}
                        to={item.to}
                        className="mobile-menu-sub"
                        onClick={() => {
                          setMenuOpen(false)
                          setMobileOpenCat(null)
                        }}
                      >
                        {item.label}
                      </Link>
                    ))}
                    <Link
                      to={l.to}
                      className="mobile-menu-sub mobile-menu-viewall"
                      onClick={() => {
                        setMenuOpen(false)
                        setMobileOpenCat(null)
                      }}
                    >
                      View all {l.label} →
                    </Link>
                  </div>
                ) : null}
              </div>
            )
          })}
        </div>
      )}
    </nav>
  )
}
