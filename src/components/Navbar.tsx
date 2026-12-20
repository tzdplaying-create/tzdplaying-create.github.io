import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { gsap } from 'gsap'
import { X } from 'lucide-react'
import { PROFILE } from '../data/content'

const NAV_ITEMS = [
  { id: 'capabilities', label: '核心能力', href: '#capabilities' },
  { id: 'workflows', label: '全链路演示', href: '#workflows' },
  { id: 'tools', label: '工程软件', href: '#tools' },
  { id: 'thinking', label: '四个判断', href: '#thinking' },
  { id: 'services', label: '合作方式', href: '#services' },
  { id: 'contact', label: '联系', href: '#contact' },
]

export function Navbar() {
  const [scrolled, setScrolled] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const [activeId, setActiveId] = useState('')

  const drawerRef = useRef<HTMLDivElement>(null)
  const backdropRef = useRef<HTMLButtonElement>(null)
  const panelRef = useRef<HTMLElement>(null)
  const layersRef = useRef<HTMLDivElement>(null)
  const tlRef = useRef<gsap.core.Timeline | null>(null)

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 20)
      const scrollPos = window.scrollY + 180
      let current = ''
      for (const item of NAV_ITEMS) {
        const el = document.getElementById(item.id)
        if (el && el.offsetTop <= scrollPos) current = item.id
      }
      setActiveId(current)
    }

    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    if (!menuOpen) return
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMenuOpen(false)
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [menuOpen])

  useLayoutEffect(() => {
    const root = drawerRef.current
    const panel = panelRef.current
    const layers = layersRef.current?.querySelectorAll<HTMLElement>('.stagger-drawer__prelayer')
    if (!root || !panel || !layers) return

    const ctx = gsap.context(() => {
      gsap.set([panel, ...layers], { xPercent: 100 })
      gsap.set(panel.querySelectorAll('.stagger-drawer__label'), { yPercent: 120 })
      gsap.set(panel.querySelectorAll('.stagger-drawer__num'), { opacity: 0 })
    }, root)

    return () => ctx.revert()
  }, [])

  useLayoutEffect(() => {
    const panel = panelRef.current
    const backdrop = backdropRef.current
    const layers = Array.from(
      layersRef.current?.querySelectorAll<HTMLElement>('.stagger-drawer__prelayer') ?? [],
    )
    if (!panel || !backdrop) return

    tlRef.current?.kill()
    const labels = panel.querySelectorAll<HTMLElement>('.stagger-drawer__label')
    const nums = panel.querySelectorAll<HTMLElement>('.stagger-drawer__num')
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches

    if (reduced) {
      gsap.set([panel, ...layers], { xPercent: menuOpen ? 0 : 100 })
      gsap.set(backdrop, { opacity: menuOpen ? 1 : 0 })
      gsap.set(labels, { yPercent: menuOpen ? 0 : 120 })
      gsap.set(nums, { opacity: menuOpen ? 1 : 0 })
      return
    }

    if (menuOpen) {
      gsap.set(labels, { yPercent: 120 })
      gsap.set(nums, { opacity: 0 })
      tlRef.current = gsap
        .timeline()
        .to(backdrop, { opacity: 1, duration: 0.24, ease: 'power2.out' }, 0)
        .to(layers, { xPercent: 0, duration: 0.48, ease: 'power4.out', stagger: 0.05 }, 0)
        .to(panel, { xPercent: 0, duration: 0.56, ease: 'power4.out' }, 0.08)
        .to(labels, { yPercent: 0, duration: 0.62, ease: 'power4.out', stagger: 0.045 }, 0.22)
        .to(nums, { opacity: 1, duration: 0.3, stagger: 0.045 }, 0.34)
    } else {
      tlRef.current = gsap
        .timeline()
        .to([panel, ...layers], { xPercent: 100, duration: 0.34, ease: 'power3.in', stagger: 0.02 }, 0)
        .to(backdrop, { opacity: 0, duration: 0.2, ease: 'power2.in' }, 0.1)
        .set(labels, { yPercent: 120 })
        .set(nums, { opacity: 0 })
    }

    return () => {
      tlRef.current?.kill()
    }
  }, [menuOpen])

  return (
    <>
      <header className={`site-nav${scrolled ? ' is-scrolled' : ''}`}>
        <div className="container site-nav__inner">
          <a href="#top" className="brand-mark" aria-label="TANG Theo 返回顶部">
            <span className="brand-mark__badge">{PROFILE.monogram}</span>
            <span>{PROFILE.name}</span>
          </a>

          <nav className="nav-links" aria-label="主导航">
            {NAV_ITEMS.slice(0, 5).map((item) => (
              <a
                key={item.id}
                href={item.href}
                className={activeId === item.id ? 'is-active' : ''}
              >
                {item.label}
              </a>
            ))}
          </nav>

          <div className="nav-right">
            <a href="#contact" className="nav-pill-cta">
              联系合作
            </a>

            <button
              type="button"
              className="menu-trigger"
              aria-expanded={menuOpen}
              aria-controls="stagger-nav-panel"
              onClick={() => setMenuOpen((v) => !v)}
            >
              <span>MENU</span>
              <span className="menu-trigger__plus" aria-hidden="true" />
            </button>
          </div>
        </div>
      </header>

      <div className="stagger-drawer" ref={drawerRef} data-open={menuOpen ? 'true' : 'false'}>
        <button
          ref={backdropRef}
          type="button"
          className="stagger-drawer__backdrop"
          aria-label="关闭目录抽屉"
          tabIndex={menuOpen ? 0 : -1}
          onClick={() => setMenuOpen(false)}
        />

        <div className="stagger-drawer__prelayers" ref={layersRef} aria-hidden="true">
          <div className="stagger-drawer__prelayer" style={{ backgroundColor: '#09090B' }} />
          <div className="stagger-drawer__prelayer" style={{ backgroundColor: '#EFF6FF' }} />
        </div>

        <aside
          ref={panelRef}
          id="stagger-nav-panel"
          className="stagger-drawer__panel"
          aria-hidden={!menuOpen}
        >
          <div>
            <div className="stagger-drawer__head">
              <div className="stagger-drawer__meta">NAVIGATION · {PROFILE.name}</div>
              <button
                type="button"
                className="stagger-drawer__close"
                aria-label="关闭菜单"
                tabIndex={menuOpen ? 0 : -1}
                onClick={() => setMenuOpen(false)}
              >
                <span>CLOSE</span>
                <X size={13} strokeWidth={2} />
              </button>
            </div>

            <nav aria-label="目录导航">
              <ul className="stagger-drawer__list">
                {NAV_ITEMS.map((item, idx) => (
                  <li className="stagger-drawer__item" key={item.id}>
                    <a
                      href={item.href}
                      className="stagger-drawer__link"
                      tabIndex={menuOpen ? 0 : -1}
                      onClick={() => setMenuOpen(false)}
                    >
                      <span className="stagger-drawer__label">{item.label}</span>
                      <span className="stagger-drawer__num">0{idx + 1}</span>
                    </a>
                  </li>
                ))}
              </ul>
            </nav>
          </div>

          <div className="stagger-drawer__footer">
            <p className="stagger-drawer__quote">“{PROFILE.bioQuote}”</p>
            <div className="stagger-drawer__sig">CONTEXT ENGINEER · LOCAL-FIRST</div>
          </div>
        </aside>
      </div>
    </>
  )
}
