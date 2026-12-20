import { useEffect, useRef } from 'react'

/**
 * Whisper-quiet organic architectural silk contour lines rendered on HTML5 canvas.
 * Gently drifts and yields like fine ink on linen paper in response to pointer motion.
 */
export function SilkFieldCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches

    let width = 0
    let height = 0
    let dpr = Math.min(window.devicePixelRatio || 1, 2)
    let rafId = 0

    const pointer = { x: 0.65, y: 0.4, tx: 0.65, ty: 0.4 }

    const resize = () => {
      const rect = canvas.getBoundingClientRect()
      width = rect.width
      height = rect.height
      dpr = Math.min(window.devicePixelRatio || 1, 2)
      canvas.width = Math.max(1, Math.floor(width * dpr))
      canvas.height = Math.max(1, Math.floor(height * dpr))
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    }

    const onPointerMove = (e: MouseEvent) => {
      const rect = canvas.getBoundingClientRect()
      if (rect.width <= 0 || rect.height <= 0) return
      pointer.tx = Math.min(1, Math.max(0, (e.clientX - rect.left) / rect.width))
      pointer.ty = Math.min(1, Math.max(0, (e.clientY - rect.top) / rect.height))
    }

    resize()
    window.addEventListener('resize', resize)
    window.addEventListener('mousemove', onPointerMove, { passive: true })

    const LINE_COUNT = 9

    const draw = (timeMs: number) => {
      const t = reduced ? 0 : timeMs * 0.00038
      pointer.x += (pointer.tx - pointer.x) * 0.04
      pointer.y += (pointer.ty - pointer.y) * 0.04

      ctx.clearRect(0, 0, width, height)

      const mx = pointer.x * width
      const my = pointer.y * height

      for (let i = 0; i < LINE_COUNT; i++) {
        const norm = i / (LINE_COUNT - 1)
        const baseY = height * (0.14 + norm * 0.72)
        const isAccent = i === 3 || i === 5

        ctx.beginPath()
        ctx.strokeStyle = isAccent
          ? `rgba(27, 54, 152, ${0.075 + norm * 0.03})`
          : `rgba(20, 20, 19, ${0.045 + (1 - Math.abs(norm - 0.5)) * 0.03})`
        ctx.lineWidth = isAccent ? 1.1 : 0.85

        const steps = 44
        for (let s = 0; s <= steps; s++) {
          const u = s / steps
          const x = u * width

          const wave1 = Math.sin(u * 3.8 + t * (1.1 + norm * 0.35) + i * 0.65) * 26
          const wave2 = Math.cos(u * 2.1 - t * 0.8 + i * 0.9) * 18

          // Subtle organic silk bend around cursor
          const dx = x - mx
          const dy = baseY - my
          const dist = Math.sqrt(dx * dx + dy * dy)
          const influence = Math.exp(-(dist * dist) / (2 * 240 * 240))
          const push = (dy >= 0 ? 1 : -1) * influence * 34

          const y = baseY + wave1 + wave2 + push

          if (s === 0) ctx.moveTo(x, y)
          else ctx.lineTo(x, y)
        }
        ctx.stroke()
      }

      if (!reduced) {
        rafId = window.requestAnimationFrame(draw)
      }
    }

    rafId = window.requestAnimationFrame(draw)

    return () => {
      window.removeEventListener('resize', resize)
      window.removeEventListener('mousemove', onPointerMove)
      window.cancelAnimationFrame(rafId)
    }
  }, [])

  return <canvas ref={canvasRef} className="hero__silk-canvas" aria-hidden="true" />
}
