import { Link } from 'react-router-dom'
import '../App.css'

export default function TermsOfSale() {
  return (
    <div className="legal-page">
      <div className="rc-page-header">
        <div className="rc-page-header-inner">
          <div className="rc-header-left">
            <nav aria-label="Breadcrumb">
              <ol className="rc-breadcrumb">
                <li><Link to="/">Home</Link></li>
                <li className="active"><span>Terms of Sale</span></li>
              </ol>
            </nav>
            <h1 className="rc-page-title">Terms of Sale</h1>
            <p className="rc-page-desc">
              These terms apply to all purchases from Gems &amp; Jewels.
            </p>
          </div>
        </div>
      </div>

      <section className="legal-section">
        <article className="legal-card">
          <h2>General</h2>
          <p>
            These terms of sale apply to all goods sold in this shop. All product names and logos
            are trademarks of their creators. Pictures of product presentations shown on
            Gems &amp; Jewels are sample photos. Due to the nature of these products, each item is
            unique in its own way and therefore your actual product can vary in shape and look.
          </p>

          <h2>Prices and payment instructions</h2>
          <p>
            All prices are displayed in Indian Rupees (INR). The checkout currency will be
            displayed in INR unless otherwise stated at the time of payment.
          </p>
          <p>
            After placing your order, you can make an immediate payment using a credit/debit card,
            UPI, or other online payment methods offered at checkout. Payments by cheque, money
            order, bank transfer, or cash must be completed within 14 days of placing your order,
            unless other arrangements have been made.
          </p>
          <p>
            We accept the following payment methods: Visa, Mastercard, credit/debit cards, UPI,
            cheque, money order, bank transfer, and cash (where arranged in advance).
          </p>

          <h2>Shipping</h2>
          <p>
            Item(s) will be shipped immediately after receipt of funds. If an item is found to be
            in damaged condition, you are requested to file a claim immediately on receipt of your
            damaged package with your delivery partner or postal service; later claims may not be
            accepted. We will only replace or refund orders if you filed such a claim promptly upon
            receipt. We will then provide a replacement or refund and take care of further
            insurance issues where applicable. Packages are considered lost if they haven&apos;t
            arrived within 6 weeks after your order has been placed.
          </p>

          <h2>Ownership</h2>
          <p>
            Gems &amp; Jewels holds ownership of any product until the time the item is fully paid
            — for example, until a cheque is cleared by your issuing bank or a credit/debit card
            or UPI payment has been cleared finally.
          </p>

          <h2>Guarantee</h2>
          <p>
            Gems &amp; Jewels guarantees the authenticity of any item sold on our website. Please
            note that this guarantee is void if you alter or change any presentation or item,
            remove accompanying documentation, or misplace any of the documentation that comes
            with it. All products are sold under the applicable laws of India.
          </p>

          <h2>Return policy</h2>
          <p>
            Gems &amp; Jewels offers a 7-day return policy from the day of receipt for any item
            sold by Gems &amp; Jewels, with a full refund and no questions asked. Please note that
            all refunds exclude shipping costs.
          </p>

          <h2>Privacy &amp; data protection</h2>
          <p>
            Your data is secured and is not shared with anyone.
          </p>
          <p>
            This data protection declaration explains how we process personal data in a clear and
            transparent way. Personal data means any information that relates to an identified or
            identifiable person — for example your name, age, address, telephone number, date of
            birth, email address, IP address, or how you use this website.
          </p>
          <p>
            Information that cannot reasonably be linked to you (for example anonymised data) is
            not personal data. We process personal data — such as collecting, using, storing, or
            sharing it — only with a lawful basis and for a clear purpose.
          </p>
          <p>
            We delete stored personal data once the purpose of processing is complete and there is
            no legitimate reason to keep it. Specific storage periods may apply for individual
            processes. We may also retain data where needed to assert, exercise, or defend legal
            claims, or where Indian law requires retention.
          </p>

          <h2>Do you use cookies?</h2>
          <p>
            Cookies are small text files stored in your browser when you visit our website. Some
            information may also be kept in your browser&apos;s local storage. Certain site
            features — such as cart, wishlist, and payment flows — may not work properly without
            cookies or local storage.
          </p>
          <p>
            You can control or delete cookies through your browser settings. If you block them,
            some parts of the website may not function as expected.
          </p>
        </article>
      </section>
    </div>
  )
}
