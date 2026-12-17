import { actions } from '../store'
import { portfolioData } from '../data/portfolioData'
import { asset } from '../lib/asset'

/** Plain editorial scroll version of the same data — for low-power devices, no WebGL, or anyone who prefers it. */
export function SimpleView() {
  const { hero, about, works, contact, closing, artist } = portfolioData
  return (
    <main id="main-content" className="simple" tabIndex={-1}>
      <section id="s-hero" className="s-hero">
        <div className="s-hero-text">
          <p className="eyebrow">{hero.eyebrow}</p>
          <h1>
            <span>{hero.titleScript}</span>
            <span>{hero.titleMain}</span>
          </h1>
          <p className="band">By {artist.name}</p>
          <p className="hero-intro">{hero.intro}</p>
          <button className="btn" onClick={() => document.getElementById('s-works')?.scrollIntoView({ behavior: 'smooth' })}>
            View the works
          </button>
        </div>
        {hero.portraitUrl && (
          <div className="cut-wrap">
            <img className="cut" src={asset(hero.portraitUrl)} alt={`Portrait of ${artist.name}`} />
          </div>
        )}
      </section>

      <section id="s-about" className="s-about">
        {about.portraitUrl && (
          <div className="cut-wrap">
            <img className="cut" src={asset(about.portraitUrl)} alt={`${artist.name}`} loading="lazy" />
          </div>
        )}
        <div>
          <h2 className="display">{about.heading}</h2>
          <p className="bio">{about.bio}</p>
        </div>
      </section>

      <section id="s-works" className="s-works">
        <h2 className="display center">{works.heading}</h2>
        <p className="center theme">{works.theme}</p>
        {works.categories.map((c) => (
          <div key={c.id} id={`cat-${c.id}`} className="s-cat">
            <h3 style={{ ['--accent' as string]: c.accent }}>{c.title}</h3>
            <p className="blurb">{c.blurb}</p>
            <div className="s-grid">
              {works.artworks
                .filter((a) => a.category === c.id)
                .map((a) => (
                  <button key={a.id} className="s-card" onClick={() => actions.openArtwork(a.id)}>
                    <span className="cut-wrap">
                      {a.imageUrl ? <img className="cut" src={asset(a.imageUrl)} alt={a.title} loading="lazy" /> : <span className="cut ph">Artwork coming soon</span>}
                    </span>
                    <strong>{a.title}</strong>
                    <small>View details</small>
                  </button>
                ))}
            </div>
          </div>
        ))}
      </section>

      <section id="s-contact" className="s-contact">
        <h2 className="display">{contact.heading}</h2>
        <p>{contact.email}</p>
        <p>{contact.phone}</p>
        <button className="btn" onClick={actions.openContact}>
          Write a message
        </button>
      </section>

      <section id="s-closing" className="s-closing">
        <span className="script big">{closing.heading}</span>
        <p className="band">{closing.byline}</p>
      </section>
    </main>
  )
}
