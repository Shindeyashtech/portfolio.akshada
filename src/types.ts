export type FrameStyle = 'wood' | 'canvas' | 'gilded' | 'hoop' | 'fabric'

export interface Category {
  id: string
  title: string
  blurb: string
  /** Accent used for the category sign + chips. */
  accent: string
}

export interface Artwork {
  id: string
  title: string
  category: string // Category.id
  /** How the piece is presented in the 3D gallery. */
  frameStyle?: FrameStyle
  /** width / height of the photo. Used to size the frame before the image loads. */
  aspect?: number
  imageUrl?: string // omit to show a linen placeholder
  processImageUrl?: string
  // Optional detail fields — anything omitted shows as "To be added" in the drawer.
  medium?: string
  fabricOrSurface?: string
  year?: string
  dimensions?: string
  story?: string
  notes?: string
}

export interface SocialLink {
  label: string
  url?: string // leave empty until the real link exists
}

export interface PortfolioData {
  artist: { name: string; role: string }
  hero: { eyebrow: string; titleScript: string; titleMain: string; intro: string; cta: string; portraitUrl?: string }
  about: { heading: string; bio: string; portraitUrl?: string }
  works: { heading: string; theme: string; categories: Category[]; artworks: Artwork[] }
  contact: {
    heading: string
    email: string
    phone: string
    socials: SocialLink[]
    /** Optional: paste a Formspree/Basin/etc. endpoint to POST the form. Empty → opens the visitor's email app. */
    formEndpoint?: string
    inquiryTypes: string[]
  }
  closing: { heading: string; byline: string; portraitUrl?: string }
}
