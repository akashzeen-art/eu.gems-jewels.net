import { Link } from 'react-router-dom'
import { whatsAppHref } from '../components/WhatsAppFab'
import { BRAND_NAME } from '../data/brand'
import '../App.css'

export default function ContactUs() {
  return (
    <div className="contact-page">
      <div className="rc-page-header">
        <div className="rc-page-header-inner">
          <div className="rc-header-left">
            <nav aria-label="Breadcrumb">
              <ol className="rc-breadcrumb">
                <li><Link to="/">Home</Link></li>
                <li className="active"><span>Contact Us</span></li>
              </ol>
            </nav>
            <h1 className="rc-page-title">Contact Us</h1>
            <p className="rc-page-desc">
              Reach {BRAND_NAME} for product orders and enquiries.
            </p>
          </div>
        </div>
      </div>

      <section className="contact-section">
        <div className="contact-card">
          <h2>Get in touch</h2>
          <p className="contact-company">{BRAND_NAME}</p>

          <div className="contact-actions">
            <a
              className="pd-btn pd-btn-whatsapp"
              href={whatsAppHref()}
              target="_blank"
              rel="noreferrer"
            >
              WhatsApp
            </a>
          </div>
        </div>
      </section>
    </div>
  )
}
