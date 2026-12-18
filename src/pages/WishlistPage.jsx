import { Link } from 'react-router-dom'
import { useWishlist } from '../context/WishlistContext'
import { getProductThumb } from '../data/productThumb'
import { onBrandLogoFallback } from '../data/brand'

export default function WishlistPage() {
  const { items, removeItem, clearWishlist, count } = useWishlist()

  if (!items.length) {
    return (
      <section className="pd-cart-page">
        <h1>Your Wishlist</h1>
        <p className="pd-cart-empty">No saved products yet.</p>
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
        <h1>Your Wishlist ({count})</h1>
        <button type="button" className="pd-link-btn" onClick={clearWishlist}>Clear wishlist</button>
      </div>

      <div className="pd-cart-list">
        {items.map(item => (
          <article className="pd-cart-row" key={item.key}>
            <Link to={`/${item.slug}`} className="pd-cart-thumb">
              <img
                src={getProductThumb(item.slug, item.image)}
                alt={item.name}
                onError={onBrandLogoFallback}
              />
            </Link>
            <div className="pd-cart-info">
              <Link to={`/${item.slug}`} className="pd-cart-name">{item.name}</Link>
              <Link to={`/${item.slug}`} className="pd-btn pd-btn-outline" style={{ marginTop: 10, display: 'inline-flex' }}>
                View product
              </Link>
            </div>
            <div className="pd-cart-side">
              <button
                type="button"
                className="pd-link-btn"
                onClick={() => removeItem(item.key)}
                aria-label="Remove from wishlist"
              >
                <i className="fa-solid fa-heart" style={{ color: '#e53935', marginRight: 6 }} />
                Remove
              </button>
            </div>
          </article>
        ))}
      </div>
    </section>
  )
}
