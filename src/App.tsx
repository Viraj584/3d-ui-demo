import { useCallback, useEffect, useRef, useState } from 'react'
import Lenis from 'lenis'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import {
  experienceState,
  setKatanaPart,
  setRoute,
  type RouteId,
} from './state/experienceStore'
import { NAV_ROUTES } from './data/subpages'
import { samuraiAudio } from './audio/samuraiAudio'
import { SamuraiScene } from './scene/SamuraiScene'
import { Preloader } from './components/Preloader'
import { PageTransition } from './components/PageTransition'
import { CustomCursor } from './components/CustomCursor'
import { SlashOverlay } from './components/SlashOverlay'
import { HUD } from './components/HUD'
import { StoryOverlay } from './components/StoryOverlay'
import { ChroniclePage } from './pages/ChroniclePage'
import { BladeForgePage } from './pages/BladeForgePage'
import { DuelsPage } from './pages/DuelsPage'
import { PhilosophyPage } from './pages/PhilosophyPage'

gsap.registerPlugin(ScrollTrigger)

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)))
  return t * t * (3 - 2 * t)
}

function parseHashRoute(): RouteId {
  const raw = window.location.hash.replace(/^#\/?/, '').toLowerCase()
  if (raw === 'chronicle' || raw === 'forge' || raw === 'duels' || raw === 'philosophy') {
    return raw
  }
  return 'home'
}

export default function App() {
  const [ready, setReady] = useState(false)
  const [activeRoute, setActiveRoute] = useState<RouteId>(() => parseHashRoute())
  const [transitioning, setTransitioning] = useState(false)
  const [transitionMeta, setTransitionMeta] = useState({ label: 'HOME', kanji: '序章' })
  const lenisRef = useRef<Lenis | null>(null)

  // Sync initial route into mutable 3D store
  useEffect(() => {
    setRoute(activeRoute)
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  // Smooth Lenis scroll synchronized with Three.js & GSAP ScrollTrigger
  useEffect(() => {
    const lenis = new Lenis({
      duration: 1.35,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
    })
    lenisRef.current = lenis

    let prevScroll = 0

    lenis.on('scroll', (e: { progress: number; velocity: number }) => {
      const p = Math.max(0, Math.min(1, e.progress || 0))
      experienceState.scroll = p
      experienceState.velocity = Math.max(-3, Math.min(3, (e.velocity || 0) * 0.04))

      if (experienceState.route === 'home') {
        const ch = p < 0.19 ? 0 : p < 0.42 ? 1 : p < 0.66 ? 2 : p < 0.86 ? 3 : 4
        experienceState.chapter = ch

        // Smooth Lusion-style Washi Paper light-mode transition in Chapter 3 (0.44 .. 0.67)
        const lightIn = smoothstep(0.41, 0.49, p)
        const lightOut = 1 - smoothstep(0.64, 0.72, p)
        experienceState.lightMix = lightIn * lightOut

        if (experienceState.katanaPart && (p < 0.38 || p > 0.72)) {
          setKatanaPart(null)
        }
      }

      if (Math.abs(p - prevScroll) > 0.0001) {
        ScrollTrigger.update()
        prevScroll = p
      }
    })

    const update = (time: number) => {
      lenis.raf(time * 1000)
    }
    gsap.ticker.add(update)
    gsap.ticker.lagSmoothing(0)

    return () => {
      gsap.ticker.remove(update)
      lenis.destroy()
      lenisRef.current = null
    }
  }, [])

  // Handle browser back/forward hash navigation
  useEffect(() => {
    const onHashChange = () => {
      const next = parseHashRoute()
      if (next !== experienceState.route) {
        setRoute(next)
        setActiveRoute(next)
        window.scrollTo({ top: 0 })
      }
    }
    window.addEventListener('hashchange', onHashChange)
    return () => window.removeEventListener('hashchange', onHashChange)
  }, [])

  // Lusion-style diagonal ink curtain transition between sub-pages
  const handleNavigate = useCallback(
    (targetRoute: RouteId) => {
      if (targetRoute === activeRoute) {
        if (lenisRef.current) {
          lenisRef.current.scrollTo(0, { duration: 1.1 })
        } else {
          window.scrollTo({ top: 0, behavior: 'smooth' })
        }
        return
      }

      const meta = NAV_ROUTES.find((r) => r.id === targetRoute) ?? NAV_ROUTES[0]
      setTransitionMeta({ label: meta.label, kanji: meta.kanji })
      setTransitioning(true)
      samuraiAudio.playSlash()

      setTimeout(() => {
        setRoute(targetRoute)
        setActiveRoute(targetRoute)
        window.location.hash = meta.path
        experienceState.scroll = 0
        if (lenisRef.current) {
          lenisRef.current.scrollTo(0, { immediate: true })
        } else {
          window.scrollTo({ top: 0 })
        }
        ScrollTrigger.refresh()
        setTimeout(() => {
          setTransitioning(false)
        }, 120)
      }, 360)
    },
    [activeRoute]
  )

  const handleJumpToChapter = useCallback((id: string) => {
    const target = document.getElementById(id)
    if (!target) return
    if (lenisRef.current) {
      lenisRef.current.scrollTo(target, { duration: 1.5 })
    } else {
      target.scrollIntoView({ behavior: 'smooth' })
    }
  }, [])

  return (
    <div className="relative min-h-screen w-full overflow-x-hidden washi-grain">
      <Preloader onComplete={() => setReady(true)} />
      <PageTransition
        active={transitioning}
        label={transitionMeta.label}
        kanji={transitionMeta.kanji}
      />
      <SamuraiScene />
      <SlashOverlay />
      <HUD
        activeRoute={activeRoute}
        onNavigate={handleNavigate}
        onJumpToChapter={handleJumpToChapter}
      />

      {activeRoute === 'home' && (
        <StoryOverlay
          ready={ready}
          onJumpToChapter={handleJumpToChapter}
          onNavigate={handleNavigate}
        />
      )}
      {activeRoute === 'chronicle' && <ChroniclePage onNavigate={handleNavigate} />}
      {activeRoute === 'forge' && <BladeForgePage onNavigate={handleNavigate} />}
      {activeRoute === 'duels' && <DuelsPage onNavigate={handleNavigate} />}
      {activeRoute === 'philosophy' && <PhilosophyPage onNavigate={handleNavigate} />}

      <CustomCursor />
    </div>
  )
}
