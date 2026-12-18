import { useEffect, useLayoutEffect, useRef } from 'react'
import { Link } from 'react-router-dom'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import './DivineCinema.css'

gsap.registerPlugin(ScrollTrigger)

/* The site navbar is sticky, so every pinned world must sit below it
   (otherwise the top of each scene is hidden underneath the header). */
const getNavHeight = () => document.querySelector('.navbar')?.offsetHeight || 0
const pinStart = () => `top top+=${getNavHeight()}`

/* Pin travel stays short so sections hand off without a long empty scroll.
   Gateway uses pinSpacing:false so Rudraksha rises over it (no hero→card gap). */
const worldPin = (el, { end = '+=36%', pinSpacing = true } = {}) => ({
  trigger: el,
  start: pinStart,
  end,
  pin: true,
  pinSpacing,
  scrub: 0.4,
  anticipatePin: 1,
  invalidateOnRefresh: true,
})

/* The yantra drifts to the left side on desktop; on phones it stays centred above the copy. */
const isPhone = () => window.matchMedia('(max-width: 640px)').matches
const yantraDrift = () => (isPhone() ? 0 : '-28vw')
const thaliDrift = () => (isPhone() ? 0 : '28vw')

/* ── Particles (shared floating dots used by every world) ── */
function Particles({ count = 20, className = '' }) {
  return (
    <div className={`dc-particles ${className}`} aria-hidden="true">
      {Array.from({ length: count }, (_, i) => (
        <span key={i} className="dc-particle" style={{ '--i': i, '--total': count }} />
      ))}
    </div>
  )
}

/* Stats data for gateway */
const GATEWAY_STATS = [
  { value: '1900+', label: 'Gems sold last month' },
  { value: '5000+', label: 'Pujas conducted every month' },
  { value: '200+',  label: 'Astrologers & Gurujis on platform' },
  { value: '20+',   label: 'Energized Rudraksha sold daily' },
  { value: '1',     label: 'Blessed Yantra sold every hour' },
]

function WorldGateway() {
  const ref        = useRef(null)
  const pillarsRef = useRef(null)
  const titleRef   = useRef(null)
  const doorLRef   = useRef(null)
  const doorRRef   = useRef(null)
  const statsRef   = useRef([])

  useEffect(() => {
    const ctx = gsap.context(() => {
      // Opacity only — y transforms overlap neighboring flex rows during stagger.
      gsap.set(statsRef.current, { opacity: 0 })
      const tl = gsap.timeline({
        scrollTrigger: worldPin(ref.current, { end: '+=28%', pinSpacing: false }),
      })
      tl.to(pillarsRef.current, { scale: 1.18, y: -60, duration: 0.8 }, 0)
        .to(titleRef.current, { opacity: 0, duration: 0.2 }, 0.05)
        .to(doorLRef.current, { rotateY: -110, duration: 0.5, ease: 'power2.inOut' }, 0.15)
        .to(doorRRef.current, { rotateY:  110, duration: 0.5, ease: 'power2.inOut' }, 0.15)
      statsRef.current.forEach((el, i) => {
        if (!el) return
        tl.to(el, { opacity: 1, duration: 0.14 }, 0.32 + i * 0.06)
      })
      tl.to(statsRef.current, { opacity: 0, duration: 0.14 }, 1.1)
        .to(pillarsRef.current, { opacity: 0.25, duration: 0.15 }, 1.15)
    }, ref)
    return () => ctx.revert()
  }, [])

  return (
    <section ref={ref} className="dc-world dc-world-gateway" id="dc-gateway">
      <div className="dc-gateway-bg" />
      <Particles count={20} className="dc-gateway-particles" />
      <div ref={pillarsRef} className="dc-gateway-pillars" aria-hidden="true">
        <div className="dc-pillar dc-pillar-l1" />
        <div className="dc-gateway-arch">
          <div className="dc-arch-inner" />
          <div className="dc-doors">
            <div ref={doorLRef} className="dc-door dc-door-l" />
            <div ref={doorRRef} className="dc-door dc-door-r" />
          </div>
        </div>
        <div className="dc-pillar dc-pillar-r1" />
        <div className="dc-gateway-floor" />
      </div>
      <div className="dc-light-rays" aria-hidden="true">
        {Array.from({ length: 6 }, (_, i) => (
          <div key={i} className="dc-ray" style={{ '--ri': i }} />
        ))}
      </div>
      <div className="dc-gateway-stats">
        {GATEWAY_STATS.map((s, i) => (
          <div key={i} className="dc-gw-stat" ref={el => { statsRef.current[i] = el }}>
            <span className="dc-gw-stat-value">{s.value}</span>
            <span className="dc-gw-stat-label">{s.label}</span>
          </div>
        ))}
      </div>
      <div ref={titleRef} className="dc-world-copy dc-copy-center">
        <h1 className="dc-title">Enter the World<br />of <em>Divine Energy</em></h1>
        <p className="dc-subtitle">
          Sacred treasures, natural gemstones<br />and timeless spiritual traditions.
        </p>
        <Link to="/rudraksha" className="dc-btn dc-btn-gold">Begin Your Journey</Link>
        <div className="dc-scroll-hint">
          <span className="dc-scroll-line" />
          <span>Scroll to explore</span>
        </div>
      </div>
    </section>
  )
}

