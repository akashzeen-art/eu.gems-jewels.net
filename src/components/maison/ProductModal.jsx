import { AnimatePresence, motion } from 'framer-motion'
import { X } from 'lucide-react'
import { PRODUCT } from '../../hooks/useRingCustomization'

export default function ProductModal({ open, onClose, goldLabel, diamondLabel }) {
  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="maison-modal-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
        >
          <motion.div
            className="maison-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="maison-modal-title"
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 16 }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            onClick={e => e.stopPropagation()}
          >
            <button type="button" className="maison-modal-close" onClick={onClose} aria-label="Close">
              <X size={18} />
            </button>
            <p className="maison-eyebrow">{PRODUCT.eyebrow}</p>
            <h2 id="maison-modal-title">{PRODUCT.product}</h2>
            <p className="maison-modal-lead">{PRODUCT.description}</p>
            <dl className="maison-modal-specs">
              <div><dt>Collection</dt><dd>{PRODUCT.collection}</dd></div>
              <div><dt>Material</dt><dd>{PRODUCT.material} · {goldLabel}</dd></div>
              <div><dt>Diamond</dt><dd>{diamondLabel} cut · VS clarity</dd></div>
              <div><dt>Price</dt><dd>{PRODUCT.priceLabel}</dd></div>
            </dl>
            <p className="maison-modal-note">
              Each Celestial ring is hand-finished by master jewellers. The solitaire setting is engineered
              for maximum light return, with a comfort-fit 18K band.
            </p>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
