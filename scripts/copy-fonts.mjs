// Copies the .woff files that the 3D text renderer (troika) needs into /public/fonts.
// Runs automatically before `npm run dev` and `npm run build`.
import { copyFileSync, mkdirSync, existsSync } from 'node:fs'

const files = [
  ['@fontsource/playfair-display/files/playfair-display-latin-600-normal.woff', 'playfair-600.woff'],
  ['@fontsource/lora/files/lora-latin-400-normal.woff', 'lora-400.woff'],
  ['@fontsource/yellowtail/files/yellowtail-latin-400-normal.woff', 'yellowtail-400.woff'],
]
mkdirSync('public/fonts', { recursive: true })
for (const [src, dst] of files) {
  const from = `node_modules/${src}`
  if (existsSync(from)) copyFileSync(from, `public/fonts/${dst}`)
  else console.warn(`[copy-fonts] missing ${from} (run npm install)`)
}