/* ── World 02 – Rudraksha Sanctuary ── */
const ROLL_BEADS = [
  { src: 'https://gems.b-cdn.net/nepal_rudraksh/17_17_Mukhi_Nepal_Rudraksha.jpg', label: '17 Mukhi', fromX: '-120vw', fromY: '-30vh', rot: -720 },
  { src: 'https://gems.b-cdn.net/nepal_rudraksh/10_10_Mukhi_Nepal_Rudraksha.jpg', label: '10 Mukhi', fromX:  '120vw', fromY: '-20vh', rot:  540 },
  { src: 'https://gems.b-cdn.net/nepal_rudraksh/20_20_Mukhi_Nepal_Rudraksha.jpg', label: '20 Mukhi', fromX: '-100vw', fromY:  '40vh', rot: -600 },
  { src: 'https://gems.b-cdn.net/nepal_rudraksh/02_2_Mukhi_Nepal_Rudraksha.jpg',  label: '2 Mukhi',  fromX:  '100vw', fromY:  '50vh', rot:  480 },
]

// Final resting positions (left cluster) — compact so nothing clips the section edges
const BEAD_REST = [
  { x: '-30vw', y: '-16vh' },
  { x: '-14vw', y: '-4vh' },
  { x: '-30vw', y: '10vh' },
  { x: '-14vw', y: '22vh' },
]

// Phones: compact 2×2 in the upper area
const BEAD_REST_PHONE = [
  { x: '-56px', y: '-62px' },
  { x: '56px',  y: '-62px' },
  { x: '-56px', y: '42px' },
  { x: '56px',  y: '42px' },
]
const beadRest = (i) => (isPhone() ? BEAD_REST_PHONE[i] : BEAD_REST[i])

