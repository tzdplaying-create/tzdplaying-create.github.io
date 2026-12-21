import { useState } from 'react'
import { CheckCircle2, Play, ShieldCheck } from 'lucide-react'
import { BUILT_TOOLS } from '../data/content'

const CANDIDATE_EVIDENCE = [
  {
    key: '结构经验',
    page: '第 2 页',
    score: '匹配 92%',
    quote: '“主导 3 个量产平台结构开发，独立完成 DVP 试验闭环。”',
  },
  {
    key: '量产交付',
    page: '第 3 页',
    score: '匹配 96%',
    quote: '“负责 12 家核心供应商 ESO 样件审核，实现零超期交付。”',
  },
  {
    key: '语言与协作',
    page: '第 1 页',
    score: '匹配 89%',
    quote: '“可作为工作语言使用英语主持跨国技术评审与问题收敛。”',
  },
]

function RecruitmentMiniPreview() {
  const [tab, setTab] = useState(0)
  const active = CANDIDATE_EVIDENCE[tab]

  return (
    <div className="mini-ui">
      <div className="mini-ui__head">
        <span className="mini-ui__title">简历证据核验</span>
        <span className="mini-ui__badge">{active.score}</span>
      </div>

      <div style={{ display: 'grid', gap: 12 }}>
        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
          {CANDIDATE_EVIDENCE.map((ev, i) => (
            <button
              key={ev.key}
              type="button"
              onClick={() => setTab(i)}
              style={{
                padding: '5px 12px',
                borderRadius: 999,
                fontSize: 12,
                fontWeight: 600,
                background: i === tab ? 'var(--ink)' : 'var(--bg-subtle)',
                color: i === tab ? '#ffffff' : 'var(--ink-2)',
                transition: 'all 180ms ease',
              }}
            >
              {ev.key}
            </button>
          ))}
        </div>

        <div style={{ padding: '12px 14px', background: 'var(--bg)', borderRadius: 12 }}>
          <div style={{ fontSize: 11, fontWeight: 700, color: 'var(--accent)' }}>
            原文锚点 · {active.page}
          </div>
          <div style={{ fontSize: 12.5, color: 'var(--ink)', marginTop: 4, lineHeight: 1.6 }}>
            {active.quote}
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: 11.5, fontWeight: 600, color: 'var(--emerald)' }}>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
            <ShieldCheck size={14} strokeWidth={2.2} />
            每条结论可溯源 · 纯本地运行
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
    ;[34, 62, 88, 100].forEach((val, idx) => {
      window.setTimeout(() => {
        setProgress(val)
        if (val === 100) setRunning(false)
      }, (idx + 1) * 280)
    })
  }

  return (
    <div className="mini-ui">
      <div className="mini-ui__head">
        <span className="mini-ui__title">模板批量导出</span>
        <span className="mini-ui__badge mini-ui__badge--accent">Office / WPS</span>
      </div>

      <div style={{ display: 'grid', gap: 14 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10 }}>
          <div>
            <div style={{ fontSize: 13.5, fontWeight: 700, color: 'var(--ink)' }}>
              Word / Excel 驱动输出
            </div>
            <div className="mono" style={{ fontSize: 11, color: 'var(--muted)', marginTop: 3 }}>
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
              height: 34,
              padding: '0 14px',
              borderRadius: 999,
              background: running ? 'var(--bg-subtle)' : 'var(--ink)',
              color: running ? 'var(--ink)' : '#ffffff',
              fontSize: 12,
              fontWeight: 600,
              flexShrink: 0,
            }}
          >
            <Play size={11} strokeWidth={2.4} />
            <span>{running ? '生成中' : '运行模拟'}</span>
          </button>
        </div>

        <div style={{ height: 8, borderRadius: 999, background: 'var(--bg-subtle)', overflow: 'hidden' }}>
          <div
            style={{
              width: `${progress}%`,
              height: '100%',
              borderRadius: 999,
              background: progress === 100 ? 'var(--emerald)' : 'var(--accent)',
              transition: 'width 240ms var(--ease-expo)',
            }}
          />
        </div>

        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: 12, fontWeight: 600 }}>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, color: progress === 100 ? 'var(--emerald)' : 'var(--accent)' }}>
            <CheckCircle2 size={14} strokeWidth={2.2} />
            {progress === 100 ? '48 份交付文档已打包为 ZIP' : `正在本地生成交付文档 (${progress}%)...`}
          </span>
          <span className="mono" style={{ color: 'var(--muted)', fontSize: 11.5 }}>
            {progress}%
          </span>
        </div>
      </div>
    </div>
  )
}

export function BuiltTools() {
  return (
    <section className="section" id="tools">
      <div className="container">
        <div className="section-head" data-reveal>
          <h2 className="section-head__title">
            本地优先的<span className="section-head__accent">工程软件</span>。
          </h2>
          <p className="section-head__desc">卡片可直接点击体验。</p>
        </div>

        <div className="tools-grid">
          {BUILT_TOOLS.map((tool) => (
            <article className="tool-plate" key={tool.id} data-reveal>
              <div className="tool-plate__stage">
                {tool.id === 'recruitment' ? <RecruitmentMiniPreview /> : <AutomationMiniPreview />}
              </div>

              <div className="tool-plate__body">
                <h3 className="tool-plate__name">{tool.name}</h3>
                <p className="tool-plate__quote">{tool.statement}</p>
                <div className="tool-plate__tags">
                  {tool.tags.map((tag) => (
                    <span className="tag-chip" key={tag}>
                      {tag}
                    </span>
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
