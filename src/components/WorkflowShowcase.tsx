import { useState } from 'react'
import { Pause, Play, SkipForward } from 'lucide-react'
import { MOTION_SCENES, type MotionSceneMeta } from '../data/content'
import { ReportDispatchStage } from './workflows/ReportDispatchStage'
import { ContextOrbitStage } from './workflows/ContextOrbitStage'
import { AuditGateStage } from './workflows/AuditGateStage'

export function WorkflowShowcase() {
  const [activeId, setActiveId] = useState<MotionSceneMeta['id']>('report-dispatch')
  const [paused, setPaused] = useState(false)
  const [stepSignal, setStepSignal] = useState(0)

  const current = MOTION_SCENES.find((s) => s.id === activeId) ?? MOTION_SCENES[0]

  return (
    <section className="section section--bordered section--subtle" id="workflows">
      <div className="container">
        <div className="section-head" data-reveal>
          <div>
            <div className="eyebrow">
              <span className="eyebrow__dot" aria-hidden="true" />
              <span>02 / END-TO-END WORKFLOW</span>
            </div>
            <h2 className="section-head__title">完整闭环如何协同运转。</h2>
          </div>
          <p className="section-head__desc">
            从原始报告入台、AI 光学抽取、ESO 签章、Playwright 自动填报到四级归档。
          </p>
        </div>

        <div className="motion-tabs" role="tablist" aria-label="切换全链路演示">
          {MOTION_SCENES.map((scene) => {
            const isActive = scene.id === activeId
            return (
              <button
                key={scene.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                className={`motion-tab${isActive ? ' is-active' : ''}`}
                onClick={() => {
                  setActiveId(scene.id)
                  setPaused(false)
                }}
              >
                <span className="motion-tab__idx">
                  {scene.index} / {scene.code}
                </span>
                <span className="motion-tab__title">{scene.title}</span>
              </button>
            )
          })}
        </div>

        <div className="motion-stage" role="tabpanel">
          <div className="motion-stage__bar">
            <div className="motion-stage__meta">
              <span>
                <i className={`wf-live-dot${paused ? ' is-paused' : ''}`} aria-hidden="true" />
                {paused ? 'PAUSED' : 'LIVE LOOP'}
              </span>
              <span>/</span>
              <span>{current.title}</span>
            </div>

            <div style={{ display: 'flex', gap: 8 }}>
              <button
                type="button"
                className="wf-ctrl-btn"
                onClick={() => setStepSignal((s) => s + 1)}
              >
                <SkipForward size={12} />
                <span>NEXT</span>
              </button>
              <button
                type="button"
                className="wf-ctrl-btn"
                onClick={() => setPaused((p) => !p)}
              >
                {paused ? <Play size={12} /> : <Pause size={12} />}
                <span>{paused ? 'PLAY' : 'PAUSE'}</span>
              </button>
            </div>
          </div>

          <div className="motion-canvas">
            {activeId === 'report-dispatch' && (
              <ReportDispatchStage paused={paused} stepSignal={stepSignal} />
            )}
            {activeId === 'context-orbit' && (
              <ContextOrbitStage paused={paused} stepSignal={stepSignal} />
            )}
            {activeId === 'audit-gate' && (
              <AuditGateStage paused={paused} stepSignal={stepSignal} />
            )}
          </div>

          <div className="motion-stage__foot">
            <p className="motion-stage__caption">{current.caption}</p>
            <div className="motion-stage__specs">
              {current.specs.map((spec) => (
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
