import { Suspense, useEffect, useMemo, useRef, useState } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import {
  ContactShadows,
  Environment,
  Float,
  OrbitControls,
  Sparkles,
} from '@react-three/drei'
import * as THREE from 'three'
import Diamond from './Diamond'
import RingBand from './RingBand'
import ElegantHand from './ElegantHand'

const PHASE = {
  HAND: 'hand',
  ASSEMBLE: 'assemble',
  SHOW: 'show',
}

function clamp01(v) {
  return Math.min(1, Math.max(0, v))
}
function lerp(a, b, t) {
  return a + (b - a) * t
}
function easeInOut(t) {
  return t < 0.5 ? 2 * t * t : 1 - ((-2 * t + 2) ** 2) / 2
}

function AssemblingRing({ gold, diamondShape, reducedMotion, onDone }) {
  const diamondRef = useRef(null)
  const bandRef = useRef(null)
  const tRef = useRef(0)
  const done = useRef(false)

  useFrame((_, delta) => {
    if (done.current) return
    const speed = reducedMotion ? 0.45 : 0.18
    tRef.current = clamp01(tRef.current + delta * speed)
    const t = easeInOut(tRef.current)
    if (diamondRef.current) {
      diamondRef.current.position.y = lerp(1.65, 0.52, t)
      diamondRef.current.rotation.y += 0.012
    }
    if (bandRef.current) {
      bandRef.current.position.y = lerp(-1.35, 0, easeInOut(clamp01(t * 1.1)))
      bandRef.current.rotation.z = t * 0.35
    }
    if (tRef.current >= 1) {
      done.current = true
      onDone?.()
    }
  })

  return (
    <>
      <group ref={diamondRef} position={[0, 1.65, 0]}>
        <Diamond shape={diamondShape} position={[0, 0, 0]} spin={0} float={false} />
      </group>
      <group ref={bandRef} position={[0, -1.35, 0]}>
        <RingBand color={gold.color} metal={gold.metal} rotation={[Math.PI / 2, 0, 0]} />
      </group>
    </>
  )
}

function ShowcaseRing({ gold, diamondShape, reducedMotion }) {
  return (
    <Float
      speed={reducedMotion ? 0.55 : 1.05}
      rotationIntensity={0.18}
      floatIntensity={0.4}
    >
      <group>
        <RingBand color={gold.color} metal={gold.metal} rotation={[Math.PI / 2, 0, 0]} />
        <Diamond shape={diamondShape} position={[0, 0.52, 0]} spin={0.004} float={false} />
      </group>
    </Float>
  )
}

function SceneContent({ gold, diamondShape, reducedMotion, onPhaseChange }) {
  const [phase, setPhase] = useState(PHASE.HAND)
  const { camera, gl } = useThree()

  useEffect(() => {
    onPhaseChange?.(phase)
  }, [phase, onPhaseChange])

  useEffect(() => {
    const el = gl.domElement
    const onWheel = (e) => {
      if (phase !== PHASE.SHOW) return
      e.preventDefault()
      const len = camera.position.length()
      const next = THREE.MathUtils.clamp(len + e.deltaY * 0.0025, 2.5, 5.6)
      camera.position.setLength(next)
    }
    el.addEventListener('wheel', onWheel, { passive: false })
    return () => el.removeEventListener('wheel', onWheel)
  }, [camera, gl, phase])

  return (
    <>
      <color attach="background" args={['#EAE5DC']} />
      <fog attach="fog" args={['#EAE5DC', 9, 20]} />

      <ambientLight intensity={0.48} />
      <directionalLight
        castShadow
        position={[4, 6, 3]}
        intensity={1.35}
        color="#fff6e8"
        shadow-mapSize={[1024, 1024]}
      />
      <directionalLight position={[-3, 2, -2]} intensity={0.55} color="#ffe4c4" />
      <spotLight position={[0, 5, 2]} angle={0.42} penumbra={0.75} intensity={1.15} color="#ffffff" />
      <pointLight position={[1.5, 1, 2]} intensity={0.55} color="#ffd9a8" />
      <pointLight position={[-1.2, 0.5, 1.5]} intensity={0.4} color="#a8d4ff" />

      <Environment preset="studio" environmentIntensity={0.9} />

      <Sparkles
        count={26}
        scale={[4, 3, 4]}
        size={1.4}
        speed={0.22}
        opacity={0.32}
        color="#D4AF37"
      />

      {phase === PHASE.HAND && (
        <ElegantHand
          duration={reducedMotion ? 2.2 : 5.2}
          goldColor={gold.color}
          goldMetal={gold.metal}
          diamondShape={diamondShape}
          onComplete={() => setPhase(PHASE.ASSEMBLE)}
        />
      )}

      {phase === PHASE.ASSEMBLE && (
        <AssemblingRing
          gold={gold}
          diamondShape={diamondShape}
          reducedMotion={reducedMotion}
          onDone={() => setPhase(PHASE.SHOW)}
        />
      )}

      {phase === PHASE.SHOW && (
        <ShowcaseRing gold={gold} diamondShape={diamondShape} reducedMotion={reducedMotion} />
      )}

      <ContactShadows position={[0, -1.35, 0]} opacity={0.34} scale={8} blur={2.5} far={4} />

      <OrbitControls
        enabled={phase === PHASE.SHOW}
        enablePan={false}
        enableZoom={false}
        minPolarAngle={Math.PI / 3.2}
        maxPolarAngle={Math.PI / 1.7}
        autoRotate={phase === PHASE.SHOW}
        autoRotateSpeed={reducedMotion ? 0.35 : 0.8}
        makeDefault
      />
    </>
  )
}

function LoaderFallback() {
  return (
    <mesh>
      <sphereGeometry args={[0.14, 16, 16]} />
      <meshStandardMaterial color="#D4AF37" emissive="#D4AF37" emissiveIntensity={0.45} />
    </mesh>
  )
}

export default function RingScene({ gold, diamondShape }) {
  const [phase, setPhase] = useState(PHASE.HAND)
  const reducedMotion = useMemo(() => {
    if (typeof window === 'undefined') return false
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches
  }, [])

  return (
    <div className="maison-canvas-wrap">
      <Canvas
        shadows
        dpr={[1, typeof window !== 'undefined' ? Math.min(2, window.devicePixelRatio) : 1]}
        camera={{ position: [0, 0.55, 4.2], fov: 38, near: 0.1, far: 40 }}
        gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
        onCreated={({ gl }) => {
          gl.toneMapping = THREE.ACESFilmicToneMapping
          gl.toneMappingExposure = 1.12
        }}
      >
        <Suspense fallback={<LoaderFallback />}>
          <SceneContent
            gold={gold}
            diamondShape={diamondShape}
            reducedMotion={reducedMotion}
            onPhaseChange={setPhase}
          />
        </Suspense>
      </Canvas>
      <p className="maison-canvas-hint">
        {phase === PHASE.SHOW
          ? 'DRAG TO EXPLORE · SCROLL TO ZOOM'
          : phase === PHASE.ASSEMBLE
            ? 'ASSEMBLING THE CELESTIAL RING'
            : 'A MOMENT OF REVEAL'}
      </p>
    </div>
  )
}
