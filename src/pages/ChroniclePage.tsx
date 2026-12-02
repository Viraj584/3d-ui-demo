import { useState } from 'react'
import { ArrowLeft, ArrowRight, MapPin, Sword } from 'lucide-react'
import { CHRONICLE_ENTRIES } from '../data/subpages'
import { setCursorHint, setRingElement, type RouteId } from '../state/experienceStore'
import { samuraiAudio } from '../audio/samuraiAudio'

interface ChroniclePageProps {
  onNavigate: (route: RouteId) => void
}

export function ChroniclePage({ onNavigate }: ChroniclePageProps) {
  const [activeIdx, setActiveIdx] = useState(0)
  const current = CHRONICLE_ENTRIES[activeIdx]

  const selectEntry = (idx: number) => {
    setActiveIdx(idx)
    setRingElement(CHRONICLE_ENTRIES[idx].ring)
    samuraiAudio.playChime(idx)
  }

  return (
    <main className="relative z-10 min-h-screen pt-28 pb-24 px-6 sm:px-14 lg:px-24 text-[#F2ECE1]">
      <div className="max-w-6xl mx-auto space-y-12">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-[#F2ECE1]/12 pb-8">
          <div>
            <p className="font-mono-tech text-[10px] tracking-[0.32em] text-[#B82925] uppercase">
              ARCHIVE 02 · HISTORICAL TIMELINE
            </p>
            <h1 className="font-display text-5xl sm:text-7xl font-light tracking-tight mt-2">
              THE <span className="italic text-[#C8A86B]">CHRONICLE</span>
            </h1>
          </div>
          <p className="text-xs sm:text-sm text-[#F2ECE1]/68 max-w-md leading-relaxed">
            Forty-five years from the mud of Sekigahara to the silence of Reigandō Cave.
            Select any milestone to shift the 3D atmosphere and inspect Musashi’s evolution.
          </p>
        </div>

        {/* Interactive Year Selector Rail */}
        <div data-no-slash="true" className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
          {CHRONICLE_ENTRIES.map((entry, idx) => {
            const active = idx === activeIdx
            return (
              <button
                key={entry.id}
                type="button"
                onClick={() => selectEntry(idx)}
                onMouseEnter={() => setCursorHint(entry.year, true)}
                onMouseLeave={() => setCursorHint('', false)}
                className={`p-4 text-left border backdrop-blur-md transition-all duration-300 ${
                  active
                    ? 'border-[#B82925] bg-[#B82925]/15 text-[#F2ECE1]'
                    : 'border-[#F2ECE1]/14 bg-[#0A0908]/55 hover:border-[#F2ECE1]/40 text-[#F2ECE1]/65'
                }`}
              >
                <div className="flex items-baseline justify-between">
                  <span className="font-display text-2xl sm:text-3xl font-light">{entry.year}</span>
                  <span className="font-jp text-sm opacity-75">{entry.kanji}</span>
                </div>
                <div className="font-mono-tech text-[9px] tracking-[0.2em] uppercase mt-2 truncate text-[#C8A86B]">
                  {entry.location}
                </div>
              </button>
            )
          })}
        </div>

        {/* Active Milestone Dossier (Left-weighted so 3D Blue Damascus Katana breathes on right) */}
        <div className="grid lg:grid-cols-12 gap-8 items-start">
          <div
            data-no-slash="true"
            className="lg:col-span-7 border border-[#F2ECE1]/14 bg-[#0A0908]/72 backdrop-blur-md p-7 sm:p-10 space-y-6"
          >
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <span className="hanko-seal font-jp text-xs px-2 py-0.5">{current.kanji}</span>
                <span className="font-mono-tech text-[10px] tracking-[0.28em] text-[#C8A86B] uppercase">
                  {current.era} · {current.year} CE
                </span>
              </div>
              <span className="inline-flex items-center gap-1.5 font-mono-tech text-[10px] tracking-[0.2em] text-[#9A938A]">
                <MapPin className="w-3 h-3 text-[#B82925]" />
                {current.coords}
              </span>
            </div>

            <h2 className="font-display text-4xl sm:text-5xl font-light leading-tight">
              {current.title}
            </h2>

            <p className="text-sm sm:text-base leading-relaxed text-[#F2ECE1]/80 font-light">
              {current.summary}
            </p>

            <blockquote className="border-l-2 border-[#B82925] pl-5 py-1 font-display italic text-xl sm:text-2xl text-[#C8A86B]">
              “{current.insight}”
            </blockquote>

            <div className="pt-4 border-t border-[#F2ECE1]/10 flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-2 font-mono-tech text-[10px] tracking-[0.2em] uppercase text-[#9A938A]">
                <Sword className="w-3.5 h-3.5 text-[#B82925]" />
                <span>ARMAMENT: {current.weapon}</span>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() =>
                    selectEntry((activeIdx - 1 + CHRONICLE_ENTRIES.length) % CHRONICLE_ENTRIES.length)
                  }
                  onMouseEnter={() => setCursorHint('PREV', true)}
                  onMouseLeave={() => setCursorHint('', false)}
                  className="p-2.5 border border-[#F2ECE1]/20 hover:border-[#B82925] transition-colors"
                  aria-label="Previous milestone"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => selectEntry((activeIdx + 1) % CHRONICLE_ENTRIES.length)}
                  onMouseEnter={() => setCursorHint('NEXT', true)}
                  onMouseLeave={() => setCursorHint('', false)}
                  className="p-2.5 border border-[#F2ECE1]/20 hover:border-[#B82925] transition-colors"
                  aria-label="Next milestone"
                >
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>

          <div className="lg:col-span-5 flex flex-col justify-end lg:min-h-[420px]">
            <div
              data-no-slash="true"
              className="mt-auto border border-[#F2ECE1]/12 bg-[#0A0908]/55 backdrop-blur-sm p-5 flex items-center justify-between"
            >
              <div>
                <div className="font-mono-tech text-[9px] tracking-[0.24em] text-[#9A938A] uppercase">
                  NEXT ARCHIVE
                </div>
                <div className="font-display text-2xl mt-0.5">Blue Damascus Blade Forge</div>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('forge')}
                onMouseEnter={() => setCursorHint('ENTER', true)}
                onMouseLeave={() => setCursorHint('', false)}
                className="px-4 py-2 border border-[#B82925] bg-[#B82925]/15 hover:bg-[#B82925] font-mono-tech text-[10px] tracking-[0.22em] uppercase transition-colors"
              >
                OPEN STUDIO
              </button>
            </div>
          </div>
        </div>
      </div>
    </main>
  )
}
