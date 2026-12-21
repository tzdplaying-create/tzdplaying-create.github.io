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
    <section className="section section--bordered section--subtle" id="workflows">
      <div className="container">
        <div className="section-head" data-reveal>
          <div>
            <div className="eyebrow">
              <span className="eyebrow__dot" aria-hidden="true" />
              <span>02 / END-TO-END</span>
            </div>
            <h2 className="section-head__title">一份报告的完整旅程。</h2>
          </div>
          <p className="section-head__desc">读取、抽取、装配、填报、归档，一次完成。</p>
        </div>

        <div className="motion-stage" ref={stageRef}>
          <div className="motion-stage__bar">
            <div className="motion-stage__meta">
              <span>
                <i className={`wf-live-dot${paused ? ' is-paused' : ''}`} aria-hidden="true" />
                {paused ? 'PAUSED' : 'LIVE LOOP'}
              </span>
              <span>/</span>
              <span>{scene.code}</span>
            </div>

            <div style={{ display: 'flex', gap: 8 }}>
              <button type="button" className="wf-ctrl-btn" onClick={() => setStepSignal((s) => s + 1)}>
                <SkipForward size={12} />
                <span>NEXT</span>
              </button>
              <button type="button" className="wf-ctrl-btn" onClick={() => setPaused((p) => !p)}>
                {paused ? <Play size={12} /> : <Pause size={12} />}
                <span>{paused ? 'PLAY' : 'PAUSE'}</span>
              </button>
            </div>
          </div>

          <div className="motion-canvas">
            <ReportDispatchStage paused={paused || !inView} stepSignal={stepSignal} />
          </div>

          <div className="motion-stage__foot">
            <p className="motion-stage__caption">{scene.caption}</p>
            <span className="motion-scroll-hint mono">← 左右滑动查看完整流程 →</span>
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
