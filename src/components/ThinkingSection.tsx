import { useEffect, useState } from 'react'
import { ArrowUpRight, X } from 'lucide-react'
import { ESSAYS, type Essay } from '../data/content'

export function ThinkingSection() {
  const [activeEssay, setActiveEssay] = useState<Essay | null>(null)

  useEffect(() => {
    if (!activeEssay) return
    document.body.classList.add('is-locked')

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setActiveEssay(null)
    }
    window.addEventListener('keydown', onKey)
    return () => {
      document.body.classList.remove('is-locked')
      window.removeEventListener('keydown', onKey)
    }
  }, [activeEssay])

  return (
    <section className="section" id="thinking">
      <div className="container">
        <div className="section-head" data-reveal>
          <div>
            <div className="eyebrow">
              <span className="eyebrow__bar" aria-hidden="true" />
              <span>03 / PERSPECTIVES</span>
            </div>
            <h2 className="section-head__title">四个判断。</h2>
          </div>
          <p className="section-head__desc">一线实战后的取舍与结论，点击任意一行阅读全文。</p>
        </div>

        <div className="essay-list">
          {ESSAYS.map((essay) => (
            <button
              key={essay.id}
              type="button"
              className="essay-row"
              data-reveal
              data-cursor="READ"
              onClick={() => setActiveEssay(essay)}
            >
              <span className="essay-row__idx">{essay.index}</span>
              <h3 className="essay-row__title">{essay.title}</h3>
              <span className="essay-row__cat">{essay.category}</span>
              <span className="essay-row__arrow" aria-hidden="true">
                <ArrowUpRight size={17} strokeWidth={1.6} />
              </span>
            </button>
          ))}
        </div>
      </div>

      {activeEssay && (
        <div
          className="modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="essay-drawer-title"
          onClick={(e) => {
            if (e.target === e.currentTarget) setActiveEssay(null)
          }}
        >
          <article className="essay-drawer">
            <div className="essay-drawer__top">
              <div className="mono" style={{ fontSize: 10.5, letterSpacing: '0.16em', color: 'var(--muted)' }}>
                {activeEssay.index} / {activeEssay.category} · {activeEssay.readTime}
              </div>
              <button
                type="button"
                className="essay-drawer__close"
                aria-label="关闭阅读抽屉"
                onClick={() => setActiveEssay(null)}
              >
                <X size={16} strokeWidth={1.8} />
              </button>
            </div>

            <h3 id="essay-drawer-title" className="essay-drawer__title">
              {activeEssay.title}
            </h3>

            <blockquote className="essay-drawer__quote">{activeEssay.pullQuote}</blockquote>

            <div className="essay-drawer__sections">
              {activeEssay.keyPoints.map((kp) => (
                <div className="essay-drawer__section" key={kp.heading}>
                  <h4>{kp.heading}</h4>
                  <p>{kp.body}</p>
                </div>
              ))}
            </div>

            <div className="essay-drawer__takeaway">
              <div className="essay-drawer__takeaway-label">TAKEAWAY</div>
              <p>{activeEssay.takeaway}</p>
            </div>
          </article>
        </div>
      )}
    </section>
  )
}