function WorldRudraksha() {
  const ref      = useRef(null)
  const copyRef  = useRef(null)
  const beadRefs = useRef([])

  useEffect(() => {
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        scrollTrigger: worldPin(ref.current),
      })

      // Phase 1 — each bead rolls in one by one (0 → 0.55)
      beadRefs.current.forEach((el, i) => {
        if (!el) return
        const { fromX, fromY, rot } = ROLL_BEADS[i]
        const start = i * 0.12
        gsap.set(el, { x: fromX, y: fromY, rotate: rot, opacity: 0, scale: 0.6 })
        tl.to(el, {
          x: beadRest(i).x,
          y: beadRest(i).y,
          rotate: 0,
          opacity: 1,
          scale: 1,
          duration: 0.28,
          ease: 'power3.out',
        }, start)
      })

      // Phase 2 — copy slides in from right (0.55)
      tl.to(copyRef.current, { opacity: 1, x: 0, duration: 0.3 }, 0.55)
    }, ref)
    return () => ctx.revert()
  }, [])

  return (
    <section ref={ref} className="dc-world dc-world-rudraksha" id="dc-rudraksha">
      <div className="dc-rudraksha-bg" />
      <Particles count={35} className="dc-rudraksha-particles" />

      {/* Rolling beads */}
      {ROLL_BEADS.map((b, i) => (
        <div
          key={b.label}
          ref={el => { beadRefs.current[i] = el }}
          className={`dc-roll-bead${i % 2 === 0 ? ' is-left' : ' is-right'}`}
          style={{ zIndex: 10 - i }}
          aria-hidden="true"
        >
          <div className="dc-roll-bead-media">
            <div className="dc-bead-glow" />
            <div className="dc-bead-ring" />
            <img src={b.src} alt="" />
          </div>
          <span className="dc-roll-bead-label">{b.label}</span>
        </div>
      ))}

      {/* Copy */}
      <div ref={copyRef} className="dc-world-copy dc-copy-right">
        <p className="dc-eyebrow">ॐ नमः शिवाय · Sacred Beads</p>
        <h2 className="dc-title">Worn by Sages<br />for <em>Ten Thousand Years</em></h2>
        <p className="dc-subtitle">
          Each bead a universe — carrying the vibration of Shiva,
          the breath of the Himalayas, and the power to transform
          the one who wears it.
        </p>
        <div className="dc-rudraksha-facts">
          <div className="dc-fact"><strong>1 – 21</strong><span>Mukhi Varieties</span></div>
          <div className="dc-fact"><strong>Energised</strong><span>Vedic Rituals</span></div>
        </div>
        <Link to="/rudraksha" className="dc-btn dc-btn-gold">Enter the Sanctuary →</Link>
      </div>
    </section>
  )
}

/* ── World 03 – Gemstone Kingdom ── */
function WorldGemstones() {
  const ref = useRef(null)
  const gem1Ref = useRef(null)
  const gem2Ref = useRef(null)
  const gem3Ref = useRef(null)
  const copyRef = useRef(null)
  const crystalsRef = useRef(null)

  useEffect(() => {
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        scrollTrigger: worldPin(ref.current),
      })

      tl.fromTo(gem1Ref.current, { x: 300, opacity: 0, rotateY: 45 }, { x: 0, opacity: 1, rotateY: 0, duration: 0.35 }, 0)
        .fromTo(gem2Ref.current, { x: -300, opacity: 0, rotateY: -45 }, { x: 0, opacity: 1, rotateY: 0, duration: 0.35 }, 0.1)
        .fromTo(gem3Ref.current, { y: 200, opacity: 0 }, { y: 0, opacity: 1, duration: 0.3 }, 0.2)
        .to(crystalsRef.current, { opacity: 1, scale: 1, duration: 0.3 }, 0.1)
        .to(copyRef.current, { opacity: 1, y: 0, duration: 0.3 }, 0.35)
        .to([gem1Ref.current, gem2Ref.current, gem3Ref.current], { scale: 1.08, duration: 0.2 }, 0.5)
        .to({}, { duration: 0.3 }, 0.6)
    }, ref)
    return () => ctx.revert()
  }, [])

  return (
    <section ref={ref} className="dc-world dc-world-gemstones" id="dc-gemstones">
      <div className="dc-gemstone-bg" />
      <Particles count={30} className="dc-gem-particles" />

      {/* Crystal formations */}
      <div ref={crystalsRef} className="dc-crystals" aria-hidden="true">
        <div className="dc-crystal dc-crystal-1" />
        <div className="dc-crystal dc-crystal-2" />
        <div className="dc-crystal dc-crystal-3" />
        <div className="dc-crystal dc-crystal-4" />
      </div>

      {/* Gemstone display */}
      <div className="dc-gem-stage">
        <div ref={gem1Ref} className="dc-gem-item dc-gem-yellow">
          <div className="dc-gem-glow" style={{ '--gc': '#3b6fd9' }} />
          <div className="dc-gem-facets">
            <img src="https://gems.b-cdn.net/gemstones/Blue%20Sapphire%20Stone.png" alt="Blue Sapphire Stone" />
          </div>
          <span>Blue Sapphire Stone</span>
        </div>
        <div ref={gem2Ref} className="dc-gem-item dc-gem-blue">
          <div className="dc-gem-glow" style={{ '--gc': '#1f8a4c' }} />
          <div className="dc-gem-facets">
            <img src="https://gems.b-cdn.net/gemstones/Emerald%20Stone.png" alt="Emerald Stone" />
          </div>
          <span>Emerald Stone</span>
        </div>
        <div ref={gem3Ref} className="dc-gem-item dc-gem-emerald">
          <div className="dc-gem-glow" style={{ '--gc': '#c62828' }} />
          <div className="dc-gem-facets">
            <img src="https://gems.b-cdn.net/gemstones/Ruby%20Stone.png" alt="Ruby Stone" />
          </div>
          <span>Ruby Stone</span>
        </div>
      </div>

      {/* Copy */}
      <div ref={copyRef} className="dc-world-copy dc-copy-left">
        <p className="dc-eyebrow">World 03 · Jyotish Gems</p>
        <h2 className="dc-title">The Beauty of<br /><em>Natural Gemstones</em></h2>
        <p className="dc-subtitle">
          Extraordinary natural Jyotish gemstones,<br />
          treasured for beauty, rarity and elegance.
        </p>
        <Link to="/p/natural-jyotish-gemstones" className="dc-btn dc-btn-gold">Explore Gemstones</Link>
      </div>
    </section>
  )
}

