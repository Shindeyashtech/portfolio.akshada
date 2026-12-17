import { Suspense, useEffect, useMemo, useRef, useState } from 'react'
import { useFrame, useThree, type ThreeEvent } from '@react-three/fiber'
import { Text, useTexture } from '@react-three/drei'
import * as THREE from 'three'
import type { Artwork, FrameStyle } from '../types'
import { actions, store } from '../store'
import { fitBox, type Placed } from '../data/layout'
import { asset, FONT_BODY, FONT_DISPLAY } from '../lib/asset'
import { makePlaceholderTexture, makeShadowTexture } from '../lib/textures'
import { input } from '../lib/input'

const WOOD = '#6a452e'
const WOOD_LIGHT = '#8a5f40'
const DARK = '#3a281f'
const GOLD = '#c9a24b'
const CREAM = '#efe4d2'
const ESPRESSO = '#4a2e24'

function Bar({ pos, size, color, rough = 0.7, metal = 0 }: { pos: [number, number, number]; size: [number, number, number]; color: string; rough?: number; metal?: number }) {
  return (
    <mesh position={pos}>
      <boxGeometry args={size} />
      <meshStandardMaterial color={color} roughness={rough} metalness={metal} />
    </mesh>
  )
}

/** A rectangular border of four bars around a (w × h) opening, front face at z = depth. */
function RectFrame({ w, h, t, depth, z = 0, color, rough, metal }: { w: number; h: number; t: number; depth: number; z?: number; color: string; rough?: number; metal?: number }) {
  const cz = z + depth / 2
  return (
    <group>
      <Bar pos={[0, h / 2 + t / 2, cz]} size={[w + 2 * t, t, depth]} color={color} rough={rough} metal={metal} />
      <Bar pos={[0, -h / 2 - t / 2, cz]} size={[w + 2 * t, t, depth]} color={color} rough={rough} metal={metal} />
      <Bar pos={[-w / 2 - t / 2, 0, cz]} size={[t, h, depth]} color={color} rough={rough} metal={metal} />
      <Bar pos={[w / 2 + t / 2, 0, cz]} size={[t, h, depth]} color={color} rough={rough} metal={metal} />
    </group>
  )
}

/** The painted surface: lit, plus an emissive copy of itself so colours stay true and glow a little on hover. */
function Canvas2D({ tex, w, h, z, hover, circle = false, segments }: { tex: THREE.Texture; w: number; h: number; z: number; hover: React.RefObject<number>; circle?: boolean; segments?: [number, number] }) {
  const mat = useRef<THREE.MeshStandardMaterial>(null!)
  useFrame(() => {
    if (mat.current) mat.current.emissiveIntensity = 0.32 + hover.current * 0.28
  })
  return (
    <mesh position={[0, 0, z]}>
      {circle ? <circleGeometry args={[w / 2, 64]} /> : <planeGeometry args={[w, h, segments?.[0] ?? 1, segments?.[1] ?? 1]} />}
      <meshStandardMaterial ref={mat} map={tex} emissiveMap={tex} emissive="#ffffff" emissiveIntensity={0.32} roughness={0.9} />
    </mesh>
  )
}

function Hoop({ tex, size, hover }: { tex: THREE.Texture; size: number; hover: React.RefObject<number> }) {
  const r = size / 2
  const cropped = useMemo(() => {
    const t = tex.clone()
    const img = tex.image as { width: number; height: number }
    const a = img.width / img.height
    if (a < 1) {
      t.repeat.set(1, a)
      t.offset.set(0, (1 - a) / 2)
    } else {
      t.repeat.set(1 / a, 1)
      t.offset.set((1 - 1 / a) / 2, 0)
    }
    t.needsUpdate = true
    return t
  }, [tex])
  return (
    <group position={[0, 0, 0.1]}>
      <Canvas2D tex={cropped} w={size} h={size} z={0} hover={hover} circle />
      <mesh position={[0, 0, 0.0]}>
        <torusGeometry args={[r + 0.05, 0.06, 20, 80]} />
        <meshStandardMaterial color={WOOD} roughness={0.55} />
      </mesh>
      <mesh position={[0, 0, -0.045]}>
        <torusGeometry args={[r - 0.015, 0.035, 16, 80]} />
        <meshStandardMaterial color={WOOD_LIGHT} roughness={0.6} />
      </mesh>
      {/* tightening screw */}
      <mesh position={[0, r + 0.15, 0]}>
        <boxGeometry args={[0.2, 0.12, 0.17]} />
        <meshStandardMaterial color={GOLD} metalness={0.8} roughness={0.35} />
      </mesh>
      <mesh position={[0, r + 0.25, 0]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.04, 0.04, 0.12, 12]} />
        <meshStandardMaterial color={DARK} metalness={0.5} roughness={0.5} />
      </mesh>
    </group>
  )
}

