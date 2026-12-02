import { useEffect, useState } from 'react'
import { Sparkles } from 'lucide-react'
import { FIVE_RINGS } from '../data/story'
import { DOKKODO_PRECEPTS } from '../data/subpages'
import { HankoMangaEmblem, RingMangaArt } from '../components/MangaArt'
import {
  experienceState,
  setCursorHint,
  setRingElement,
  subscribeExperience,
  type RingElement,
  type RouteId,
} from '../state/experienceStore'
import { samuraiAudio } from '../audio/samuraiAudio'

const HANKO_PRESETS = [
  { kanji: '無双', meaning: 'Invincible Under Heaven' },
  { kanji: '空', meaning: 'The Boundless Void' },
  { kanji: '静', meaning: 'Stillness Before the Strike' },
  { kanji: '剣禅', meaning: 'Sword and Zen as One' },
  { kanji: '道', meaning: 'The Solitary Way' },
]

interface PhilosophyPageProps {
  onNavigate: (route: RouteId) => void
}

export function PhilosophyPage({ onNavigate }: PhilosophyPageProps) {
  const [activeRing, setActiveRing] = useState<RingElement>(experienceState.ring)
  const [hankoIdx, setHankoIdx] = useState(0)

  useEffect(() => {
    return subscribeExperience(() => {
      setActiveRing(experienceState.ring)
    })
  }, [])

  const selectedRing = FIVE_RINGS.find((r) => r.id === activeRing) ?? FIVE_RINGS[4]
  const selectedHanko = HANKO_PRESETS[hankoIdx]

  return (
    <main className="relative z-10 min-h-screen pt-28 pb-24 px-6 sm:px-14 lg:px-24 text-[#F2ECE1]">
      <div className="max-w-6xl mx-auto space-y-14">
        {/* Header */}
        <div className="text-center max-w-3xl mx-auto space-y-4">
          <p className="font-mono-tech text-[10px] tracking-[0.32em] text-[#C8A86B] uppercase">
            ARCHIVE 05 · GO RIN NO SHO &amp; DOKKŌDŌ
          </p>
          <h1 className="font-display text-5xl sm:text-7xl font-light leading-[0.94]">
            THE WAY OF <span className="italic text-[#C8A86B]">WALKING ALONE</span>
          </h1>
          <p className="text-sm text-[#F2ECE1]/70 leading-relaxed">
            Five scrolls written in Reigandō Cave, paired with twenty-one precepts on detachment,
            clarity, and mastering the rhythm of existence.
          </p>
        </div>

        {/* Five Rings Interactive Reader + Hanko Seal Studio */}
        <div className="grid lg:grid-cols-12 gap-8 items-start">
          {/* Five Rings */}
          <div
            data-no-slash="true"
            className="lg:col-span-7 border border-[#F2ECE1]/14 bg-[#0A0908]/72 backdrop-blur-md p-7 sm:p-9 space-y-6"
          >
            <div className="flex items-center justify-between">
              <span className="font-mono-tech text-[10px] tracking-[0.28em] text-[#C8A86B] uppercase">
                THE FIVE RINGS · LIVE 3D ATMOSPHERE
              </span>
              <Sparkles className="w-4 h-4 text-[#C8A86B]" />
            </div>

            <div className="grid grid-cols-5 gap-2.5">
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
                        ? 'border-[#F2ECE1] scale-[1.03] shadow-[0_0_24px_rgba(184,41,37,0.35)]'
                        : 'border-[#F2ECE1]/20 opacity-80 hover:opacity-100 hover:border-[#C8A86B]'
                    }`}
                  >
                    {/* 2D Colored Manga Panel Background */}
                    <div className="relative h-20 w-full overflow-hidden">
                      <RingMangaArt
                        ring={ring.id}
                        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-[#0A0908]/90 via-[#0A0908]/25 to-transparent" />
                      <span className="absolute inset-0 flex items-center justify-center font-jp text-2xl font-bold text-[#F2ECE1] drop-shadow-[0_2px_6px_rgba(0,0,0,0.9)]">
                        {ring.kanji}
                      </span>
                    </div>
                    <div
                      className={`py-1.5 text-center font-mono-tech text-[9px] tracking-[0.18em] uppercase transition-colors ${
                        isSelected ? 'bg-[#B82925] text-[#F2ECE1]' : 'bg-[#0A0908]/95 text-[#F2ECE1]/75'
                      }`}
                    >
                      {ring.name}
                    </div>
                  </button>
                )
              })}
            </div>

            {/* Active Ring 2D Colored Manga Banner + Axiom */}
            <div className="border-t border-[#F2ECE1]/12 pt-5 space-y-4">
              <div className="relative h-24 w-full overflow-hidden border-2 border-[#0A0908] ring-1 ring-[#F2ECE1]/20">
                <RingMangaArt ring={selectedRing.id} className="w-full h-full" />
                <div className="absolute inset-0 bg-gradient-to-r from-[#0A0908]/85 via-[#0A0908]/30 to-transparent flex items-center justify-between px-5">
                  <div>
                    <div className="font-mono-tech text-[9px] tracking-[0.24em] text-[#C8A86B] uppercase">
                      ACTIVE 3D ATMOSPHERE · {selectedRing.jp}
                    </div>
                    <h2 className="font-display text-3xl text-[#F2ECE1]">
                      Book of {selectedRing.name}
                    </h2>
                  </div>
                  <span className="hanko-seal bg-[#0A0908]/75 font-jp text-2xl px-2.5 py-1">
                    {selectedRing.kanji}
                  </span>
                </div>
              </div>
              <p className="font-display italic text-xl sm:text-2xl text-[#C8A86B] leading-snug">
                “{selectedRing.axiom}”
              </p>
            </div>
          </div>

          {/* Personal Hanko Seal Customizer (2D Colored Manga Style) */}
          <div
            data-no-slash="true"
            className="lg:col-span-5 border border-[#F2ECE1]/14 bg-[#0A0908]/76 backdrop-blur-md p-7 sm:p-9 flex flex-col items-center text-center space-y-6"
          >
            <span className="font-mono-tech text-[10px] tracking-[0.28em] text-[#C8A86B] uppercase">
              PERSONAL HANKO SEAL STUDIO
            </span>

            {/* Framed 2D Colored Manga Hanko Stamp Plaque */}
            <div className="relative w-full max-w-[270px] h-36 overflow-hidden border-2 border-[#B82925] shadow-[0_0_30px_rgba(184,41,37,0.22)]">
              <HankoMangaEmblem kanji={selectedHanko.kanji} />
              <div className="absolute inset-0 bg-[#0A0908]/35 flex flex-col items-center justify-center p-4">
                <div className="border-2 border-[#B82925] bg-[#0A0908]/75 px-5 py-2.5 flex flex-col items-center gap-1">
                  <span className="font-jp text-4xl font-bold tracking-[0.25em] text-[#E63932]">
                    {selectedHanko.kanji}
                  </span>
                  <span className="font-mono-tech text-[8px] tracking-[0.22em] uppercase text-[#F2ECE1]/90">
                    {selectedHanko.meaning}
                  </span>
                </div>
              </div>
            </div>

            {/* 2D Manga-Illustrated Hanko Stamp Selector Buttons */}
            <div className="grid grid-cols-5 gap-2 w-full">
              {HANKO_PRESETS.map((preset, idx) => {
                const isSelected = idx === hankoIdx
                return (
                  <button
                    key={preset.kanji}
                    type="button"
                    onClick={() => {
                      setHankoIdx(idx)
                      samuraiAudio.playChime(idx)
                    }}
                    onMouseEnter={() => setCursorHint('STAMP', true)}
                    onMouseLeave={() => setCursorHint('', false)}
                    className={`group relative overflow-hidden border-2 h-14 transition-all ${
                      isSelected
                        ? 'border-[#B82925] scale-105'
                        : 'border-[#F2ECE1]/20 opacity-80 hover:opacity-100 hover:border-[#C8A86B]'
                    }`}
                  >
                    <HankoMangaEmblem kanji={preset.kanji} />
                    <span
                      className={`absolute inset-0 flex items-center justify-center font-jp text-sm font-bold transition-colors ${
                        isSelected
                          ? 'bg-[#B82925]/65 text-[#F2ECE1]'
                          : 'bg-[#0A0908]/55 text-[#F2ECE1]/90 group-hover:bg-[#0A0908]/35'
                      }`}
                    >
                      {preset.kanji}
                    </span>
                  </button>
                )
              })}
            </div>
          </div>
        </div>

        {/* Dokkōdō Precepts Grid */}
        <div className="space-y-5">
          <div className="flex items-center justify-between border-b border-[#F2ECE1]/12 pb-3">
            <span className="font-mono-tech text-[10px] tracking-[0.28em] text-[#C8A86B] uppercase">
              DOKKŌDŌ · SELECTED PRECEPTS (1645)
            </span>
            <button
              type="button"
              data-no-slash="true"
              onClick={() => onNavigate('home')}
              className="font-mono-tech text-[10px] tracking-[0.24em] text-[#F2ECE1]/70 hover:text-[#B82925] uppercase transition-colors"
            >
              RETURN TO HOME CHRONICLE →
            </button>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {DOKKODO_PRECEPTS.map((p) => (
              <div
                key={p.num}
                className="border border-[#F2ECE1]/12 bg-[#0A0908]/65 backdrop-blur-sm p-5 space-y-2.5"
              >
                <div className="flex items-baseline justify-between">
                  <span className="font-mono-tech text-[10px] tracking-[0.25em] text-[#B82925]">
                    PRECEPT {p.num}
                  </span>
                  <span className="font-jp text-xs text-[#F2ECE1]/45">{p.jp}</span>
                </div>
                <p className="font-display text-lg text-[#F2ECE1]/90 leading-snug">{p.en}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </main>
  )
}
