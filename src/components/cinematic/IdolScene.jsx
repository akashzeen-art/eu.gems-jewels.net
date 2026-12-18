import { Sparkles } from '@react-three/drei'
import ProductSceneCanvas from './ProductSceneCanvas'
import ProductBillboard from './ProductBillboard'
import FloatingParticles from './FloatingParticles'
import SceneShell from './SceneShell'
import { CINEMATIC_ASSETS, CINEMATIC_ROUTES } from './cinematicAssets'
import { useIsMobile } from './usePrefersReducedMotion'
import { useScrollProgress } from './useScrollProgress'

function IdolWorld({ mobile }) {
  return (
    <group>
      <spotLight position={[0, 4.2, 2.2]} angle={0.4} penumbra={0.6} intensity={2} color="#ffd89a" />
      <ProductBillboard
        src={CINEMATIC_ASSETS.idolBronze}
        width={mobile ? 0.7 : 0.85}
        position={[1.65, -1.05, 0.15]}
        floatAmp={0.05}
        emissive={0.07}
      />
      <mesh position={[0, -1.7, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[2.1, 64]} />
        <meshStandardMaterial color="#5c4630" metalness={0.55} roughness={0.4} />
      </mesh>
      <FloatingParticles count={mobile ? 18 : 34} color="#f0d48a" radius={3.1} />
      <Sparkles count={16} scale={5} size={2.1} speed={0.2} color="#ffe7b5" />
    </group>
  )
}

export default function IdolScene() {
  const { onProgress } = useScrollProgress()
  const mobile = useIsMobile()

  return (
    <SceneShell
      id="cin-idols"
      className="cin-idol"
      eyebrow="Divine Craft"
      title="Divine Idols"
      subtitle="Bring Home Timeless Craftsmanship and Divine Blessings."
      primary={{ to: CINEMATIC_ROUTES.idols, label: 'Explore Idols' }}
      align="right"
      pinMultiplier={mobile ? 0.95 : 1.2}
      onProgress={onProgress}
      photo={CINEMATIC_ASSETS.idol}
      photoAlt="Brass Idols"
    >
      <ProductSceneCanvas camera={{ position: [0, 0.1, 5.4], fov: 36 }}>
        <IdolWorld mobile={mobile} />
      </ProductSceneCanvas>
    </SceneShell>
  )
}
