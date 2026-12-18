import { useMemo } from 'react'
import * as THREE from 'three'

export default function RingBand({
  color = '#D4AF37',
  metal = '#C9A227',
  position = [0, 0, 0],
  rotation = [Math.PI / 2, 0, 0],
  scale = 1,
}) {
  const goldMat = useMemo(
    () => ({
      color,
      metalness: 1,
      roughness: 0.18,
      envMapIntensity: 1.6,
    }),
    [color],
  )

  const tipMat = useMemo(
    () => ({
      color: metal,
      metalness: 1,
      roughness: 0.12,
      envMapIntensity: 1.8,
    }),
    [metal],
  )

  return (
    <group position={position} rotation={rotation} scale={scale}>
      {/* Main band */}
      <mesh castShadow receiveShadow>
        <torusGeometry args={[0.72, 0.075, 48, 120]} />
        <meshStandardMaterial {...goldMat} />
      </mesh>

      {/* Inner polish rim */}
      <mesh>
        <torusGeometry args={[0.72, 0.03, 24, 96]} />
        <meshStandardMaterial {...tipMat} />
      </mesh>

      {/* Prong setting (solitaire) */}
      <group position={[0, 0, 0.78]} rotation={[-Math.PI / 2, 0, 0]}>
        <mesh position={[0, 0.02, 0]}>
          <cylinderGeometry args={[0.12, 0.16, 0.08, 24]} />
          <meshStandardMaterial {...goldMat} />
        </mesh>
        {[0, 1, 2, 3, 4, 5].map(i => {
          const a = (i / 6) * Math.PI * 2
          return (
            <mesh
              key={i}
              position={[Math.cos(a) * 0.14, 0.12, Math.sin(a) * 0.14]}
              rotation={[0.35, a, 0]}
            >
              <capsuleGeometry args={[0.018, 0.12, 4, 8]} />
              <meshStandardMaterial {...tipMat} />
            </mesh>
          )
        })}
      </group>
    </group>
  )
}
