import { useCallback, useState } from 'react'
import { Pause, Play, SkipForward } from 'lucide-react'
import { MOTION_SCENES } from '../data/content'
import { useInView } from '../hooks/useInView'
import { ReportDispatchStage } from './workflows/ReportDispatchStage'

export function WorkflowShowcase() {
  const [manualPaused, setManualPaused] = useState(false)
  const [hoverPaused, setHoverPaused] = useState(false)
  const [stepSignal, setStepSignal] = useState(0)
  const [cycleInfo, setCycleInfo] = useState({ index: 0, total: 4 })
  const [stageRef, inView] = useInView<HTMLDivElement>()
  const scene = MOTION_SCENES[0]

  const effectivePaused = manualPaused || hoverPaused || !inView

  const handleNext = () => {
    setManualPaused(false)
    setStepSignal((s) => s + 1)
  }

  const handleCycleChange = useCallback((index: number, total: number) => {
    setCycleInfo((prev) => (prev.index === index && prev.total === total ? prev : { index, total }))
  }, [])

  return (
    <section className="section" id="workflows">
      <div className="container">
        <div className="section-head" data-reveal style={{ marginBottom: 'clamp(18px, 2.4vw, 28px)' }}>
          <h2 className="section-head__title">
            一份报告的<span className="section-head__accent">完整旅程</span>。
          </h2>
          <p className="section-head__desc">PDF 识别、中枢入库、双路交付、千份归档，四段全自动闭环。</p>
        </div>

        <div className="motion-stage" ref={stageRef}>
          <div className="motion-stage__bar">
            <div className="motion-stage__meta">
              <span className={`motion-stage__pill${hoverPaused && !manualPaused ? ' motion-stage__pill--hover' : ''}`}>
                <i
                  className={`wf-live-dot${manualPaused ? ' is-paused' : hoverPaused ? ' is-hover' : ''}`}
                  aria-hidden="true"
                />
                {manualPaused ? '已暂停' : hoverPaused ? '悬停查看中' : '实时演示'}
              </span>
              <span className="motion-stage__counter mono">
                样本 {cycleInfo.index + 1} / {cycleInfo.total}
              </span>
              <span className="motion-stage__hint">悬停画面可暂停细看</span>
            </div>

            <div style={{ display: 'flex', gap: 8 }}>
              <button type="button" className="wf-ctrl-btn" onClick={handleNext}>
                <SkipForward size={13} strokeWidth={2.2} />
                <span>下一份</span>
              </button>
              <button type="button" className="wf-ctrl-btn" onClick={() => setManualPaused((p) => !p)}>
                {manualPaused ? <Play size={13} strokeWidth={2.2} /> : <Pause size={13} strokeWidth={2.2} />}
                <span>{manualPaused ? '继续' : '暂停'}</span>
              </button>
            </div>
          </div>

          <div
            className="motion-canvas"
            onMouseEnter={() => setHoverPaused(true)}
            onMouseLeave={() => setHoverPaused(false)}
          >
            <ReportDispatchStage
              paused={effectivePaused}
              stepSignal={stepSignal}
              onCycleChange={handleCycleChange}
            />
          </div>

          <div className="motion-stage__foot">
            <p className="motion-stage__caption">{scene.caption}</p>
            <span className="motion-scroll-hint">← 左右滑动查看完整四段流程 →</span>
            <div className="motion-stage__specs">
              {scene.specs.map((spec) => (
                <span className="tag-chip" key={spec}>
                  {spec}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