function HangingFabric({ tex, w, h, hover }: { tex: THREE.Texture; w: number; h: number; hover: React.RefObject<number> }) {
  const geo = useRef<THREE.PlaneGeometry>(null!)
  const base = useRef<Float32Array | null>(null)
  const mat = useRef<THREE.MeshStandardMaterial>(null!)
  useEffect(() => {
    base.current = Float32Array.from(geo.current.attributes.position.array as Float32Array)
  }, [w, h])
  useFrame(({ clock }) => {
    if (mat.current) mat.current.emissiveIntensity = 0.3 + hover.current * 0.28
    const g = geo.current
    if (!g || !base.current) return
    const pos = g.attributes.position as THREE.BufferAttribute
    const t = store.get().reduced ? 0 : clock.elapsedTime
    for (let i = 0; i < pos.count; i++) {
      const x = base.current[i * 3]
      const y = base.current[i * 3 + 1]
      const hang = 1 - (y + h / 2) / h // 0 at the rod → 1 at the hem
      const wave = Math.sin(t * 0.9 + y * 1.8 + x * 0.9) * 0.028 * hang + Math.sin(t * 0.5 + x * 2.2) * 0.012 * hang
      pos.setZ(i, wave + Math.sin(x * 3.1) * 0.012)
    }
    pos.needsUpdate = true
    g.computeVertexNormals()
  })
  return (
    <group position={[0, 0, 0.12]}>
      <mesh>
        <planeGeometry ref={geo} args={[w, h, 22, 26]} />
        <meshStandardMaterial ref={mat} map={tex} emissiveMap={tex} emissive="#ffffff" emissiveIntensity={0.3} roughness={1} side={THREE.DoubleSide} />
      </mesh>
      {/* rod + finials */}
      <mesh position={[0, h / 2 + 0.03, 0.02]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.035, 0.035, w + 0.5, 16]} />
        <meshStandardMaterial color={WOOD} roughness={0.5} />
      </mesh>
      {[-1, 1].map((s) => (
        <mesh key={s} position={[(s * (w + 0.5)) / 2, h / 2 + 0.03, 0.02]}>
          <sphereGeometry args={[0.065, 16, 16]} />
          <meshStandardMaterial color={GOLD} metalness={0.8} roughness={0.35} />
        </mesh>
      ))}
      {/* cords to wall hooks */}
      {[-1, 1].map((s) => (
        <mesh key={s} position={[s * (w / 2 + 0.12), h / 2 + 0.2, -0.04]} rotation={[0, 0, s * 0.18]}>
          <cylinderGeometry args={[0.008, 0.008, 0.36, 6]} />
          <meshStandardMaterial color="#2a1c14" />
        </mesh>
      ))}
    </group>
  )
}

function Body({ tex, style, hover }: { tex: THREE.Texture; style: FrameStyle; hover: React.RefObject<number> }) {
  const img = tex.image as { width: number; height: number }
  const aspect = img.width / img.height
  const { w, h } = fitBox(aspect)
  switch (style) {
    case 'hoop':
      return <Hoop tex={tex} size={Math.min(2.4, h)} hover={hover} />
    case 'fabric':
      return <HangingFabric tex={tex} w={w} h={h} hover={hover} />
    case 'canvas':
      return (
        <group>
          <mesh position={[0, 0, 0.075]}>
            <boxGeometry args={[w, h, 0.15]} />
            <meshStandardMaterial color={CREAM} roughness={1} />
          </mesh>
          <Canvas2D tex={tex} w={w} h={h} z={0.152} hover={hover} />
          <RectFrame w={w} h={h} t={0.025} depth={0.17} color={DARK} />
        </group>
      )
    case 'gilded':
      return (
        <group>
          <RectFrame w={w + 0.3} h={h + 0.3} t={0.13} depth={0.16} color={WOOD} rough={0.5} />
          <RectFrame w={w + 0.3} h={h + 0.3} t={0.035} depth={0.2} color={GOLD} rough={0.32} metal={0.85} />
          <RectFrame w={w} h={h} t={0.025} depth={0.15} color={GOLD} rough={0.32} metal={0.85} />
          <mesh position={[0, 0, 0.05]}>
            <planeGeometry args={[w + 0.3, h + 0.3]} />
            <meshStandardMaterial color={CREAM} roughness={1} />
          </mesh>
          <Canvas2D tex={tex} w={w} h={h} z={0.06} hover={hover} />
        </group>
      )
    default:
      return (
        <group>
          <RectFrame w={w + 0.26} h={h + 0.26} t={0.11} depth={0.15} color={WOOD} rough={0.55} />
          <RectFrame w={w + 0.26} h={h + 0.26} t={0.03} depth={0.18} color={WOOD_LIGHT} rough={0.6} />
          <mesh position={[0, 0, 0.04]}>
            <planeGeometry args={[w + 0.26, h + 0.26]} />
            <meshStandardMaterial color={CREAM} roughness={1} />
          </mesh>
          <Canvas2D tex={tex} w={w} h={h} z={0.05} hover={hover} />
        </group>
      )
  }
}