/* ── World 04 – Sacred Yantra Realm ── */
function WorldYantra() {
  const ref = useRef(null)
  const yantraRef = useRef(null)
  const linesRef = useRef(null)
  const copyRef = useRef(null)

  useEffect(() => {
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        scrollTrigger: worldPin(ref.current),
      })

      // Phase 1: yantra appears center, spins in, rings expand
      tl.fromTo(yantraRef.current,
        { opacity: 0, scale: 0.3, rotate: -270, x: 0 },
        { opacity: 1, scale: 1, rotate: 0, x: 0, duration: 0.35 }, 0)
        .fromTo(linesRef.current,
          { opacity: 0, scale: 0.2 },
          { opacity: 1, scale: 1, duration: 0.35 }, 0)

      // Phase 2: keep spinning while centered
      tl.to(yantraRef.current, { rotate: 360, duration: 0.25 }, 0.35)

      // Phase 3: spin + drift to left side
      tl.to(yantraRef.current, { rotate: 720, x: yantraDrift, scale: 0.78, duration: 0.3 }, 0.45)
        .to(linesRef.current,  { x: yantraDrift, scale: 0.78, duration: 0.3 }, 0.45)

      // Phase 4: copy slides in from right
      tl.to(copyRef.current, { opacity: 1, x: 0, duration: 0.25 }, 0.55)

      // Phase 5: hold
      tl.to({}, { duration: 0.3 }, 0.7)
    }, ref)
    return () => ctx.revert()
  }, [])

  return (
    <section ref={ref} className="dc-world dc-world-yantra" id="dc-yantra">
      <div className="dc-yantra-bg" />
      <Particles count={25} className="dc-yantra-particles" />

      {/* Sacred geometry lines */}
      <div ref={linesRef} className="dc-sacred-lines" aria-hidden="true">
        <div className="dc-geo-ring dc-geo-ring-1" />
        <div className="dc-geo-ring dc-geo-ring-2" />
        <div className="dc-geo-ring dc-geo-ring-3" />
        <div className="dc-geo-tri dc-geo-tri-up" />
        <div className="dc-geo-tri dc-geo-tri-dn" />
        <div className="dc-geo-dot" />
      </div>

      {/* Yantra image */}
      <div ref={yantraRef} className="dc-yantra-display">
        <div className="dc-yantra-glow" />
        <img src="https://gems.b-cdn.net/yantra%20outer/Golden%20Sri%20Yantra%20on%20Red%20Velvet-1.png" alt="Sri Yantra" />
        <div className="dc-yantra-ring" />
      </div>

      {/* Copy */}
      <div ref={copyRef} className="dc-world-copy dc-copy-right">
        <p className="dc-eyebrow">World 04 · Sacred Geometry</p>
        <h2 className="dc-title">The Power of<br /><em>Sacred Geometry</em></h2>
        <p className="dc-subtitle">
          Explore traditional Yantras and<br />
          timeless sacred symbols.
        </p>
        <Link to="/yantra" className="dc-btn dc-btn-gold">Explore Yantras</Link>
      </div>
    </section>
  )
}

