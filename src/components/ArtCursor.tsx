import { useEffect, useRef } from 'react'

export function ArtCursor() {
  const dotRef = useRef<HTMLDivElement>(null)
  const ringRef = useRef<HTMLDivElement>(null)
  const labelRef = useRef<HTMLSpanElement>(null)

  useEffect(() => {
    if (window.matchMedia('(hover: none), (pointer: coarse)').matches) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    const dot = dotRef.current
    const ring = ringRef.current
    const label = labelRef.current
    if (!dot || !ring || !label) return

    let mx = window.innerWidth / 2
    let my = window.innerHeight / 2
    let rx = mx
    let ry = my
    let visible = false
    let rafId = 0

    const onMove = (e: MouseEvent) => {
      mx = e.clientX
      my = e.clientY
      if (!visible) {
        visible = true
        dot.style.opacity = '1'
        ring.style.opacity = '1'
      }

      const target = e.target as HTMLElement | null
      const labeled = target?.closest<HTMLElement>('[data-cursor]')
      const interactive = target?.closest<HTMLElement>('a, button')

      if (labeled?.dataset.cursor) {
        label.textContent = labeled.dataset.cursor
        ring.classList.add('is-expanded')
        ring.classList.remove('is-hover')
      } else if (interactive) {
        label.textContent = ''
        ring.classList.remove('is-expanded')
        ring.classList.add('is-hover')
      } else {
        label.textContent = ''
        ring.classList.remove('is-expanded', 'is-hover')
      }
    }

    const onLeave = () => {
      visible = false
      dot.style.opacity = '0'
      ring.style.opacity = '0'
    }

    const tick = () => {
      rx += (mx - rx) * 0.16
      ry += (my - ry) * 0.16
      dot.style.transform = `translate3d(${mx}px, ${my}px, 0)`
      ring.style.transform = `translate3d(${rx}px, ${ry}px, 0)`
      rafId = window.requestAnimationFrame(tick)
    }

    window.addEventListener('mousemove', onMove, { passive: true })
    document.addEventListener('mouseleave', onLeave)
    rafId = window.requestAnimationFrame(tick)

    return () => {
      window.removeEventListener('mousemove', onMove)
      document.removeEventListener('mouseleave', onLeave)
      window.cancelAnimationFrame(rafId)
    }
  }, [])

  return (
    <>
      <div className="art-cursor-dot" ref={dotRef} aria-hidden="true" />
      <div className="art-cursor-ring" ref={ringRef} aria-hidden="true">
        <span className="art-cursor-ring__label" ref={labelRef} />
      </div>
    </>
  )
}
