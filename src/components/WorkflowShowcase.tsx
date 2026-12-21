import { useState } from 'react'
import { Pause, Play, SkipForward } from 'lucide-react'
import { MOTION_SCENES } from '../data/content'
import { useInView } from '../hooks/useInView'
import { ReportDispatchStage } from './workflows/ReportDispatchStage'

export function WorkflowShowcase() {
  const [paused, setPaused] = useState(false)
  const [stepSignal, setStepSignal] = useState(0)
  const [stageRef, inView] = useInView<HTMLDivElement>()
  const scene = MOTION_SCENES[0]

  return (
    <section className="section" id="workflows">
      <div className="container">
        <div className="section-head" data-reveal>
          <h2 className="section-head__title">
            一份报告的<span className="section-head__accent">完整旅程</span>。
          </h2>
          <p className="section-head__desc">读取、抽取、装配、填报、归档，一次完成。</p>
        </div>

        <div className="motion-stage" ref={stageRef}>
          <div className="motion-stage__bar">
            <div className="motion-stage__meta">
              <span className="motion-stage__pill">
                <i className={`wf-live-dot${paused ? ' is-paused' : ''}`} aria-hidden="true" />
                {paused ? '已暂停' : '实时演示'}
              </span>
            </div>

            <div style={{ display: 'flex', gap: 8 }}>
              <button type="button" className="wf-ctrl-btn" onClick={() => setStepSignal((s) => s + 1)}>
                <SkipForward size={13} strokeWidth={2.2} />
                <span>下一份</span>
              </button>
              <button type="button" className="wf-ctrl-btn" onClick={() => setPaused((p) => !p)}>
                {paused ? <Play size={13} strokeWidth={2.2} /> : <Pause size={13} strokeWidth={2.2} />}
                <span>{paused ? '继续' : '暂停'}</span>
              </button>
            </div>
          </div>

          <div className="motion-canvas">
            <ReportDispatchStage paused={paused || !inView} stepSignal={stepSignal} />
          </div>

          <div className="motion-stage__foot">
            <p className="motion-stage__caption">{scene.caption}</p>
            <span className="motion-scroll-hint">← 左右滑动查看完整流程 →</span>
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