/* ── World 05 – Divine Idol Gallery ── */
function WorldIdols() {
  const ref = useRef(null)
  const idolRef = useRef(null)
  const pedestalRef = useRef(null)
  const copyRef = useRef(null)
  useEffect(() => {
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        scrollTrigger: worldPin(ref.current),
      })

      tl.fromTo(pedestalRef.current, { y: 120, opacity: 0 }, { y: 0, opacity: 1, duration: 0.25 }, 0)
        .fromTo(idolRef.current, { y: 200, opacity: 0, scale: 0.7 }, { y: 0, opacity: 1, scale: 1, duration: 0.3 }, 0.08)
        .to(copyRef.current, { opacity: 1, x: 0, duration: 0.25 }, 0.2)
        .to(idolRef.current, { rotateY: 15, duration: 0.2 }, 0.35)
        .to({}, { duration: 0.45 }, 0.45)
    }, ref)
    return () => ctx.revert()
  }, [])

  return (
    <section ref={ref} className="dc-world dc-world-idols" id="dc-idols">
      <div className="dc-idol-bg" />
      <Particles count={20} className="dc-idol-particles" />

      {/* Temple pillars */}
      <div className="dc-temple-pillars" aria-hidden="true">
        <div className="dc-t-pillar dc-t-pillar-l" />
        <div className="dc-t-pillar dc-t-pillar-r" />
        <div className="dc-temple-arch" />
      </div>

      {/* Main idol */}
      <div ref={pedestalRef} className="dc-pedestal" />
      <div ref={idolRef} className="dc-idol-display">
        <div className="dc-idol-glow" />
        <img src="https://gems.b-cdn.net/brassidolsnew/01_Shiva_Idol.jpg" alt="Shiva Idol" />
      </div>

      {/* Diya lights */}
      <div className="dc-diyas" aria-hidden="true">
        {Array.from({ length: 5 }, (_, i) => (
          <div key={i} className="dc-diya" style={{ '--di': i }}>
            <div className="dc-flame" />
          </div>
        ))}
      </div>

      {/* Copy */}
      <div ref={copyRef} className="dc-world-copy dc-copy-left">
        <p className="dc-eyebrow">World 05 · Divine Idols</p>
        <h2 className="dc-title">Bring Divinity<br /><em>Into Your Life</em></h2>
        <p className="dc-subtitle">
          Beautifully crafted divine idols inspired<br />
          by traditional Indian artistry.
        </p>
        <Link to="/idols" className="dc-btn dc-btn-gold">Explore Idols</Link>
      </div>
    </section>
  )
}

