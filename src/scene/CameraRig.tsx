import { useEffect, useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import { EYE_Y, HALL_W, categoryForZ, findPlaced, fovFor, layout, stationForZ, viewDistance } from '../data/layout'
import { store } from '../store'
import { input } from '../lib/input'

interface Pose {
  pos: THREE.Vector3
  look: THREE.Vector3
}

function poseFor(focusId: string, aspect: number, wide: boolean, fov: number): Pose {
  const t = Math.tan((fov * Math.PI) / 360)
  if (focusId === 'about' && !wide) {
    // phones: frame the portrait in the top half; the bio is shown in a bottom sheet
    const d = Math.min(HALL_W - 0.8, Math.max(3, viewDistance(2.6, 3.3 / 0.5, aspect, fov)))
    const lz = layout.aboutZ + 2.6
    return { pos: new THREE.Vector3(-HALL_W / 2 + d, EYE_Y + 0.1, lz), look: new THREE.Vector3(-HALL_W / 2, 2.3 - 2 * d * t * 0.22, lz) }
  }
  if (focusId === 'about') {
    const w = aspect > 1.2 ? 9.2 : 4.4
    const d = Math.min(HALL_W - 0.8, Math.max(3.4, viewDistance(w, 3.8, aspect, fov)))
    const lz = aspect > 1.2 ? layout.aboutZ + 0.2 : layout.aboutZ - 1.3
    return { pos: new THREE.Vector3(-HALL_W / 2 + d, EYE_Y + 0.15, lz), look: new THREE.Vector3(-HALL_W / 2, 2.35, lz) }
  }
  const p = findPlaced(focusId)
  if (!p) return { pos: new THREE.Vector3(0, EYE_Y, layout.startZ), look: new THREE.Vector3(0, EYE_Y, 0) }
  const w = p.w + 0.9
  const h = p.h + 1.1
  const dist = wide ? viewDistance(w / 0.68, h, aspect, fov) : viewDistance(w, h / 0.5, aspect, fov)
  const d = Math.min(HALL_W - 1, Math.max(2.4, dist))
  const visW = 2 * d * t * aspect
  const shift = wide ? visW * 0.15 : 0
  const camZ = p.z + p.side * shift
  const lookY = wide ? p.y - 0.05 : p.y - 2 * d * t * 0.24
  return { pos: new THREE.Vector3(p.x - p.side * d, EYE_Y + 0.05, camZ), look: new THREE.Vector3(p.x, lookY, camZ) }
}

export function CameraRig() {
  const { camera, size } = useThree()
  const cur = useRef<{ pos: THREE.Vector3; look: THREE.Vector3 } | null>(null)
  const tmpDir = useRef(new THREE.Vector3())

  useEffect(() => {
    const s = store.get()
    const startPos = new THREE.Vector3(0, s.reduced ? EYE_Y : 2.4, s.reduced ? layout.startZ : layout.startZ + 5)
    cur.current = { pos: startPos, look: new THREE.Vector3(0, EYE_Y + 0.4, startPos.z - 10) }
  }, [])

  useFrame((_, dt) => {
    const c = cur.current
    if (!c) return
    const s = store.get()
    const aspect = size.width / size.height
    const wide = size.width >= 900
    const lambda = s.reduced ? 80 : 3.4
    dt = Math.min(dt, 0.05)
    const cam = camera as THREE.PerspectiveCamera
    const fov = fovFor(aspect)
    if (Math.abs(cam.fov - fov) > 0.01) {
      cam.fov = fov
      cam.updateProjectionMatrix()
    }

    let tp: THREE.Vector3
    let tl: THREE.Vector3
    if (s.focusId) {
      const pose = poseFor(s.focusId, aspect, wide, (camera as THREE.PerspectiveCamera).fov)
      tp = pose.pos
      tl = pose.look
    } else {
      input.yawDrag = THREE.MathUtils.damp(input.yawDrag, 0, 2.5, dt)
      const yaw = (input.px * 0.62 + input.yawDrag) * (s.reduced ? 0.4 : 1)
      const pitch = -input.py * 0.9
      tp = new THREE.Vector3(0, EYE_Y, s.targetZ)
      tmpDir.current.set(Math.sin(yaw), 0, -Math.cos(yaw)).multiplyScalar(10)
      tl = new THREE.Vector3(tp.x + tmpDir.current.x, EYE_Y + 0.35 + pitch, tp.z + tmpDir.current.z)
    }

    c.pos.set(
      THREE.MathUtils.damp(c.pos.x, tp.x, lambda, dt),
      THREE.MathUtils.damp(c.pos.y, tp.y, lambda, dt),
      THREE.MathUtils.damp(c.pos.z, tp.z, lambda, dt),
    )
    c.look.set(
      THREE.MathUtils.damp(c.look.x, tl.x, lambda * 1.15, dt),
      THREE.MathUtils.damp(c.look.y, tl.y, lambda * 1.15, dt),
      THREE.MathUtils.damp(c.look.z, tl.z, lambda * 1.15, dt),
    )
    camera.position.copy(c.pos)
    camera.lookAt(c.look)

    // keep the UI in sync with where we are
    const section = s.focusId === 'about' ? 'about' : s.focusId ? 'works' : stationForZ(c.pos.z)
    const category = section === 'works' ? categoryForZ(s.focusId ? (findPlaced(s.focusId)?.z ?? c.pos.z) : c.pos.z) : null
    if (section !== s.section || category !== s.category) store.set({ section, category })
  })
  return null
}
