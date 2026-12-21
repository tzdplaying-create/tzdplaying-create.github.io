import { useCallback, type MouseEvent } from 'react'
import { useInView } from '../hooks/useInView'
import { FileTransferCard } from './bento/FileTransferCard'
import { InfoExtractCard } from './bento/InfoExtractCard'
import { LiveTerminalCard } from './bento/LiveTerminalCard'
import { PipelineFlowCard } from './bento/PipelineFlowCard'

export function BentoCapabilities() {
  const [gridRef, inView] = useInView<HTMLDivElement>()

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
              <span>01 / CAPABILITIES</span>
            </div>
            <h2 className="section-head__title">把复杂工程，拆成可运转的模块。</h2>
          </div>
          <p className="section-head__desc">悬停卡片，数据流会加速。</p>
        </div>

        <div ref={gridRef} className={`bento-grid${inView ? '' : ' is-offscreen'}`}>
          <FileTransferCard onSpotlight={handleSpotlight} />
          <InfoExtractCard onSpotlight={handleSpotlight} />
          <LiveTerminalCard onSpotlight={handleSpotlight} active={inView} />
          <PipelineFlowCard onSpotlight={handleSpotlight} />
        </div>
      </div>
    </section>
  )
}
