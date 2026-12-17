import { actions } from '../store'
import { portfolioData } from '../data/portfolioData'

/** Visually hidden, keyboard-reachable index of everything in the 3D scene. */
export function ScreenReaderIndex() {
  const { artist, about, works } = portfolioData
  return (
    <main id="main-content" className="sr-only" tabIndex={-1}>
      <h1>{artist.name} — Fabric Painting & Textile Art Portfolio</h1>
      <h2>{about.heading}</h2>
      <p>{about.bio}</p>
      <h2>{works.heading}</h2>
      <p>{works.theme}</p>
      {works.categories.map((c) => (
        <section key={c.id}>
          <h3>{c.title}</h3>
          <ul>
            {works.artworks
              .filter((a) => a.category === c.id)
              .map((a) => (
                <li key={a.id}>
                  <button onClick={() => actions.openArtwork(a.id)}>{a.title}</button>
                </li>
              ))}
          </ul>
        </section>
      ))}
    </main>
  )
}
