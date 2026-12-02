import { useEffect, useState } from 'react'
import { Crosshair, RotateCcw, Sliders } from 'lucide-react'
import { KATANA_ANATOMY } from '../data/story'
import {
  experienceState,
  setCursorHint,
  setKatanaPart,
  setManualDraw,
  subscribeExperience,
  type KatanaPart,
  type RouteId,
} from '../state/experienceStore'
import { samuraiAudio } from '../audio/samuraiAudio'

interface BladeForgePageProps {
  onNavigate: (route: RouteId) => void
}

const METALLURGY_SPECS = [
  { label: 'ALLOY', value: 'Aogami Blue Damascus Steel' },
  { label: 'FOLDING', value: '1,024 Acid-Etched Layers' },
  { label: 'EDGE HARDNESS', value: '62 HRC Differential Quench' },
  { label: 'CURVATURE', value: '1.8 cm Sori · Shinogi-zukuri' },
]

export function BladeForgePage({ onNavigate }: BladeForgePageProps) {
  const [draw, setDraw] = useState(experienceState.manualDraw ?? 0.72)
  const [activePart, setActivePart] = useState<KatanaPart>(experienceState.katanaPart)

  useEffect(() => {
    return subscribeExperience(() => {
      setActivePart(experienceState.katanaPart)
      if (experienceState.manualDraw !== null) {
        setDraw(experienceState.manualDraw)
      }
    })
  }, [])

  const handleSlider = (val: number) => {
    setDraw(val)
    setManualDraw(val)
  }

  return (
    <main className="relative z-10 min-h-screen pt-28 pb-24 px-6 sm:px-14 lg:px-24 text-[#0A0908]">
      <div className="max-w-6xl mx-auto grid lg:grid-cols-12 gap-10 items-start">
        {/* Left: Metallurgy Specs & Live Iaidō Draw Controller */}
        <div className="lg:col-span-5 space-y-6">
          <div>
            <p className="font-mono-tech text-[10px] tracking-[0.32em] text-[#B82925] uppercase font-medium">
              ARCHIVE 03 · 3D BLADE STUDIO
            </p>
            <h1 className="font-display text-5xl sm:text-7xl font-normal leading-[0.92] tracking-tight mt-2">
              BLUE DAMASCUS
              <span className="block italic text-[#1E3A5F]">FORGE</span>
            </h1>
            <p className="mt-4 text-sm leading-relaxed text-[#0A0908]/75">
              Inspect the 6-facet <em>shinogi-zukuri</em> blade forged in heat-blued &amp; acid-etched
              Damascus steel. Drag the Iaidō slider below to draw the curved <em>saya</em> smoothly along
              the exact circular <em>sori</em> arc.
            </p>
          </div>

          {/* Interactive Iaidō Unsheathe Slider */}
          <div
            data-no-slash="true"
            className="border border-[#0A0908]/20 bg-[#F2ECE1]/85 backdrop-blur-md p-6 space-y-4"
          >
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-2 font-mono-tech text-[10px] tracking-[0.26em] uppercase text-[#0A0908]">
                <Sliders className="w-3.5 h-3.5 text-[#B82925]" />
                IAIDŌ CURVED DRAW
              </span>
              <span className="font-mono-tech text-xs font-semibold tabular-nums text-[#B82925]">
                {Math.round(draw * 100)}%
              </span>
            </div>

            <input
              type="range"
              min={0}
              max={1}
              step={0.005}
              value={draw}
              onChange={(e) => handleSlider(parseFloat(e.target.value))}
              className="w-full accent-[#B82925] cursor-pointer"
              aria-label="Control Katana Unsheathing Progress"
            />

            <div className="flex items-center justify-between gap-2 pt-1">
              {[
                { label: 'SHEATHED', val: 0 },
                { label: 'HALF DRAW', val: 0.48 },
                { label: 'FULL BLADE', val: 1 },
              ].map((preset) => (
                <button
                  key={preset.label}
                  type="button"
                  onClick={() => {
                    handleSlider(preset.val)
                    samuraiAudio.playSlash()
                  }}
                  onMouseEnter={() => setCursorHint(preset.label, true)}
                  onMouseLeave={() => setCursorHint('', false)}
                  className="flex-1 py-1.5 border border-[#0A0908]/20 hover:border-[#B82925] font-mono-tech text-[9px] tracking-[0.2em] uppercase transition-colors"
                >
                  {preset.label}
                </button>
              ))}
            </div>
          </div>

          {/* Metallurgy Spec Grid */}
          <div className="grid grid-cols-2 gap-2.5">
            {METALLURGY_SPECS.map((spec) => (
              <div
                key={spec.label}
                className="border border-[#0A0908]/16 bg-[#F2ECE1]/75 backdrop-blur-sm p-3.5"
              >
                <div className="font-mono-tech text-[9px] tracking-[0.22em] text-[#5A544C] uppercase">
                  {spec.label}
                </div>
                <div className="font-display text-base font-medium mt-1 text-[#0A0908]">
                  {spec.value}
                </div>
              </div>
            ))}
          </div>

          <div data-no-slash="true" className="flex flex-wrap gap-3">
            {activePart && (
              <button
                type="button"
                onClick={() => setKatanaPart(null)}
                className="inline-flex items-center gap-2 px-4 py-2 border border-[#0A0908]/35 hover:border-[#B82925] font-mono-tech text-[10px] tracking-[0.22em] uppercase"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                RESET CAMERA
              </button>
            )}
            <button
              type="button"
              onClick={() => onNavigate('duels')}
              className="px-4 py-2 border border-[#0A0908] bg-[#0A0908] text-[#F2ECE1] hover:bg-[#B82925] hover:border-[#B82925] font-mono-tech text-[10px] tracking-[0.22em] uppercase transition-colors"
            >
              NEXT: DUELS GALLERY →
            </button>
          </div>
        </div>

        {/* Center space for the 3D Blue Damascus Katana */}
        <div className="hidden lg:block lg:col-span-2" />

        {/* Right: 3D Camera Anatomy Callouts */}
        <div data-no-slash="true" className="lg:col-span-5 space-y-3">
          <div className="flex items-center justify-between mb-1">
            <span className="font-mono-tech text-[10px] tracking-[0.28em] uppercase text-[#5A544C]">
              SELECT PART TO FLY 3D CAMERA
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
                  if (next && draw < 0.7) handleSlider(1)
                  samuraiAudio.playChime(idx + 1)
                }}
                onMouseEnter={() => setCursorHint('ZOOM', true)}
                onMouseLeave={() => setCursorHint('', false)}
                className={`w-full text-left p-5 border backdrop-blur-sm transition-all duration-300 ${
                  isSelected
                    ? 'border-[#B82925] bg-[#0A0908] text-[#F2ECE1]'
                    : 'border-[#0A0908]/18 bg-[#F2ECE1]/80 hover:border-[#0A0908]/60 text-[#0A0908]'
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
                  className={`mt-2 text-xs leading-relaxed ${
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
    </main>
  )
}
