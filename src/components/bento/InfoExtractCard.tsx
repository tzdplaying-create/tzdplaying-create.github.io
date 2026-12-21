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
              <stop offset="100%" stopColor="#2563EB" stopOpacity="0.2" />
            </linearGradient>
            <clipPath id="wireframeClip">
              <rect x="34" y="20" width="292" height="180" rx="18" />
            </clipPath>
          </defs>

          {/* Smooth Borderless Document Surface */}
          <rect x="34" y="16" width="292" height="188" rx="20" fill="#FFFFFF" />

          {/* Clean Minimal Skeleton Lines */}
          <rect x="56" y="38" width="96" height="8" rx="4" fill="#CBD5E1" />
          <rect x="56" y="54" width="152" height="6" rx="3" fill="#E2E8F0" />

          {/* Target Block 1 Base */}
          <rect x="54" y="76" width="252" height="38" rx="12" fill="#F1F5F9" />
          <text x="68" y="99" fontFamily="Inter, Noto Sans SC, sans-serif" fontSize="11" fontWeight="600" fill="#475569">
            报告编号：SH-26-08412
          </text>

          {/* Subtle Divider Skeleton */}
          <rect x="56" y="125" width="114" height="6" rx="3" fill="#E2E8F0" />

          {/* Target Block 2 Base */}
          <rect x="54" y="142" width="252" height="40" rx="12" fill="#F1F5F9" />
          <text x="68" y="166" fontFamily="Inter, Noto Sans SC, sans-serif" fontSize="11" fontWeight="600" fill="#475569">
            检验判定：PASS · 符合标准
          </text>

          {/* Animated Smooth Hit Pill 1 */}
          <g className="extract-hit-1">
            <rect x="54" y="76" width="252" height="38" rx="12" fill="#EAF1FE" stroke="#2563EB" strokeWidth="2.2" />
            <text x="68" y="99" fontFamily="Inter, Noto Sans SC, sans-serif" fontSize="11" fontWeight="700" fill="#0F172A">
              报告编号：SH-26-08412
            </text>
            <rect x="236" y="84" width="60" height="22" rx="11" fill="#059669" />
            <text x="266" y="98.5" textAnchor="middle" fontFamily="Inter, Noto Sans SC, sans-serif" fontSize="9.5" fontWeight="700" fill="#FFFFFF">
              已提取 ✓
            </text>
          </g>

          {/* Animated Smooth Hit Pill 2 */}
          <g className="extract-hit-2">
            <rect x="54" y="142" width="252" height="40" rx="12" fill="#EAF1FE" stroke="#2563EB" strokeWidth="2.2" />
            <text x="68" y="166" fontFamily="Inter, Noto Sans SC, sans-serif" fontSize="11" fontWeight="700" fill="#0F172A">
              检验判定：PASS · 符合标准
            </text>
            <rect x="236" y="151" width="60" height="22" rx="11" fill="#059669" />
            <text x="266" y="165.5" textAnchor="middle" fontFamily="Inter, Noto Sans SC, sans-serif" fontSize="9.5" fontWeight="700" fill="#FFFFFF">
              已提取 ✓
            </text>
          </g>

          {/* Smooth Sweeping Scan Light Beam */}
          <g clipPath="url(#wireframeClip)">
            <g className="extract-beam">
              <rect x="34" y="18" width="292" height="28" fill="url(#beamWake)" />
              <line x1="34" y1="46" x2="326" y2="46" stroke="#2563EB" strokeWidth="2.5" strokeLinecap="round" />
            </g>
          </g>
        </svg>
      </div>

      <div className="bento-card__copy">
        <div className="bento-card__head">
          <h3 className="bento-card__title">信息识别与精准抓取</h3>
        </div>
        <p className="bento-card__desc">
          结合领域术语表定位关键字段，自动框选抽取并保留原文溯源锚点。
        </p>
      </div>
    </article>
  )
}
