import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { gsap } from 'gsap'

interface OrbitScenario {
  intent: string
  activeSkills: number[]
  activeKnowledge: number[]
  saved: string
  deliverable: string
}

const SKILLS = ['PDF 混合解析', 'ESO 交付制作', '试验降本选样', 'Playwright 填报']
const KNOWLEDGE = ['行业术语表', '报告提取口径', '试验规则总表', '标准签章模板']

const SCENARIOS: OrbitScenario[] = [
  {
    intent: '“提取指定检测机构报告结论”',
    activeSkills: [0],
    activeKnowledge: [0, 1],
    saved: '-78% TOKEN',
    deliverable: '结构化报告台账',
  },
  {
    intent: '“生成降本试验清单与补问单”',
    activeSkills: [0, 2],
    activeKnowledge: [0, 2],
    saved: '-64% TOKEN',
    deliverable: '选样清单 + 交互问卷',
  },
  {
    intent: '“批量生成 ESO 包并自动填报”',
    activeSkills: [1, 3],
    activeKnowledge: [1, 3],
    saved: '-71% TOKEN',
    deliverable: '签章包 + 系统已填报',
  },
]

interface Props {
  paused: boolean
  stepSignal: number
}

export function ContextOrbitStage({ paused, stepSignal }: Props) {
  const svgRef = useRef<SVGSVGElement>(null)
  const tlRef = useRef<gsap.core.Timeline | null>(null)
  const [idx, setIdx] = useState(0)

  const current = SCENARIOS[idx]

  useEffect(() => {
    if (stepSignal === 0) return
    setIdx((i) => (i + 1) % SCENARIOS.length)
  }, [stepSignal])

  useEffect(() => {
    if (!tlRef.current) return
    if (paused) tlRef.current.pause()
    else tlRef.current.play()
  }, [paused])

  useLayoutEffect(() => {
    const svg = svgRef.current
    if (!svg) return

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches

    const ctx = gsap.context(() => {
      gsap.set('#intent-pill', { y: -24, opacity: 0 })
      gsap.set('#core-ring-spin', { rotate: 0, transformOrigin: '560px 236px' })
      gsap.set('#out-artifact', { y: -18, opacity: 0, scale: 0.85, transformOrigin: '560px 408px' })
      gsap.set('#token-tag', { opacity: 0, scale: 0.85, transformOrigin: '560px 292px' })

      SKILLS.forEach((_, i) => {
        gsap.set(`#skill-node-${i}`, { x: 0, opacity: 0.35 })
        gsap.set(`#skill-beam-${i}`, { strokeDashoffset: 320, opacity: 0 })
      })
      KNOWLEDGE.forEach((_, i) => {
        gsap.set(`#know-node-${i}`, { x: 0, opacity: 0.35 })
        gsap.set(`#know-beam-${i}`, { strokeDashoffset: 320, opacity: 0 })
      })

      if (reduced) {
        gsap.set('#intent-pill, #out-artifact, #token-tag', { y: 0, opacity: 1, scale: 1 })
        current.activeSkills.forEach((i) => {
          gsap.set(`#skill-node-${i}`, { x: 34, opacity: 1 })
          gsap.set(`#skill-beam-${i}`, { strokeDashoffset: 0, opacity: 1 })
        })
        current.activeKnowledge.forEach((i) => {
          gsap.set(`#know-node-${i}`, { x: -34, opacity: 1 })
          gsap.set(`#know-beam-${i}`, { strokeDashoffset: 0, opacity: 1 })
        })
        return
      }

      const tl = gsap.timeline({
        paused,
        onComplete: () => setIdx((i) => (i + 1) % SCENARIOS.length),
      })

      tl.to('#intent-pill', { y: 0, opacity: 1, duration: 0.55, ease: 'power3.out' }, 0.1)
        .to('#core-ring-spin', { rotate: 180, duration: 2.2, ease: 'power2.inOut' }, 0.35)

      current.activeSkills.forEach((i, order) => {
        tl.to(`#skill-node-${i}`, { x: 38, opacity: 1, duration: 0.62, ease: 'back.out(1.5)' }, 0.55 + order * 0.12)
          .to(`#skill-beam-${i}`, { opacity: 1, strokeDashoffset: 0, duration: 0.65, ease: 'power2.out' }, 0.65 + order * 0.12)
      })

      current.activeKnowledge.forEach((i, order) => {
        tl.to(`#know-node-${i}`, { x: -38, opacity: 1, duration: 0.62, ease: 'back.out(1.5)' }, 0.62 + order * 0.12)
          .to(`#know-beam-${i}`, { opacity: 1, strokeDashoffset: 0, duration: 0.65, ease: 'power2.out' }, 0.72 + order * 0.12)
      })

      tl.to('#token-tag', { opacity: 1, scale: 1, duration: 0.4, ease: 'back.out(1.8)' }, 1.45)
        .to('#out-artifact', { y: 0, opacity: 1, scale: 1, duration: 0.6, ease: 'back.out(1.6)' }, 1.65)
        .to({}, { duration: 1.9 })

      tlRef.current = tl
    }, svg)

    return () => {
      tlRef.current?.kill()
      ctx.revert()
    }
  }, [idx])

  return (
    <svg
      ref={svgRef}
      className="motion-svg"
      viewBox="0 0 1120 460"
      fill="none"
      role="img"
      aria-label="业务意图进入中央 Agent 核心，按需磁吸左侧稳定 Skill 与右侧动态 Knowledge，剔除冗余上下文并输出最终交付物"
    >
      {/* Zone Headers */}
      <text x="58" y="36" fontFamily="JetBrains Mono, monospace" fontSize="11" letterSpacing="1.6" fill="#2563EB" fontWeight="600">
        SKILLS / 稳定工具层
      </text>
      <text x="560" y="36" textAnchor="middle" fontFamily="JetBrains Mono, monospace" fontSize="11" letterSpacing="1.6" fill="#767F8D">
        INTENT → AGENT HARNESS
      </text>
      <text x="1062" y="36" textAnchor="end" fontFamily="JetBrains Mono, monospace" fontSize="11" letterSpacing="1.6" fill="#059669" fontWeight="600">
        KNOWLEDGE / 行业知识树
      </text>

      {/* Top Intent Capsule */}
      <g id="intent-pill">
        <rect x="380" y="54" width="360" height="44" rx="22" fill="#FFFFFF" stroke="#2563EB" strokeWidth="1.5" />
        <text x="560" y="81" textAnchor="middle" fontFamily="Inter, sans-serif" fontSize="14" fontWeight="700" fill="#09090B">
          {current.intent}
        </text>
        <line x1="560" y1="98" x2="560" y2="146" stroke="#2563EB" strokeWidth="1.6" strokeDasharray="3 4" />
      </g>

      {/* Magnetic Beams Left & Right */}
      {SKILLS.map((_, i) => {
        const y = 114 + i * 74
        return (
          <g key={`sb-${i}`}>
            <path d={`M 262 ${y} C 360 ${y}, 395 236, 476 236`} stroke="rgba(14,17,22,0.08)" strokeWidth="1.2" strokeDasharray="4 5" />
            <path
              id={`skill-beam-${i}`}
              d={`M 262 ${y} C 360 ${y}, 395 236, 476 236`}
              stroke="#2563EB"
              strokeWidth="2.4"
              strokeDasharray="320"
            />
          </g>
        )
      })}

      {KNOWLEDGE.map((_, i) => {
        const y = 114 + i * 74
        return (
          <g key={`kb-${i}`}>
            <path d={`M 858 ${y} C 760 ${y}, 725 236, 644 236`} stroke="rgba(14,17,22,0.08)" strokeWidth="1.2" strokeDasharray="4 5" />
            <path
              id={`know-beam-${i}`}
              d={`M 858 ${y} C 760 ${y}, 725 236, 644 236`}
              stroke="#059669"
              strokeWidth="2.4"
              strokeDasharray="320"
            />
          </g>
        )
      })}

      {/* Left Skill Nodes */}
      {SKILLS.map((label, i) => {
        const y = 88 + i * 74
        const lit = current.activeSkills.includes(i)
        return (
          <g key={label} id={`skill-node-${i}`}>
            <rect
              x="58"
              y={y}
              width="200"
              height="52"
              rx="12"
              fill={lit ? '#EFF6FF' : '#FFFFFF'}
              stroke={lit ? '#2563EB' : 'rgba(14,17,22,0.14)'}
              strokeWidth={lit ? '1.8' : '1'}
            />
            <circle cx="84" cy={y + 26} r="9" fill={lit ? '#2563EB' : '#E2E6EE'} />
            <text x="104" y={y + 31} fontFamily="Inter, sans-serif" fontSize="13.5" fontWeight="700" fill="#09090B">
              {label}
            </text>
          </g>
        )
      })}

      {/* Right Knowledge Nodes */}
      {KNOWLEDGE.map((label, i) => {
        const y = 88 + i * 74
        const lit = current.activeKnowledge.includes(i)
        return (
          <g key={label} id={`know-node-${i}`}>
            <rect
              x="862"
              y={y}
              width="200"
              height="52"
              rx="12"
              fill={lit ? '#ECFDF5' : '#FFFFFF'}
              stroke={lit ? '#059669' : 'rgba(14,17,22,0.14)'}
              strokeWidth={lit ? '1.8' : '1'}
            />
            <rect x="880" y={y + 18} width="16" height="16" rx="4" fill={lit ? '#059669' : '#E2E6EE'} />
            <text x="908" y={y + 31} fontFamily="Inter, sans-serif" fontSize="13.5" fontWeight="700" fill="#09090B">
              {label}
            </text>
          </g>
        )
      })}

      {/* Center Agent Harness Core */}
      <g>
        <circle id="core-ring-spin" cx="560" cy="236" r="88" stroke="#2563EB" strokeOpacity="0.28" strokeWidth="1.5" strokeDasharray="8 8" />
        <circle cx="560" cy="236" r="72" fill="#09090B" />
        <text x="560" y="226" textAnchor="middle" fontFamily="JetBrains Mono, monospace" fontSize="10" letterSpacing="1.6" fill="#8EA5FF">
          CONTEXT CORE
        </text>
        <text x="560" y="248" textAnchor="middle" fontFamily="Inter, sans-serif" fontSize="16" fontWeight="700" fill="#FFFFFF">
          按需最小装配
        </text>
        <g id="token-tag">
          <rect x="506" y="280" width="108" height="24" rx="12" fill="#2563EB" />
          <text x="560" y="296" textAnchor="middle" fontFamily="JetBrains Mono, monospace" fontSize="10.5" fontWeight="700" fill="#FFFFFF">
            {current.saved}
          </text>
        </g>
      </g>

      {/* Bottom Deliverable Artifact */}
      <line x1="560" y1="308" x2="560" y2="378" stroke="#059669" strokeWidth="1.8" strokeDasharray="3 4" />
      <g id="out-artifact">
        <rect x="424" y="382" width="272" height="52" rx="14" fill="#ECFDF5" stroke="#059669" strokeWidth="1.6" />
        <text x="560" y="405" textAnchor="middle" fontFamily="JetBrains Mono, monospace" fontSize="9.5" fontWeight="700" fill="#059669">
          DELIVERABLE OUTPUT ✓
        </text>
        <text x="560" y="423" textAnchor="middle" fontFamily="Inter, sans-serif" fontSize="14" fontWeight="700" fill="#09090B">
          {current.deliverable}
        </text>
      </g>
    </svg>
  )
}
