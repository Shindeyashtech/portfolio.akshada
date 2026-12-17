import { useSyncExternalStore } from 'react'
import { layout, findPlaced, stationStopZ, tour, type StationId } from './data/layout'

export type ViewMode = '3d' | 'simple'

export interface AppState {
  mode: ViewMode
  reduced: boolean
  section: StationId
  category: string | null
  /** artwork id, 'about', or null while walking the hall */
  focusId: string | null
  drawerId: string | null
  contactOpen: boolean
  targetZ: number
  entered: boolean
}

function detectWebGL() {
  try {
    const c = document.createElement('canvas')
    return !!(c.getContext('webgl2') || c.getContext('webgl'))
  } catch {
    return false
  }
}

const params = new URLSearchParams(typeof location === 'undefined' ? '' : location.search)
const reduced = typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches

let state: AppState = {
  mode: params.has('simple') || !detectWebGL() ? 'simple' : '3d',
  reduced,
  section: 'hero',
  category: null,
  focusId: null,
  drawerId: null,
  contactOpen: false,
  targetZ: layout.startZ,
  entered: false,
}

const listeners = new Set<() => void>()
const emit = () => listeners.forEach((l) => l())

export const store = {
  get: () => state,
  set(patch: Partial<AppState>) {
    const next = { ...state, ...patch }
    if ((Object.keys(patch) as (keyof AppState)[]).every((k) => state[k] === next[k])) return
    state = next
    emit()
  },
  subscribe(cb: () => void) {
    listeners.add(cb)
    return () => listeners.delete(cb)
  },
}

export function useStore<T>(selector: (s: AppState) => T): T {
  return useSyncExternalStore(store.subscribe, () => selector(state), () => selector(state))
}

const clampZ = (z: number) => Math.min(layout.startZ, Math.max(layout.travelMinZ, z))

/* ───────── actions ───────── */

function tourIndexNow(): number {
  const s = store.get()
  if (s.drawerId) return tour.findIndex((t) => t.kind === 'art' && t.id === s.drawerId)
  if (s.focusId === 'about') return tour.findIndex((t) => t.id === 'about')
  if (s.section === 'works') return tour.findIndex((t) => t.kind === 'category' && t.id === (s.category ?? layout.categoryStops[0]?.category.id))
  return Math.max(0, tour.findIndex((t) => t.kind === 'station' && t.id === s.section))
}

export const actions = {
  tourLabel() {
    return tour[Math.max(0, tourIndexNow())]?.label ?? ''
  },
  tourStep(dir: 1 | -1) {
    const i = Math.min(tour.length - 1, Math.max(0, tourIndexNow() + dir))
    const t = tour[i]
    if (t.kind === 'art') actions.openArtwork(t.id)
    else if (t.kind === 'category') actions.goToCategory(t.id)
    else actions.goToStation(t.id as StationId)
  },
  setMode(mode: ViewMode) {
    store.set({ mode, focusId: null, drawerId: null })
  },
  /** Walk the hall: used by wheel / drag / keys. Releases any focus. */
  travel(dz: number) {
    const s = store.get()
    const base = s.focusId ? s.targetZ : s.targetZ
    store.set({ targetZ: clampZ(base + dz), focusId: null, drawerId: null, entered: true })
  },
  goToZ(z: number) {
    store.set({ targetZ: clampZ(z), focusId: null, drawerId: null, entered: true })
  },
  goToStation(id: StationId) {
    if (id === 'contact') store.set({ contactOpen: true })
    if (store.get().mode === 'simple') {
      document.getElementById(`s-${id}`)?.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth' })
      return
    }
    if (id === 'about') {
      store.set({ targetZ: layout.aboutZ, focusId: 'about', drawerId: null, entered: true })
    } else {
      actions.goToZ(stationStopZ[id])
    }
  },
  goToCategory(categoryId: string) {
    if (store.get().mode === 'simple') {
      document.getElementById(`cat-${categoryId}`)?.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth' })
      return
    }
    const stop = layout.categoryStops.find((c) => c.category.id === categoryId)
    if (stop) actions.goToZ(stop.stopZ)
  },
  openArtwork(id: string) {
    const p = findPlaced(id)
    const is3d = store.get().mode === '3d'
    store.set({
      drawerId: id,
      focusId: is3d ? id : null,
      targetZ: p && is3d ? clampZ(p.z + 2.5) : store.get().targetZ,
      entered: true,
    })
  },
  closeArtwork() {
    store.set({ drawerId: null, focusId: null })
  },
  stepArtwork(dir: 1 | -1) {
    const { drawerId } = store.get()
    if (!drawerId) return
    // Order = order walked in the hall (placed order).
    const list = layout.placed
    const i = list.findIndex((p) => p.art.id === drawerId)
    const next = list[(i + dir + list.length) % list.length]
    actions.openArtwork(next.art.id)
  },
  openContact() {
    store.set({ contactOpen: true })
  },
  closeContact() {
    store.set({ contactOpen: false })
  },
}
