import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { gsap } from 'gsap'

interface GatePacket {
  code: string
  label: string
  anomaly: boolean
  reason: string
}

const PACKETS: GatePacket[] = [
  { code: 'PN-80412', label: '发泡总成交付包', anomaly: false, reason: '18/18 项校验通过' },
  { code: 'PN-80419', label: '侧翼材料报告', anomaly: true, reason: '报告超期 · 生成补问单' },
  { code: 'PN-80425', label: '骨架图纸版次', anomaly: true, reason: 'BOM 与图纸冲突拦截' },
  { code: 'PN-80431', label: '调节机构交付包', anomaly: false, reason: '重开断言校验通过' },
]

interface Props {
  paused: boolean
  stepSignal: number
}

export function AuditGateStage({ paused, stepSignal }: Props) {
  const svgRef = useRef<SVGSVGElement>(null)
  const tlRef = useRef<gsap.core.Timeline | null>(null)
  const [idx, setIdx] = useState(0)

  const pkt = PACKETS[idx]

  useEffect(() => {
    if (stepSignal === 0) return
    setIdx((i) => (i + 1) % PACKETS.length)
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
      gsap.set('#moving-pkt', { x: 0, y: 0, opacity: 0, scale: 0.9, transformOrigin: 'center center' })
      gsap.set('#prism-pulse', { scale: 0.85, opacity: 0, transformOrigin: '480px 230px' })
      gsap.set('#route-warn, #route-pass', { strokeDashoffset: 360, opacity: 0 })
      gsap.set('#reviewer-card', { scale: 1, stroke: 'rgba(14,17,22,0.14)' })
      gsap.set('#sealed-box', { scale: 1, stroke: 'rgba(14,17,22,0.14)' })
      gsap.set('#gate-status-badge', { opacity: 0, scale: 0.8, transformOrigin: 'center center' })

      if (reduced) {
        gsap.set('#moving-pkt', { x: 260, y: 0, opacity: 1, scale: 1 })
        gsap.set('#gate-status-badge', { opacity: 1, scale: 1 })
        return
      }

      const tl = gsap.timeline({
        paused,
        onComplete: () => setIdx((i) => (i + 1) % PACKETS.length),
      })

      // Enter from left → glide into central Audit Prism
      tl.to('#moving-pkt', { opacity: 1, scale: 1, duration: 0.3 }, 0.1)
        .to('#moving-pkt', { x: 292, duration: 0.85, ease: 'power2.inOut' }, 0.2)
        .to('#prism-pulse', { scale: 1.22, opacity: 0.85, duration: 0.32, ease: 'power2.out' }, 1.0)
        .to('#prism-pulse', { opacity: 0, duration: 0.35 }, 1.32)

      if (pkt.anomaly) {
        // Deflect UP to Reviewer Human Gate
        tl.to('#route-warn', { opacity: 1, strokeDashoffset: 0, duration: 0.72, ease: 'power2.out' }, 1.15)
          .to('#moving-pkt', { x: 644, y: -112, scale: 0.92, duration: 0.85, ease: 'power3.inOut' }, 1.2)
          .to('#moving-pkt', { opacity: 0, scale: 0.65, duration: 0.24 }, 1.98)
          .to('#reviewer-card', { stroke: '#B54532', duration: 0.25 }, 1.96)
          .to('#gate-status-badge', { opacity: 1, scale: 1, duration: 0.38, ease: 'back.out(2)' }, 2.02)
      } else {
        // Route DOWN to Sealed Deliverable Package
        tl.to('#route-pass', { opacity: 1, strokeDashoffset: 0, duration: 0.72, ease: 'power2.out' }, 1.15)
          .to('#moving-pkt', { x: 644, y: 112, scale: 0.92, duration: 0.85, ease: 'power3.inOut' }, 1.2)
          .to('#moving-pkt', { opacity: 0, scale: 0.65, duration: 0.24 }, 1.98)
          .to('#sealed-box', { stroke: '#26644C', duration: 0.25 }, 1.96)
          .to('#gate-status-badge', { opacity: 1, scale: 1, duration: 0.38, ease: 'back.out(2)' }, 2.02)
      }

      tl.to({}, { duration: 1.7 })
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
      aria-label="多源工程资料流经自动核验棱镜，合规件自动封装为签章交付包，缺失或冲突异常件自动拦截分流至人工 Reviewer 拍板"
    >
      <text x="58" y="36" fontFamily="JetBrains Mono, monospace" fontSize="11" letterSpacing="1.6" fill="#767F8D">
        INPUT STREAM · BOM / 图纸 / 报告
      </text>
      <text x="480" y="36" textAnchor="middle" fontFamily="JetBrains Mono, monospace" fontSize="11" letterSpacing="1.6" fill="#1B3698" fontWeight="600">
        RULE &amp; ASSERTION PRISM
      </text>
      <text x="1062" y="36" textAnchor="end" fontFamily="JetBrains Mono, monospace" fontSize="11" letterSpacing="1.6" fill="#767F8D">
        BIFURCATED OUTPUT
      </text>

      {/* Main Track & Bifurcated Rails */}
      <line x1="190" y1="230" x2="412" y2="230" stroke="rgba(14,17,22,0.14)" strokeWidth="1.6" strokeDasharray="4 6" />
      <path d="M 548 230 C 624 230, 646 124, 744 124" stroke="rgba(14,17,22,0.12)" strokeWidth="1.6" strokeDasharray="4 6" />
      <path d="M 548 230 C 624 230, 646 336, 744 336" stroke="rgba(14,17,22,0.12)" strokeWidth="1.6" strokeDasharray="4 6" />

      <path id="route-warn" d="M 548 230 C 624 230, 646 124, 744 124" stroke="#B54532" strokeWidth="2.8" strokeDasharray="360" />
      <path id="route-pass" d="M 548 230 C 624 230, 646 336, 744 336" stroke="#26644C" strokeWidth="2.8" strokeDasharray="360" />

      {/* Moving Engineering Packet */}
      <g id="moving-pkt">
        <rect
          x="64"
          y="194"
          width="156"
          height="72"
          rx="12"
          fill="#FCFBF8"
          stroke={pkt.anomaly ? '#B54532' : '#1B3698'}
          strokeWidth="1.8"
        />
        <text x="80" y="220" fontFamily="JetBrains Mono, monospace" fontSize="11" fontWeight="700" fill={pkt.anomaly ? '#B54532' : '#1B3698'}>
          {pkt.code}
        </text>
        <text x="80" y="242" fontFamily="Inter, sans-serif" fontSize="13" fontWeight="700" fill="#141413">
          {pkt.label}
        </text>
      </g>

      {/* Center Verification Prism */}
      <g>
        <polygon id="prism-pulse" points="480,144 562,230 480,316 398,230" fill="none" stroke={pkt.anomaly ? '#B54532' : '#26644C'} strokeWidth="2.5" />
        <polygon points="480,158 550,230 480,302 410,230" fill="#FCFBF8" stroke="#1B3698" strokeWidth="2" />
        <text x="480" y="224" textAnchor="middle" fontFamily="JetBrains Mono, monospace" fontSize="10" fontWeight="700" fill="#1B3698">
          AUDIT GATE
        </text>
        <text x="480" y="244" textAnchor="middle" fontFamily="Inter, sans-serif" fontSize="12.5" fontWeight="700" fill="#141413">
          五类异常核验
        </text>
      </g>

      {/* Upper Right: Reviewer Human Gate */}
      <g transform="translate(744, 62)">
        <rect id="reviewer-card" x="0" y="0" width="318" height="128" rx="16" fill="#FCFBF8" stroke="rgba(14,17,22,0.14)" strokeWidth="1.6" />
        <rect x="18" y="18" width="112" height="22" rx="11" fill="#F9EBE7" />
        <text x="74" y="33" textAnchor="middle" fontFamily="JetBrains Mono, monospace" fontSize="9.5" fontWeight="700" fill="#B54532">
          HUMAN REVIEWER
        </text>
        <text x="18" y="68" fontFamily="Inter, sans-serif" fontSize="15" fontWeight="700" fill="#141413">
          异常拦截 · 人工终审拍板
        </text>
        <text x="18" y="92" fontFamily="Inter, sans-serif" fontSize="12.5" fill="#464E5A">
          {pkt.anomaly ? `${pkt.code} · ${pkt.reason}` : '缺失 / 冲突 / 超期项自动生成补问单'}
        </text>
      </g>

      {/* Lower Right: Sealed Deliverable Package */}
      <g transform="translate(744, 272)">
        <rect id="sealed-box" x="0" y="0" width="318" height="128" rx="16" fill="#FCFBF8" stroke="rgba(14,17,22,0.14)" strokeWidth="1.6" />
        <rect x="18" y="18" width="122" height="22" rx="11" fill="#E6F1EC" />
        <text x="79" y="33" textAnchor="middle" fontFamily="JetBrains Mono, monospace" fontSize="9.5" fontWeight="700" fill="#26644C">
          AUTO DELIVERABLE
        </text>
        <text x="18" y="68" fontFamily="Inter, sans-serif" fontSize="15" fontWeight="700" fill="#141413">
          签章交付包自动归档
        </text>
        <text x="18" y="92" fontFamily="Inter, sans-serif" fontSize="12.5" fill="#464E5A">
          {!pkt.anomaly ? `${pkt.code} · ${pkt.reason}` : '重开断言通过 · 直接输出工作簿与 PDF'}
        </text>
      </g>

      {/* Status Confirmation Pill */}
      <g
        id="gate-status-badge"
        transform={pkt.anomaly ? 'translate(982, 84)' : 'translate(982, 294)'}
      >
        <rect x="-56" y="-12" width="112" height="24" rx="12" fill={pkt.anomaly ? '#B54532' : '#26644C'} />
        <text x="0" y="3.5" textAnchor="middle" fontFamily="JetBrains Mono, monospace" fontSize="10" fontWeight="700" fill="#FCFBF8">
          {pkt.anomaly ? 'INTERCEPTED !' : 'SEALED ✓'}
        </text>
      </g>
    </svg>
  )
}
