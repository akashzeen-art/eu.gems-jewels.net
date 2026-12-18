import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { Float, Sparkles } from '@react-three/drei'
import * as THREE from 'three'
import ProductSceneCanvas from './ProductSceneCanvas'
import FloatingParticles from './FloatingParticles'
import SceneShell from './SceneShell'
import { CINEMATIC_ASSETS, CINEMATIC_ROUTES } from './cinematicAssets'
import { useIsMobile, usePrefersReducedMotion } from './usePrefersReducedMotion'
import { useScrollProgress } from './useScrollProgress'

function Flame() {
  const ref = useRef(null)
  useFrame((state) => {
    if (!ref.current) return
    const t = state.clock.elapsedTime
    ref.current.scale.y = 1 + Math.sin(t * 8) * 0.12
    ref.current.scale.x = 1 + Math.sin(t * 6.5) * 0.08
    ref.current.position.y = 0.55 + Math.sin(t * 7) * 0.02
  })
  return (
    <mesh ref={ref} position={[0, 0.55, 0]}>
      <coneGeometry args={[0.12, 0.42, 16]} />
      <meshStandardMaterial
        color="#ffb347"
        emissive="#ff7a18"
        emissiveIntensity={2.2}
        transparent
        opacity={0.9}
      />
    </mesh>
  )
}

function Petals({ count = 12 }) {
  const refs = useRef([])
  const seeds = useMemo(
    () =>
      Array.from({ length: count }, () => ({
        x: (Math.random() - 0.5) * 5,
        z: (Math.random() - 0.5) * 4,
        y: Math.random() * 3 + 1,
        speed: 0.25 + Math.random() * 0.35,
        spin: 0.01 + Math.random() * 0.02,
      })),
    [count]
  )

  useFrame((_, delta) => {
    refs.current.forEach((mesh, i) => {
      if (!mesh) return
      const s = seeds[i]
      mesh.position.y -= delta * s.speed
      mesh.rotation.z += s.spin
      mesh.position.x += Math.sin(mesh.position.y + i) * delta * 0.2
      if (mesh.position.y < -1.6) mesh.position.y = 2.8
    })
  })

  return (
    <group>
      {seeds.map((s, i) => (
        <mesh
          key={i}
          ref={(el) => { refs.current[i] = el }}
          position={[s.x, s.y, s.z]}
          rotation={[0.4, 0, Math.random()]}
        >
          <planeGeometry args={[0.16, 0.1]} />
          <meshStandardMaterial color="#e8b4b8" side={THREE.DoubleSide} transparent opacity={0.85} />
        </mesh>
      ))}
    </group>
  )
}

function PujaWorld({ progressRef, reducedMotion, mobile }) {
  const diya = useRef(null)

  useFrame(() => {
    if (!diya.current) return
    const enter = THREE.MathUtils.smoothstep(progressRef.current || 0, 0.15, 0.7)
    diya.current.position.y = THREE.MathUtils.lerp(-2.0, -1.2, enter)
    diya.current.position.x = THREE.MathUtils.lerp(0, 1.4, enter)
    diya.current.rotation.y += reducedMotion ? 0.004 : 0.01
  })

  return (
    <group>
      <group ref={diya}>
        <mesh position={[0, 0, 0]} castShadow>
          <cylinderGeometry args={[0.42, 0.55, 0.28, 32]} />
          <meshStandardMaterial color="#b08d57" metalness={0.85} roughness={0.28} />
        </mesh>
        <mesh position={[0, 0.18, 0]}>
          <torusGeometry args={[0.28, 0.05, 12, 48]} />
          <meshStandardMaterial color="#c9a227" metalness={0.9} roughness={0.22} />
        </mesh>
        <Flame />
        <pointLight position={[0, 0.7, 0.2]} intensity={1.8} color="#ffb347" distance={5} />
      </group>

      <Float speed={0.5} floatIntensity={0.1}>
        <Petals count={mobile ? 8 : 12} />
      </Float>
      <FloatingParticles count={mobile ? 20 : 36} color="#ffd27a" />
      <Sparkles count={18} scale={6} size={2} speed={0.28} color="#ffe0a3" />
    </group>
  )
}

export default function PujaScene() {
  const { progressRef, onProgress } = useScrollProgress()
  const reducedMotion = usePrefersReducedMotion()
  const mobile = useIsMobile()

  return (
    <SceneShell
      id="cin-pujas"
      className="cin-puja"
      eyebrow="Sacred Rituals"
      title="Sacred Pujas"
      subtitle="Experience Traditional Rituals and Spiritual Celebrations."
      primary={{ to: '/contact-us', label: 'Contact Us' }}
      align="left"
      pinMultiplier={mobile ? 0.95 : 1.2}
      onProgress={onProgress}
      photo={CINEMATIC_ASSETS.puja}
      photoAlt="Sacred Puja"
    >
      <ProductSceneCanvas camera={{ position: [0, 0.1, 5.4], fov: 36 }} showFloor={false}>
        <PujaWorld progressRef={progressRef} reducedMotion={reducedMotion} mobile={mobile} />
      </ProductSceneCanvas>
    </SceneShell>
  )
}
