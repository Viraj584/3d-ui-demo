import { useEffect, useState } from 'react'
import { Compass, Menu, Volume2, VolumeX, X } from 'lucide-react'
import { CHAPTERS } from '../data/story'
import { NAV_ROUTES } from '../data/subpages'
import {
  experienceState,
  setCursorHint,
  setFreeOrbit,
  subscribeExperience,
  type RouteId,
} from '../state/experienceStore'
import { samuraiAudio } from '../audio/samuraiAudio'

interface HUDProps {
  activeRoute: RouteId
  onNavigate: (route: RouteId) => void
  onJumpToChapter: (id: string) => void
}

export function HUD({ activeRoute, onNavigate, onJumpToChapter }: HUDProps) {
  const [chapterIdx, setChapterIdx] = useState(0)
  const [progress, setProgress] = useState(0)
  const [isLight, setIsLight] = useState(false)
  const [freeOrbit, setOrbit] = useState(false)
  const [soundOn, setSoundOn] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)

  useEffect(() => {
    let rafId = 0
    const sync = () => {
      setChapterIdx(experienceState.chapter)
      setProgress(experienceState.scroll)
      setIsLight(experienceState.lightMix > 0.5)
      rafId = requestAnimationFrame(sync)
    }
    rafId = requestAnimationFrame(sync)

    const unsub = subscribeExperience(() => {
      setOrbit(experienceState.freeOrbit)
    })

    return () => {
      cancelAnimationFrame(rafId)
      unsub()
    }
  }, [])

  const activeChapter = CHAPTERS[chapterIdx] ?? CHAPTERS[0]
  const fg = isLight ? 'text-[#0A0908]' : 'text-[#F2ECE1]'
  const muted = isLight ? 'text-[#5A544C]' : 'text-[#9A938A]'
  const borderCol = isLight ? 'border-[#0A0908]/20' : 'border-[#F2ECE1]/18'

  const handleAudioToggle = () => {
    const next = samuraiAudio.toggle()
    setSoundOn(next)
    if (next) samuraiAudio.playChime(chapterIdx)
  }

  const handleOrbitToggle = () => {
    const next = !experienceState.freeOrbit
    setFreeOrbit(next)
    samuraiAudio.playChime(next ? 4 : 1)
  }

  return (
    <>
      {/* Top Persistent Editorial Bar */}
      <header
        data-no-slash="true"
        className={`fixed top-0 left-0 right-0 z-50 px-5 sm:px-9 pt-5 pb-8 flex items-center justify-between pointer-events-none theme-transition ${fg} ${
          isLight
            ? 'bg-gradient-to-b from-[#F2ECE1]/92 via-[#F2ECE1]/55 to-transparent'
            : 'bg-gradient-to-b from-[#0A0908]/88 via-[#0A0908]/45 to-transparent'
        }`}
      >
        {/* Left: Brand & Hanko Seal */}
        <button
          type="button"
          onClick={() =>
            activeRoute === 'home' ? onJumpToChapter(CHAPTERS[0].id) : onNavigate('home')
          }
          onMouseEnter={() => setCursorHint('HOME', true)}
          onMouseLeave={() => setCursorHint('', false)}
          className="pointer-events-auto flex items-center gap-3 group text-left"
        >
          <span className="hanko-seal font-jp text-xs font-bold px-1.5 py-1 leading-none tracking-widest">
            無双
          </span>
          <div className="flex flex-col">
            <span className="font-display text-sm sm:text-base tracking-[0.26em] font-semibold uppercase leading-none">
              VAGABOND
            </span>
            <span className={`font-mono-tech text-[9px] tracking-[0.22em] uppercase mt-1 ${muted}`}>
              INK &amp; STEEL · 1600
            </span>
          </div>
        </button>

        {/* Center: Lusion-style Multi-Page Nav Bar */}
        <nav
          aria-label="Primary sub-pages"
          className="pointer-events-auto hidden lg:flex items-center gap-6"
        >
          {NAV_ROUTES.map((item) => {
            const isCurrent = item.id === activeRoute
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onNavigate(item.id)}
                onMouseEnter={() => setCursorHint(item.kanji, true)}
                onMouseLeave={() => setCursorHint('', false)}
                className={`relative py-1 font-mono-tech text-[10px] tracking-[0.24em] uppercase transition-colors ${
                  isCurrent ? 'text-[#B82925] font-medium' : 'opacity-70 hover:opacity-100'
                }`}
              >
                {item.label}
                <span
                  className={`absolute left-0 right-0 -bottom-0.5 h-[1.5px] bg-[#B82925] transition-transform duration-300 origin-left ${
                    isCurrent ? 'scale-x-100' : 'scale-x-0'
                  }`}
                />
              </button>
            )
          })}
        </nav>

        {/* Right: Controls (Free Orbit, Audio, Index Drawer) */}
        <div className="pointer-events-auto flex items-center gap-2 sm:gap-3">
          <button
            type="button"
            onClick={handleOrbitToggle}
            onMouseEnter={() => setCursorHint(freeOrbit ? 'EXIT 3D' : '3D ORBIT', true)}
            onMouseLeave={() => setCursorHint('', false)}
            className={`flex items-center gap-1.5 px-3 py-1.5 border text-[10px] font-mono-tech tracking-[0.2em] uppercase transition-all ${
              freeOrbit
                ? 'border-[#B82925] bg-[#B82925] text-[#F2ECE1]'
                : `${borderCol} hover:border-[#B82925]`
            }`}
            title="Toggle Free 3D Camera Orbit"
          >
            <Compass className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">{freeOrbit ? 'ORBIT ON' : 'INSPECT 3D'}</span>
          </button>

          <button
            type="button"
            onClick={handleAudioToggle}
            onMouseEnter={() => setCursorHint(soundOn ? 'MUTE' : 'SOUND', true)}
            onMouseLeave={() => setCursorHint('', false)}
            className={`p-2 border ${borderCol} hover:border-[#B82925] transition-colors`}
            aria-label={soundOn ? 'Mute ambient sound' : 'Enable ambient sound'}
          >
            {soundOn ? <Volume2 className="w-3.5 h-3.5 text-[#B82925]" /> : <VolumeX className="w-3.5 h-3.5" />}
          </button>

          <button
            type="button"
            onClick={() => setMenuOpen(true)}
            onMouseEnter={() => setCursorHint('CHAPTERS', true)}
            onMouseLeave={() => setCursorHint('', false)}
            className={`flex items-center gap-2 px-3 py-1.5 border ${borderCol} hover:border-[#B82925] font-mono-tech text-[10px] tracking-[0.22em] uppercase transition-colors`}
          >
            <Menu className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">INDEX</span>
          </button>
        </div>
      </header>

      {/* Left Edge: Vertical Kanji Chapter Rail (Home Chronicle only) */}
      {activeRoute === 'home' && (
        <aside
          data-no-slash="true"
          className={`fixed left-5 sm:left-8 top-1/2 -translate-y-1/2 z-40 hidden lg:flex flex-col items-center gap-4 theme-transition ${fg}`}
        >
          <span className="font-jp writing-vertical text-xs tracking-[0.4em] opacity-55">
            {activeChapter.kanji}
          </span>
          <div className="flex flex-col gap-2.5 mt-2">
            {CHAPTERS.map((ch) => {
              const active = ch.index === chapterIdx
              return (
                <button
                  key={ch.id}
                  type="button"
                  onClick={() => onJumpToChapter(ch.id)}
                  onMouseEnter={() => setCursorHint(ch.numeral, true)}
                  onMouseLeave={() => setCursorHint('', false)}
                  className="group flex items-center gap-2 py-0.5"
                  aria-label={`Jump to chapter ${ch.title}`}
                >
                  <span
                    className={`block transition-all duration-300 ${
                      active
                        ? 'w-5 h-[2px] bg-[#B82925]'
                        : `w-2 h-[1px] ${isLight ? 'bg-[#0A0908]/35' : 'bg-[#F2ECE1]/35'} group-hover:w-4`
                    }`}
                  />
                </button>
              )
            })}
          </div>
        </aside>
      )}

      {/* Bottom Telemetry Strip */}
      <div
        className={`fixed bottom-0 left-0 right-0 z-40 px-5 sm:px-9 pt-7 pb-4 flex items-center justify-between pointer-events-none font-mono-tech text-[9px] tracking-[0.24em] uppercase theme-transition ${muted} ${
          isLight
            ? 'bg-gradient-to-t from-[#F2ECE1]/92 via-[#F2ECE1]/55 to-transparent'
            : 'bg-gradient-to-t from-[#0A0908]/88 via-[#0A0908]/45 to-transparent'
        }`}
      >
        <span>{activeChapter.location}</span>
        <span className="hidden sm:inline">CLICK OR DRAG ANYWHERE TO SLASH</span>
        <span className="tabular-nums">{Math.round(progress * 100)}%</span>
      </div>

      {/* Free Orbit Floating Exit Banner */}
      {freeOrbit && (
        <div
          data-no-slash="true"
          className="fixed bottom-14 left-1/2 -translate-x-1/2 z-50 px-5 py-2.5 bg-[#0A0908]/85 backdrop-blur-md border border-[#B82925]/60 text-[#F2ECE1] flex items-center gap-4 font-mono-tech text-[10px] tracking-[0.2em] uppercase"
        >
          <span>DRAG TO ROTATE · SCROLL TO ZOOM 3D SCENE</span>
          <button
            type="button"
            onClick={handleOrbitToggle}
            className="text-[#B82925] hover:text-[#F2ECE1] transition-colors font-semibold"
          >
            EXIT
          </button>
        </div>
      )}

      {/* Full-Screen Chapter Index Drawer */}
      <div
        data-no-slash="true"
        className={`fixed inset-0 z-[80] bg-[#0A0908]/96 backdrop-blur-xl text-[#F2ECE1] transition-all duration-500 flex flex-col justify-between p-6 sm:p-12 ${
          menuOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
        }`}
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <span className="hanko-seal font-jp text-xs px-1.5 py-1">巻</span>
            <span className="font-mono-tech text-[11px] tracking-[0.3em] uppercase text-[#C8A86B]">
              SCROLL CHRONICLE INDEX
            </span>
          </div>
          <button
            type="button"
            onClick={() => setMenuOpen(false)}
            onMouseEnter={() => setCursorHint('CLOSE', true)}
            onMouseLeave={() => setCursorHint('', false)}
            className="p-2.5 border border-[#F2ECE1]/20 hover:border-[#B82925] transition-colors"
            aria-label="Close chapter index"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <nav className="my-auto max-w-4xl mx-auto w-full divide-y divide-[#F2ECE1]/10">
          {NAV_ROUTES.map((item, idx) => (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                setMenuOpen(false)
                samuraiAudio.playChime(idx)
                onNavigate(item.id)
              }}
              onMouseEnter={() => setCursorHint('ENTER', true)}
              onMouseLeave={() => setCursorHint('', false)}
              className="w-full py-5 sm:py-6 flex items-baseline justify-between group text-left transition-all hover:pl-4"
            >
              <div className="flex items-baseline gap-5 sm:gap-8">
                <span className="font-mono-tech text-xs text-[#B82925] tracking-[0.25em]">
                  {item.numeral}
                </span>
                <div>
                  <div className="font-display text-2xl sm:text-4xl font-light tracking-wide group-hover:text-[#C8A86B] transition-colors flex items-center gap-3">
                    <span>{item.label}</span>
                    {item.id === activeRoute && (
                      <span className="font-mono-tech text-[9px] tracking-[0.2em] text-[#B82925] uppercase">
                        · ACTIVE
                      </span>
                    )}
                  </div>
                  <div className="font-mono-tech text-[10px] tracking-[0.22em] text-[#7A746C] uppercase mt-1">
                    {item.tagline}
                  </div>
                </div>
              </div>
              <span className="font-jp text-lg sm:text-2xl text-[#F2ECE1]/45 group-hover:text-[#F2ECE1] transition-colors">
                {item.kanji}
              </span>
            </button>
          ))}
        </nav>

        <div className="flex flex-wrap items-center justify-between gap-4 font-mono-tech text-[10px] tracking-[0.24em] text-[#7A746C] uppercase">
          <span>INSPIRED BY TAKEHIKO INOUE&apos;S VAGABOND &amp; LUSION</span>
          <span>BUILT WITH UI FORGE STACK · THREE.JS · GSAP · LENIS</span>
        </div>
      </div>
    </>
  )
}
