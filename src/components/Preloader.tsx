import { useEffect, useState } from 'react'
import { gsap } from 'gsap'

interface PreloaderProps {
  onComplete: () => void
}

export function Preloader({ onComplete }: PreloaderProps) {
  const [progress, setProgress] = useState(0)
  const [splitting, setSplitting] = useState(false)
  const [done, setDone] = useState(false)

  useEffect(() => {
    const obj = { val: 0 }
    const tween = gsap.to(obj, {
      val: 100,
      duration: 1.55,
      ease: 'power2.inOut',
      onUpdate: () => setProgress(Math.round(obj.val)),
      onComplete: () => {
        setSplitting(true)
        setTimeout(() => {
          setDone(true)
          onComplete()
        }, 920)
      },
    })
    return () => {
      tween.kill()
    }
  }, [onComplete])

  if (done) return null

  return (
    <div
      className="fixed inset-0 z-[100] pointer-events-auto overflow-hidden select-none"
      aria-label="Loading Vagabond Experience"
    >
      {/* Upper diagonal curtain half */}
      <div
        className="absolute inset-0 bg-[#0A0908] transition-transform duration-[880ms] ease-[cubic-bezier(0.77,0,0.175,1)]"
        style={{
          clipPath: 'polygon(0 0, 100% 0, 100% 38%, 0 68%)',
          transform: splitting ? 'translate3d(-14%, -105%, 0)' : 'translate3d(0, 0, 0)',
        }}
      />

      {/* Lower diagonal curtain half */}
      <div
        className="absolute inset-0 bg-[#0A0908] transition-transform duration-[880ms] ease-[cubic-bezier(0.77,0,0.175,1)]"
        style={{
          clipPath: 'polygon(0 67.8%, 100% 37.8%, 100% 100%, 0 100%)',
          transform: splitting ? 'translate3d(14%, 105%, 0)' : 'translate3d(0, 0, 0)',
        }}
      />

      {/* Katana slash flash line along the split seam */}
      <div
        className="absolute left-[-10%] top-[53%] w-[120%] h-[2px] origin-center transition-all duration-500"
        style={{
          transform: `rotate(-16.5deg) scaleX(${splitting ? 1 : 0})`,
          background:
            'linear-gradient(90deg, transparent, #F2ECE1 30%, #B82925 65%, transparent)',
          opacity: splitting ? 1 : 0,
          boxShadow: '0 0 24px rgba(184, 41, 37, 0.9)',
        }}
      />

      {/* Center calligraphy & numeric telemetry */}
      <div
        className={`absolute inset-0 flex flex-col items-center justify-center transition-opacity duration-300 ${
          splitting ? 'opacity-0' : 'opacity-100'
        }`}
      >
        <div className="flex items-center gap-6">
          <span className="font-jp writing-vertical text-2xl sm:text-3xl tracking-[0.45em] text-[#F2ECE1]/85">
            宮本武蔵
          </span>
          <div className="h-28 w-[1px] bg-[#F2ECE1]/15 relative overflow-hidden">
            <div
              className="absolute bottom-0 left-0 right-0 bg-[#B82925] transition-all duration-100"
              style={{ height: `${progress}%` }}
            />
          </div>
          <div className="flex flex-col items-start">
            <span className="font-mono-tech text-[10px] tracking-[0.35em] text-[#C8A86B] uppercase">
              INK · STEEL · VOID
            </span>
            <span className="font-display text-6xl sm:text-7xl font-light tracking-tight text-[#F2ECE1] tabular-nums mt-1">
              {String(progress).padStart(2, '0')}
            </span>
            <span className="font-mono-tech text-[10px] tracking-[0.28em] text-[#7A746C] mt-1">
              FORGING REAL-TIME WEBGL
            </span>
          </div>
        </div>
      </div>
    </div>
  )
}
