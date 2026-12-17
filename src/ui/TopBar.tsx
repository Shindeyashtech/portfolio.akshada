import { actions, useStore } from '../store'
import { portfolioData } from '../data/portfolioData'
import type { StationId } from '../data/layout'

const LINKS: { id: StationId; label: string }[] = [
  { id: 'hero', label: 'Intro' },
  { id: 'about', label: 'About' },
  { id: 'works', label: 'Works' },
  { id: 'contact', label: 'Contact' },
]

export function TopBar() {
  const section = useStore((s) => s.section)
  const mode = useStore((s) => s.mode)
  const simple = mode === 'simple'
  return (
    <header className="topbar">
      <button className="brand" onClick={() => (simple ? window.scrollTo({ top: 0, behavior: 'smooth' }) : actions.goToStation('hero'))} aria-label={`${portfolioData.artist.name} — back to start`}>
        <span className="script">Akshada</span> <span className="brand-sur">Shewale</span>
      </button>
      <nav aria-label="Sections">
        {LINKS.map((l) => (
          <button key={l.id} className="navlink" aria-current={!simple && section === l.id ? 'true' : undefined} onClick={() => actions.goToStation(l.id)}>
            {l.label}
          </button>
        ))}
      </nav>
      <button className="pill" onClick={() => actions.setMode(simple ? '3d' : 'simple')} aria-pressed={simple} title={simple ? 'Walk the 3D gallery' : 'Switch to a simple scrolling page'}>
        {simple ? '3D gallery' : 'Simple view'}
      </button>
    </header>
  )
}
