import { useEffect, useState, type MouseEvent } from 'react'

interface CardProps {
  onSpotlight: (e: MouseEvent<HTMLElement>) => void
  active?: boolean
}

const FILES = ['RPT-0418.pdf', 'RPT-0419.pdf', 'RPT-0421.pdf']

export function LiveTerminalCard({ onSpotlight, active = true }: CardProps) {
  // phase: 0 = 读取, 1 = 识别, 2 = 校验通过 ✓
  const [phase, setPhase] = useState(0)
  const [fileIdx, setFileIdx] = useState(0)
  const [hovered, setHovered] = useState(false)

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setPhase(2)
      return
    }
    if (!active) return
    const interval = hovered ? 820 : 1380
    const id = window.setInterval(() => {
      setPhase((prev) => {
        if (prev < 2) return prev + 1
        setFileIdx((f) => (f + 1) % FILES.length)
        return 0
      })
    }, interval)

    return () => window.clearInterval(id)
  }, [hovered, active])

  const file = FILES[fileIdx]

  return (
    <article
      className="bento-card bento-card--compact"
      onMouseMove={onSpotlight}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      data-reveal
    >
      <div className="bento-card__stage">
        <div className="mini-term" aria-label="实时读取与校验状态终端">
          <div className="mini-term__bar">
            <div className="mini-term__dots">
              <span />
              <span />
              <span />
            </div>
            <span>local-engine — zsh</span>
            <span style={{ color: phase === 2 ? 'var(--emerald)' : 'var(--accent)' }}>
              {phase === 2 ? 'OK' : 'LIVE'}
            </span>
          </div>

          <div className="mini-term__body">
            <div className={`term-line${phase === 0 ? ' is-active' : ''}`}>
              <span className="term-line__left">
                <span className="term-line__tag">[01]</span>
                <span>读取 {file}</span>
              </span>
              <span className="term-line__tag">{phase === 0 ? '2.5ms' : 'DONE'}</span>
            </div>

            <div className={`term-line${phase === 1 ? ' is-active' : ''}`}>
              <span className="term-line__left">
                <span className="term-line__tag">[02]</span>
                <span>识别 报告号 · 日期 · 结论</span>
              </span>
              <span className="term-line__tag">{phase === 1 ? 'SCAN' : phase > 1 ? 'DONE' : 'WAIT'}</span>
            </div>

            <div className={`term-line${phase === 2 ? ' is-verified' : ''}`}>
              <span className="term-line__left">
                <span className="term-line__tag">[03]</span>
                <span>
                  校验通过 ✓ · 已归档
                  {phase === 2 && <span className="term-caret" aria-hidden="true" />}
                </span>
              </span>
              <span className="term-line__tag">{phase === 2 ? 'PASS' : 'WAIT'}</span>
            </div>
          </div>

          <div className="term-status-bar">
            <div className="term-steps">
              <span className={`term-step${phase === 0 ? ' is-on' : ''}`}>读取</span>
              <span style={{ color: 'var(--dim)' }}>→</span>
              <span className={`term-step${phase === 1 ? ' is-on' : ''}`}>识别</span>
              <span style={{ color: 'var(--dim)' }}>→</span>
              <span className={`term-step${phase === 2 ? ' is-ok' : ''}`}>校验通过 ✓</span>
            </div>
            <span style={{ color: 'var(--muted)', fontSize: 9.5 }}>LOCAL</span>
          </div>
        </div>
      </div>

      <div className="bento-card__copy">
        <div className="bento-card__head">
          <h3 className="bento-card__title">实时读取与核验状态</h3>
          <span className="bento-card__code">04 / VERIFY</span>
        </div>
        <p className="bento-card__desc">
          每一步读取、识别与断言核验透明可见，缺失或冲突项绝不静默放行。
        </p>
      </div>
    </article>
  )
}
