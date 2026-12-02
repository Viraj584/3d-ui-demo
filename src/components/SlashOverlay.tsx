import { useEffect, useRef } from 'react'
import { experienceState, triggerSlash } from '../state/experienceStore'
import { samuraiAudio } from '../audio/samuraiAudio'

interface SlashStroke {
  x1: number
  y1: number
  x2: number
  y2: number
  life: number
  maxLife: number
  isLight: boolean
  droplets: Array<{ x: number; y: number; vx: number; vy: number; r: number }>
}

/**
 * Interactive Katana Slash Canvas Overlay.
 * Click or fast-drag anywhere outside buttons/controls to unleash a sumi-e & vermilion slash,
 * triggering 3D camera recoil, particle shockwave, and procedural steel SFX.
 */
export function SlashOverlay() {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const strokes: SlashStroke[] = []
    let rafId = 0
    let dragStart: { x: number; y: number; t: number } | null = null

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      canvas.width = window.innerWidth * dpr
      canvas.height = window.innerHeight * dpr
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    }
    resize()
    window.addEventListener('resize', resize)

    const spawnSlash = (x1: number, y1: number, x2: number, y2: number) => {
      const angle = Math.atan2(y2 - y1, x2 - x1)
      const droplets = Array.from({ length: 18 }, () => {
        const t = Math.random()
        const px = x1 + (x2 - x1) * t
        const py = y1 + (y2 - y1) * t
        const spread = (Math.random() - 0.5) * 1.4
        const speed = 2.5 + Math.random() * 8.5
        return {
          x: px,
          y: py,
          vx: Math.cos(angle + spread) * speed,
          vy: Math.sin(angle + spread) * speed,
          r: 1.2 + Math.random() * 3.4,
        }
      })

      strokes.push({
        x1,
        y1,
        x2,
        y2,
        life: 1,
        maxLife: 1,
        isLight: experienceState.lightMix > 0.5,
        droplets,
      })

      triggerSlash(angle)
      samuraiAudio.playSlash()
    }

    const isInteractiveTarget = (target: EventTarget | null): boolean => {
      if (!(target instanceof HTMLElement)) return false
      return Boolean(target.closest('button, a, input, textarea, [data-no-slash="true"]'))
    }

    const onPointerDown = (e: PointerEvent) => {
      if (experienceState.freeOrbit || isInteractiveTarget(e.target)) return
      dragStart = { x: e.clientX, y: e.clientY, t: performance.now() }
    }

    const onPointerUp = (e: PointerEvent) => {
      if (!dragStart || experienceState.freeOrbit) return
      const dx = e.clientX - dragStart.x
      const dy = e.clientY - dragStart.y
      const dist = Math.hypot(dx, dy)

      if (dist > 48) {
        // Directional drag slash
        spawnSlash(dragStart.x, dragStart.y, e.clientX, e.clientY)
      } else if (!isInteractiveTarget(e.target)) {
        // Quick click creates a crisp diagonal katana arc centered on pointer
        const angle = -0.45 + (Math.random() - 0.5) * 0.5
        const len = 180 + Math.random() * 140
        spawnSlash(
          e.clientX - Math.cos(angle) * len,
          e.clientY - Math.sin(angle) * len,
          e.clientX + Math.cos(angle) * len,
          e.clientY + Math.sin(angle) * len
        )
      }
      dragStart = null
    }

    const render = () => {
      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight)

      for (let i = strokes.length - 1; i >= 0; i--) {
        const s = strokes[i]
        s.life -= 0.038
        if (s.life <= 0) {
          strokes.splice(i, 1)
          continue
        }

        const alpha = Math.pow(s.life, 1.4)

        // Outer vermilion ink glow
        ctx.save()
        ctx.beginPath()
        ctx.moveTo(s.x1, s.y1)
        const mx = (s.x1 + s.x2) * 0.5 + (s.y2 - s.y1) * 0.06
        const my = (s.y1 + s.y2) * 0.5 - (s.x2 - s.x1) * 0.06
        ctx.quadraticCurveTo(mx, my, s.x2, s.y2)
        ctx.strokeStyle = `rgba(184, 41, 37, ${alpha * 0.85})`
        ctx.lineWidth = 6.5 * alpha
        ctx.lineCap = 'round'
        ctx.shadowColor = '#B82925'
        ctx.shadowBlur = 18
        ctx.stroke()

        // Inner razor steel flash
        ctx.beginPath()
        ctx.moveTo(s.x1, s.y1)
        ctx.quadraticCurveTo(mx, my, s.x2, s.y2)
        ctx.strokeStyle = s.isLight
          ? `rgba(10, 9, 8, ${alpha})`
          : `rgba(242, 236, 225, ${alpha})`
        ctx.lineWidth = 2.0 * alpha
        ctx.shadowBlur = 6
        ctx.stroke()
        ctx.restore()

        // Ink splatter droplets
        for (const d of s.droplets) {
          d.x += d.vx
          d.y += d.vy
          d.vx *= 0.94
          d.vy *= 0.94
          ctx.beginPath()
          ctx.arc(d.x, d.y, d.r * alpha, 0, Math.PI * 2)
          ctx.fillStyle =
            d.r > 2.8
              ? `rgba(184, 41, 37, ${alpha * 0.85})`
              : s.isLight
                ? `rgba(10, 9, 8, ${alpha * 0.75})`
                : `rgba(242, 236, 225, ${alpha * 0.75})`
          ctx.fill()
        }
      }

      rafId = requestAnimationFrame(render)
    }

    window.addEventListener('pointerdown', onPointerDown)
    window.addEventListener('pointerup', onPointerUp)
    rafId = requestAnimationFrame(render)

    return () => {
      window.removeEventListener('resize', resize)
      window.removeEventListener('pointerdown', onPointerDown)
      window.removeEventListener('pointerup', onPointerUp)
      cancelAnimationFrame(rafId)
    }
  }, [])

  return (
    <canvas
      ref={canvasRef}
      className="fixed inset-0 z-40 pointer-events-none"
      aria-hidden
    />
  )
}