/* ── World 06 – Sacred Puja Experience ── */
function WorldPuja() {
  const ref = useRef(null)
  const thaliRef = useRef(null)
  const petalsRef = useRef(null)
  const copyRef = useRef(null)
  const smokeRef = useRef(null)

  useEffect(() => {
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        scrollTrigger: worldPin(ref.current),
      })

      gsap.set(thaliRef.current, { xPercent: -50, yPercent: -50 })

      tl.fromTo(thaliRef.current, { scale: 0.6, opacity: 0, y: 60 }, { scale: 1, opacity: 1, y: 0, duration: 0.35 }, 0)
        .to(smokeRef.current, { opacity: 0.7, y: -40, duration: 0.35 }, 0.1)
        .to(petalsRef.current, { opacity: 1, duration: 0.25 }, 0.2)
        .to(thaliRef.current, { x: thaliDrift, y: -20, duration: 0.35, ease: 'power1.inOut' }, 0.38)
        .to(copyRef.current, { opacity: 1, x: 0, duration: 0.3, ease: 'power2.out' }, 0.5)
        .to({}, { duration: 0.3 }, 0.6)
    }, ref)
    return () => ctx.revert()
  }, [])

  return (
    <section ref={ref} className="dc-world dc-world-puja" id="dc-puja">
      <div className="dc-puja-bg" />
      <Particles count={30} className="dc-puja-particles" />

      {/* Incense smoke */}
      <div ref={smokeRef} className="dc-smoke" aria-hidden="true">
        {Array.from({ length: 4 }, (_, i) => (
          <div key={i} className="dc-smoke-strand" style={{ '--si': i }} />
        ))}
      </div>

      {/* Floating petals */}
      <div ref={petalsRef} className="dc-petals" aria-hidden="true">
        {Array.from({ length: 12 }, (_, i) => (
          <div key={i} className="dc-petal" style={{ '--pi': i }} />
        ))}
      </div>

      {/* Puja thali */}
      <div ref={thaliRef} className="dc-puja-display">
        <div className="dc-puja-glow" />
        <img src="https://gems.b-cdn.net/pujas/14_Mahamrityunjaya_Jaap.jpg" alt="Mahamrityunjaya Jaap" />
        <div className="dc-puja-ring" />
      </div>

      {/* Diya */}
      <div className="dc-puja-diya" aria-hidden="true">
        <div className="dc-big-flame" />
      </div>

      {/* Copy — left side */}
      <div ref={copyRef} className="dc-world-copy dc-copy-left">
        <p className="dc-eyebrow">World 06 · Sacred Rituals</p>
        <h2 className="dc-title">Celebrate<br />the <em>Sacred</em></h2>
        <p className="dc-subtitle">
          Experience traditional pujas and<br />meaningful spiritual rituals.
        </p>
        <Link to="/pujas" className="dc-btn dc-btn-gold">Explore Pujas</Link>
      </div>
    </section>
  )
}

/* ── World 07 – Final Collection Universe ── */
const FINAL_WORLDS = [
  { label: 'Rudraksha', sub: 'Nepal & Java beads', img: 'https://gems.b-cdn.net/01-nepal-rudraksha.jpg', to: '/rudraksha', color: '#8b4513' },
  { label: 'Gemstones', sub: 'Jyotish certified', img: 'https://gems.b-cdn.net/gemstones/Purple%20Sapphire%20(Khooni%20Neelam).jpg', to: '/p/natural-jyotish-gemstones', color: '#1a6bff' },
  { label: 'Yantras', sub: 'Sacred geometry', img: 'https://gems.b-cdn.net/yantra%20outer/Golden%20Sri%20Yantra%20on%20Red%20Velvet-1.png', to: '/yantra', color: '#d4af37' },
  { label: 'Idols', sub: 'Brass & bronze', img: 'https://gems.b-cdn.net/idols/03_Silver_Idols.jpg', to: '/idols', color: '#b8860b' },
]

