import { useInView } from '../hooks/useInView'
import { ReportDispatchStage } from './workflows/ReportDispatchStage'

export function WorkflowShowcase() {
  const [stageRef, inView] = useInView<HTMLDivElement>()

  return (
    <section className="section" id="workflows">
      <div className="container">
        <div className="section-head" data-reveal style={{ marginBottom: 'clamp(18px, 2.4vw, 28px)' }}>
          <h2 className="section-head__title">
            一份报告的<span className="section-head__accent">完整旅程</span>。
          </h2>
          <p className="section-head__desc">PDF 识别、中枢入库、双路交付、四级归档，全自动闭环。</p>
        </div>

        <div className="motion-stage" ref={stageRef}>
          <div className="motion-canvas">
            <ReportDispatchStage paused={!inView} />
            <div className="motion-scroll-hint">← 左右滑动查看完整四段流程 →</div>
          </div>
        </div>
      </div>
    </section>
  )
}
