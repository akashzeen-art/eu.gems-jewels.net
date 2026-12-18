import { Link } from 'react-router-dom'
import { Heart, Search, ShoppingBag, User } from 'lucide-react'
import { useCart } from '../../context/CartContext'
import { useWishlist } from '../../context/WishlistContext'

export default function MaisonNavbar({ onSearch, wishActive, onToggleWish }) {
  const { count } = useCart()
  const { count: wishCount } = useWishlist()

  return (
    <header className="maison-nav">
      <div className="maison-nav-inner">
        <button type="button" className="maison-icon-btn" aria-label="Search" onClick={onSearch}>
          <Search size={18} strokeWidth={1.5} />
        </button>

        <Link to="/" className="maison-brand">
          <span className="maison-brand-name">MAISON</span>
          <span className="maison-brand-sub">DIAMONDS &amp; FINE JEWELLERY</span>
        </Link>

        <div className="maison-nav-actions">
          <button
            type="button"
            className={`maison-icon-btn${wishActive || wishCount > 0 ? ' is-active' : ''}`}
            aria-label="Wishlist"
            onClick={onToggleWish}
          >
            <Heart size={18} strokeWidth={1.5} fill={wishActive ? 'currentColor' : 'none'} />
          </button>
          <Link to="/wishlist" className="maison-icon-btn" aria-label="Account wishlist">
            <User size={18} strokeWidth={1.5} />
          </Link>
          <Link to="/cart" className="maison-icon-btn maison-bag" aria-label="Shopping bag">
            <ShoppingBag size={18} strokeWidth={1.5} />
            {count > 0 && <span className="maison-bag-count">{count}</span>}
          </Link>
        </div>
      </div>
    </header>
  )
}
