import { Suspense, useEffect, useRef } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import { FOV, HALL_H, layout } from '../data/layout'
import { portfolioData } from '../data/portfolioData'
import { actions, store } from '../store'
import { input } from '../lib/input'
import { isNarrow } from '../lib/useNarrow'
import { Room } from './Room'
import { Dust } from './Dust'
import { ArtFrame } from './Frames'
import { About, CategorySigns, Closing, Contact, Hero } from './Stations'
import { CameraRig } from './CameraRig'

const FOG = '#efe3d2'

/** Three warm lights that travel with the visitor — cheap, but every frame always looks well lit. */
function TravellingLights() {
  const a = useRef<THREE.PointLight>(null!)
  const b = useRef<THREE.PointLight>(null!)
  const c = useRef<THREE.PointLight>(null!)
  const camera = useThree((s) => s.camera)
  useFrame(() => {
    const z = camera.position.z
    a.current.position.set(0, HALL_H - 0.6, z + 1)
    b.current.position.set(0, HALL_H - 0.6, z - 7)
    c.current.position.set(0, HALL_H - 0.6, z - 14)
  })
  return (
    <>
      <pointLight ref={a} color="#ffe6c2" intensity={22} distance={16} decay={1.6} />
      <pointLight ref={b} color="#ffe6c2" intensity={26} distance={16} decay={1.6} />
      <pointLight ref={c} color="#ffe6c2" intensity={20} distance={16} decay={1.6} />
    </>
  )
}

function World() {
  const accents = Object.fromEntries(portfolioData.works.categories.map((c) => [c.id, c.accent]))
  return (
    <>
      <color attach="background" args={[FOG]} />
      <fog attach="fog" args={[FOG, 10, 38]} />
      <hemisphereLight args={['#fff4e0', '#8a6a52', 0.9]} />
      <TravellingLights />
      <Room />
      <Dust />
      <Hero />
      <About />
      <CategorySigns />
      {layout.placed.map((p) => (
        <ArtFrame key={p.art.id} placed={p} accent={accents[p.art.category]} />
      ))}
      <Contact />
      <Closing />
      <CameraRig />
    </>
  )
}

/** Attaches wheel / drag / keyboard / pointer handling to the wrapper. */
function useGalleryInput(el: React.RefObject<HTMLDivElement | null>) {
  useEffect(() => {
    const root = el.current
    if (!root) return
    let down = false
    let lastX = 0
    let lastY = 0
    let pointerType = 'mouse'

    const onWheel = (e: WheelEvent) => {
      e.preventDefault()
      const dy = Math.max(-120, Math.min(120, e.deltaY))
      actions.travel(-dy * 0.011)
    }
    const onDown = (e: PointerEvent) => {
      down = true
      input.dragMoved = 0
      lastX = e.clientX
      lastY = e.clientY
      pointerType = e.pointerType
    }
    const onMove = (e: PointerEvent) => {
      if (e.pointerType === 'mouse') {
        input.px = (e.clientX / window.innerWidth - 0.5) * 2
        input.py = (e.clientY / window.innerHeight - 0.5) * 2
      }
      if (!down) return
      const dx = e.clientX - lastX
      const dy = e.clientY - lastY
      lastX = e.clientX
      lastY = e.clientY
      input.dragMoved += Math.abs(dx) + Math.abs(dy)
      if (input.dragMoved > 8) {
        actions.travel(dy * 0.026)
        if (pointerType !== 'mouse') input.yawDrag = Math.max(-0.7, Math.min(0.7, input.yawDrag - dx * 0.004))
      }
    }
    const onUp = () => (down = false)
    const onKey = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return
      const s = store.get()
      if (s.contactOpen) return
      if (['ArrowDown', 'PageDown', 's', ' '].includes(e.key)) {
        e.preventDefault()
        actions.travel(-3)
      } else if (['ArrowUp', 'PageUp', 'w'].includes(e.key)) {
        e.preventDefault()
        actions.travel(3)
      }
    }
    root.addEventListener('wheel', onWheel, { passive: false })
    root.addEventListener('pointerdown', onDown)
    window.addEventListener('pointermove', onMove)
    window.addEventListener('pointerup', onUp)
    window.addEventListener('keydown', onKey)
    return () => {
      root.removeEventListener('wheel', onWheel)
      root.removeEventListener('pointerdown', onDown)
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('pointerup', onUp)
      window.removeEventListener('keydown', onKey)
    }
  }, [el])
}

export default function Scene() {
  const wrap = useRef<HTMLDivElement>(null)
  useGalleryInput(wrap)
  return (
    <div ref={wrap} className="scene" aria-hidden="true">
      <Canvas
        flat
        dpr={isNarrow() ? [1, 1.5] : [1, 1.75]}
        camera={{ fov: FOV, near: 0.1, far: 90, position: [0, 1.65, layout.startZ] }}
        gl={{ antialias: true, powerPreference: 'high-performance' }}
        onCreated={({ gl }) => {
          gl.domElement.addEventListener('webglcontextlost', (e) => {
            e.preventDefault()
            actions.setMode('simple')
          })
        }}
      >
        <Suspense fallback={null}>
          <World />
        </Suspense>
      </Canvas>
    </div>
  )
}
