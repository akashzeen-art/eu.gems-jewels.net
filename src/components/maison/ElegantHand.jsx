import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import Diamond from './Diamond'
import RingBand from './RingBand'

function easeOutCubic(t) {
  return 1 - (1 - t) ** 3
}
function easeInCubic(t) {
  return t * t * t
}
function lerp(a, b, t) {
  return a + (b - a) * t
}

/** Stylized cinematic hand — soft forms suitable for jewellery ads */
export default function ElegantHand({
  duration = 5.2,
  goldColor,
  goldMetal,
  diamondShape,
  onComplete,
}) {
  const group = useRef(null)
  const tRef = useRef(0)
  const done = useRef(false)

  useFrame((_, delta) => {
    if (!group.current || done.current) return
    tRef.current = Math.min(1, tRef.current + delta / duration)
    const t = tRef.current

    let x = 3.2
    if (t < 0.25) {
      x = lerp(3.2, 0.35, easeOutCubic(t / 0.25))
    } else if (t < 0.7) {
      x = 0.35 + Math.sin((t - 0.25) * 4) * 0.03
    } else {
      const u = (t - 0.7) / 0.3
      x = lerp(0.35, -3.4, easeInCubic(u))
      group.current.visible = u < 0.98
    }

    group.current.position.x = x
    group.current.position.y = -0.35 + Math.sin(t * 6) * 0.02
    group.current.rotation.z = -0.35 + Math.sin(t * 3) * 0.04
    group.current.rotation.y = -0.55

    if (t >= 1 && !done.current) {
      done.current = true
      onComplete?.()
    }
  })

  const skin = '#e8c4b0'
  const skinDark = '#d4a894'

  return (
    <group ref={group} scale={1.15} position={[3.2, -0.35, 0]}>
      <mesh castShadow position={[0, 0, 0]} rotation={[0.2, 0.1, 0.15]}>
        <boxGeometry args={[0.55, 0.9, 0.22]} />
        <meshStandardMaterial color={skin} roughness={0.55} metalness={0.05} />
      </mesh>

      {[
        { x: -0.2, z: 0.08, len: 0.55, rot: -0.15 },
        { x: -0.05, z: 0.1, len: 0.62, rot: -0.05 },
        { x: 0.1, z: 0.08, len: 0.58, rot: 0.05 },
        { x: 0.24, z: 0.04, len: 0.48, rot: 0.18 },
      ].map((f, i) => (
        <group key={i} position={[f.x, 0.55, f.z]} rotation={[0.15, 0, f.rot]}>
          <mesh castShadow>
            <capsuleGeometry args={[0.07, f.len, 4, 8]} />
            <meshStandardMaterial color={i % 2 ? skinDark : skin} roughness={0.5} />
          </mesh>
        </group>
      ))}

      <mesh castShadow position={[-0.38, 0.05, 0.12]} rotation={[0.4, 0, -0.9]}>
        <capsuleGeometry args={[0.075, 0.35, 4, 8]} />
        <meshStandardMaterial color={skin} roughness={0.5} />
      </mesh>

      <group position={[0.1, 0.72, 0.12]} rotation={[1.2, 0.1, 0.2]} scale={0.55}>
        <RingBand color={goldColor} metal={goldMetal} rotation={[Math.PI / 2, 0, 0]} />
        <Diamond shape={diamondShape} position={[0, 0.55, 0]} scale={0.7} float={false} spin={0.01} />
      </group>
    </group>
  )
}
