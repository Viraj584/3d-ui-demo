import { useEffect, useState } from 'react'

interface PageTransitionProps {
  active: boolean
  label: string
  kanji: string
}

/**
 * Lusion-inspired diagonal katana-cut ink curtain between sub-pages.
 */
export function PageTransition({ active, label, kanji }: PageTransitionProps) {
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    if (active) {
      setVisible(true)
    } else {
      const t = setTimeout(() => setVisible(false), 520)
      return () => clearTimeout(t)
    }
  }, [active])

  if (!visible) return null

  return (
    <div
      className={`fixed inset-0 z-[95] pointer-events-none flex items-center justify-center overflow-hidden transition-opacity duration-300 ${
        active ? 'opacity-100' : 'opacity-0'
      }`}
      aria-hidden
    >
      {/* Top diagonal ink shutter */}
      <div
        className="absolute inset-0 bg-[#0A0908] transition-transform duration-500 ease-[cubic-bezier(0.77,0,0.175,1)]"
        style={{
          clipPath: 'polygon(0 0, 100% 0, 100% 44%, 0 64%)',
          transform: active ? 'translate3d(0, 0, 0)' : 'translate3d(0, -105%, 0)',
        }}
      />
      {/* Bottom diagonal ink shutter */}
      <div
        className="absolute inset-0 bg-[#0A0908] transition-transform duration-500 ease-[cubic-bezier(0.77,0,0.175,1)]"
        style={{
          clipPath: 'polygon(0 63.8%, 100% 43.8%, 100% 100%, 0 100%)',
          transform: active ? 'translate3d(0, 0, 0)' : 'translate3d(0, 105%, 0)',
        }}
      />
      {/* Vermilion slash seam */}
      <div
        className="absolute left-[-10%] top-[54%] w-[120%] h-[1.5px] transition-opacity duration-300"
        style={{
          transform: 'rotate(-10.5deg)',
          background:
            'linear-gradient(90deg, transparent, #F2ECE1 30%, #B82925 65%, transparent)',
          opacity: active ? 0.9 : 0,
        }}
      />
      {/* Center route calligraphy */}
      <div
        className={`relative z-10 flex flex-col items-center gap-2 transition-all duration-300 ${
          active ? 'opacity-100 scale-100' : 'opacity-0 scale-95'
        }`}
      >
        <span className="font-jp text-3xl sm:text-4xl text-[#F2ECE1] tracking-[0.35em]">
          {kanji}
        </span>
        <span className="font-mono-tech text-[10px] tracking-[0.35em] text-[#C8A86B] uppercase">
          {label}
        </span>
      </div>
    </div>
  )
}
