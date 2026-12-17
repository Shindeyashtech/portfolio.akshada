import { actions, useStore } from '../store'
import { portfolioData } from '../data/portfolioData'
import { layout, type StationId } from '../data/layout'
import { useNarrow } from '../lib/useNarrow'

export function HeroOverlay() {
  const section = useStore((s) => s.section)
  const focus = useStore((s) => s.focusId)
  const { hero } = portfolioData
  const show = section === 'hero' && !focus
  return (
    <div className={`hero-overlay ${show ? 'on' : ''}`} aria-hidden={!show}>
      <p className="eyebrow">{hero.eyebrow}</p>
      <p className="hero-intro">{hero.intro}</p>
      <div className="row">
        <button className="btn" tabIndex={show ? 0 : -1} onClick={() => actions.goToStation('about')}>
          {hero.cta}
        </button>
        <button className="btn ghost" tabIndex={show ? 0 : -1} onClick={() => actions.goToStation('works')}>
          Jump to the works
        </button>
      </div>
    </div>
  )
}

export function WorksBar() {
  const category = useStore((s) => s.category)
  const section = useStore((s) => s.section)
  const drawer = useStore((s) => s.drawerId)
  const show = section !== 'hero' && !drawer
  return (
    <div className={`worksbar ${show ? 'on' : ''}`} role="group" aria-label="Jump to a collection">
      {layout.categoryStops.map(({ category: c }) => (
        <button key={c.id} className="chip" tabIndex={show ? 0 : -1} aria-current={category === c.id ? 'true' : undefined} style={{ ['--accent' as string]: c.accent }} onClick={() => actions.goToCategory(c.id)}>
          <i /> {c.title}
        </button>
      ))}
    </div>
  )
}

const STATIONS: { id: StationId; label: string }[] = [
  { id: 'hero', label: 'Intro' },
  { id: 'about', label: 'About' },
  { id: 'works', label: 'Works' },
  { id: 'contact', label: 'Contact' },
  { id: 'closing', label: 'Thank you' },
]

export function Rail() {
  const section = useStore((s) => s.section)
  return (
    <ol className="rail" aria-label="Gallery progress">
      {STATIONS.map((st) => (
        <li key={st.id}>
          <button aria-label={st.label} aria-current={section === st.id ? 'true' : undefined} onClick={() => actions.goToStation(st.id)}>
            <span>{st.label}</span>
            <i />
          </button>
        </li>
      ))}
    </ol>
  )
}

export function Hint() {
  const entered = useStore((s) => s.entered)
  const drawer = useStore((s) => s.drawerId)
  const narrow = useNarrow()
  if (!entered || drawer || narrow) return null
  return (
    <p className="hint" key="hint">
      Scroll or drag to walk the hall · click a work to look closer · ← → to browse
    </p>
  )
}

/** Phone-friendly guided tour: Back / Next through every stop and artwork. */
export function Stepper() {
  const narrow = useNarrow()
  const drawer = useStore((s) => s.drawerId)
  const focus = useStore((s) => s.focusId)
  const section = useStore((s) => s.section)
  const category = useStore((s) => s.category)
  void section
  void category
  if (!narrow || drawer || focus === 'about' || section === 'hero') return null
  return (
    <div className="stepper" role="group" aria-label="Guided tour">
      <button onClick={() => actions.tourStep(-1)} aria-label="Previous stop">‹</button>
      <span aria-live="polite">{actions.tourLabel()}</span>
      <button onClick={() => actions.tourStep(1)} aria-label="Next stop">›</button>
    </div>
  )
}

/** On phones the bio is shown as a readable bottom sheet while the camera frames the portrait. */
export function AboutSheet() {
  const narrow = useNarrow()
  const focus = useStore((s) => s.focusId)
  const open = narrow && focus === 'about'
  return (
    <aside className={`drawer about-sheet ${open ? 'open' : ''}`} aria-hidden={!open} aria-label="About me">
      <div className="drawer-scroll">
        <div className="drawer-top">
          <p className="eyebrow">{portfolioData.artist.role}</p>
          <button className="icon-btn" onClick={() => actions.goToStation('works')} aria-label="Continue to the works">›</button>
        </div>
        <h2>{portfolioData.about.heading}</h2>
        <p className="story">{portfolioData.about.bio}</p>
        <div className="drawer-nav">
          <button className="btn ghost" onClick={() => actions.tourStep(-1)}>← Back</button>
          <button className="btn" onClick={() => actions.tourStep(1)}>See the works →</button>
        </div>
      </div>
    </aside>
  )
}
