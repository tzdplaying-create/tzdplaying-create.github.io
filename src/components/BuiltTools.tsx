import { useState } from 'react'
import { CheckCircle2, Play, ShieldCheck } from 'lucide-react'
import { BUILT_TOOLS } from '../data/content'

const CANDIDATE_EVIDENCE = [
  {
    key: '结构经验',
    page: 'P.02',
    score: 'MATCH 92%',
    quote: '“主导 3 个量产平台座椅骨架与机构开发，独立完成 DVP 试验闭环。”',
  },
  {
    key: '量产交付',
    page: 'P.03',
    score: 'MATCH 96%',
    quote: '“负责 12 家核心供应商 ESO 样件审核，实现零超期交付。”',
  },
  {
    key: '语言与协作',
    page: 'P.01',
    score: 'MATCH 89%',
    quote: '“可作为工作语言使用英语主持跨国技术评审与问题收敛。”',
  },
]

function RecruitmentMiniPreview() {
  const [tab, setTab] = useState(0)
  const active = CANDIDATE_EVIDENCE[tab]

  return (
    <div className="mini-ui">
      <div className="mini-ui__bar">
        <div className="mini-ui__dots">
          <span />
          <span />
          <span />
        </div>
        <span>RECRUITMENT · INTERACTIVE PREVIEW</span>
        <span style={{ color: 'var(--emerald)' }}>{active.score}</span>
      </div>
      <div className="mini-ui__content" style={{ display: 'grid', gap: 12 }}>
        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
          {CANDIDATE_EVIDENCE.map((ev, i) => (
            <button
              key={ev.key}
              type="button"
              onClick={() => setTab(i)}
              style={{
                padding: '4px 10px',
                borderRadius: 999,
                fontSize: 11,
                border: `1px solid ${i === tab ? 'var(--ink)' : 'var(--line)'}`,
                background: i === tab ? 'var(--ink)' : 'transparent',
                color: i === tab ? 'var(--bg)' : 'var(--ink-2)',
                transition: 'all 200ms ease',
              }}
            >
              {ev.key}
            </button>
          ))}
        </div>

        <div style={{ padding: '12px 14px', background: 'var(--bg)', borderRadius: 3 }}>
          <div className="mono" style={{ fontSize: 9.5, color: 'var(--accent)', letterSpacing: '0.1em' }}>
            SOURCE ANCHOR · {active.page}
          </div>
          <div style={{ fontSize: 12.5, color: 'var(--ink)', marginTop: 6, lineHeight: 1.6 }}>
            {active.quote}
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: 11, color: 'var(--emerald)' }}>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
            <ShieldCheck size={13} />
            每条结论均附原文证据锚点 · 纯本地运行
          </span>
          <span className="mono" style={{ color: 'var(--muted)' }}>
            VERIFIED
          </span>
        </div>
      </div>
    </div>
  )
}

function AutomationMiniPreview() {
  const [running, setRunning] = useState(false)
  const [progress, setProgress] = useState(100)

  const runSim = () => {
    if (running) return
    setRunning(true)
    setProgress(8)
    const ticks = [34, 62, 88, 100]
    ticks.forEach((val, idx) => {
      window.setTimeout(() => {
        setProgress(val)
        if (val === 100) setRunning(false)
      }, (idx + 1) * 320)
    })
  }

  return (
    <div className="mini-ui">
      <div className="mini-ui__bar">
        <div className="mini-ui__dots">
          <span />
          <span />
          <span />
        </div>
        <span>DOCUMENT ENGINE · V1.0</span>
        <span style={{ color: 'var(--accent)' }}>OFFICE / WPS</span>
      </div>
      <div className="mini-ui__content" style={{ display: 'grid', gap: 12 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
          <div>
            <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--ink)' }}>
              Word / Excel 模板批量导出
            </div>
            <div className="mono" style={{ fontSize: 10, color: 'var(--muted)', marginTop: 2 }}>
              {`{供应商}-{材料名称}-{牌号}.pdf`}
            </div>
          </div>

          <button
            type="button"
            onClick={runSim}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 6,
              height: 30,
              padding: '0 12px',
              borderRadius: 999,
              background: running ? 'var(--bg-stone)' : 'var(--ink)',
              color: running ? 'var(--ink)' : 'var(--bg)',
              fontSize: 11,
              fontFamily: 'var(--font-mono)',
            }}
          >
            <Play size={10} />
            <span>{running ? 'RUNNING' : '模拟批处理'}</span>
          </button>
        </div>

        <div style={{ height: 4, borderRadius: 99, background: 'var(--bg-stone)', overflow: 'hidden' }}>
          <div
            style={{
              width: `${progress}%`,
              height: '100%',
              background: progress === 100 ? 'var(--emerald)' : 'var(--accent)',
              transition: 'width 280ms var(--ease-expo)',
            }}
          />
        </div>

        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: 11 }}>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5, color: progress === 100 ? 'var(--emerald)' : 'var(--accent)' }}>
            <CheckCircle2 size={12} />
            {progress === 100 ? '48 份交付文档已打包为 ZIP' : `正在本地生成交付文档 (${progress}%)...`}
          </span>
          <span className="mono" style={{ color: 'var(--muted)' }}>
            {progress}%
          </span>
        </div>
      </div>
    </div>
  )
}

export function BuiltTools() {
  return (
    <section className="section section--stone" id="tools">
      <div className="container">
        <div className="section-head" data-reveal>
          <div>
            <div className="eyebrow">
              <span className="eyebrow__bar" aria-hidden="true" />
              <span>02 / SELECTED WORKS</span>
            </div>
            <h2 className="section-head__title">本地优先的工程软件。</h2>
          </div>
          <p className="section-head__desc">可直接点击卡片内的微交互，感受克制而透明的本地工程体验。</p>
        </div>

        <div className="tools-grid">
          {BUILT_TOOLS.map((tool) => (
            <article className="tool-plate" key={tool.id} data-reveal>
              <div className="tool-plate__stage">
                {tool.id === 'recruitment' ? <RecruitmentMiniPreview /> : <AutomationMiniPreview />}
              </div>

              <div className="tool-plate__body">
                <div className="tool-plate__meta">
                  <span>{tool.index}</span>
                  <span>{tool.code}</span>
                </div>
                <h3 className="tool-plate__name">{tool.name}</h3>
                <p className="tool-plate__quote">{tool.statement}</p>
                <div className="tool-plate__tags">
                  {tool.tags.map((tag) => (
                    <span key={tag}>{tag}</span>
                  ))}
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}
