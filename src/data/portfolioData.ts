import type { PortfolioData } from '../types'

/**
 * ─────────────────────────────────────────────────────────────
 *  ALL SITE CONTENT LIVES HERE.
 *  • Add a work  → push a new object into `artworks` (drop the image in /public/art).
 *  • Add a category → push into `categories`, then reference its `id` from artworks.
 *  The 3D gallery re-lays itself out automatically (see src/data/layout.ts).
 * ─────────────────────────────────────────────────────────────
 */
export const portfolioData: PortfolioData = {
  artist: { name: 'Akshada Shewale', role: 'Textile Design graduate & visual artist' },

  hero: {
    eyebrow: 'Hand-painted fabrics · figurative art · florals',
    titleScript: 'Fabric Painting &',
    titleMain: 'Textile Art Portfolio',
    intro: 'Step inside a quiet gallery of colour, cloth and fine detail.',
    cta: 'Enter the gallery',
    portraitUrl: '/art/hero-portrait.jpg',
  },

  about: {
    heading: 'About Me',
    bio:
      'I am a Textile Design graduate with a passion for painting and creative expression. I love exploring the relationship between colours, shades, emotions and textures to bring my ideas to life through art. I enjoy experimenting with different compositions, intricate details, portraits, floral designs and artistic patterns on fabrics. For me, painting is a way to express creativity, capture feelings and transform simple ideas into meaningful works of art.',
    portraitUrl: '/art/portrait.jpg', // swap for any portrait; omit for a linen placeholder
  },

  works: {
    heading: 'Artistic Exploration',
    theme:
      'Exploring colours, emotions & details through art. A collection of creative expressions, where colours, textures, forms and intricate details come together to tell a story.',
    categories: [
      { id: 'hoop', title: 'Hoop / Fabric Painting', accent: '#b8793f', blurb: 'Colour and figure, stretched taut in a wooden embroidery hoop.' },
      { id: 'figurative', title: 'Figurative Painting', accent: '#2f4d8f', blurb: 'Hand-painted composition exploring colour, expression and detailing.' },
      { id: 'floral', title: 'Floral Design', accent: '#c2406f', blurb: 'Hand-painted lotus motifs with layered colours and decorative detailing.' },
      { id: 'saree', title: 'Saree Pallu Painting', accent: '#a8322d', blurb: 'Figurative artwork complemented by floral detailing.' },
    ],
    artworks: [
      {
        id: 'shataksh-hoop',
        title: 'Shataksh',
        category: 'hoop',
        frameStyle: 'hoop',
        aspect: 1170 / 1448,
        imageUrl: '/art/hoop-shataksh.jpg',
        // medium: '', fabricOrSurface: '', year: '', dimensions: '', story: '',
      },
      {
        id: 'radha-krishna-figurative',
        title: 'Radha & Krishna',
        category: 'figurative',
        frameStyle: 'gilded',
        aspect: 1053 / 1233,
        imageUrl: '/art/figurative-radha-krishna.jpg',
      },
      {
        id: 'radha-krishna-fabric',
        title: 'Radha & Krishna on Fabric',
        category: 'figurative',
        frameStyle: 'wood',
        aspect: 1400 / 1197,
        imageUrl: '/art/figurative-radha-krishna-fabric.jpg',
        fabricOrSurface: 'Hand-painted fabric',
      },
      {
        id: 'vitthal-rukmini',
        title: 'Vitthal & Rukmini',
        category: 'figurative',
        frameStyle: 'canvas',
        aspect: 960 / 1280,
        imageUrl: '/art/figurative-vitthal-rukmini.jpg',
        fabricOrSurface: 'Cotton cloth with gold lace border',
      },
      {
        id: 'lotus-floral',
        title: 'Lotus Composition',
        category: 'floral',
        frameStyle: 'canvas',
        aspect: 1286 / 1714,
        imageUrl: '/art/floral-lotus.jpg',
        fabricOrSurface: 'White cotton fabric',
      },
      {
        id: 'saree-pallu-radha-krishna',
        title: 'Saree Pallu — Radha & Krishna',
        category: 'saree',
        frameStyle: 'fabric',
        aspect: 1500 / 1125,
        imageUrl: '/art/saree-pallu-radha-krishna.jpg',
        processImageUrl: '/art/process-studio.jpg', // studio view of a pallu border in progress
        fabricOrSurface: 'Hand-painted fabric',
      },
    ],
  },

  contact: {
    heading: "Let's collaborate",
    email: 'hello@akshadashewale895.com',
    phone: '+91 7719056112',
    socials: [
      { label: 'Instagram', url: '' }, // ← paste the link when ready
      { label: 'Behance', url: '' },
    ],
    formEndpoint: '',
    inquiryTypes: ['Commission a painting', 'Hand-painted fabric / saree', 'Collaboration', 'Something else'],
  },

  closing: {
    heading: 'Thank You',
    byline: 'By Akshada Shewale',
    portraitUrl: '/art/closing-portrait.jpg',
  },
}
