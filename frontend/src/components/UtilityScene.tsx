import { SceneIllustration } from './SceneIllustration'
import { Component, Suspense, useEffect, useRef, useState, type ReactNode } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { TorusKnotGeometry, type Group } from 'three'

function Sculpture() {
  const group = useRef<Group>(null)
  const geometry = useRef<TorusKnotGeometry>(null)
  useFrame(({ clock }, delta) => {
    if (!group.current) return
    group.current.rotation.y = -0.45 + Math.sin(clock.elapsedTime * 0.25) * 0.13
    group.current.rotation.z += delta * 0.025
  })
  return <group ref={group} rotation={[0.3, -0.45, -0.38]}>
    <mesh>
      <torusKnotGeometry ref={geometry} args={[1.08, 0.31, 256, 32, 2, 3]} />
      <meshPhysicalMaterial color="#875aff" metalness={0.78} roughness={0.22} clearcoat={1} clearcoatRoughness={0.18} />
    </mesh>
  </group>
}

class SceneBoundary extends Component<{ children: ReactNode; fallback: ReactNode }, { failed: boolean }> {
  state = { failed: false }
  static getDerivedStateFromError() { return { failed: true } }
  render() { return this.state.failed ? this.props.fallback : this.props.children }
}


export default function UtilityScene() {
  const host = useRef<HTMLDivElement>(null)
  const [enabled, setEnabled] = useState(false)
  const [visible, setVisible] = useState(true)
  useEffect(() => {
    const media = window.matchMedia('(prefers-reduced-motion: reduce)')
    function update() {
      let supported = false
      try { const canvas = document.createElement('canvas'); supported = !!canvas.getContext('webgl2') } catch { /* fallback */ }
      setEnabled(!media.matches && supported)
    }
    update()
    media.addEventListener('change', update)
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting))
    if (host.current) observer.observe(host.current)
    return () => { media.removeEventListener('change', update); observer.disconnect() }
  }, [])
  const fallback = <SceneIllustration />
  return <div className="scene" ref={host} aria-hidden="true">
    <div className="scene-glow" /><div className="orbit orbit-one" /><div className="orbit orbit-two" />
    <span className="orbit-dot" />
    <div className="scene-canvas">
      {enabled ? <SceneBoundary fallback={fallback}><Suspense fallback={fallback}>
        <Canvas dpr={[1, 1.5]} frameloop={visible ? 'always' : 'never'} camera={{ position: [0, 0, 6.2], fov: 42 }} gl={{ alpha: true, antialias: true }}>
          <ambientLight intensity={1.15} />
          <directionalLight position={[2, 4, 4]} intensity={3.2} color="#e4d7ff" />
          <pointLight position={[-3, 1, 2]} intensity={24} color="#7447ff" />
          <pointLight position={[2, -2, 1]} intensity={21} color="#00d9ff" />
          <Sculpture />
        </Canvas>
      </Suspense></SceneBoundary> : fallback}
    </div>
    <div className="scene-caption"><span>FIG. 01</span><span>UTILITY SIGNAL</span></div>
  </div>
}
