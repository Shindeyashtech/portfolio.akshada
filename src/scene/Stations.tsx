import { Text } from '@react-three/drei'
import { portfolioData } from '../data/portfolioData'
import { HALL_W, layout, fitBox } from '../data/layout'
import { actions } from '../store'
import { input } from '../lib/input'
import { FONT_BODY, FONT_DISPLAY, FONT_SCRIPT } from '../lib/asset'
import { Sparkle } from './Sparkle'
import { PhotoFrame } from './Frames'

const ESPRESSO = '#4a2e24'
const MUTED = '#7a5a48'

export function Hero() {
  const { hero, artist } = portfolioData
  const z = layout.heroZ
  return (
    <group>
      <Text font={FONT_DISPLAY} fontSize={0.64} color={ESPRESSO} position={[0, 3.85, z]} anchorX="center" anchorY="middle">
        {hero.titleScript}
      </Text>
      <Text font={FONT_DISPLAY} fontSize={0.64} color={ESPRESSO} position={[0, 3.15, z]} anchorX="center" anchorY="middle">
        {hero.titleMain}
      </Text>
      <mesh position={[0, 2.4, z - 0.01]}>
        <planeGeometry args={[4.1, 0.46]} />
        <meshBasicMaterial color="#dccfc2" />
      </mesh>
      <Text font={FONT_DISPLAY} fontSize={0.21} color={ESPRESSO} position={[0, 2.4, z]} anchorX="center" anchorY="middle" letterSpacing={0.03}>
        {`By ${artist.name}`}
      </Text>
      <Sparkle position={[3.5, 4.1, z]} size={0.26} />
      <Sparkle position={[-3.4, 2.8, z]} size={0.18} speed={1.3} />
      <Sparkle position={[2.3, 1.7, z + 0.5]} size={0.14} speed={0.8} />
      {hero.portraitUrl && <PhotoFrame url={hero.portraitUrl} position={[-HALL_W / 2, 2.3, z + 3.4]} rotY={Math.PI / 2} />}
    </group>
  )
}

export function About() {
  const { about } = portfolioData
  const z = layout.aboutZ
  const { w: pw } = fitBox(0.75)
  return (
    <group position={[-HALL_W / 2, 0, z]} rotation={[0, Math.PI / 2, 0]}>
      <PhotoFrame url={about.portraitUrl} position={[-2.6, 2.3, 0]} rotY={0} />
      <Text font={FONT_DISPLAY} fontSize={0.52} color={ESPRESSO} position={[-0.3, 3.45, 0.02]} anchorX="left" anchorY="middle">
        {about.heading}
      </Text>
      <mesh position={[1.5, 3.05, 0.015]}>
        <planeGeometry args={[3.6, 0.012]} />
        <meshBasicMaterial color="#b8793f" />
      </mesh>
      <Text font={FONT_BODY} fontSize={0.108} lineHeight={1.65} maxWidth={3.85} color={ESPRESSO} position={[-0.3, 2.88, 0.02]} anchorX="left" anchorY="top" textAlign="justify">
        {about.bio}
      </Text>
      <Sparkle position={[3.4, 3.5, 0.03]} size={0.16} />
      <mesh visible={false} position={[0, 0, 0]}>
        <planeGeometry args={[pw, 1]} />
      </mesh>
    </group>
  )
}

