import { useEffect, useRef } from 'react'
import { actions, useStore } from '../store'
import { portfolioData } from '../data/portfolioData'
import { asset } from '../lib/asset'

const TBA = <span className="tba">To be added</span>

export function Drawer() {
  const id = useStore((s) => s.drawerId)
  const mode = useStore((s) => s.mode)
  const closeRef = useRef<HTMLButtonElement>(null)
  const art = portfolioData.works.artworks.find((a) => a.id === id)
  const cat = portfolioData.works.categories.find((c) => c.id === art?.category)

  useEffect(() => {
    if (id) closeRef.current?.focus({ preventScroll: true })
  }, [id])

  return (
    <aside className={`drawer ${art ? 'open' : ''}`} role="dialog" aria-label={art ? `${art.title} — details` : 'Artwork details'} aria-hidden={!art}>
      {art && (
        <div className="drawer-scroll" key={art.id}>
          <div className="drawer-top">
            <p className="eyebrow" style={{ color: cat?.accent }}>
              {cat?.title}
            </p>
            <button ref={closeRef} className="icon-btn" onClick={actions.closeArtwork} aria-label="Close details">
              ✕
            </button>
          </div>
          <h2>{art.title}</h2>

          {mode === 'simple' && art.imageUrl && (
            <div className="cut-wrap">
              <img className="cut" src={asset(art.imageUrl)} alt={art.title} />
            </div>
          )}

          <dl className="facts">
            <div><dt>Medium</dt><dd>{art.medium ?? TBA}</dd></div>
            <div><dt>Fabric / surface</dt><dd>{art.fabricOrSurface ?? TBA}</dd></div>
            <div><dt>Year</dt><dd>{art.year ?? TBA}</dd></div>
            <div><dt>Dimensions</dt><dd>{art.dimensions ?? TBA}</dd></div>
          </dl>

          <h3>The story</h3>
          <p className="story">{art.story ?? <span className="tba">The story behind this piece is coming soon.</span>}</p>
          {art.notes && (
            <>
              <h3>Notes</h3>
              <p className="story">{art.notes}</p>
            </>
          )}

          {art.processImageUrl && (
            <figure className="process">
              <div className="cut-wrap">
                <img className="cut" src={asset(art.processImageUrl)} alt={`In the studio: ${art.title}`} loading="lazy" />
              </div>
              <figcaption>In the studio — the process behind the piece</figcaption>
            </figure>
          )}

          <div className="drawer-nav">
            <button className="btn ghost" onClick={() => actions.stepArtwork(-1)}>← Previous</button>
            <button className="btn ghost" onClick={() => actions.stepArtwork(1)}>Next →</button>
          </div>
          <button className="btn full" onClick={() => { actions.closeArtwork(); actions.openContact() }}>
            Commission something similar
          </button>
        </div>
      )}
    </aside>
  )
}
