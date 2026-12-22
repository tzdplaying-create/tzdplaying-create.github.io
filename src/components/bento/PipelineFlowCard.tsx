import type { MouseEvent } from 'react'

interface CardProps {
  onSpotlight: (e: MouseEvent<HTMLElement>) => void
}

export function PipelineFlowCard({ onSpotlight }: CardProps) {
  return (
    <article className="bento-card bento-card--wide" onMouseMove={onSpotlight} data-reveal>
      <div className="bento-card__stage" aria-hidden="true">
        <svg className="bento-svg" viewBox="0 0 560 220" fill="none">
          {/* Thick Smooth Rounded Bezier Base Tracks */}
          <path d="M 122 110 C 166 110, 174 110, 214 110" stroke="#CBD5E1" strokeWidth="4" strokeLinecap="round" />
          <path d="M 328 110 C 378 110, 384 44, 424 44" stroke="#CBD5E1" strokeWidth="4" strokeLinecap="round" />
          <path d="M 328 110 C 374 110, 386 110, 424 110" stroke="#CBD5E1" strokeWidth="4" strokeLinecap="round" />
          <path d="M 328 110 C 378 110, 384 176, 424 176" stroke="#CBD5E1" strokeWidth="4" strokeLinecap="round" />

          {/* Crisp Rounded Flowing Data Strokes (Zero Neon Blur) */}
          <path
            className="pipe-particle"
            d="M 122 110 C 166 110, 174 110, 214 110"
            stroke="#2563EB"
            strokeWidth="4.2"
            strokeLinecap="round"
          />
          <path
            className="pipe-particle pipe-particle--d1"
            d="M 328 110 C 378 110, 384 44, 424 44"
            stroke="#2563EB"
            strokeWidth="4.2"
            strokeLinecap="round"
          />
          <path
            className="pipe-particle pipe-particle--d2"
            d="M 328 110 C 374 110, 386 110, 424 110"
            stroke="#EA580C"
            strokeWidth="4.2"
            strokeLinecap="round"
          />
          <path
            className="pipe-particle pipe-particle--d3"
            d="M 328 110 C 378 110, 384 176, 424 176"
            stroke="#059669"
            strokeWidth="4.2"
            strokeLinecap="round"
          />

          {/* Source Solid Pill Node */}
          <g transform="translate(22, 86)">
            <rect x="0" y="0" width="100" height="48" rx="16" fill="#FFFFFF" />
            <text x="50" y="29" textAnchor="middle" fontFamily="Inter, Noto Sans SC, sans-serif" fontSize="12.5" fontWeight="700" fill="#0F172A">
              报告 / BOM
            </text>
          </g>

          {/* Center Dark Anchor Hub */}
          <g transform="translate(214, 80)">
            <rect x="0" y="0" width="114" height="60" rx="18" fill="#0F172A" />
            <text x="57" y="35" textAnchor="middle" fontFamily="Inter, Noto Sans SC, sans-serif" fontSize="13" fontWeight="700" fill="#FFFFFF">
              Skill × 知识库
            </text>
          </g>

          {/* Downstream Node 1: ESO Assembly */}
          <g transform="translate(424, 22)">
            <rect className="pipe-node-halo pipe-node-halo--d1" x="-5" y="-5" width="124" height="54" rx="19" stroke="#60A5FA" strokeWidth="2.4" />
            <rect className="pipe-node-box pipe-node-box--d1" x="0" y="0" width="114" height="44" rx="15" fill="#FFFFFF" />
            <text x="57" y="26.5" textAnchor="middle" fontFamily="Inter, Noto Sans SC, sans-serif" fontSize="12" fontWeight="700" fill="#0F172A">
              ESO 交付装配
            </text>
          </g>

          {/* Downstream Node 2: Playwright FMEA */}
          <g transform="translate(424, 88)">
            <rect className="pipe-node-halo pipe-node-halo--d2" x="-5" y="-5" width="124" height="54" rx="19" stroke="#FB923C" strokeWidth="2.4" />
            <rect className="pipe-node-box pipe-node-box--d2 pipe-node-box--orange" x="0" y="0" width="114" height="44" rx="15" fill="#FFFFFF" />
            <text x="57" y="26.5" textAnchor="middle" fontFamily="Inter, Noto Sans SC, sans-serif" fontSize="12" fontWeight="700" fill="#0F172A">
              FMEA 网页填报
            </text>
          </g>

          {/* Downstream Node 3: 4-Level Auto Archive */}
          <g transform="translate(424, 154)">
            <rect className="pipe-node-halo pipe-node-halo--d3" x="-5" y="-5" width="124" height="54" rx="19" stroke="#34D399" strokeWidth="2.4" />
            <rect x="0" y="0" width="114" height="44" rx="15" fill="#2563EB" />
            <text x="57" y="26.5" textAnchor="middle" fontFamily="Inter, Noto Sans SC, sans-serif" fontSize="12" fontWeight="700" fill="#FFFFFF">
              四级目录归档
            </text>
          </g>
        </svg>
      </div>

      <div className="bento-card__copy">
        <div className="bento-card__head">
          <h3 className="bento-card__title">自动化数据流转管线</h3>
        </div>
        <p className="bento-card__desc">
          一次提取同时驱动交付包制作、Playwright 网页填报与多级目录归类。
        </p>
      </div>
    </article>
  )
}
