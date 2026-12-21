import { useEffect, useRef, useState } from 'react'

/** Tracks whether an element is near the viewport so offscreen animations can pause. */
export function useInView<T extends Element>(rootMargin = '120px') {
  const ref = useRef<T>(null)
  const [inView, setInView] = useState(true)

  useEffect(() => {
    const el = ref.current
    if (!el || typeof IntersectionObserver === 'undefined') return
    const io = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting), { rootMargin })
    io.observe(el)
    return () => io.disconnect()
  }, [rootMargin])

  return [ref, inView] as const
}
