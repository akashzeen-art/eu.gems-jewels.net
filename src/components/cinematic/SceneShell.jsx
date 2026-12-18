import { useEffect, useRef } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger)

export default function SceneShell({
  id,
  eyebrow,
  title,
  subtitle,
  primary,
  secondary,
  children,
  pin = true,
  pinMultiplier = 1.6,
  align = 'left',
  className = '',
  onProgress,
  TitleTag = 'h2',
  photo = '',
  photoAlt = '',
}) {
  const sectionRef = useRef(null)

  useEffect(() => {
    const section = sectionRef.current
    if (!section) return undefined

    const ctx = gsap.context(() => {
      ScrollTrigger.create({
        trigger: section,
        start: 'top top',
        end: () => `+=${Math.round(window.innerHeight * pinMultiplier)}`,
        pin: pin ? section : false,
        pinSpacing: true,
        scrub: 0.75,
        anticipatePin: 1,
        invalidateOnRefresh: true,
        onUpdate: (self) => onProgress?.(self.progress),
      })
    }, section)

    return () => ctx.revert()
  }, [pin, pinMultiplier, onProgress])

  return (
    <section
      ref={sectionRef}
      id={id}
      className={`cin-scene ${className}`}
      data-align={align}
    >
      <div className="cin-scene-stage">
        {photo ? (
          <div className="cin-photo-stage" aria-hidden={!photoAlt}>
            <img src={photo} alt={photoAlt || ''} className="cin-photo-main" />
            <div className="cin-photo-glow" />
          </div>
        ) : null}
        {children}
      </div>
      <div className={`cin-scene-copy cin-align-${align}`}>
        {eyebrow ? <p className="cin-eyebrow">{eyebrow}</p> : null}
        <motion.div
          initial={{ opacity: 0, y: 28 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.4 }}
          transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
        >
          <TitleTag className="cin-title">{title}</TitleTag>
        </motion.div>
        {subtitle && (
          <motion.p
            className="cin-subtitle"
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.4 }}
            transition={{ duration: 0.7, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
          >
            {subtitle}
          </motion.p>
        )}
        <div className="cin-actions">
          {primary && (
            <Link to={primary.to} className="cin-btn cin-btn-solid">
              {primary.label}
            </Link>
          )}
          {secondary && (
            <Link to={secondary.to} className="cin-btn cin-btn-ghost">
              {secondary.label}
            </Link>
          )}
        </div>
      </div>
    </section>
  )
}
