import { ArrowDown, ArrowDownRight } from 'lucide-react'
import Flow from './Flow'

export function Hero() {
  return (
    <section className="quiet quiet-flow" id="top">
      <div className="quiet-art flow-art"><Flow/></div>
      <div className="quiet-center">
       <div className="quiet-copy">
        <h1>重复的事，<br/>交给 <em>AI</em><i>。</i></h1>
        <p>为制造业团队搭建 AI 工作流。<br/>从报告中提取数据，自动填表、归档。</p>
        <a href="#workflows" className="quiet-act">查看实际案例<ArrowDownRight/></a>
       </div>
      </div>
      <div className="quiet-foot">
        <a className="quiet-down" href="#workflows" aria-label="下滑查看实际案例">
          <ArrowDown aria-hidden="true" /><span>向下探索</span>
        </a>
      </div>
    </section>
  )
}
