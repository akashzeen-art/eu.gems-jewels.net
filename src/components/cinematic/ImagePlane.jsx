import { useMemo } from 'react'
import { useTexture } from '@react-three/drei'
import * as THREE from 'three'

export default function ImagePlane({
  src,
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  scale = 1.8,
  radius = 0.08,
}) {
  const texture = useTexture(src)
  texture.colorSpace = THREE.SRGBColorSpace

  const material = useMemo(
    () =>
      new THREE.MeshPhysicalMaterial({
        map: texture,
        roughness: 0.35,
        metalness: 0.15,
        clearcoat: 0.4,
        clearcoatRoughness: 0.3,
        transparent: true,
      }),
    [texture]
  )

  return (
    <mesh position={position} rotation={rotation} scale={scale} castShadow>
      <planeGeometry args={[1, 1, 1, 1]} />
      <primitive object={material} attach="material" />
      {radius > 0 && (
        <mesh position={[0, 0, -0.02]} scale={[1.04, 1.04, 1]}>
          <planeGeometry args={[1, 1]} />
          <meshBasicMaterial color="#0a1a12" transparent opacity={0.35} />
        </mesh>
      )}
    </mesh>
  )
}
