import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import ProductSceneCanvas from './ProductSceneCanvas'
import ProductBillboard from './ProductBillboard'
import FloatingParticles from './FloatingParticles'
import SceneShell from './SceneShell'
import { CINEMATIC_ASSETS, CINEMATIC_ROUTES } from './cinematicAssets'
import { useIsMobile } from './usePrefersReducedMotion'
import { useScrollProgress } from './useScrollProgress'

function RudrakshaWorld({ progressRef, mobile }) {
  const satellites = useMemo(() => {
    const imgs = [
      CINEMATIC_ASSETS.rudraksha,
      'https://gems.b-cdn.net/nepal_rudraksh/03_3_Mukhi_Nepal_Rudraksha.jpg',
      'https://gems.b-cdn.net/nepal_rudraksh/04_4_Mukhi_Nepal_Rudraksha.jpg',
      'https://gems.b-cdn.net/nepal_rudraksh/01_1_Mukhi_Half_Moon.jpg',
    ]
    return Array.from({ length: mobile ? 3 : 4 }, (_, i) => ({
      src: imgs[i % imgs.length],
      from: [i % 2 === 0 ? -3.5 : 3.3, (i - 1.5) * 0.8, -0.4],
      to: [
        Math.cos((i / 4) * Math.PI * 2 + 0.4) * 2.15,
        Math.sin((i / 4) * Math.PI * 2) * 0.85,
        0.2,
      ],
      width: mobile ? 0.48 : 0.58,
    }))
  }, [mobile])

  const satRefs = useRef([])

  useFrame(() => {
    const gather = THREE.MathUtils.smoothstep(progressRef.current || 0, 0.2, 0.85)
    satRefs.current.forEach((node, i) => {
      const sat = satellites[i]
      if (!node || !sat) return
      node.position.set(
        THREE.MathUtils.lerp(sat.from[0], sat.to[0], gather),
        THREE.MathUtils.lerp(sat.from[1], sat.to[1], gather),
        THREE.MathUtils.lerp(sat.from[2], sat.to[2], gather)
      )
    })
  })

  return (
    <group>
      {satellites.map((s, i) => (
        <group
          key={s.src + i}
          ref={(el) => { satRefs.current[i] = el }}
          position={s.from}
        >
          <ProductBillboard src={s.src} width={s.width} floatAmp={0.03} emissive={0.05} />
        </group>
      ))}
      <FloatingParticles count={mobile ? 20 : 40} color="#e0c078" />
    </group>
  )
}

export default function RudrakshaScene() {
  const { progressRef, onProgress } = useScrollProgress()
  const mobile = useIsMobile()

  return (
    <SceneShell
      id="cin-rudraksha"
      eyebrow="Sacred Beads"
      title="Rudraksha Collection"
      subtitle="Handpicked Nepal and Java beads, energised with care for material and spiritual goals."
      primary={{ to: CINEMATIC_ROUTES.rudraksha, label: 'Explore Rudraksha' }}
      align="left"
      pinMultiplier={mobile ? 1.0 : 1.3}
      onProgress={onProgress}
      photo={CINEMATIC_ASSETS.rudrakshaAlt}
      photoAlt="Rudraksha collection"
    >
      <ProductSceneCanvas camera={{ position: [0, 0.15, 5.5], fov: 36 }}>
        <RudrakshaWorld progressRef={progressRef} mobile={mobile} />
      </ProductSceneCanvas>
    </SceneShell>
  )
}