function WorldFinal() {
  const ref = useRef(null)
  const cardsRef = useRef([])
  const titleRef = useRef(null)

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.fromTo(titleRef.current,
        { opacity: 0, y: 40 },
        {
          opacity: 1, y: 0, duration: 0.8,
          scrollTrigger: { trigger: ref.current, start: 'top 70%', end: 'top 30%', scrub: 1 },
        }
      )
      cardsRef.current.forEach((card, i) => {
        if (!card) return
        gsap.fromTo(card,
          { opacity: 0, y: 60, scale: 0.9 },
          {
            opacity: 1, y: 0, scale: 1, duration: 0.6,
            scrollTrigger: { trigger: ref.current, start: `top ${65 - i * 5}%`, end: `top ${30 - i * 5}%`, scrub: 1 },
          }
        )
      })
    }, ref)
    return () => ctx.revert()
  }, [])

  return (
    <section ref={ref} className="dc-world dc-world-final" id="dc-final">
      <div className="dc-final-bg" />
      <Particles count={40} className="dc-final-particles" />

      <div className="dc-final-inner">
        <div ref={titleRef} className="dc-final-head">
          <p className="dc-eyebrow">The Divine Collection</p>
          <h2 className="dc-title">Discover Your<br /><em>Divine Collection</em></h2>
          <p className="dc-subtitle">
            Timeless treasures. Sacred traditions. Extraordinary craftsmanship.
          </p>
        </div>

        <div className="dc-final-grid">
          {FINAL_WORLDS.map((w, i) => (
            <Link
              key={w.label}
              to={w.to}
              className="dc-final-card"
              ref={el => { cardsRef.current[i] = el }}
              style={{ '--wc': w.color }}
            >
              <div className="dc-final-card-img">
                <img src={w.img} alt={w.label} loading="lazy" />
                <div className="dc-final-card-shine" />
              </div>
              <div className="dc-final-card-body">
                <strong>{w.label}</strong>
                <span>{w.sub}</span>
                <em>Explore →</em>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  )
}

/* ── Progress indicator ── */
function ProgressDots() {
  const worlds = [
    { id: 'dc-gateway', label: 'Gateway' },
    { id: 'dc-rudraksha', label: 'Rudraksha' },
    { id: 'dc-gemstones', label: 'Gemstones' },
    { id: 'dc-yantra', label: 'Yantra' },
    { id: 'dc-idols', label: 'Idols' },
    { id: 'dc-final', label: 'Collection' },
  ]

  const scrollTo = (id) => {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' })
  }

  return (
    <nav className="dc-progress" aria-label="Section navigation">
      {worlds.map(w => (
        <button key={w.id} className="dc-progress-dot" onClick={() => scrollTo(w.id)} title={w.label} aria-label={w.label}>
          <span className="dc-progress-dot-label">{w.label}</span>
          <span className="dc-progress-dot-pip" />
        </button>
      ))}
    </nav>
  )
}

/* ── Stats Section ── */
const STATS = [
  { value: 1900, suffix: '+', label: 'Gems Sold',            sub: 'last month' },
  { value: 200,  suffix: '+', label: 'Renowned Astrologers', sub: 'Gurujis & Maharajs on platform' },
  { value: 20,   suffix: '+', label: 'Energized Rudraksha',  sub: 'sold every day' },
  { value: 1,    suffix: '',  label: 'Blessed Yantra',       sub: 'sold every hour' },
]

function StatsSection() {
  const sectionRef = useRef(null)
  const itemsRef   = useRef([])

  useEffect(() => {
    const ctx = gsap.context(() => {
      itemsRef.current.forEach((el, i) => {
        if (!el) return
        gsap.fromTo(el, { opacity: 0, y: 50 }, {
          opacity: 1, y: 0, duration: 0.7, ease: 'power3.out', delay: i * 0.1,
          scrollTrigger: { trigger: el, start: 'top 88%' },
        })
        const numEl = el.querySelector('.dc-stat-num')
        const obj = { val: 0 }
        gsap.to(obj, {
          val: STATS[i].value, duration: 2, ease: 'power2.out',
          scrollTrigger: { trigger: el, start: 'top 88%' },
          onUpdate() { numEl.textContent = Math.round(obj.val).toLocaleString() },
        })
      })
    }, sectionRef)
    return () => ctx.revert()
  }, [])

  return (
    <section ref={sectionRef} className="dc-stats">
      <div className="dc-stats-inner">
        <p className="dc-stats-eyebrow">Trusted by Millions</p>
        <h2 className="dc-stats-title">Numbers That<br /><em>Speak for Themselves</em></h2>
        <div className="dc-stats-grid">
          {STATS.map((s, i) => (
            <div key={i} className="dc-stat-card" ref={el => { itemsRef.current[i] = el }}>
              <div className="dc-stat-glow" />
              <div className="dc-stat-value">
                <span className="dc-stat-num">{s.value.toLocaleString()}</span>
                <span className="dc-stat-suffix">{s.suffix}</span>
              </div>
              <p className="dc-stat-label">{s.label}</p>
              <p className="dc-stat-sub">{s.sub}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

/* ── Main export ── */
export default function DivineCinema() {
  const rootRef = useRef(null)

  useLayoutEffect(() => {
    const apply = () => {
      rootRef.current?.style.setProperty('--dc-nav-h', `${getNavHeight()}px`)
    }
    apply()
    window.addEventListener('resize', apply)
    return () => window.removeEventListener('resize', apply)
  }, [])

  return (
    <div className="dc-universe" ref={rootRef}>
      <ProgressDots />
      <WorldGateway />
      <WorldRudraksha />
      <WorldGemstones />
      <WorldYantra />
      <WorldIdols />
      <WorldFinal />
      <StatsSection />
    </div>
  )
}
