import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { HALL_H, HALL_W, layout } from '../data/layout'
import { makeDotTexture } from '../lib/textures'
import { store } from '../store'
import { isNarrow } from '../lib/useNarrow'

/** Floating dust motes catching the light. Frozen (but still visible) under prefers-reduced-motion. */
export function Dust() {
  const ref = useRef<THREE.Points>(null!)
  const len = layout.startZ + 6 - layout.endZ
  const count = Math.min(isNarrow() ? 600 : 1600, Math.round(len * (isNarrow() ? 9 : 22)))
  const dot = useMemo(() => makeDotTexture(), [])
  const { positions, seeds } = useMemo(() => {
    const p = new Float32Array(count * 3)
    const s = new Float32Array(count * 3)
    for (let i = 0; i < count; i++) {
      p[i * 3] = (Math.random() - 0.5) * (HALL_W - 0.6)
      p[i * 3 + 1] = Math.random() * HALL_H
      p[i * 3 + 2] = layout.startZ + 6 - Math.random() * len
      s[i * 3] = Math.random() * 6.28
      s[i * 3 + 1] = 0.02 + Math.random() * 0.05
      s[i * 3 + 2] = 0.2 + Math.random() * 0.5
    }
    return { positions: p, seeds: s }
  }, [count, len])

  useFrame(({ clock }, dt) => {
    if (store.get().reduced) return
    const attr = ref.current.geometry.attributes.position as THREE.BufferAttribute
    const t = clock.elapsedTime
    for (let i = 0; i < count; i++) {
      let y = attr.getY(i) + seeds[i * 3 + 1] * dt * 3
      if (y > HALL_H) y = 0
      attr.setY(i, y)
      attr.setX(i, positions[i * 3] + Math.sin(t * seeds[i * 3 + 2] + seeds[i * 3]) * 0.25)
    }
    attr.needsUpdate = true
  })

  return (
    <points ref={ref} frustumCulled={false}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions.slice(), 3]} />
      </bufferGeometry>
      <pointsMaterial map={dot} size={0.1} sizeAttenuation transparent opacity={0.8} depthWrite={false} blending={THREE.AdditiveBlending} color="#ffe9c4" />
    </points>
  )
}
