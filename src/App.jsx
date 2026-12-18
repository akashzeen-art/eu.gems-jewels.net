import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import './App.css'
import Navbar from './components/Navbar'
import Footer from './components/Footer'
import WhatsAppFab from './components/WhatsAppFab'
import ScrollToTop from './components/ScrollToTop'
import LegacyLinkGuard from './components/LegacyLinkGuard'
import { CartProvider } from './context/CartContext'
import { WishlistProvider } from './context/WishlistContext'
import { AuthProvider } from './context/AuthContext'
import { CurrencyProvider } from './context/CurrencyContext'
import Home from './pages/Home'
import CartPage from './pages/CartPage'
import WishlistPage from './pages/WishlistPage'
import AccountPage from './pages/AccountPage'
import CatalogPage, { MainCategoryPage } from './pages/CatalogPage'
import ProductPage from './pages/ProductPage'
import ContactUs from './pages/ContactUs'
import TermsOfSale from './pages/TermsOfSale'

export default function App() {
  return (
    <BrowserRouter>
      <CurrencyProvider>
      <CartProvider>
      <WishlistProvider>
      <AuthProvider>
        <ScrollToTop />
        <LegacyLinkGuard />
        <Navbar />
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/cart" element={<CartPage />} />
          <Route path="/wishlist" element={<WishlistPage />} />
          <Route path="/account" element={<AccountPage />} />
          <Route path="/contact-us" element={<ContactUs />} />
          <Route path="/terms-of-sale" element={<TermsOfSale />} />
          <Route path="/privacy-policy" element={<Navigate to="/terms-of-sale" replace />} />

          <Route path="/rudraksha" element={<MainCategoryPage type="rudraksha" />} />
          <Route path="/gemstones" element={<Navigate to="/p/natural-jyotish-gemstones" replace />} />
          <Route path="/yantra" element={<MainCategoryPage type="yantra" />} />
          <Route path="/idols" element={<MainCategoryPage type="idols" />} />
          <Route path="/pujas" element={<Navigate to="/" replace />} />
          <Route path="/consultation" element={<Navigate to="/" replace />} />

          <Route path="/c/*" element={<CatalogPage prefix="c" />} />
          <Route path="/k/*" element={<CatalogPage prefix="k" />} />
          <Route path="/p/*" element={<CatalogPage prefix="p" />} />
          <Route path="/buy/*" element={<ProductPage />} />

          <Route path="/rudraksha/1-mukhi-nepal" element={<Navigate to="/buy/one-mukhi-half-moon" replace />} />
          <Route path="/rudraksha/2-mukhi-nepal" element={<Navigate to="/buy/rare-two-mukhi-from-nepal" replace />} />
          <Route path="/rudraksha/3-mukhi-nepal" element={<Navigate to="/buy/three-mukhi-round-from-nepal" replace />} />
          <Route path="/rudraksha/4-mukhi-nepal" element={<Navigate to="/buy/four-mukhi-from-nepal" replace />} />
          <Route path="/rudraksha/5-mukhi-nepal" element={<Navigate to="/buy/five-mukhi-from-nepal" replace />} />
          <Route path="/rudraksha/:rest" element={<Navigate to="/rudraksha" replace />} />
          <Route path="/gemstones/:rest" element={<Navigate to="/gemstones" replace />} />
          <Route path="/yantra/:rest" element={<Navigate to="/yantra" replace />} />
          <Route path="/idols/:rest" element={<Navigate to="/idols" replace />} />
          <Route path="/pujas/:rest" element={<Navigate to="/" replace />} />
        </Routes>
        <Footer />
        <WhatsAppFab />
      </AuthProvider>
      </WishlistProvider>
      </CartProvider>
      </CurrencyProvider>
    </BrowserRouter>
  )
}
