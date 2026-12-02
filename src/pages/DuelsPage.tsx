import { useEffect, useState } from 'react'
import { ArrowUpRight, Swords, X } from 'lucide-react'
import { DUEL_STUDIES, type DuelCaseStudy, type DuelCategory } from '../data/subpages'
import { DuelMangaPanel } from '../components/MangaArt'
import {
  experienceState,
  setCursorHint,
  setRingElement,
  subscribeExperience,
  type RouteId,
} from '../state/experienceStore'
import { samuraiAudio } from '../audio/samuraiAudio'

interface DuelsPageProps {
  onNavigate: (route: RouteId) => void
}

const FILTERS: Array<{ id: DuelCategory; label: string }> = [
  { id: 'all', label: 'ALL STUDIES' },
  { id: 'steel', label: 'STEEL' },
  { id: 'stillness', label: 'STILLNESS' },
  { id: 'duel', label: 'DUEL' },
  { id: 'void', label: 'VOID' },
]

export function DuelsPage({ onNavigate }: DuelsPageProps) {
  const [filter, setFilter] = useState<DuelCategory>('all')
  const [selected, setSelected] = useState<DuelCaseStudy | null>(null)
  const [slashCount, setSlashCount] = useState(experienceState.slashCount)

  useEffect(() => {
    return subscribeExperience(() => {
      setSlashCount(experienceState.slashCount)
    })
  }, [])

  const visibleDuels =
    filter === 'all' ? DUEL_STUDIES : DUEL_STUDIES.filter((d) => d.category === filter)

  const openStudy = (study: DuelCaseStudy) => {
    setSelected(study)
    setRingElement(study.ring)
    samuraiAudio.playChime(parseInt(study.numeral, 10))
  }

  return (
    <main className="relative z-10 min-h-screen pt-28 pb-24 px-6 sm:px-14 lg:px-24 text-[#F2ECE1]">
      <div className="max-w-6xl mx-auto space-y-10">
        {/* Header & Live Slash Telemetry */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 border-b border-[#F2ECE1]/12 pb-8">
          <div>
            <p className="font-mono-tech text-[10px] tracking-[0.32em] text-[#B82925] uppercase">
              ARCHIVE 04 · SELECTED DUELS &amp; STUDIES
            </p>
            <h1 className="font-display text-5xl sm:text-7xl font-light tracking-tight mt-2">
              DUELS <span className="italic text-[#B82925]">GALLERY</span>
            </h1>
          </div>

          <div className="flex items-center gap-6">
            <div className="border border-[#F2ECE1]/15 bg-[#0A0908]/65 backdrop-blur-md px-5 py-3 flex items-center gap-4">
              <Swords className="w-4 h-4 text-[#B82925]" />
              <div>
                <div className="font-mono-tech text-[9px] tracking-[0.22em] text-[#9A938A] uppercase">
                  LIVE SLASHES
                </div>
                <div className="font-display text-2xl tabular-nums leading-none mt-0.5">
                  {String(slashCount).padStart(2, '0')}
                </div>
              </div>
            </div>
            <button
              type="button"
              data-no-slash="true"
              onClick={() => onNavigate('philosophy')}
              onMouseEnter={() => setCursorHint('NEXT', true)}
              onMouseLeave={() => setCursorHint('', false)}
              className="hidden sm:inline-flex px-4 py-3 border border-[#F2ECE1]/20 hover:border-[#B82925] font-mono-tech text-[10px] tracking-[0.22em] uppercase transition-colors"
            >
              PHILOSOPHY →
            </button>
          </div>
        </div>

        {/* Category Filter Strip */}
        <div data-no-slash="true" className="flex flex-wrap gap-2">
          {FILTERS.map((f) => (
            <button
              key={f.id}
              type="button"
              onClick={() => {
                setFilter(f.id)
                samuraiAudio.playChime(2)
              }}
              onMouseEnter={() => setCursorHint('FILTER', true)}
              onMouseLeave={() => setCursorHint('', false)}
              className={`px-4 py-2 border font-mono-tech text-[10px] tracking-[0.24em] uppercase transition-colors ${
                filter === f.id
                  ? 'border-[#B82925] bg-[#B82925] text-[#F2ECE1]'
                  : 'border-[#F2ECE1]/16 bg-[#0A0908]/55 text-[#F2ECE1]/70 hover:border-[#F2ECE1]/45'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>

        {/* Lusion-style Editorial Case-Study Grid with 2D Colored Manga Panels */}
        <div data-no-slash="true" className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
          {visibleDuels.map((study) => (
            <button
              key={study.id}
              type="button"
              onClick={() => openStudy(study)}
              onMouseEnter={() => {
                setCursorHint('READ', true)
                setRingElement(study.ring)
              }}
              onMouseLeave={() => setCursorHint('', false)}
              className="group text-left border-2 border-[#F2ECE1]/16 bg-[#0A0908]/78 backdrop-blur-md overflow-hidden flex flex-col justify-between hover:border-[#B82925] transition-all duration-300"
            >
              {/* 2D Colored Manga Panel Illustration */}
              <div className="relative h-28 w-full overflow-hidden border-b-2 border-[#0A0908]">
                <DuelMangaPanel id={study.id} />
                <div className="absolute inset-0 bg-gradient-to-t from-[#0A0908]/75 via-transparent to-transparent" />
                <span className="absolute top-2.5 left-3 px-2 py-0.5 bg-[#0A0908]/80 border border-[#F2ECE1]/20 font-mono-tech text-[9px] tracking-[0.24em] text-[#F2ECE1]">
                  {study.numeral} · {study.category.toUpperCase()}
                </span>
                <span className="absolute bottom-2 right-3 hanko-seal bg-[#0A0908]/80 font-jp text-sm px-1.5 py-0.5">
                  {study.kanji}
                </span>
              </div>

              <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                <div className="space-y-2.5">
                  <div>
                    <h2 className="font-display text-2xl font-light leading-tight group-hover:text-[#C8A86B] transition-colors">
                      {study.title}
                    </h2>
                    <p className="font-mono-tech text-[10px] tracking-[0.2em] text-[#9A938A] uppercase mt-1">
                      VS. {study.opponent} · {study.year}
                    </p>
                  </div>

                  <p className="text-xs leading-relaxed text-[#F2ECE1]/72 font-light">
                    {study.summary}
                  </p>
                </div>

                <div className="pt-4 border-t border-[#F2ECE1]/10 flex items-center justify-between font-mono-tech text-[9px] tracking-[0.24em] uppercase text-[#C8A86B]">
                  <span>{study.stance}</span>
                  <ArrowUpRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
                </div>
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Full-Bleed Case Study Dossier Drawer */}
      {selected && (
        <div
          data-no-slash="true"
          className="fixed inset-0 z-[85] bg-[#0A0908]/88 backdrop-blur-xl flex items-center justify-center p-4 sm:p-8"
          onClick={() => setSelected(null)}
        >
          <div
            className="max-w-2xl w-full border-2 border-[#F2ECE1]/20 bg-[#0D0C0B] overflow-hidden relative"
            onClick={(e) => e.stopPropagation()}
          >
            {/* 2D Colored Manga Header Plate */}
            <div className="relative h-36 w-full border-b-2 border-[#0A0908]">
              <DuelMangaPanel id={selected.id} />
              <div className="absolute inset-0 bg-gradient-to-t from-[#0D0C0B] via-[#0D0C0B]/30 to-transparent" />
              <button
                type="button"
                onClick={() => setSelected(null)}
                className="absolute top-4 right-4 p-2 bg-[#0A0908]/80 border border-[#F2ECE1]/25 hover:border-[#B82925] transition-colors"
                aria-label="Close duel dossier"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-7 sm:p-9 space-y-5">
              <div className="flex items-center gap-3">
                <span className="hanko-seal font-jp text-sm px-2 py-0.5">{selected.kanji}</span>
                <span className="font-mono-tech text-[10px] tracking-[0.28em] text-[#C8A86B] uppercase">
                  DOSSIER {selected.numeral} · {selected.year}
                </span>
              </div>

              <div>
                <h3 className="font-display text-4xl sm:text-5xl font-light">{selected.title}</h3>
                <p className="font-mono-tech text-[11px] tracking-[0.22em] text-[#B82925] uppercase mt-2">
                  OPPONENT: {selected.opponent} · STANCE: {selected.stance}
                </p>
              </div>

              <p className="text-sm leading-relaxed text-[#F2ECE1]/80">{selected.summary}</p>

              <div className="space-y-2.5 border-t border-[#F2ECE1]/12 pt-5">
                <div className="font-mono-tech text-[10px] tracking-[0.26em] text-[#C8A86B] uppercase">
                  TACTICAL BREAKDOWN
                </div>
                <ul className="space-y-2">
                  {selected.tactics.map((t, i) => (
                    <li key={i} className="text-xs sm:text-sm text-[#F2ECE1]/78 flex items-start gap-3">
                      <span className="font-mono-tech text-[#B82925] text-[10px] mt-0.5">
                        0{i + 1}
                      </span>
                      <span>{t}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <blockquote className="border-l-2 border-[#B82925] pl-4 font-display italic text-xl text-[#C8A86B]">
                “{selected.quote}”
              </blockquote>
            </div>
          </div>
        </div>
      )}
    </main>
  )
}
