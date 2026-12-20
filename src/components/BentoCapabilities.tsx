import { useCallback, type MouseEvent } from 'react'
import { FileTransferCard } from './bento/FileTransferCard'
import { InfoExtractCard } from './bento/InfoExtractCard'
import { LiveTerminalCard } from './bento/LiveTerminalCard'
import { PipelineFlowCard } from './bento/PipelineFlowCard'

export function BentoCapabilities() {
  const handleSpotlight = useCallback((e: MouseEvent<HTMLElement>) => {
    const el = e.currentTarget
    const rect = el.getBoundingClientRect()
    el.style.setProperty('--mx', `${e.clientX - rect.left}px`)
    el.style.setProperty('--my', `${e.clientY - rect.top}px`)
  }, [])

  return (
    <section className="section section--bordered" id="capabilities">
      <div className="container">
        <div className="section-head" data-reveal>
          <div>
            <div className="eyebrow">
              <span className="eyebrow__dot" aria-hidden="true" />
              <span>01 / CORE CAPABILITIES</span>
            </div>
            <h2 className="section-head__title">把复杂工程，拆成可运转的模块。</h2>
          </div>
          <p className="section-head__desc">
            纯代码实时演示核心能力。悬停任意卡片可观察边框微亮与数据流加速。
          </p>
        </div>

        <div className="bento-grid">
          <FileTransferCard onSpotlight={handleSpotlight} />
          <InfoExtractCard onSpotlight={handleSpotlight} />
          <LiveTerminalCard onSpotlight={handleSpotlight} />
          <PipelineFlowCard onSpotlight={handleSpotlight} />
        </div>
      </div>
    </section>
  )
}