/** Loads an image (or builds a placeholder) and renders it inside a frame. Anchored at the wall, +z toward the room. */
function Framed({ url, title, accent, style, hover }: { url?: string; title: string; accent?: string; style: FrameStyle; hover: React.RefObject<number> }) {
  return url ? <FromUrl url={url} style={style} hover={hover} /> : <FromPlaceholder title={title} accent={accent} style={style} hover={hover} />
}

function FromUrl({ url, style, hover }: { url: string; style: FrameStyle; hover: React.RefObject<number> }) {
  const tex = useTexture(asset(url))
  const gl = useThree((s) => s.gl)
  useMemo(() => {
    tex.colorSpace = THREE.SRGBColorSpace
    tex.anisotropy = Math.min(8, gl.capabilities.getMaxAnisotropy())
  }, [tex, gl])
  return <Body tex={tex} style={style} hover={hover} />
}

function FromPlaceholder({ title, accent, style, hover }: { title: string; accent?: string; style: FrameStyle; hover: React.RefObject<number> }) {
  const tex = useMemo(() => makePlaceholderTexture(title, accent), [title, accent])
  return <Body tex={tex} style={style} hover={hover} />
}

function Loading({ w, h }: { w: number; h: number }) {
  return (
    <mesh position={[0, 0, 0.03]}>
      <planeGeometry args={[w, h]} />
      <meshStandardMaterial color="#e5d6c0" roughness={1} />
    </mesh>
  )
}

/** Un-clickable framed photo (portraits). */
export function PhotoFrame({ url, position, rotY, style = 'wood' }: { url?: string; position: [number, number, number]; rotY: number; style?: FrameStyle }) {
  const hover = useRef(0)
  const shadow = useMemo(() => makeShadowTexture(), [])
  return (
    <group position={position} rotation={[0, rotY, 0]}>
      <mesh position={[0, 0, 0.004]}>
        <planeGeometry args={[3.4, 4.2]} />
        <meshBasicMaterial map={shadow} transparent depthWrite={false} />
      </mesh>
      <Suspense fallback={<Loading w={1.9} h={2.5} />}>
        <Framed url={url} title="Portrait" style={style} hover={hover} />
      </Suspense>
    </group>
  )
}

export function ArtFrame({ placed, accent }: { placed: Placed; accent?: string }) {
  const art: Artwork = placed.art
  const style: FrameStyle = art.frameStyle ?? 'wood'
  const group = useRef<THREE.Group>(null!)
  const hover = useRef(0)
  const [hot, setHot] = useState(false)
  const shadow = useMemo(() => makeShadowTexture(), [])

  useFrame((_, dt) => {
    hover.current = THREE.MathUtils.damp(hover.current, hot ? 1 : 0, 8, dt)
    const s = 1 + hover.current * 0.018
    group.current.scale.setScalar(s)
    group.current.position.z = hover.current * 0.05
  })

  const onClick = (e: ThreeEvent<MouseEvent>) => {
    if (input.dragMoved > 8) return
    e.stopPropagation()
    actions.openArtwork(art.id)
  }
  const over = (e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation()
    setHot(true)
    document.body.style.cursor = 'pointer'
  }
  const out = () => {
    setHot(false)
    document.body.style.cursor = ''
  }
  useEffect(() => () => void (document.body.style.cursor = ''), [])

  const plaqueY = -(placed.h / 2) - (style === 'fabric' ? 0.35 : 0.42)

  return (
    <group position={[placed.x, placed.y, placed.z]} rotation={[0, placed.rotY, 0]}>
      <mesh position={[0, 0, 0.004]}>
        <planeGeometry args={[placed.w + 1.6, placed.h + 1.6]} />
        <meshBasicMaterial map={shadow} transparent depthWrite={false} />
      </mesh>
      <group ref={group} onClick={onClick} onPointerOver={over} onPointerOut={out}>
        <Suspense fallback={<Loading w={placed.w} h={placed.h} />}>
          <Framed url={art.imageUrl} title={art.title} accent={accent} style={style} hover={hover} />
        </Suspense>
      </group>
      {/* wall plaque */}
      <group position={[0, plaqueY, 0.02]}>
        <mesh>
          <planeGeometry args={[Math.max(1.5, art.title.length * 0.075 + 0.4), 0.32]} />
          <meshStandardMaterial color={CREAM} roughness={1} />
        </mesh>
        <Text font={FONT_DISPLAY} fontSize={0.1} color={ESPRESSO} position={[0, 0.03, 0.005]} anchorX="center" anchorY="middle">
          {art.title}
        </Text>
        <Text font={FONT_BODY} fontSize={0.055} color="#7a5a48" letterSpacing={0.12} position={[0, -0.075, 0.005]} anchorX="center" anchorY="middle">
          {art.frameStyle === 'hoop' ? 'HOOP PAINTING' : 'CLICK TO EXPLORE'}
        </Text>
      </group>
    </group>
  )
}
