import { Component, Suspense, lazy, useEffect, type ReactNode } from 'react'
import { useProgress } from '@react-three/drei'
import { actions, store, useStore } from './store'
import { TopBar } from './ui/TopBar'
import { AboutSheet, HeroOverlay, Hint, Rail, Stepper, WorksBar } from './ui/Overlays'
import { Drawer } from './ui/Drawer'
import { ContactPanel } from './ui/ContactPanel'
import { SimpleView } from './ui/SimpleView'
import { ScreenReaderIndex } from './ui/ScreenReaderIndex'

const Scene = lazy(() => import('./scene/Scene'))

class SceneBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false }
  static getDerivedStateFromError() {
    return { failed: true }
  }
  componentDidCatch() {
    actions.setMode('simple')
  }
  render() {
    return this.state.failed ? null : this.props.children
  }
}

function LoadingVeil() {
  const { progress, active } = useProgress()
  const done = !active && progress >= 100
  return (
    <div className={`veil ${done ? 'veil-done' : ''}`} aria-hidden={done} role="status">
      <div className="veil-inner">
        <span className="script">Akshada</span>
        <span className="veil-bar">
          <i style={{ width: `${Math.max(6, progress)}%` }} />
        </span>
        <small>Hanging the artworks…</small>
      </div>
    </div>
  )
}

export default function App() {
  const mode = useStore((s) => s.mode)

  useEffect(() => {
    document.documentElement.dataset.mode = mode
  }, [mode])

  useEffect(() => {
    const mq = matchMedia('(prefers-reduced-motion: reduce)')
    const on = () => store.set({ reduced: mq.matches })
    mq.addEventListener('change', on)
    return () => mq.removeEventListener('change', on)
  }, [])

  useEffect(() => {
    document.documentElement.dataset.reduced = String(store.get().reduced)
    const off = store.subscribe(() => {
      document.documentElement.dataset.reduced = String(store.get().reduced)
    })
    return () => void off()
  }, [])

  // Escape + arrow browsing work in both views
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName
      const typing = tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT'
      const s = store.get()
      if (e.key === 'Escape') {
        if (s.contactOpen) actions.closeContact()
        else if (s.drawerId || s.focusId) actions.closeArtwork()
      } else if (!typing && !s.contactOpen && s.drawerId) {
        if (e.key === 'ArrowRight') actions.stepArtwork(1)
        if (e.key === 'ArrowLeft') actions.stepArtwork(-1)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  return (
    <>
      <a className="skip" href="#main-content">Skip to content</a>
      {mode === '3d' ? (
        <>
          <SceneBoundary>
            <Suspense fallback={null}>
              <Scene />
            </Suspense>
          </SceneBoundary>
          <LoadingVeil />
          <HeroOverlay />
          <WorksBar />
          <Rail />
          <Hint />
          <Stepper />
          <AboutSheet />
          <ScreenReaderIndex />
        </>
      ) : (
        <SimpleView />
      )}
      <TopBar />
      <Drawer />
      <ContactPanel />
    </>
  )
}
