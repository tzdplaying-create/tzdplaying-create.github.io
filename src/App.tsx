import { useEffect, useRef } from 'react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import Lenis from 'lenis'
import { Navbar } from './components/Navbar'
import { Hero } from './components/Hero'
import { BentoCapabilities } from './components/BentoCapabilities'
import { WorkflowShowcase } from './components/WorkflowShowcase'
import { BuiltTools } from './components/BuiltTools'
import { ThinkingSection } from './components/ThinkingSection'
import { ServicesSection } from './components/ServicesSection'
import { ContactSection } from './components/ContactSection'

gsap.registerPlugin(ScrollTrigger)

export function App() {
  const progressRef = useRef<HTMLDivElement>(null)
  const mainRef = useRef<HTMLElement>(null)

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    const lenis = new Lenis({
      duration: 1.0,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
    })

    lenis.on('scroll', ScrollTrigger.update)
    const update = (time: number) => lenis.raf(time * 1000)

    gsap.ticker.add(update)
    gsap.ticker.lagSmoothing(0)

    const onClickAnchor = (e: MouseEvent) => {
      const target = (e.target as HTMLElement | null)?.closest<HTMLAnchorElement>('a[href^="#"]')
      if (!target) return
      const href = target.getAttribute('href')
      if (!href || href === '#') return
      const el = document.querySelector<HTMLElement>(href)
      if (!el) return
      e.preventDefault()
      if (href === '#workflows' && target.closest('#top')) {
        const position = document.getElementById('top')!.offsetHeight
        lenis.scrollTo(Math.max(0, position - 104))
      } else {
        lenis.scrollTo(el, { offset: -20 })
      }
    }

    document.addEventListener('click', onClickAnchor)

    return () => {
      document.removeEventListener('click', onClickAnchor)
      gsap.ticker.remove(update)
      lenis.destroy()
    }
  }, [])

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

  useEffect(() => {
    const root = mainRef.current
    if (!root) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    const ctx = gsap.context(() => {
      const targets = gsap.utils.toArray<HTMLElement>('[data-reveal]')
      targets.forEach((el) => {
        gsap.fromTo(
          el,
          { y: 20, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.7,
            ease: 'power3.out',
            clearProps: 'transform,opacity',
            scrollTrigger: {
              trigger: el,
              start: 'top 90%',
              once: true,
            },
          },
        )
      })
    }, root)

    return () => ctx.revert()
  }, [])

  return (
    <>
      <div className="scroll-progress" aria-hidden="true">
        <div className="scroll-progress__fill" ref={progressRef} />
      </div>

      <Navbar />

      <main ref={mainRef}>
        <Hero />
        <WorkflowShowcase />
        <BentoCapabilities />
        <BuiltTools />
        <ThinkingSection />
        <ServicesSection />
        <ContactSection />
      </main>
    </>
  )
}

export default App
