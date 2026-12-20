import { useLayoutEffect, useRef, useState } from 'react'
import { gsap } from 'gsap'

interface IntroCurtainProps {
  onRevealStart: () => void
}

const SESSION_KEY = 'tang_theo_intro_v2'

export function IntroCurtain({ onRevealStart }: IntroCurtainProps) {
  const [visible, setVisible] = useState(() => {
    if (typeof window === 'undefined') return false
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return false
    return !window.sessionStorage.getItem(SESSION_KEY)
  })

  const rootRef = useRef<HTMLDivElement>(null)
  const kickerRef = useRef<HTMLDivElement>(null)
  const titleRef = useRef<HTMLDivElement>(null)
  const fillRef = useRef<HTMLDivElement>(null)

  useLayoutEffect(() => {
    if (!visible) {
      onRevealStart()
      return
    }

    const root = rootRef.current
    const kicker = kickerRef.current
    const title = titleRef.current
    const fill = fillRef.current
    if (!root || !kicker || !title || !fill) {
      onRevealStart()
      setVisible(false)
      return
    }

    document.body.classList.add('is-locked')

    const ctx = gsap.context(() => {
      gsap.set(kicker, { yPercent: 120, opacity: 0 })
      gsap.set(title, { yPercent: 110, opacity: 0 })
      gsap.set(fill, { scaleX: 0 })

      const tl = gsap.timeline({
        onComplete: () => {
          window.sessionStorage.setItem(SESSION_KEY, '1')
          document.body.classList.remove('is-locked')
          setVisible(false)
        },
      })

      tl.to(kicker, { yPercent: 0, opacity: 1, duration: 0.4, ease: 'power3.out' }, 0.04)
        .to(title, { yPercent: 0, opacity: 1, duration: 0.56, ease: 'expo.out' }, 0.08)
        .to(fill, { scaleX: 1, duration: 0.54, ease: 'power3.inOut' }, 0.16)
        .addLabel('exit', 0.72)
        .call(onRevealStart, [], 'exit')
        .to([kicker, title], { yPercent: -115, opacity: 0, duration: 0.36, ease: 'power3.in', stagger: 0.04 }, 'exit')
        .to(fill, { opacity: 0, duration: 0.2 }, 'exit')
        .to(root, { yPercent: -100, duration: 0.62, ease: 'expo.inOut' }, 'exit+=0.08')
    }, root)

    return () => {
      document.body.classList.remove('is-locked')
      ctx.revert()
    }
  }, [visible, onRevealStart])

  if (!visible) return null

  return (
    <div className="intro-curtain" ref={rootRef} aria-hidden="true">
      <div className="intro-curtain__inner">
        <div className="intro-curtain__kicker">
          <div ref={kickerRef}>Monograph &amp; Systems</div>
        </div>
        <div className="intro-curtain__title-wrap">
          <div className="intro-curtain__title" ref={titleRef}>
            TANG Theo
          </div>
        </div>
        <div className="intro-curtain__line">
          <div className="intro-curtain__line-fill" ref={fillRef} />
        </div>
      </div>
    </div>
  )
}
