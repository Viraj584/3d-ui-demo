import { useEffect, useRef } from 'react'
import { experienceState } from '../state/experienceStore'

/**
 * Lusion-inspired dual-layer magnetic ink reticle cursor.
 */
export function CustomCursor() {
  const dotRef = useRef<HTMLDivElement>(null)
  const ringRef = useRef<HTMLDivElement>(null)
  const labelRef = useRef<HTMLSpanElement>(null)

  useEffect(() => {
    if (window.matchMedia('(pointer: coarse)').matches) return

    let mx = window.innerWidth / 2
    let my = window.innerHeight / 2
    let rx = mx
    let ry = my
    let rafId = 0

    const onMove = (e: PointerEvent) => {
      const dx = e.clientX - mx
      const dy = e.clientY - my
      mx = e.clientX
      my = e.clientY
      experienceState.pointerX = (mx / window.innerWidth) * 2 - 1
      experienceState.pointerY = -(my / window.innerHeight) * 2 + 1
      experienceState.pointerSpeed = Math.min(1, Math.hypot(dx, dy) / 40)
    }

    const tick = () => {
      rx += (mx - rx) * 0.16
      ry += (my - ry) * 0.16

      const isLight = experienceState.lightMix > 0.5
      const active = experienceState.cursorActive
      const label = experienceState.cursorLabel

      if (dotRef.current) {
        dotRef.current.style.transform = `translate3d(${mx - 3}px, ${my - 3}px, 0)`
        dotRef.current.style.backgroundColor = active
          ? '#B82925'
          : isLight
            ? '#0A0908'
            : '#F2ECE1'
      }

      if (ringRef.current) {
        const size = active ? 54 : 34
        const rot = active ? 45 : 0
        ringRef.current.style.width = `${size}px`
        ringRef.current.style.height = `${size}px`
        ringRef.current.style.transform = `translate3d(${rx - size / 2}px, ${ry - size / 2}px, 0) rotate(${rot}deg)`
        ringRef.current.style.borderColor = active
          ? '#B82925'
          : isLight
            ? 'rgba(10, 9, 8, 0.45)'
            : 'rgba(242, 236, 225, 0.42)'
      }

      if (labelRef.current) {
        labelRef.current.textContent = label
        labelRef.current.style.transform = `translate3d(${rx + 26}px, ${ry - 8}px, 0)`
        labelRef.current.style.opacity = label ? '1' : '0'
        labelRef.current.style.color = isLight ? '#0A0908' : '#F2ECE1'
      }

      rafId = requestAnimationFrame(tick)
    }

    window.addEventListener('pointermove', onMove, { passive: true })
    rafId = requestAnimationFrame(tick)

    return () => {
      window.removeEventListener('pointermove', onMove)
      cancelAnimationFrame(rafId)
    }
  }, [])

  return (
    <div className="fixed inset-0 z-[90] pointer-events-none hidden md:block" aria-hidden>
      <div
        ref={dotRef}
        className="fixed top-0 left-0 w-1.5 h-1.5 rounded-full will-change-transform transition-colors duration-200"
      />
      <div
        ref={ringRef}
        className="fixed top-0 left-0 border will-change-transform transition-[width,height,border-color] duration-200"
      />
      <span
        ref={labelRef}
        className="fixed top-0 left-0 font-mono-tech text-[9px] tracking-[0.25em] uppercase will-change-transform transition-opacity duration-200"
      />
    </div>
  )
}
