import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { Sparkles } from '@react-three/drei'
import * as THREE from 'three'
import RingBand from '../maison/RingBand'
import Diamond from '../maison/Diamond'
import ProductSceneCanvas from './ProductSceneCanvas'
import ProductBillboard from './ProductBillboard'
import FloatingParticles from './FloatingParticles'
import SceneShell from './SceneShell'
import { CINEMATIC_ASSETS, CINEMATIC_ROUTES } from './cinematicAssets'
import { useIsMobile, usePrefersReducedMotion } from './usePrefersReducedMotion'
import { useScrollProgress } from './useScrollProgress'

function GemstoneRingWorld({ progressRef, reducedMotion, mobile }) {
  const ring = useRef(null)
  const sideA = useRef(null)
  const sideB = useRef(null)
  const glow = useRef(null)

  useFrame((state) => {
    const p = progressRef.current || 0
    const enter = THREE.MathUtils.smoothstep(p, 0, 0.35)
    const assemble = THREE.MathUtils.smoothstep(p, 0.25, 0.8)

    if (ring.current) {
      ring.current.position.x = THREE.MathUtils.lerp(-2.5, 0, enter)
      ring.current.position.y = THREE.MathUtils.lerp(-0.9, -1.15, assemble)
      ring.current.rotation.y = state.clock.elapsedTime * (reducedMotion ? 0.12 : 0.3)
      ring.current.scale.setScalar(mobile ? 0.85 : 1)
    }

    if (sideA.current) {
      sideA.current.position.x = THREE.MathUtils.lerp(2.4, 1.55, assemble)
      sideA.current.position.y = THREE.MathUtils.lerp(0.2, -0.85, assemble)
    }
    if (sideB.current) {
      sideB.current.position.x = THREE.MathUtils.lerp(-2.6, -1.55, assemble)
      sideB.current.position.y = THREE.MathUtils.lerp(0.15, -0.9, assemble)
    }
    if (glow.current) {
      glow.current.intensity = THREE.MathUtils.lerp(0.2, 1.8, assemble)
    }
  })

  return (
    <group>
      <group ref={ring} position={[-2.5, -0.9, 0]}>
        <RingBand color="#d4af37" metal="#c9a227" rotation={[Math.PI / 2, 0, 0]} />
        <group position={[0, 0.52, 0]} scale={0.85}>
          <Diamond shape="round" position={[0, 0, 0]} spin={0} float={false} />
        </group>
      </group>

      <group ref={sideA} position={[2.4, 0.2, 0.2]}>
        <ProductBillboard src={CINEMATIC_ASSETS.gemstoneBlue} width={mobile ? 0.55 : 0.68} emissive={0.08} />
      </group>
      <group ref={sideB} position={[-2.6, 0.15, 0.15]}>
        <ProductBillboard src={CINEMATIC_ASSETS.gemstoneEmerald} width={mobile ? 0.52 : 0.65} emissive={0.08} />
      </group>

      <pointLight ref={glow} position={[0, -0.4, 1]} color="#ffe29a" intensity={0.2} distance={5} />
      <FloatingParticles count={mobile ? 22 : 40} color="#f3d98a" radius={3.6} />
      <Sparkles count={18} scale={5} size={2} speed={0.3} color="#fff1c2" />
    </group>
  )
}

export default function GemstoneRingScene() {
  const { progressRef, onProgress } = useScrollProgress()
  const reducedMotion = usePrefersReducedMotion()
  const mobile = useIsMobile()

  return (
    <SceneShell
      id="cin-gemstones"
      eyebrow="Jyotish Treasures"
      title="Nature's Finest Gemstones"
      subtitle="Discover Natural Jyotish Gemstones Crafted for Timeless Beauty."
      primary={{ to: CINEMATIC_ROUTES.gemstones, label: 'Explore Gemstones' }}
      align="right"
      pinMultiplier={mobile ? 1.1 : 1.5}
      onProgress={onProgress}
      photo={CINEMATIC_ASSETS.gemstone}
      photoAlt="Yellow Sapphire gemstone"
    >
      <ProductSceneCanvas camera={{ position: [0, 0.1, 5.4], fov: 36 }}>
        <GemstoneRingWorld progressRef={progressRef} reducedMotion={reducedMotion} mobile={mobile} />
      </ProductSceneCanvas>
    </SceneShell>
  )
}
