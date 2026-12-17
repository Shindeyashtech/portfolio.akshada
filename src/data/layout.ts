import { portfolioData } from './portfolioData'
import type { Artwork, Category } from '../types'

/** World dimensions of the gallery hall (metres-ish). */
export const HALL_W = 8.4
export const HALL_H = 4.6
export const EYE_Y = 1.65
export const ART_Y = 2.3
export const MAX_ART_W = 2.7
export const MAX_ART_H = 2.5
export const FOV = 58

export function viewDistance(w: number, h: number, aspect: number, fovDeg = FOV) {
  const t = Math.tan((fovDeg * Math.PI) / 360)
  return Math.max(h / (2 * t), w / (2 * t * aspect))
}

export type StationId = 'hero' | 'about' | 'works' | 'contact' | 'closing'

export interface Placed {
  art: Artwork
  side: 1 | -1 // 1 = right wall, -1 = left wall
  x: number
  y: number
  z: number
  rotY: number
  w: number
  h: number
}

export interface CategoryStop {
  category: Category
  z: number // z of the hanging sign
  stopZ: number // where the camera parks when you jump here
  index: number
}

/** Fit an image of a given aspect inside the standard art box. */
export function fitBox(aspect: number, maxW = MAX_ART_W, maxH = MAX_ART_H) {
  let h = maxH
  let w = h * aspect
  if (w > maxW) {
    w = maxW
    h = w / aspect
  }
  return { w, h }
}

function build() {
  const { categories, artworks } = portfolioData.works
  const startZ = 9
  const heroZ = -1
  const aboutZ = -15
  let cursor = aboutZ - 15
  const introZ = cursor + 7 // "Artistic Exploration" heading + theme statement
  const worksStartZ = introZ + 3

  const placed: Placed[] = []
  const categoryStops: CategoryStop[] = []
  let flip = 0

  categories.forEach((category, index) => {
    const list = artworks.filter((a) => a.category === category.id)
    categoryStops.push({ category, z: cursor, stopZ: cursor + 6.5, index })
    cursor -= 4.2
    list.forEach((art) => {
      const side: 1 | -1 = flip++ % 2 === 0 ? -1 : 1
      const { w, h } = fitBox(art.aspect ?? 0.8)
      placed.push({
        art,
        side,
        x: side * (HALL_W / 2),
        y: ART_Y,
        z: cursor,
        rotY: side === 1 ? -Math.PI / 2 : Math.PI / 2,
        w,
        h,
      })
      cursor -= 3.7
    })
    cursor -= 2.2
  })

  const worksEndZ = cursor
  const contactZ = cursor - 7
  const closingZ = contactZ - 12
  const endZ = closingZ - 8 // back wall
  const travelMinZ = closingZ - 1.5

  return { startZ, heroZ, aboutZ, introZ, worksStartZ, worksEndZ, contactZ, closingZ, endZ, travelMinZ, placed, categoryStops }
}

export const layout = build()

export const stationStopZ: Record<StationId, number> = {
  hero: layout.startZ,
  about: layout.aboutZ,
  works: layout.introZ + 6.5,
  contact: layout.contactZ + 4.5,
  closing: layout.travelMinZ,
}

export function stationForZ(z: number): StationId {
  if (z > layout.aboutZ + 6.5) return 'hero'
  if (z > layout.worksStartZ + 5) return 'about'
  if (z > layout.worksEndZ - 3) return 'works'
  if (z > layout.closingZ + 7) return 'contact'
  return 'closing'
}

export function categoryForZ(z: number): string | null {
  let current: string | null = null
  for (const stop of layout.categoryStops) if (z <= stop.z + 7.2) current = stop.category.id
  return current
}

export function findPlaced(id: string) {
  return layout.placed.find((p) => p.art.id === id)
}

/** Vertical FOV that keeps the hall wide enough on portrait (phone) screens. */
export function fovFor(aspect: number) {
  if (aspect >= 1) return FOV
  const wanted = 2 * Math.atan(Math.tan((62 * Math.PI) / 360) / aspect) * (180 / Math.PI)
  return Math.min(86, Math.max(FOV, wanted))
}

export interface TourStop {
  kind: 'station' | 'category' | 'art'
  id: string
  label: string
}

/** Ordered guided tour used by the phone "Back / Next" stepper. Built from the data, so new works join it automatically. */
export const tour: TourStop[] = [
  { kind: 'station', id: 'hero', label: 'Welcome' },
  { kind: 'station', id: 'about', label: 'About Me' },
  ...layout.categoryStops.flatMap(({ category }) => [
    { kind: 'category' as const, id: category.id, label: category.title },
    ...layout.placed.filter((p) => p.art.category === category.id).map((p) => ({ kind: 'art' as const, id: p.art.id, label: p.art.title })),
  ]),
  { kind: 'station', id: 'contact', label: "Let's collaborate" },
  { kind: 'station', id: 'closing', label: 'Thank You' },
]
