import { Sparkles } from '@react-three/drei'
import ProductSceneCanvas from './ProductSceneCanvas'
import FloatingParticles from './FloatingParticles'
import SceneShell from './SceneShell'
import { CINEMATIC_ASSETS, CINEMATIC_ROUTES } from './cinematicAssets'
import { useIsMobile } from './usePrefersReducedMotion'
import { useScrollProgress } from './useScrollProgress'

function YantraWorld({ mobile }) {
  return (
    <group>
      <FloatingParticles count={mobile ? 18 : 36} color="#f0d48a" radius={4.2} />
      <Sparkles count={mobile ? 14 : 24} scale={7} size={2} speed={0.22} color="#ffe6a8" />
    </group>
  )
}

export default function YantraScene() {
  const { onProgress } = useScrollProgress()
  const mobile = useIsMobile()

  return (
    <SceneShell
      id="cin-yantras"
      className="cin-yantra cin-yantra-showcase"
      eyebrow="Sacred Geometry"
      title="Sacred Yantras"
      subtitle="Discover Ancient Sacred Geometry and Divine Symbols."
      primary={{ to: CINEMATIC_ROUTES.yantras, label: 'Explore Yantras' }}
      align="left"
      pinMultiplier={mobile ? 0.95 : 1.15}
      onProgress={onProgress}
      photo={CINEMATIC_ASSETS.yantra}
      photoAlt="Sacred Yantra"
    >
      <div className="cin-yantra-sides" aria-hidden="true">
        <img src={CINEMATIC_ASSETS.yantraMeru} alt="" className="cin-yantra-side cin-yantra-side-left" />
        <img src={CINEMATIC_ASSETS.yantraSilver} alt="" className="cin-yantra-side cin-yantra-side-right" />
      </div>
      <ProductSceneCanvas camera={{ position: [0, 0.1, 5.5], fov: 36 }}>
        <YantraWorld mobile={mobile} />
      </ProductSceneCanvas>
    </SceneShell>
  )
}
