// Full-screen 3D background. pointer-events are off, so the page scrolls normally and nothing can be dragged.
import { Suspense, useEffect, useState } from 'react'
import { Canvas } from '@react-three/fiber'
import { useGLTF, Stats } from '@react-three/drei'
import Seats from './Seats.jsx'
import CameraRig from './CameraRig.jsx'
import { scroll } from '../store.js'

function Arena() {
  const { scene } = useGLTF('/models/arena.glb')
  return <primitive object={scene} />
}
useGLTF.preload('/models/arena.glb')

function useStageActive() {            // scroll progress for the camera + pause rendering once the arena is scrolled away
  const [active, setActive] = useState(true)
  useEffect(() => {
    let raf, lastP = -1
    const root = document.documentElement
    const update = () => {
      const how = document.getElementById('how')                      // read layout first, write styles after (no forced reflow)
      setActive(!how || how.getBoundingClientRect().top > 0)
      const p = Math.min(1, Math.max(0, window.scrollY / (window.innerHeight * 0.85)))
      scroll.p = p
      if (p !== lastP) {                                               // only touch the DOM when progress really changed
        lastP = p
        root.style.setProperty('--p', p.toFixed(3))
        root.dataset.stage = p >= 1 ? 'arena' : 'hero'
      }
    }
    const on = () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(update) }
    update()
    window.addEventListener('scroll', on, { passive: true }); window.addEventListener('resize', on)
    return () => { window.removeEventListener('scroll', on); window.removeEventListener('resize', on); cancelAnimationFrame(raf) }
  }, [])
  return active
}

export default function Stage() {
  const active = useStageActive()
  const showFps = import.meta.env.DEV && new URLSearchParams(window.location.search).has('fps')   // open localhost:5173/?fps
  return (
    <div className="pointer-events-none fixed inset-0 z-0" aria-hidden="true">
      <Canvas
        frameloop={active ? 'demand' : 'never'}
        eventSource={document.body}
        eventPrefix="client"
        dpr={[1, 1.5]}
        camera={{ fov: 42, near: 0.5, far: 400, position: [0, 90, 0] }}
        gl={{ antialias: true, powerPreference: 'high-performance', stencil: false }}
        style={{ pointerEvents: 'none' }}
      >
        <color attach="background" args={['#04090f']} />
        <hemisphereLight args={['#ffffff', '#8a8a8a', 0.8]} />
        <ambientLight intensity={0.3} />
        <directionalLight position={[20, 50, 15]} intensity={1.3} />
        <directionalLight position={[-25, 30, -20]} intensity={0.5} />
        <Suspense fallback={null}>
          <Arena />
          <Seats />
        </Suspense>
        <CameraRig />
        {showFps && <Stats />}
      </Canvas>
    </div>
  )
}