import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { store } from '../store'

/** Four-point star — the motif from the original portfolio slides. */
export function Sparkle({ position, size = 0.25, speed = 1, color = '#54372c' }: { position: [number, number, number]; size?: number; speed?: number; color?: string }) {
  const ref = useRef<THREE.Mesh>(null!)
  const geo = useMemo(() => {
    const s = new THREE.Shape()
    const R = 1
    const r = 0.16
    s.moveTo(0, R)
    s.quadraticCurveTo(r, r, R, 0)
    s.quadraticCurveTo(r, -r, 0, -R)
    s.quadraticCurveTo(-r, -r, -R, 0)
    s.quadraticCurveTo(-r, r, 0, R)
    return new THREE.ShapeGeometry(s, 8)
  }, [])
  const phase = useMemo(() => Math.random() * 6, [])
  useFrame(({ clock }) => {
    if (store.get().reduced) return
    const t = clock.elapsedTime * speed + phase
    ref.current.rotation.z = Math.sin(t * 0.7) * 0.25
    ref.current.position.y = position[1] + Math.sin(t) * 0.06
    ref.current.scale.setScalar(size * (0.92 + Math.sin(t * 1.6) * 0.08))
  })
  return (
    <mesh ref={ref} position={position} scale={size} geometry={geo}>
      <meshBasicMaterial color={color} side={THREE.DoubleSide} />
    </mesh>
  )
}
