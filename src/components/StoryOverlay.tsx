import { useEffect, useRef, useState } from 'react'
import { ArrowDown, ArrowUp, ArrowUpRight, Crosshair, Flame, Sparkles, Swords } from 'lucide-react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { CHAPTERS, FIVE_RINGS, KATANA_ANATOMY } from '../data/story'
import { NAV_ROUTES } from '../data/subpages'
import { HankoMangaEmblem, RingMangaArt } from './MangaArt'
import {
  experienceState,
  setCursorHint,
  setKatanaPart,
  setRingElement,
  subscribeExperience,
  type KatanaPart,
  type RingElement,
  type RouteId,
} from '../state/experienceStore'
import { samuraiAudio } from '../audio/samuraiAudio'

gsap.registerPlugin(ScrollTrigger)

const HANKO_PRESETS = [
  { kanji: '無双', meaning: 'Invincible Under Heaven' },
  { kanji: '空', meaning: 'The Boundless Void' },
  { kanji: '静', meaning: 'Stillness Before the Strike' },
  { kanji: '剣禅', meaning: 'Sword and Zen as One' },
  { kanji: '道', meaning: 'The Solitary Way' },
]

interface StoryOverlayProps {
  ready: boolean
  onJumpToChapter: (id: string) => void
  onNavigate: (route: RouteId) => void
}

