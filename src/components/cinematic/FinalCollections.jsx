import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { FINAL_COLLECTIONS } from './cinematicAssets'

const WHY_ITEMS = [
  { icon: 'fa-certificate', label: 'Lab Certified', sub: 'Every gemstone verified' },
  { icon: 'fa-om', label: 'Vedic Energised', sub: 'Rituals by expert pandits' },
  { icon: 'fa-globe', label: 'Ships Worldwide', sub: 'Secure & insured delivery' },
  { icon: 'fa-star', label: '25+ Years Trust', sub: 'Serving since 1997' },
]

export default function FinalCollections() {
  return (
    <section id="cin-final" className="cin-final">
      <div className="cin-final-inner">

        {/* Why us strip */}
        <motion.div
          className="cin-why-strip"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.6 }}
        >
          {WHY_ITEMS.map((w) => (
            <div key={w.label} className="cin-why-item">
              <i className={`fa-solid ${w.icon} cin-why-icon`} />
              <div>
                <strong>{w.label}</strong>
                <span>{w.sub}</span>
              </div>
            </div>
          ))}
        </motion.div>

        {/* Section heading */}
        <p className="cin-eyebrow" style={{ marginTop: '3.5rem' }}>All Collections</p>
        <motion.h2
          className="cin-title"
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.4 }}
          transition={{ duration: 0.7 }}
        >
          Explore Our Divine Collections
        </motion.h2>
        <p className="cin-subtitle cin-final-lead">
          Handpicked Rudraksha, natural Jyotish gemstones, sacred yantras and idols — continue into the catalogue.
        </p>

        <div className="cin-final-grid">
          {FINAL_COLLECTIONS.map((item, i) => (
            <motion.div
              key={item.key}
              initial={{ opacity: 0, y: 36 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.55, delay: i * 0.07 }}
            >
              <Link to={item.to} className="cin-final-card">
                <span className="cin-final-media">
                  <img src={item.img} alt={item.label} loading="lazy" />
                </span>
                <span className="cin-final-meta">
                  <strong>{item.label}</strong>
                  <em>Explore Collection</em>
                </span>
              </Link>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  )
}
