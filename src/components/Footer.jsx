import { Link } from 'react-router-dom'
import { BRAND_LOGO, onBrandLogoFallback } from '../data/brand'
import '../App.css'

export default function Footer() {
  return (
    <footer className="footer">
      <div className="footer-inner">
        <div className="footer-brand">
          <img src={BRAND_LOGO} alt="Gems & Jewels" onError={onBrandLogoFallback} />
          <p>
            Authentic Rudraksha, gemstones, yantras and idols —
            guided by tradition and care.
          </p>
        </div>

        <div className="footer-grid footer-grid-2">
          <div className="footer-col">
            <h4>Shop</h4>
            <ul>
              <li><Link to="/rudraksha">Rudraksha</Link></li>
              <li><Link to="/p/natural-jyotish-gemstones">Gemstones</Link></li>
              <li><Link to="/yantra">Yantras</Link></li>
              <li><Link to="/idols">Idols</Link></li>
            </ul>
          </div>
          <div className="footer-col">
            <h4>Guidance</h4>
            <ul>
              <li><Link to="/contact-us">Contact Us</Link></li>
              <li><Link to="/terms-of-sale">Terms of Sale</Link></li>
              <li><Link to="/cart">Cart</Link></li>
              <li><Link to="/account">My Account</Link></li>
            </ul>
          </div>
        </div>
      </div>

      <div className="footer-bottom">
        <p>All Rights Reserved | Copyright © Gems & Jewels</p>
      </div>
    </footer>
  )
}
