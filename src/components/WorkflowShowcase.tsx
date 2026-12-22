import { useInView } from '../hooks/useInView'
import { ComplianceBatchStage } from './workflows/ComplianceBatchStage'
import { ReportDispatchStage } from './workflows/ReportDispatchStage'

export function WorkflowShowcase() {
  const [reportStageRef, reportInView] = useInView<HTMLDivElement>()
  const [complianceStageRef, complianceInView] = useInView<HTMLDivElement>()

  return (
    <section className="section" id="workflows">
      <div className="container">
        <div className="workflow-block">
          <div className="section-head" data-reveal style={{ marginBottom: 'clamp(18px, 2.4vw, 28px)' }}>
            <h2 className="section-head__title">
              一份报告的<span className="section-head__accent">完整旅程</span>。
            </h2>
          </div>

          <div className="motion-stage" ref={reportStageRef}>
            <div className="motion-canvas">
              <ReportDispatchStage paused={!reportInView} />
              <div className="motion-scroll-hint">← 左右滑动查看完整四段流程 →</div>
            </div>
          </div>
        </div>

        <div className="workflow-block" id="compliance-workflow">
          <div className="section-head" data-reveal style={{ marginBottom: 'clamp(18px, 2.4vw, 28px)' }}>
            <h2 className="section-head__title">
              两份网页的<span className="section-head__accent">批量填报</span>。
            </h2>
          </div>

          <div className="motion-stage" ref={complianceStageRef}>
            <div className="motion-canvas">
              <ComplianceBatchStage paused={!complianceInView} />
              <div className="motion-scroll-hint">← 左右滑动查看完整合规流程 →</div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
