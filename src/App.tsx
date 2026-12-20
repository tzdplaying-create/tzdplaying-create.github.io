import { useCallback, useEffect, useRef, useState } from 'react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import Lenis from 'lenis'
import { ArtCursor } from './components/ArtCursor'
import { IntroCurtain } from './components/IntroCurtain'
import { Navbar } from './components/Navbar'
import { Hero } from './components/Hero'
import { EditorialMarquee } from './components/EditorialMarquee'
import { WorkflowShowcase } from './components/WorkflowShowcase'
import { BuiltTools } from './components/BuiltTools'
import { ThinkingSection } from './components/ThinkingSection'
import { ServicesSection } from './components/ServicesSection'
import { ContactSection } from './components/ContactSection'

gsap.registerPlugin(ScrollTrigger)

export function App() {
  const [heroReady, setHeroReady] = useState(false)
  const progressRef = useRef<HTMLDivElement>(null)
  const mainRef = useRef<HTMLElement>(null)

  const handleRevealStart = useCallback(() => {
    setHeroReady(true)
  }, [])

  // Liquid gallery smooth scrolling (Lenis synced to GSAP ticker)
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    const lenis = new Lenis({
      duration: 1.15,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
    })

    lenis.on('scroll', ScrollTrigger.update)

    const update = (time: number) => {
      lenis.raf(time * 1000)
    }

    gsap.ticker.add(update)
    gsap.ticker.lagSmoothing(0)

    // Smooth anchor links through Lenis
    const onClickAnchor = (e: MouseEvent) => {
      const target = (e.target as HTMLElement | null)?.closest<HTMLAnchorElement>('a[href^="#"]')
      if (!target) return
      const href = target.getAttribute('href')
      if (!href || href === '#') return
      const el = document.querySelector<HTMLElement>(href)
      if (!el) return
      e.preventDefault()
      lenis.scrollTo(el, { offset: -20 })
    }

    document.addEventListener('click', onClickAnchor)

    return () => {
      document.removeEventListener('click', onClickAnchor)
      gsap.ticker.remove(update)
      lenis.destroy()
    }
  }, [])

  // Scroll progress hairline
  useEffect(() => {
    const onScroll = () => {
      const fill = progressRef.current
      if (!fill) return
      const doc = document.documentElement
      const max = doc.scrollHeight - window.innerHeight
      const ratio = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0
      fill.style.transform = `scaleX(${ratio})`
    }

    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  // Editorial scroll choreography
  useEffect(() => {
    if (!heroReady) return
    const root = mainRef.current
    if (!root) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    const ctx = gsap.context(() => {
      const targets = gsap.utils.toArray<HTMLElement>('[data-reveal]')
      targets.forEach((el) => {
        gsap.fromTo(
          el,
          { y: 32, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.92,
            ease: 'expo.out',
            clearProps: 'transform,opacity',
            scrollTrigger: {
              trigger: el,
              start: 'top 88%',
              once: true,
            },
          },
        )
      })
    }, root)

    return () => ctx.revert()
  }, [heroReady])

  return (
    <>
      <div className="paper-grain" aria-hidden="true" />
      <ArtCursor />

      <div className="scroll-progress" aria-hidden="true">
        <div className="scroll-progress__fill" ref={progressRef} />
      </div>

      <IntroCurtain onRevealStart={handleRevealStart} />
      <Navbar />

      <main ref={mainRef}>
        <Hero ready={heroReady} />
        <EditorialMarquee />
        <WorkflowShowcase />
        <BuiltTools />
        <ThinkingSection />
        <ServicesSection />
        <ContactSection />
      </main>
    </>
  )
}

export default App