export function StoryOverlay({ ready, onJumpToChapter, onNavigate }: StoryOverlayProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const [activeRing, setActiveRing] = useState<RingElement>(experienceState.ring)
  const [activePart, setActivePart] = useState<KatanaPart>(experienceState.katanaPart)
  const [slashCount, setSlashCount] = useState(0)
  const [freeOrbit, setOrbit] = useState(false)
  const [hankoIdx, setHankoIdx] = useState(0)

  useEffect(() => {
    return subscribeExperience(() => {
      setActiveRing(experienceState.ring)
      setActivePart(experienceState.katanaPart)
      setSlashCount(experienceState.slashCount)
      setOrbit(experienceState.freeOrbit)
    })
  }, [])

  // GSAP ScrollTrigger editorial reveal animations
  useEffect(() => {
    if (!ready || !containerRef.current) return

    const ctx = gsap.context(() => {
      // Hero entrance choreography
      gsap.from('.hero-reveal', {
        y: 64,
        opacity: 0,
        duration: 1.15,
        stagger: 0.14,
        ease: 'power4.out',
        clearProps: 'transform',
      })

      // Chapter reveals on scroll
      gsap.utils.toArray<HTMLElement>('.chapter-reveal').forEach((el) => {
        gsap.from(el, {
          y: 52,
          opacity: 0,
          duration: 1.0,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: el,
            start: 'top 82%',
            toggleActions: 'play none none reverse',
          },
        })
      })
    }, containerRef)

    return () => ctx.revert()
  }, [ready])

  const selectedRing = FIVE_RINGS.find((r) => r.id === activeRing) ?? FIVE_RINGS[4]
  const selectedPart = KATANA_ANATOMY.find((p) => p.id === activePart) ?? null
  const selectedHanko = HANKO_PRESETS[hankoIdx]

  return (
    <div
      ref={containerRef}
      className={`relative z-10 transition-opacity duration-500 ${
        freeOrbit ? 'opacity-15 pointer-events-none' : 'opacity-100'
      }`}
    >
      {/* ═══════════════════════════════════════════════════════════════════
          CHAPTER 01 — PROLOGUE: THE WILD BEAST
         ═══════════════════════════════════════════════════════════════════ */}
      <section
        id={CHAPTERS[0].id}
        className="relative min-h-screen flex flex-col justify-between px-6 sm:px-14 lg:px-24 pt-24 pb-16"
      >
        <div className="flex items-start justify-between">
          <div className="hero-reveal space-y-2">
            <p className="font-mono-tech text-[10px] tracking-[0.32em] text-[#C8A86B] uppercase">
              CHAPTER 01 · {CHAPTERS[0].year}
            </p>
            <p className="font-mono-tech text-[10px] tracking-[0.22em] text-[#9A938A] uppercase">
              {CHAPTERS[0].subtitle}
            </p>
          </div>
          <div className="hero-reveal hidden sm:block font-jp writing-vertical text-4xl lg:text-5xl text-[#F2ECE1]/18 tracking-[0.35em] select-none">
            新免武蔵
          </div>
        </div>

        {/* Monumental Editorial Title */}
        <div className="my-auto py-12 max-w-4xl">
          <div className="hero-reveal inline-flex items-center gap-3 mb-6">
            <span className="w-8 h-[1px] bg-[#B82925]" />
            <span className="font-mono-tech text-[10px] tracking-[0.3em] uppercase text-[#B82925]">
              VAGABOND · 剣禅一如
            </span>
          </div>

          <h1 className="hero-reveal font-display text-[clamp(3.6rem,9.5vw,8.8rem)] leading-[0.88] font-light tracking-[-0.02em] text-[#F2ECE1]">
            THE WAY OF
            <span className="block italic font-normal text-[#F2ECE1]/95">
              INK <span className="text-[#B82925] not-italic">&amp;</span> STEEL
            </span>
          </h1>

          <div className="hero-reveal mt-10 grid sm:grid-cols-2 gap-8 max-w-2xl items-start">
            <p className="font-display italic text-xl sm:text-2xl text-[#C8A86B] leading-snug">
              “{CHAPTERS[0].quote}”
            </p>
            <p className="text-sm leading-relaxed text-[#F2ECE1]/72 font-light">
              {CHAPTERS[0].body}
            </p>
          </div>
        </div>

        {/* Bottom Scroll Cue */}
        <div className="hero-reveal flex items-end justify-between">
          <button
            type="button"
            onClick={() => {
              samuraiAudio.playChime(1)
              onJumpToChapter(CHAPTERS[1].id)
            }}
            onMouseEnter={() => setCursorHint('BEGIN', true)}
            onMouseLeave={() => setCursorHint('', false)}
            className="group inline-flex items-center gap-4 text-xs font-mono-tech tracking-[0.26em] uppercase text-[#F2ECE1]/80 hover:text-[#F2ECE1] transition-colors"
          >
            <span className="w-10 h-10 rounded-full border border-[#F2ECE1]/25 group-hover:border-[#B82925] flex items-center justify-center transition-colors">
              <ArrowDown className="w-3.5 h-3.5 group-hover:translate-y-0.5 transition-transform" />
            </span>
            <span>UNSHEATHE THE CHRONICLE</span>
          </button>

          <span className="hidden md:block font-mono-tech text-[10px] tracking-[0.25em] text-[#7A746C] uppercase">
            REAL-TIME GLSL · THREE.JS · 60 FPS
          </span>
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════════════════════
          CHAPTER 02 — THE BAMBOO STILLNESS · FIVE RINGS DIAL
         ═══════════════════════════════════════════════════════════════════ */}
      <section
        id={CHAPTERS[1].id}
        className="relative min-h-[120vh] flex flex-col justify-center px-6 sm:px-14 lg:px-24 py-28"
      >
        <div className="max-w-6xl w-full mx-auto grid lg:grid-cols-12 gap-12 items-center">
          {/* Left Editorial Narrative */}
          <div className="lg:col-span-5 space-y-6 chapter-reveal">
            <div className="flex items-center gap-3">
              <span className="font-mono-tech text-[10px] tracking-[0.3em] text-[#B82925] uppercase">
                CHAPTER 02 · {CHAPTERS[1].year}
              </span>
              <span className="h-[1px] flex-1 bg-[#F2ECE1]/15" />
            </div>

            <h2 className="font-display text-5xl sm:text-6xl lg:text-7xl font-light leading-[0.94] tracking-tight text-[#F2ECE1]">
              {CHAPTERS[1].title}
            </h2>

            <p className="font-display italic text-xl text-[#C8A86B]">
              “{CHAPTERS[1].quote}”
            </p>

            <p className="text-sm leading-relaxed text-[#F2ECE1]/72 font-light max-w-md">
              {CHAPTERS[1].body}
            </p>
          </div>

          {/* Center spacer for 3D Katana & Bamboo */}
          <div className="hidden lg:block lg:col-span-2" />

          {/* Right: Interactive Go Rin No Sho (Five Rings) Stance Selector */}
          <div
            data-no-slash="true"
            className="lg:col-span-5 chapter-reveal bg-[#0A0908]/65 backdrop-blur-md border border-[#F2ECE1]/12 p-6 sm:p-8"
          >
            <div className="flex items-center justify-between mb-6">
              <span className="font-mono-tech text-[10px] tracking-[0.28em] uppercase text-[#C8A86B]">
                GO RIN NO SHO · SELECT ELEMENT
              </span>
              <Sparkles className="w-3.5 h-3.5 text-[#C8A86B]" />
            </div>

            {/* Five Kanji Ring Buttons (2D Colored Manga Style) */}
            <div className="grid grid-cols-5 gap-2 mb-7">
              {FIVE_RINGS.map((ring, idx) => {
                const isSelected = ring.id === activeRing
                return (
                  <button
                    key={ring.id}
                    type="button"
                    onClick={() => {
                      setRingElement(ring.id)
                      samuraiAudio.playChime(idx)
                    }}
                    onMouseEnter={() => setCursorHint(ring.name.toUpperCase(), true)}
                    onMouseLeave={() => setCursorHint('', false)}
                    className={`group relative overflow-hidden border-2 transition-all duration-300 ${
                      isSelected
                        ? 'border-[#F2ECE1] scale-[1.03]'
                        : 'border-[#F2ECE1]/18 opacity-80 hover:opacity-100 hover:border-[#C8A86B]'
                    }`}
                  >
                    <div className="relative h-14 w-full overflow-hidden">
                      <RingMangaArt ring={ring.id} className="w-full h-full object-cover" />
                      <div className="absolute inset-0 bg-[#0A0908]/35" />
                      <span className="absolute inset-0 flex items-center justify-center font-jp text-xl font-bold text-[#F2ECE1] drop-shadow-[0_2px_4px_rgba(0,0,0,0.9)]">
                        {ring.kanji}
                      </span>
                    </div>
                    <div
                      className={`py-1 text-center font-mono-tech text-[8px] tracking-[0.18em] uppercase ${
                        isSelected ? 'bg-[#B82925] text-[#F2ECE1]' : 'bg-[#0A0908]/95 text-[#F2ECE1]/75'
                      }`}
                    >
                      {ring.name}
                    </div>
                  </button>
                )
              })}
            </div>

            {/* Active Element Axiom Display */}
            <div className="space-y-3 border-t border-[#F2ECE1]/10 pt-6">
              <div className="flex items-baseline justify-between">
                <span className="font-display text-2xl tracking-wide text-[#F2ECE1]">
                  Book of {selectedRing.name}
                </span>
                <span className="font-mono-tech text-[10px] tracking-[0.2em] uppercase text-[#9A938A]">
                  {selectedRing.jp}
                </span>
              </div>
              <p className="font-display italic text-lg leading-relaxed text-[#F2ECE1]/85">
                “{selectedRing.axiom}”
              </p>
              <div className="pt-2 flex items-center gap-3 font-mono-tech text-[9px] tracking-[0.22em] uppercase text-[#9A938A]">
                <span
                  className="w-2.5 h-2.5 rounded-full transition-colors duration-500"
                  style={{ backgroundColor: selectedRing.accent }}
                />
                <span>SHIFTS 3D LIGHTING &amp; WIND TURBULENCE LIVE</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════════════════════
          CHAPTER 03 — THE FORGE OF STEEL (WASHI PAPER LIGHT TRANSITION!)
         ═══════════════════════════════════════════════════════════════════ */}
      <section
        id={CHAPTERS[2].id}
        className="relative min-h-[125vh] flex flex-col justify-center px-6 sm:px-14 lg:px-24 py-28 text-[#0A0908]"
      >
        <div className="max-w-6xl w-full mx-auto grid lg:grid-cols-12 gap-12 items-center">
          {/* Left: Washi Paper Editorial Block */}
          <div className="lg:col-span-5 space-y-6 chapter-reveal">
            <div className="flex items-center gap-3">
              <span className="font-mono-tech text-[10px] tracking-[0.3em] text-[#B82925] uppercase font-medium">
                CHAPTER 03 · {CHAPTERS[2].year}
              </span>
              <span className="h-[1px] flex-1 bg-[#0A0908]/20" />
            </div>

            <h2 className="font-display text-5xl sm:text-6xl lg:text-7xl font-normal leading-[0.92] tracking-tight text-[#0A0908]">
              {CHAPTERS[2].title}
            </h2>

            <p className="font-display italic text-xl text-[#7A201D]">
              “{CHAPTERS[2].quote}”
            </p>

            <p className="text-sm leading-relaxed text-[#0A0908]/75 max-w-md">
              {CHAPTERS[2].body}
            </p>

            {selectedPart && (
              <button
                type="button"
                data-no-slash="true"
                onClick={() => setKatanaPart(null)}
                onMouseEnter={() => setCursorHint('RESET', true)}
                onMouseLeave={() => setCursorHint('', false)}
                className="inline-flex items-center gap-2 px-4 py-2 border border-[#0A0908]/35 hover:border-[#B82925] font-mono-tech text-[10px] tracking-[0.22em] uppercase transition-colors"
              >
                RESET CAMERA VIEW
              </button>
            )}
          </div>

          <div className="hidden lg:block lg:col-span-2" />

          {/* Right: Interactive 3D Katana Anatomy Inspector */}
          <div data-no-slash="true" className="lg:col-span-5 space-y-3 chapter-reveal">
            <div className="flex items-center justify-between mb-2">
              <span className="font-mono-tech text-[10px] tracking-[0.28em] uppercase text-[#5A544C]">
                CLICK TO FLY 3D CAMERA TO BLADE PART
              </span>
              <Crosshair className="w-3.5 h-3.5 text-[#B82925]" />
            </div>

            {KATANA_ANATOMY.map((part, idx) => {
              const isSelected = activePart === part.id
              return (
                <button
                  key={part.id}
                  type="button"
                  onClick={() => {
                    const next = isSelected ? null : part.id
                    setKatanaPart(next)
                    samuraiAudio.playChime(idx + 1)
                  }}
                  onMouseEnter={() => setCursorHint('ZOOM', true)}
                  onMouseLeave={() => setCursorHint('', false)}
                  className={`w-full text-left p-5 border backdrop-blur-sm transition-all duration-300 ${
                    isSelected
                      ? 'border-[#B82925] bg-[#0A0908] text-[#F2ECE1]'
                      : 'border-[#0A0908]/18 bg-[#F2ECE1]/70 hover:border-[#0A0908]/55 text-[#0A0908]'
                  }`}
                >
                  <div className="flex items-baseline justify-between gap-4">
                    <div className="flex items-baseline gap-3">
                      <span className="font-jp text-lg text-[#B82925]">{part.kanji}</span>
                      <span className="font-display text-xl font-medium">{part.name}</span>
                    </div>
                    <span
                      className={`font-mono-tech text-[9px] tracking-[0.18em] uppercase ${
                        isSelected ? 'text-[#C8A86B]' : 'text-[#5A544C]'
                      }`}
                    >
                      {part.metric}
                    </span>
                  </div>
                  <p
                    className={`mt-2.5 text-xs leading-relaxed ${
                      isSelected ? 'text-[#F2ECE1]/80' : 'text-[#0A0908]/70'
                    }`}
                  >
                    {part.description}
                  </p>
                </button>
              )
            })}
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════════════════════
          CHAPTER 04 — ICHIJOJI: SEVENTY BLADES · KINETIC DUEL
         ═══════════════════════════════════════════════════════════════════ */}
      <section
        id={CHAPTERS[3].id}
        className="relative min-h-[120vh] flex flex-col justify-between py-24 overflow-hidden"
      >
        {/* Top Kinetic Japanese Calligraphy Marquee */}
        <div className="w-full border-y border-[#F2ECE1]/10 py-4 overflow-hidden select-none">
          <div className="animate-marquee-fast flex items-center gap-12 font-jp text-2xl sm:text-3xl text-[#F2ECE1]/20 tracking-[0.35em]">
            {Array.from({ length: 8 }).map((_, i) => (
              <span key={i} className="whitespace-nowrap">
                一乗寺下り松 · 七十人斬り · <span className="text-[#B82925]/60">無双</span> ·
              </span>
            ))}
          </div>
        </div>

        {/* Center Duel Choreography */}
        <div className="my-auto px-6 sm:px-14 lg:px-24 py-16">
          <div className="max-w-6xl mx-auto grid lg:grid-cols-12 gap-12 items-end">
            <div className="lg:col-span-6 space-y-6 chapter-reveal">
              <div className="flex items-center gap-3">
                <Flame className="w-3.5 h-3.5 text-[#B82925]" />
                <span className="font-mono-tech text-[10px] tracking-[0.3em] text-[#B82925] uppercase">
                  CHAPTER 04 · {CHAPTERS[3].year}
                </span>
              </div>

              <h2 className="font-display text-6xl sm:text-7xl lg:text-8xl font-light leading-[0.88] tracking-tight text-[#F2ECE1]">
                SEVENTY
                <span className="block italic text-[#B82925]">BLADES</span>
              </h2>

              <p className="font-display italic text-xl text-[#C8A86B]">
                “{CHAPTERS[3].quote}”
              </p>

              <p className="text-sm leading-relaxed text-[#F2ECE1]/72 max-w-md">
                {CHAPTERS[3].body}
              </p>
            </div>

            <div className="lg:col-span-6 flex lg:justify-end chapter-reveal">
              <div className="border border-[#F2ECE1]/15 bg-[#0A0908]/65 backdrop-blur-md p-7 w-full max-w-sm space-y-5">
                <div className="flex items-center justify-between">
                  <span className="font-mono-tech text-[10px] tracking-[0.26em] text-[#C8A86B] uppercase">
                    INTERACTIVE SLASH ARENA
                  </span>
                  <Swords className="w-4 h-4 text-[#B82925]" />
                </div>

                <div className="flex items-baseline justify-between border-y border-[#F2ECE1]/10 py-5">
                  <div>
                    <div className="font-mono-tech text-[9px] tracking-[0.24em] text-[#9A938A] uppercase">
                      STRIKES DELIVERED
                    </div>
                    <div className="font-display text-6xl font-light tabular-nums text-[#F2ECE1] mt-1">
                      {String(slashCount).padStart(2, '0')}
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="font-mono-tech text-[9px] tracking-[0.24em] text-[#9A938A] uppercase">
                      TARGET
                    </div>
                    <div className="font-display text-3xl text-[#B82925] mt-1">/ 70</div>
                  </div>
                </div>

                <p className="font-mono-tech text-[10px] leading-relaxed tracking-[0.16em] text-[#F2ECE1]/65 uppercase">
                  SWIPE OR CLICK ANYWHERE ON THE SCREEN TO CLEAVE THE INK AND RECOIL THE 3D BLADE.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Reverse-feel Kinetic Strip */}
        <div className="w-full border-t border-[#F2ECE1]/10 py-3 overflow-hidden select-none">
          <div className="animate-marquee flex items-center gap-10 font-mono-tech text-[10px] tracking-[0.35em] text-[#7A746C] uppercase">
            {Array.from({ length: 10 }).map((_, i) => (
              <span key={i} className="whitespace-nowrap">
                YOSHIOKA SCHOOL · KYOTO · WINTER 1604 · STEEL MEETS STILLNESS ·
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════════════════════
          CHAPTER 05 — EPILOGUE: INVINCIBLE UNDER THE HEAVENS
         ═══════════════════════════════════════════════════════════════════ */}
      <section
        id={CHAPTERS[4].id}
        className="relative min-h-screen flex flex-col justify-between px-6 sm:px-14 lg:px-24 pt-28 pb-20"
      >
        <div className="max-w-4xl mx-auto text-center space-y-8 my-auto chapter-reveal">
          <div className="inline-flex items-center gap-3">
            <span className="w-8 h-[1px] bg-[#C8A86B]/50" />
            <span className="font-mono-tech text-[10px] tracking-[0.32em] text-[#C8A86B] uppercase">
              CHAPTER 05 · EPILOGUE · {CHAPTERS[4].year}
            </span>
            <span className="w-8 h-[1px] bg-[#C8A86B]/50" />
          </div>

          <h2 className="font-display text-5xl sm:text-7xl lg:text-8xl font-light leading-[0.92] tracking-tight text-[#F2ECE1]">
            INVINCIBLE UNDER
            <span className="block italic text-[#C8A86B]">THE HEAVENS</span>
          </h2>

          <p className="font-display italic text-2xl sm:text-3xl text-[#F2ECE1]/85 max-w-2xl mx-auto">
            “{CHAPTERS[4].quote}”
          </p>

          <p className="text-sm leading-relaxed text-[#F2ECE1]/68 max-w-xl mx-auto">
            {CHAPTERS[4].body}
          </p>

          {/* Interactive Personal Hanko Seal Stamp (2D Colored Manga Style) */}
          <div
            data-no-slash="true"
            className="pt-8 flex flex-col items-center gap-5"
          >
            <div className="relative w-64 h-32 overflow-hidden border-2 border-[#B82925] shadow-[0_0_28px_rgba(184,41,37,0.22)]">
              <HankoMangaEmblem kanji={selectedHanko.kanji} />
              <div className="absolute inset-0 bg-[#0A0908]/35 flex flex-col items-center justify-center p-3">
                <div className="border-2 border-[#B82925] bg-[#0A0908]/75 px-4 py-2 flex flex-col items-center gap-0.5">
                  <span className="font-jp text-3xl font-bold tracking-[0.25em] text-[#E63932]">
                    {selectedHanko.kanji}
                  </span>
                  <span className="font-mono-tech text-[8px] tracking-[0.2em] uppercase text-[#F2ECE1]/85">
                    {selectedHanko.meaning}
                  </span>
                </div>
              </div>
            </div>

            <div className="flex flex-wrap justify-center gap-2">
              {HANKO_PRESETS.map((preset, idx) => (
                <button
                  key={preset.kanji}
                  type="button"
                  onClick={() => {
                    setHankoIdx(idx)
                    samuraiAudio.playChime(idx)
                  }}
                  onMouseEnter={() => setCursorHint('STAMP', true)}
                  onMouseLeave={() => setCursorHint('', false)}
                  className={`relative w-12 h-12 overflow-hidden border-2 transition-all ${
                    idx === hankoIdx
                      ? 'border-[#B82925] scale-105'
                      : 'border-[#F2ECE1]/25 opacity-80 hover:opacity-100 hover:border-[#C8A86B]'
                  }`}
                >
                  <HankoMangaEmblem kanji={preset.kanji} />
                  <span
                    className={`absolute inset-0 flex items-center justify-center font-jp text-sm font-bold ${
                      idx === hankoIdx ? 'bg-[#B82925]/65 text-[#F2ECE1]' : 'bg-[#0A0908]/55 text-[#F2ECE1]/90'
                    }`}
                  >
                    {preset.kanji}
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Sub-Page Archives Showcase Portal */}
        <div
          data-no-slash="true"
          className="mt-16 max-w-6xl mx-auto w-full space-y-5"
        >
          <div className="flex items-center justify-between">
            <span className="font-mono-tech text-[10px] tracking-[0.28em] text-[#C8A86B] uppercase">
              EXPLORE THE SUB-PAGES
            </span>
            <span className="font-mono-tech text-[9px] tracking-[0.22em] text-[#7A746C] uppercase">
              04 INTERACTIVE ARCHIVES
            </span>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {NAV_ROUTES.filter((r) => r.id !== 'home').map((sub) => (
              <button
                key={sub.id}
                type="button"
                onClick={() => onNavigate(sub.id)}
                onMouseEnter={() => setCursorHint('OPEN', true)}
                onMouseLeave={() => setCursorHint('', false)}
                className="group text-left p-5 border border-[#F2ECE1]/14 bg-[#0A0908]/72 backdrop-blur-md hover:border-[#B82925] transition-all flex flex-col justify-between min-h-[135px]"
              >
                <div className="flex items-center justify-between">
                  <span className="font-mono-tech text-[10px] tracking-[0.25em] text-[#B82925]">
                    {sub.numeral}
                  </span>
                  <span className="font-jp text-sm text-[#F2ECE1]/45 group-hover:text-[#C8A86B]">
                    {sub.kanji}
                  </span>
                </div>
                <div className="mt-4">
                  <div className="font-display text-xl flex items-center justify-between">
                    <span>{sub.label}</span>
                    <ArrowUpRight className="w-3.5 h-3.5 opacity-60 group-hover:opacity-100 group-hover:text-[#B82925] transition-all" />
                  </div>
                  <p className="font-mono-tech text-[9px] tracking-[0.15em] text-[#9A938A] uppercase mt-1 leading-relaxed">
                    {sub.tagline}
                  </p>
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Editorial Footer & UI Forge Credits */}
        <footer
          data-no-slash="true"
          className="mt-20 pt-8 border-t border-[#F2ECE1]/12 flex flex-col sm:flex-row items-center justify-between gap-6"
        >
          <div className="text-center sm:text-left space-y-1">
            <p className="font-mono-tech text-[10px] tracking-[0.26em] uppercase text-[#C8A86B]">
              CRAFTED WITH UI FORGE RESOURCES
            </p>
            <p className="font-mono-tech text-[9px] tracking-[0.18em] uppercase text-[#7A746C]">
              THREE.JS · REACT THREE FIBER · CUSTOM GLSL · GSAP · LENIS · TAILWIND CSS · LUCIDE · GOOGLE FONTS
            </p>
          </div>

          <button
            type="button"
            onClick={() => {
              samuraiAudio.playChime(0)
              onJumpToChapter(CHAPTERS[0].id)
            }}
            onMouseEnter={() => setCursorHint('ASCEND', true)}
            onMouseLeave={() => setCursorHint('', false)}
            className="inline-flex items-center gap-3 px-5 py-2.5 border border-[#F2ECE1]/20 hover:border-[#B82925] font-mono-tech text-[10px] tracking-[0.24em] uppercase transition-colors"
          >
            <ArrowUp className="w-3.5 h-3.5" />
            <span>RETURN TO PROLOGUE</span>
          </button>
        </footer>
      </section>
    </div>
  )
}
