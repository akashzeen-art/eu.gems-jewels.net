import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'

function buildPrincessGeometry() {
  const geo = new THREE.BoxGeometry(0.42, 0.42, 0.42, 1, 1, 1)
  geo.rotateY(Math.PI / 4)
  geo.scale(1, 1.05, 1)
  return geo
}

function buildEmeraldGeometry() {
  const geo = new THREE.CylinderGeometry(0.22, 0.26, 0.38, 8, 1)
  geo.rotateX(Math.PI / 2)
  return geo
}

function buildRoundGeometry() {
  const geo = new THREE.OctahedronGeometry(0.34, 0)
  geo.scale(1, 1.15, 1)
  return geo
}

export default function Diamond({
  shape = 'round',
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  scale = 1,
  spin = 0,
  float = true,
}) {
  const ref = useRef(null)
  const geometry = useMemo(() => {
    if (shape === 'princess') return buildPrincessGeometry()
    if (shape === 'emerald') return buildEmeraldGeometry()
    return buildRoundGeometry()
  }, [shape])

  useFrame((state) => {
    if (!ref.current) return
    if (spin) ref.current.rotation.y += spin
    if (float) {
      ref.current.position.y = position[1] + Math.sin(state.clock.elapsedTime * 1.1) * 0.02
    }
  })

  return (
    <group ref={ref} position={position} rotation={rotation} scale={scale}>
      <mesh geometry={geometry} castShadow>
        <meshPhysicalMaterial
          color="#f5fbff"
          metalness={0.05}
          roughness={0.02}
          transmission={0.92}
          thickness={1.4}
          ior={2.42}
          reflectivity={1}
          clearcoat={1}
          clearcoatRoughness={0.02}
          attenuationColor="#cfe8ff"
          attenuationDistance={0.6}
          envMapIntensity={2.4}
          transparent
        />
      </mesh>
      {/* Inner sparkle core */}
      <mesh scale={0.35}>
        <octahedronGeometry args={[0.2, 0]} />
        <meshStandardMaterial
          color="#ffffff"
          emissive="#dff4ff"
          emissiveIntensity={0.55}
          roughness={0.15}
          metalness={0.2}
        />
      </mesh>
    </group>
  )
}
