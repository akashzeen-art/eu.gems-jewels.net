import { motion } from 'framer-motion'
import SceneShell from './SceneShell'
import { CINEMATIC_ASSETS, CINEMATIC_ROUTES } from './cinematicAssets'
import { useIsMobile, usePrefersReducedMotion } from './usePrefersReducedMotion'
import { useScrollProgress } from './useScrollProgress'

const ORBIT_ITEMS = [
  { src: CINEMATIC_ASSETS.gemstone, label: 'Yellow Sapphire' },
  { src: CINEMATIC_ASSETS.yantra, label: 'Sri Yantra' },
  { src: CINEMATIC_ASSETS.idol, label: 'Brass Idol' },
  { src: CINEMATIC_ASSETS.puja, label: 'Sacred Puja' },
  { src: CINEMATIC_ASSETS.gemstoneBlue, label: 'Blue Sapphire' },
  { src: CINEMATIC_ASSETS.yantraSilver, label: 'Silver Yantra' },
]

function HeroStage({ reducedMotion, mobile }) {
  const items = mobile ? ORBIT_ITEMS.slice(0, 4) : ORBIT_ITEMS

  return (
    <div className="cin-hero-stage">
      <div className="cin-hero-aura" aria-hidden="true" />
      <div className="cin-hero-dust" aria-hidden="true">
        {Array.from({ length: mobile ? 10 : 18 }, (_, i) => (
          <span key={i} style={{ '--i': i }} />
        ))}
      </div>

      <div
        className={`cin-hero-orbit${reducedMotion ? ' is-static' : ''}`}
        aria-hidden="true"
      >
        {items.map((item, i) => {
          const angle = (i / items.length) * 360
          return (
            <div
              key={item.label}
              className="cin-hero-orbit-slot"
              style={{ '--angle': `${angle}deg` }}
            >
              <div className="cin-hero-orbit-card">
                <img src={item.src} alt="" />
              </div>
            </div>
          )
        })}
      </div>

      <motion.figure
        className="cin-hero-core"
        initial={{ opacity: 0, scale: 0.92 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
      >
        <div className="cin-hero-core-ring" aria-hidden="true" />
        <img
          src={CINEMATIC_ASSETS.rudrakshaAlt}
          alt="Nepal Rudraksha"
          className="cin-hero-core-img"
        />
      </motion.figure>
    </div>
  )
}

const TRUST_ITEMS = [
  'Authentic & Certified',
  'Energised by Pandits',
  'Worldwide Shipping',
  '25+ Years of Trust',
]

export default function CinematicHero() {
  const { onProgress } = useScrollProgress()
  const reducedMotion = usePrefersReducedMotion()
  const mobile = useIsMobile()

  return (
    <SceneShell
      id="cin-hero"
      className="cin-hero"
      eyebrow="Gems & Jewels"
      title="Sacred Energy, Delivered"
      subtitle="Authentic Rudraksha, natural Jyotish gemstones, yantras, idols and pujas — sourced and energised with care."
      primary={{ to: CINEMATIC_ROUTES.rudraksha, label: 'Explore Collection' }}
      secondary={{ to: CINEMATIC_ROUTES.gemstones, label: 'View Gemstones' }}
      align="center"
      pinMultiplier={mobile ? 0.85 : 1.05}
      onProgress={onProgress}
      TitleTag="h1"
    >
      <HeroStage reducedMotion={reducedMotion} mobile={mobile} />
      <motion.div
        className="cin-trust-strip"
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 1.2, duration: 0.6 }}
        aria-hidden="true"
      >
        {TRUST_ITEMS.map((item, i) => (
          <span key={item} className="cin-trust-item">
            {i > 0 && <span className="cin-trust-dot" />}
            {item}
          </span>
        ))}
      </motion.div>
      <motion.div
        className="cin-scroll-hint"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.4 }}
      >
        <span className="cin-scroll-arrow" />
        <span>Scroll</span>
      </motion.div>
    </SceneShell>
  )
}
