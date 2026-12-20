import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { ArrowDownRight, ArrowUpRight } from 'lucide-react'
import { METRICS, PROFILE } from '../data/content'
import { Magnetic } from './Magnetic'
import { SilkFieldCanvas } from './SilkFieldCanvas'

gsap.registerPlugin(ScrollTrigger)

interface HeroProps {
  ready: boolean
}

function useShanghaiClock() {
  const [clock, setClock] = useState('')

  useEffect(() => {
    const fmt = new Intl.DateTimeFormat('en-GB', {
      timeZone: 'Asia/Shanghai',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: false,
    })
    const update = () => setClock(fmt.format(new Date()))
    update()
    const id = window.setInterval(update, 1000)
    return () => window.clearInterval(id)
  }, [])

  return clock
}

export function Hero({ ready }: HeroProps) {
  const heroRef = useRef<HTMLElement>(null)
  const frameRef = useRef<HTMLDivElement>(null)
  const imgRef = useRef<HTMLImageElement>(null)
  const plateRef = useRef<HTMLElement>(null)
  const clock = useShanghaiClock()

  useLayoutEffect(() => {
    if (!ready) return
    const root = heroRef.current
    if (!root) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    const ctx = gsap.context(() => {
      const lines = root.querySelectorAll('.hero__line-inner')
      const reveals = root.querySelectorAll('[data-hero-fade]')
      const metrics = root.querySelectorAll('[data-hero-metric]')
      const counters = root.querySelectorAll<HTMLElement>('[data-count-target]')

      gsap.fromTo(
        lines,
        { yPercent: 112 },
        {
          yPercent: 0,
          duration: 1.08,
          stagger: 0.11,
          ease: 'expo.out',
          clearProps: 'transform',
        },
      )

      gsap.fromTo(
        reveals,
        { y: 20, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.85,
          stagger: 0.08,
          delay: 0.16,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
        },
      )

      if (frameRef.current && imgRef.current) {
        gsap.fromTo(
          frameRef.current,
          { clipPath: 'inset(14% 0% 0% 0%)', opacity: 0 },
          {
            clipPath: 'inset(0% 0% 0% 0%)',
            opacity: 1,
            duration: 1.15,
            delay: 0.1,
            ease: 'expo.out',
            clearProps: 'clipPath,opacity',
          },
        )
        gsap.fromTo(
          imgRef.current,
          { scale: 1.12 },
          {
            scale: 1,
            duration: 1.4,
            delay: 0.1,
            ease: 'expo.out',
          },
        )

        gsap.to(imgRef.current, {
          yPercent: 8,
          ease: 'none',
          scrollTrigger: {
            trigger: root,
            start: 'top top',
            end: 'bottom top',
            scrub: 0.6,
          },
        })
      }

      gsap.fromTo(
        metrics,
        { y: 18, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.72,
          stagger: 0.07,
          delay: 0.34,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
        },
      )

      // Mechanical dial count-up for metrics
      counters.forEach((el) => {
        const raw = el.dataset.countTarget ?? ''
        const match = raw.match(/^([\d,.]+)(.*)$/)
        if (!match) return
        const numeric = parseFloat(match[1].replace(/,/g, ''))
        const suffix = match[2] || ''
        const hasDecimal = match[1].includes('.')
        const hasComma = match[1].includes(',')
        const obj = { val: 0 }

        gsap.to(obj, {
          val: numeric,
          duration: 1.5,
          delay: 0.4,
          ease: 'expo.out',
          onUpdate: () => {
            const formatted = hasDecimal
              ? obj.val.toFixed(1)
              : hasComma
                ? Math.round(obj.val).toLocaleString('en-US')
                : String(Math.round(obj.val))
            el.textContent = `${formatted}${suffix}`
          },
        })
      })
    }, root)

    return () => ctx.revert()
  }, [ready])

  // Gentle 3D museum print tilt on portrait hover
  const onPortraitMove = (e: React.MouseEvent<HTMLElement>) => {
    const el = plateRef.current
    if (!el || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const rect = el.getBoundingClientRect()
    const rx = ((e.clientY - rect.top) / rect.height - 0.5) * -5
    const ry = ((e.clientX - rect.left) / rect.width - 0.5) * 6
    gsap.to(el, {
      rotateX: rx,
      rotateY: ry,
      transformPerspective: 900,
      duration: 0.5,
      ease: 'power2.out',
    })
  }

  const onPortraitLeave = () => {
    const el = plateRef.current
    if (!el) return
    gsap.to(el, { rotateX: 0, rotateY: 0, duration: 0.8, ease: 'expo.out' })
  }

  return (
    <section className="hero" id="top" ref={heroRef}>
      <SilkFieldCanvas />

      <div className="container hero__content">
        <div className="hero__grid">
          <div className="hero__copy">
            <div className="eyebrow" data-hero-fade>
              <span className="eyebrow__bar" aria-hidden="true" />
              <span>{PROFILE.hero.eyebrow}</span>
            </div>

            <h1 className="hero__title">
              <span className="hero__line-mask">
                <span className="hero__line-inner">{PROFILE.hero.headlineLine1}</span>
              </span>
              <span className="hero__line-mask">
                <span className="hero__line-inner">
                  {PROFILE.hero.headlineLine2Prefix}
                  <span className="hero__title-accent">{PROFILE.hero.headlineLine2Accent}</span>
                </span>
              </span>
            </h1>

            <p className="hero__lead" data-hero-fade>
              {PROFILE.hero.description}
            </p>

            <div className="hero__cta-row" data-hero-fade>
              <Magnetic strength={0.2}>
                <a href="#workflows" className="btn-ink" data-cursor="PLAY">
                  <span>{PROFILE.hero.primaryCta}</span>
                  <ArrowDownRight size={16} strokeWidth={1.8} />
                </a>
              </Magnetic>
              <a href="#contact" className="link-editorial">
                <span>{PROFILE.hero.secondaryCta}</span>
                <ArrowUpRight size={15} strokeWidth={1.6} />
              </a>
            </div>

            <div className="hero__epigraph" data-hero-fade>
              <p className="hero__epigraph-quote">“{PROFILE.bioQuote}”</p>
              <div className="hero__coordinates mono">
                <span>31.23° N · 121.47° E</span>
                <span>SHANGHAI {clock ? `· ${clock} CST` : ''}</span>
              </div>
            </div>
          </div>

          <figure
            className="portrait-figure"
            ref={plateRef}
            data-cursor="THEO"
            onMouseMove={onPortraitMove}
            onMouseLeave={onPortraitLeave}
          >
            <div className="portrait-figure__frame" ref={frameRef}>
              <img
                ref={imgRef}
                className="portrait-figure__img"
                src="/assets/portrait.jpg"
                alt="TANG Theo"
                loading="eager"
              />
            </div>
            <figcaption className="portrait-figure__caption">
              <span className="portrait-figure__fig">Fig. 01 — {PROFILE.name}</span>
              <span className="portrait-figure__meta">EDITION · 2026</span>
            </figcaption>
          </figure>
        </div>

        <div className="metrics-ledger" aria-label="核心量化结果">
          {METRICS.map((item) => (
            <div className="metric-cell" key={item.label} data-hero-metric>
              <div className="metric-cell__val">
                <span data-count-target={item.value}>{item.value}</span>
                {item.unit && <span className="metric-cell__unit">{item.unit}</span>}
              </div>
              <div className="metric-cell__label">{item.label}</div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