export function Contact() {
  const { contact } = portfolioData
  const z = layout.contactZ
  const open = () => {
    if (input.dragMoved > 8) return
    actions.openContact()
  }
  return (
    <group position={[0, 0, z]} onClick={open} onPointerOver={() => (document.body.style.cursor = 'pointer')} onPointerOut={() => (document.body.style.cursor = '')}>
      <Text font={FONT_DISPLAY} fontSize={0.62} color={ESPRESSO} position={[0, 3.45, 0]} anchorX="center" anchorY="middle">
        {contact.heading}
      </Text>
      <Text font={FONT_BODY} fontSize={0.19} color={ESPRESSO} position={[0, 2.85, 0]} anchorX="center" anchorY="middle">
        {contact.email}
      </Text>
      <Text font={FONT_BODY} fontSize={0.19} color={ESPRESSO} position={[0, 2.5, 0]} anchorX="center" anchorY="middle">
        {contact.phone}
      </Text>
      <mesh position={[0, 2.0, -0.01]}>
        <planeGeometry args={[2.3, 0.4]} />
        <meshBasicMaterial color="#4a2e24" />
      </mesh>
      <Text font={FONT_BODY} fontSize={0.13} color="#fdf8f1" letterSpacing={0.1} position={[0, 2.0, 0]} anchorX="center" anchorY="middle">
        WRITE A MESSAGE
      </Text>
      <Sparkle position={[-2.1, 3.5, 0]} size={0.2} />
      <Sparkle position={[2.1, 2.6, 0]} size={0.15} speed={1.2} />
      {/* invisible hit area */}
      <mesh position={[0, 2.8, 0.02]} visible={false}>
        <planeGeometry args={[5, 2.4]} />
      </mesh>
    </group>
  )
}

export function Closing() {
  const { closing, artist } = portfolioData
  const wallZ = layout.endZ + 0.02
  const cx = 1.55
  return (
    <group position={[0, 0, wallZ]}>
      <pointLight position={[0, 3.3, 3.2]} color="#ffe6c2" intensity={26} distance={11} decay={1.5} />
      <PhotoFrame url={closing.portraitUrl} position={[-2.35, 2.3, 0]} rotY={0} />
      <Text font={FONT_SCRIPT} fontSize={1.05} color={ESPRESSO} position={[cx, 2.95, 0.02]} anchorX="center" anchorY="middle">
        {closing.heading}
      </Text>
      <mesh position={[cx, 2.1, 0.015]}>
        <planeGeometry args={[3.3, 0.46]} />
        <meshBasicMaterial color="#dccfc2" />
      </mesh>
      <Text font={FONT_DISPLAY} fontSize={0.21} color={ESPRESSO} position={[cx, 2.1, 0.02]} anchorX="center" anchorY="middle">
        {closing.byline}
      </Text>
      <Text font={FONT_BODY} fontSize={0.085} color={MUTED} letterSpacing={0.1} position={[cx, 1.55, 0.02]} anchorX="center" anchorY="middle">
        {artist.role.toUpperCase()}
      </Text>
      <Sparkle position={[3.4, 3.7, 0.03]} size={0.22} />
      <Sparkle position={[0.1, 1.2, 0.03]} size={0.12} speed={1.4} />
    </group>
  )
}

export function CategorySigns() {
  return (
    <group>
      {layout.categoryStops.map(({ category, z }) => (
        <group key={category.id} position={[0, 0, z]}>
          <Text font={FONT_DISPLAY} fontSize={0.44} color={ESPRESSO} position={[0, 3.3, 0]} anchorX="center" anchorY="middle" maxWidth={6.5} textAlign="center">
            {category.title}
          </Text>
          <mesh position={[0, 2.92, -0.01]}>
            <planeGeometry args={[1.4, 0.014]} />
            <meshBasicMaterial color={category.accent} />
          </mesh>
          <Text font={FONT_BODY} fontSize={0.13} color={MUTED} position={[0, 2.78, 0]} anchorX="center" anchorY="top" maxWidth={4.6} textAlign="center" lineHeight={1.5}>
            {category.blurb}
          </Text>
          <Sparkle position={[-2.9, 3.3, 0]} size={0.13} color={category.accent} />
          <Sparkle position={[2.9, 3.3, 0]} size={0.13} color={category.accent} speed={1.2} />
        </group>
      ))}
      {/* works introduction sits just before the first sign */}
      <group position={[0, 0, layout.introZ]}>
        <Text font={FONT_DISPLAY} fontSize={0.56} color={ESPRESSO} position={[0, 3.4, 0]} anchorX="center" anchorY="middle" maxWidth={7} textAlign="center">
          {portfolioData.works.heading}
        </Text>
        <Text font={FONT_BODY} fontSize={0.15} color={MUTED} position={[0, 2.95, 0]} anchorX="center" anchorY="top" maxWidth={5.4} textAlign="center" lineHeight={1.6}>
          {portfolioData.works.theme}
        </Text>
      </group>
    </group>
  )
}
