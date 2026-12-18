import { useLayoutEffect, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { useTexture } from '@react-three/drei'
import * as THREE from 'three'

/**
 * Circular catalogue photo floating in 3D — image sits inside a gold ring + soft glow.
 */
export default function ProductBillboard({
  src,
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  width = 2.4,
  spin = 0,
  floatAmp = 0.04,
  floatSpeed = 1.1,
  emissive = 0.1,
}) {
  const group = useRef(null)
  const texture = useTexture(src)
  const radius = width * 0.5
  const imageRadius = radius * 0.78
  const baseY = position[1]

  useLayoutEffect(() => {
    texture.colorSpace = THREE.SRGBColorSpace
    texture.anisotropy = Math.min(8, texture.anisotropy || 8)
    texture.generateMipmaps = true
    texture.minFilter = THREE.LinearMipmapLinearFilter
    texture.magFilter = THREE.LinearFilter
    texture.wrapS = THREE.ClampToEdgeWrapping
    texture.wrapT = THREE.ClampToEdgeWrapping
    texture.needsUpdate = true
  }, [texture])

  useFrame((state) => {
    if (!group.current) return
    if (spin) group.current.rotation.y += spin
    if (floatAmp) {
      group.current.position.y = baseY + Math.sin(state.clock.elapsedTime * floatSpeed) * floatAmp
    }
  })

  return (
    <group ref={group} position={position} rotation={rotation}>
      <mesh position={[0, 0, -0.14]}>
        <circleGeometry args={[radius * 1.35, 64]} />
        <meshBasicMaterial
          color="#7dcea0"
          transparent
          opacity={0.07}
          depthWrite={false}
        />
      </mesh>
      <mesh position={[0, 0, -0.1]}>
        <circleGeometry args={[radius * 1.12, 64]} />
        <meshBasicMaterial
          color="#cbb56a"
          transparent
          opacity={0.2 + emissive * 0.3}
          depthWrite={false}
        />
      </mesh>

      <mesh position={[0, 0, -0.03]}>
        <ringGeometry args={[imageRadius * 1.02, radius * 1.02, 64]} />
        <meshBasicMaterial color="#d4af37" transparent opacity={0.9} />
      </mesh>

      <mesh position={[0, 0, 0]}>
        <circleGeometry args={[imageRadius, 64]} />
        <meshBasicMaterial map={texture} toneMapped={false} />
      </mesh>
    </group>
  )
}
