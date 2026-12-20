import type { MouseEvent } from 'react'

interface CardProps {
  onSpotlight: (e: MouseEvent<HTMLElement>) => void
}

export function InfoExtractCard({ onSpotlight }: CardProps) {
  return (
    <article className="bento-card bento-card--compact" onMouseMove={onSpotlight} data-reveal>
      <div className="bento-card__stage" aria-hidden="true">
        <svg className="bento-svg" viewBox="0 0 360 220" fill="none">
          <defs>
            <linearGradient id="beamWake" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#2563EB" stopOpacity="0" />
              <stop offset="100%" stopColor="#2563EB" stopOpacity="0.22" />
            </linearGradient>
            <clipPath id="wireframeClip">
              <rect x="44" y="42" width="272" height="156" rx="6" />
            </clipPath>
          </defs>

          {/* Mini Interface Wireframe Shell */}
          <rect x="40" y="16" width="280" height="188" rx="12" fill="#FFFFFF" stroke="rgba(9,9,11,0.13)" />
          <line x1="40" y1="42" x2="320" y2="42" stroke="rgba(9,9,11,0.07)" />
          <circle cx="56" cy="29" r="3" fill="#D4D4D8" />
          <circle cx="66" cy="29" r="3" fill="#D4D4D8" />
          <circle cx="76" cy="29" r="3" fill="#D4D4D8" />
          <text x="306" y="32" textAnchor="end" fontFamily="JetBrains Mono, monospace" fontSize="8.5" fill="#71717A">
            OPTICAL EXTRACT
          </text>

          {/* Static Wireframe Skeleton Inside */}
          <rect x="58" y="56" width="84" height="6" rx="3" fill="#E4E4E7" />
          <rect x="58" y="69" width="136" height="5" rx="2.5" fill="#F4F4F6" />

          {/* Target Block 1 Base */}
          <rect x="58" y="84" width="244" height="32" rx="6" fill="#FAFAFA" stroke="rgba(9,9,11,0.08)" />
          <text x="68" y="103" fontFamily="JetBrains Mono, monospace" fontSize="9.5" fill="#52525B">
            报告编号: SH-26-08412
          </text>

          {/* Divider lines */}
          <rect x="58" y="126" width="110" height="5" rx="2.5" fill="#E4E4E7" />
          <rect x="178" y="126" width="76" height="5" rx="2.5" fill="#F4F4F6" />

          {/* Target Block 2 Base */}
          <rect x="58" y="142" width="244" height="38" rx="6" fill="#FAFAFA" stroke="rgba(9,9,11,0.08)" />
          <text x="68" y="164" fontFamily="JetBrains Mono, monospace" fontSize="9.5" fill="#52525B">
            检验判定: PASS · 符合标准
          </text>

          {/* Animated Hit Reticle 1 + "已提取" Badge */}
          <g className="extract-hit-1">
            <rect x="56" y="82" width="248" height="36" rx="7" fill="rgba(37,99,235,0.07)" stroke="#2563EB" strokeWidth="1.4" />
            <rect x="242" y="90" width="54" height="20" rx="10" fill="#059669" />
            <text x="269" y="103" textAnchor="middle" fontFamily="Inter, Noto Sans SC, sans-serif" fontSize="9" fontWeight="600" fill="#FFFFFF">
              已提取 ✓
            </text>
          </g>

          {/* Animated Hit Reticle 2 + "已提取" Badge */}
          <g className="extract-hit-2">
            <rect x="56" y="140" width="248" height="42" rx="7" fill="rgba(37,99,235,0.07)" stroke="#2563EB" strokeWidth="1.4" />
            <rect x="242" y="151" width="54" height="20" rx="10" fill="#059669" />
            <text x="269" y="164" textAnchor="middle" fontFamily="Inter, Noto Sans SC, sans-serif" fontSize="9" fontWeight="600" fill="#FFFFFF">
              已提取 ✓
            </text>
          </g>

          {/* Sweeping Fine Scan Light Beam Clipped inside Wireframe */}
          <g clipPath="url(#wireframeClip)">
            <g className="extract-beam">
              <rect x="44" y="22" width="272" height="26" fill="url(#beamWake)" />
              <line x1="44" y1="48" x2="316" y2="48" stroke="#2563EB" strokeWidth="1.8" />
            </g>
          </g>
        </svg>
      </div>

      <div className="bento-card__copy">
        <div className="bento-card__head">
          <h3 className="bento-card__title">信息识别与精准抓取</h3>
          <span className="bento-card__code">02 / EXTRACT</span>
        </div>
        <p className="bento-card__desc">
          结合领域术语表定位关键字段，自动框选抽取并保留原文溯源锚点。
        </p>
      </div>
    </article>
  )
}
