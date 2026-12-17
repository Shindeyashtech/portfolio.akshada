import * as THREE from 'three'

function canvas(w: number, h: number) {
  const c = document.createElement('canvas')
  c.width = w
  c.height = h
  return { c, g: c.getContext('2d')! }
}

function finish(c: HTMLCanvasElement, repeat = false) {
  const t = new THREE.CanvasTexture(c)
  t.colorSpace = THREE.SRGBColorSpace
  t.anisotropy = 8
  if (repeat) t.wrapS = t.wrapT = THREE.RepeatWrapping
  return t
}

/** Raw-linen weave: used for the walls. */
export function makeLinenTexture(base = '#efe3d2') {
  const { c, g } = canvas(512, 512)
  g.fillStyle = base
  g.fillRect(0, 0, 512, 512)
  for (let i = 0; i < 1400; i++) {
    const y = Math.random() * 512
    g.strokeStyle = `rgba(${90 + Math.random() * 40},${70 + Math.random() * 30},${50 + Math.random() * 30},${0.03 + Math.random() * 0.05})`
    g.lineWidth = 0.6 + Math.random() * 0.8
    g.beginPath()
    g.moveTo(0, y)
    g.lineTo(512, y + (Math.random() - 0.5) * 3)
    g.stroke()
  }
  for (let i = 0; i < 1100; i++) {
    const x = Math.random() * 512
    g.strokeStyle = `rgba(255,255,255,${0.04 + Math.random() * 0.06})`
    g.lineWidth = 0.6 + Math.random() * 0.7
    g.beginPath()
    g.moveTo(x, 0)
    g.lineTo(x + (Math.random() - 0.5) * 3, 512)
    g.stroke()
  }
  return finish(c, true)
}

/** Warm wooden planks: used for the floor. */
export function makeFloorTexture() {
  const { c, g } = canvas(512, 512)
  const planks = 6
  const ph = 512 / planks
  for (let i = 0; i < planks; i++) {
    const l = 38 + Math.random() * 8
    g.fillStyle = `hsl(25,${34 + Math.random() * 8}%,${l}%)`
    g.fillRect(0, i * ph, 512, ph)
    for (let k = 0; k < 90; k++) {
      g.strokeStyle = `rgba(40,22,12,${0.03 + Math.random() * 0.06})`
      g.lineWidth = 0.5 + Math.random()
      const y = i * ph + Math.random() * ph
      g.beginPath()
      g.moveTo(0, y)
      g.bezierCurveTo(170, y + (Math.random() - 0.5) * 6, 340, y + (Math.random() - 0.5) * 6, 512, y)
      g.stroke()
    }
    g.fillStyle = 'rgba(30,16,8,0.45)'
    g.fillRect(0, i * ph, 512, 2)
    const joint = Math.random() * 512
    g.fillRect(joint, i * ph, 2, ph)
  }
  return finish(c, true)
}

/** Linen placeholder with a title, shown when an artwork has no image yet. */
export function makePlaceholderTexture(title: string, accent = '#b8793f') {
  const { c, g } = canvas(640, 800)
  g.fillStyle = '#efe4d2'
  g.fillRect(0, 0, 640, 800)
  for (let i = 0; i < 900; i++) {
    g.strokeStyle = `rgba(110,80,55,${0.03 + Math.random() * 0.05})`
    g.beginPath()
    const y = Math.random() * 800
    g.moveTo(0, y)
    g.lineTo(640, y)
    g.stroke()
  }
  g.strokeStyle = accent
  g.globalAlpha = 0.55
  g.lineWidth = 3
  g.setLineDash([10, 9])
  g.strokeRect(46, 46, 548, 708)
  g.globalAlpha = 1
  g.setLineDash([])
  g.fillStyle = '#4a2e24'
  g.textAlign = 'center'
  g.font = '600 46px "Playfair Display", Georgia, serif'
  const words = title.split(' ')
  let line = ''
  let y = 370
  for (const w of words) {
    if (g.measureText(line + w).width > 440 && line) {
      g.fillText(line.trim(), 320, y)
      line = ''
      y += 58
    }
    line += w + ' '
  }
  g.fillText(line.trim(), 320, y)
  g.font = '400 24px Lora, Georgia, serif'
  g.fillStyle = 'rgba(74,46,36,0.6)'
  g.fillText('artwork coming soon', 320, y + 62)
  return finish(c)
}

/** Soft round sprite for dust motes. */
export function makeDotTexture() {
  const { c, g } = canvas(64, 64)
  const grad = g.createRadialGradient(32, 32, 0, 32, 32, 32)
  grad.addColorStop(0, 'rgba(255,244,222,1)')
  grad.addColorStop(0.4, 'rgba(255,236,200,0.45)')
  grad.addColorStop(1, 'rgba(255,230,190,0)')
  g.fillStyle = grad
  g.fillRect(0, 0, 64, 64)
  return finish(c)
}

/** Soft contact-shadow blob that sits behind each frame. */
export function makeShadowTexture() {
  const { c, g } = canvas(128, 128)
  const grad = g.createRadialGradient(64, 64, 10, 64, 64, 64)
  grad.addColorStop(0, 'rgba(40,24,14,0.55)')
  grad.addColorStop(1, 'rgba(40,24,14,0)')
  g.fillStyle = grad
  g.fillRect(0, 0, 128, 128)
  const t = new THREE.CanvasTexture(c)
  return t
}
