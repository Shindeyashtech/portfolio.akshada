import { useMemo } from 'react'
import * as THREE from 'three'
import { HALL_H, HALL_W, layout } from '../data/layout'
import { makeFloorTexture, makeLinenTexture } from '../lib/textures'

export function Room() {
  const frontZ = layout.startZ + 6
  const backZ = layout.endZ
  const len = frontZ - backZ
  const midZ = (frontZ + backZ) / 2

  const wallTex = useMemo(() => {
    const t = makeLinenTexture('#f0e5d4')
    t.repeat.set(len / 3.2, HALL_H / 3.2)
    return t
  }, [len])
  const endWallTex = useMemo(() => {
    const t = makeLinenTexture('#f0e5d4')
    t.repeat.set(HALL_W / 3.2, HALL_H / 3.2)
    return t
  }, [])
  const floorTex = useMemo(() => {
    const t = makeFloorTexture()
    t.repeat.set(HALL_W / 2.6, len / 2.6)
    return t
  }, [len])

  const skylights = useMemo(() => {
    const out: number[] = []
    for (let z = frontZ - 5; z > backZ + 3; z -= 9) out.push(z)
    return out
  }, [frontZ, backZ])

  const side = [-1, 1] as const
  return (
    <group>
      {/* floor */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, midZ]}>
        <planeGeometry args={[HALL_W, len]} />
        <meshStandardMaterial map={floorTex} roughness={0.65} />
      </mesh>
      {/* runner */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.006, midZ]}>
        <planeGeometry args={[2.5, len - 1]} />
        <meshStandardMaterial color="#5a3a2b" roughness={1} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, midZ]}>
        <planeGeometry args={[2.25, len - 1.2]} />
        <meshStandardMaterial color="#d9c4a8" roughness={1} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.014, midZ]}>
        <planeGeometry args={[1.95, len - 1.5]} />
        <meshStandardMaterial color="#e6d6bd" roughness={1} />
      </mesh>

      {/* walls */}
      {side.map((s) => (
        <group key={s}>
          <mesh position={[s * (HALL_W / 2), HALL_H / 2, midZ]} rotation={[0, -s * (Math.PI / 2), 0]}>
            <planeGeometry args={[len, HALL_H]} />
            <meshStandardMaterial map={wallTex} roughness={1} />
          </mesh>
          {/* wainscot + skirting (kept flush so frames never clip) */}
          <mesh position={[s * (HALL_W / 2 - 0.01), 0.55, midZ]}>
            <boxGeometry args={[0.02, 1.1, len]} />
            <meshStandardMaterial color="#d8c5ad" roughness={0.9} />
          </mesh>
          <mesh position={[s * (HALL_W / 2 - 0.05), 0.09, midZ]}>
            <boxGeometry args={[0.1, 0.18, len]} />
            <meshStandardMaterial color="#5a3a2b" roughness={0.6} />
          </mesh>
          <mesh position={[s * (HALL_W / 2 - 0.05), HALL_H - 0.12, midZ]}>
            <boxGeometry args={[0.1, 0.12, len]} />
            <meshStandardMaterial color="#c9b49a" roughness={0.8} />
          </mesh>
        </group>
      ))}
      {/* end walls */}
      <mesh position={[0, HALL_H / 2, backZ]}>
        <planeGeometry args={[HALL_W, HALL_H]} />
        <meshStandardMaterial map={endWallTex} roughness={1} />
      </mesh>
      <mesh position={[0, HALL_H / 2, frontZ]} rotation={[0, Math.PI, 0]}>
        <planeGeometry args={[HALL_W, HALL_H]} />
        <meshStandardMaterial map={endWallTex} roughness={1} />
      </mesh>
      {/* ceiling */}
      <mesh position={[0, HALL_H, midZ]} rotation={[Math.PI / 2, 0, 0]}>
        <planeGeometry args={[HALL_W, len]} />
        <meshStandardMaterial color="#e3d3bd" roughness={1} />
      </mesh>
      {/* glowing skylights */}
      {skylights.map((z) => (
        <mesh key={z} position={[0, HALL_H - 0.02, z]} rotation={[Math.PI / 2, 0, 0]}>
          <planeGeometry args={[3.2, 2.2]} />
          <meshBasicMaterial color="#fff3dc" side={THREE.DoubleSide} />
        </mesh>
      ))}
    </group>
  )
}
