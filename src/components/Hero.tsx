import { ArrowDown, ArrowDownRight } from 'lucide-react'
import Flow from './Flow'

export function Hero() {
  return (
    <section className="quiet quiet-flow" id="top">
      <div className="quiet-art flow-art"><Flow/></div>
      <div className="quiet-center">
       <div className="quiet-copy">
        <h1>让复杂的工作，<br/>变得简单<i>。</i></h1>
        <p>将知识、经验与工作方法，<br/>转化为可复用、可持续迭代的智能工具。</p>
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
