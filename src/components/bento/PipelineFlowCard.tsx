import type { MouseEvent } from 'react'

interface CardProps {
  onSpotlight: (e: MouseEvent<HTMLElement>) => void
}

export function PipelineFlowCard({ onSpotlight }: CardProps) {
  return (
    <article className="bento-card bento-card--wide" onMouseMove={onSpotlight} data-reveal>
      <div className="bento-card__stage" aria-hidden="true">
        <svg className="bento-svg" viewBox="0 0 560 220" fill="none">
          <defs>
            <filter id="particleGlow" x="-40%" y="-40%" width="180%" height="180%">
              <feGaussianBlur stdDeviation="2.5" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>

          {/* Static Smooth Bezier Rails */}
          <path d="M 118 110 C 166 110, 174 110, 218 110" stroke="rgba(9,9,11,0.12)" strokeWidth="1.5" />
          <path d="M 326 110 C 378 110, 384 44, 428 44" stroke="rgba(9,9,11,0.12)" strokeWidth="1.5" />
          <path d="M 326 110 C 374 110, 386 110, 428 110" stroke="rgba(9,9,11,0.12)" strokeWidth="1.5" />
          <path d="M 326 110 C 378 110, 384 176, 428 176" stroke="rgba(9,9,11,0.12)" strokeWidth="1.5" />

          {/* Glowing Flowing Data Particles (stroke-dashoffset) */}
          <path
            className="pipe-particle"
            d="M 118 110 C 166 110, 174 110, 218 110"
            stroke="#2563EB"
            strokeWidth="2.6"
            strokeLinecap="round"
            filter="url(#particleGlow)"
          />
          <path
            className="pipe-particle pipe-particle--d1"
            d="M 326 110 C 378 110, 384 44, 428 44"
            stroke="#2563EB"
            strokeWidth="2.6"
            strokeLinecap="round"
            filter="url(#particleGlow)"
          />
          <path
            className="pipe-particle pipe-particle--d2"
            d="M 326 110 C 374 110, 386 110, 428 110"
            stroke="#2563EB"
            strokeWidth="2.6"
            strokeLinecap="round"
            filter="url(#particleGlow)"
          />
          <path
            className="pipe-particle pipe-particle--d3"
            d="M 326 110 C 378 110, 384 176, 428 176"
            stroke="#059669"
            strokeWidth="2.6"
            strokeLinecap="round"
            filter="url(#particleGlow)"
          />

          {/* Source Node: Raw Input */}
          <g transform="translate(26, 84)">
            <rect x="0" y="0" width="92" height="52" rx="10" fill="#FFFFFF" stroke="rgba(9,9,11,0.14)" />
            <text x="46" y="23" textAnchor="middle" fontFamily="JetBrains Mono, monospace" fontSize="8.5" fill="#71717A">
              SOURCE
            </text>
            <text x="46" y="38" textAnchor="middle" fontFamily="Inter, Noto Sans SC, sans-serif" fontSize="11" fontWeight="600" fill="#09090B">
              报告 / BOM
            </text>
          </g>

          {/* Center Node: Context Hub */}
          <g transform="translate(218, 76)">
            <rect x="0" y="0" width="108" height="68" rx="13" fill="#09090B" />
            <circle cx="16" cy="16" r="3" fill="#3B82F6" />
            <text x="54" y="31" textAnchor="middle" fontFamily="JetBrains Mono, monospace" fontSize="8.5" letterSpacing="1" fill="#93C5FD">
              CONTEXT HUB
            </text>
            <text x="54" y="49" textAnchor="middle" fontFamily="Inter, Noto Sans SC, sans-serif" fontSize="11.5" fontWeight="600" fill="#FFFFFF">
              Skill × 知识库
            </text>
          </g>

          {/* Downstream Node 1: ESO Assembly */}
          <g transform="translate(428, 22)">
            <rect className="pipe-node-halo pipe-node-halo--d1" x="-4" y="-4" width="116" height="52" rx="13" stroke="#2563EB" strokeWidth="1.4" />
            <rect className="pipe-node-box pipe-node-box--d1" x="0" y="0" width="108" height="44" rx="10" fill="#FFFFFF" stroke="rgba(9,9,11,0.12)" strokeWidth="1.2" />
            <text x="54" y="19" textAnchor="middle" fontFamily="JetBrains Mono, monospace" fontSize="8" fill="#2563EB">
              DELIVERABLE
            </text>
            <text x="54" y="34" textAnchor="middle" fontFamily="Inter, Noto Sans SC, sans-serif" fontSize="10.5" fontWeight="600" fill="#09090B">
              ESO 交付装配
            </text>
          </g>

          {/* Downstream Node 2: Playwright FMEA */}
          <g transform="translate(428, 88)">
            <rect className="pipe-node-halo pipe-node-halo--d2" x="-4" y="-4" width="116" height="52" rx="13" stroke="#2563EB" strokeWidth="1.4" />
            <rect className="pipe-node-box pipe-node-box--d2" x="0" y="0" width="108" height="44" rx="10" fill="#FFFFFF" stroke="rgba(9,9,11,0.12)" strokeWidth="1.2" />
            <text x="54" y="19" textAnchor="middle" fontFamily="JetBrains Mono, monospace" fontSize="8" fill="#2563EB">
              PLAYWRIGHT
            </text>
            <text x="54" y="34" textAnchor="middle" fontFamily="Inter, Noto Sans SC, sans-serif" fontSize="10.5" fontWeight="600" fill="#09090B">
              FMEA 网页填报
            </text>
          </g>

          {/* Downstream Node 3: 4-Level Auto Archive */}
          <g transform="translate(428, 154)">
            <rect className="pipe-node-halo pipe-node-halo--d3" x="-4" y="-4" width="116" height="52" rx="13" stroke="#059669" strokeWidth="1.4" />
            <rect className="pipe-node-box pipe-node-box--d3" x="0" y="0" width="108" height="44" rx="10" fill="#FFFFFF" stroke="rgba(9,9,11,0.12)" strokeWidth="1.2" />
            <text x="54" y="19" textAnchor="middle" fontFamily="JetBrains Mono, monospace" fontSize="8" fill="#059669">
              AUTO FILING
            </text>
            <text x="54" y="34" textAnchor="middle" fontFamily="Inter, Noto Sans SC, sans-serif" fontSize="10.5" fontWeight="600" fill="#09090B">
              四级目录归档
            </text>
          </g>
        </svg>
      </div>

      <div className="bento-card__copy">
        <div className="bento-card__head">
          <h3 className="bento-card__title">自动化数据流转管线</h3>
          <span className="bento-card__code">03 / PIPELINE</span>
        </div>
        <p className="bento-card__desc">
          一次提取同时驱动交付包制作、Playwright 网页填报与多级目录归类。
        </p>
      </div>
    </article>
  )
}
