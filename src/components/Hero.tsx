import { useLayoutEffect, useRef } from 'react'
import { gsap } from 'gsap'
import { ArrowDownRight, ArrowUpRight } from 'lucide-react'
import { METRICS, PROFILE } from '../data/content'

interface HeroProps {
  ready: boolean
}

export function Hero({ ready }: HeroProps) {
  const heroRef = useRef<HTMLElement>(null)

  useLayoutEffect(() => {
    if (!ready) return
    const root = heroRef.current
    if (!root) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    const ctx = gsap.context(() => {
      const lines = root.querySelectorAll('.hero__line-inner')
      const reveals = root.querySelectorAll('[data-hero-fade]')
      const plate = root.querySelector('[data-hero-plate]')
      const counters = root.querySelectorAll<HTMLElement>('[data-count-target]')

      gsap.fromTo(
        lines,
        { yPercent: 108 },
        {
          yPercent: 0,
          duration: 0.82,
          stagger: 0.08,
          ease: 'expo.out',
          clearProps: 'transform',
        },
      )

      gsap.fromTo(
        reveals,
        { y: 16, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.66,
          stagger: 0.06,
          delay: 0.1,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
        },
      )

      if (plate) {
        gsap.fromTo(
          plate,
          { y: 18, scale: 0.98, opacity: 0 },
          {
            y: 0,
            scale: 1,
            opacity: 1,
            duration: 0.78,
            delay: 0.08,
            ease: 'power3.out',
            clearProps: 'transform,opacity',
          },
        )
      }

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
          duration: 1.2,
          delay: 0.2,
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

  return (
    <section className="hero" id="top" ref={heroRef}>
      <div className="container hero__content">
        <div className="hero__grid">
          <div className="hero__copy">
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
              <a href="#capabilities" className="btn-primary">
                <span>探索动态能力</span>
                <ArrowDownRight size={16} strokeWidth={2.2} />
              </a>
              <a href="#contact" className="btn-secondary">
                <span>{PROFILE.hero.secondaryCta}</span>
                <ArrowUpRight size={16} strokeWidth={2.2} />
              </a>
            </div>

            <p className="hero__quote-line" data-hero-fade>
              “{PROFILE.bioQuote}”
            </p>
          </div>

          <figure className="portrait-card" data-hero-plate>
            <div className="portrait-card__frame">
              <img
                className="portrait-card__img"
                src="/assets/portrait.jpg"
                alt="TANG Theo"
                loading="eager"
              />
            </div>
          </figure>
        </div>

        <div className="metrics-strip" aria-label="核心量化结果" data-hero-fade>
          {METRICS.map((item) => (
            <div className="metric-cell" key={item.label}>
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
