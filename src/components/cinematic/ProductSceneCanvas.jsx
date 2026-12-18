import { Suspense } from 'react'
import { Canvas } from '@react-three/fiber'
import { ContactShadows } from '@react-three/drei'
import * as THREE from 'three'

export default function ProductSceneCanvas({
  children,
  className = '',
  camera = { position: [0, 0.2, 5.2], fov: 38 },
  showFloor = true,
  bg = '#10261c',
}) {
  return (
    <div className={`cin-canvas ${className}`}>
      <Canvas
        dpr={[1, 2]}
        camera={camera}
        gl={{
          antialias: true,
          alpha: true,
          powerPreference: 'high-performance',
          preserveDrawingBuffer: true,
          toneMapping: THREE.ACESFilmicToneMapping,
          outputColorSpace: THREE.SRGBColorSpace,
        }}
        onCreated={({ gl }) => {
          gl.toneMappingExposure = 1.25
          gl.setClearColor(bg, 0)
        }}
      >
        <fog attach="fog" args={[bg, 16, 30]} />
        <ambientLight intensity={1.25} />
        <hemisphereLight intensity={1} color="#fff8e8" groundColor="#24352c" />
        <directionalLight position={[3.5, 5.5, 4]} intensity={2.1} color="#fff6e0" />
        <directionalLight position={[-4, 2.5, -1]} intensity={0.9} color="#b7efd0" />
        <spotLight position={[0, 7, 3]} angle={0.55} penumbra={0.6} intensity={1.8} color="#ffe7b0" />
        <Suspense fallback={null}>
          {children}
          {showFloor && (
            <ContactShadows
              position={[0, -1.75, 0]}
              opacity={0.28}
              scale={14}
              blur={2.8}
              far={6}
              color="#03100b"
            />
          )}
        </Suspense>
      </Canvas>
    </div>
  )
}
