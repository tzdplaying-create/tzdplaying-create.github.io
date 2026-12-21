import type { MouseEvent } from 'react'

interface CardProps {
  onSpotlight: (e: MouseEvent<HTMLElement>) => void
}

export function FileTransferCard({ onSpotlight }: CardProps) {
  return (
    <article className="bento-card bento-card--wide" onMouseMove={onSpotlight} data-reveal>
      <div className="bento-card__stage" aria-hidden="true">
        <svg className="bento-svg" viewBox="0 0 560 220" fill="none">
          <defs>
            <linearGradient id="scanGlowH" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#2563EB" stopOpacity="0" />
              <stop offset="50%" stopColor="#2563EB" stopOpacity="0.32" />
              <stop offset="100%" stopColor="#2563EB" stopOpacity="0" />
            </linearGradient>
          </defs>

          {/* Smooth Thick Rounded Bezier Rails */}
          <path d="M 48 110 L 216 110" stroke="#CBD5E1" strokeWidth="4" strokeLinecap="round" />
          <path d="M 304 110 C 336 110, 344 53, 376 53" stroke="#93C5FD" strokeWidth="3.5" strokeLinecap="round" />
          <path d="M 304 110 L 376 110" stroke="#2563EB" strokeWidth="3.5" strokeLinecap="round" />
          <path d="M 304 110 C 336 110, 344 167, 376 167" stroke="#6EE7B7" strokeWidth="3.5" strokeLinecap="round" />

          {/* Animated Incoming File A (PDF) */}
          <g className="bento-file-a">
            <rect x="34" y="74" width="58" height="72" rx="14" fill="#FFFFFF" />
            <rect x="44" y="86" width="28" height="14" rx="7" fill="#0F172A" />
            <text x="58" y="96" textAnchor="middle" fontFamily="JetBrains Mono, monospace" fontSize="7" fontWeight="700" fill="#FFFFFF">
              PDF
            </text>
            <rect x="44" y="108" width="38" height="5" rx="2.5" fill="#CBD5E1" />
            <rect x="44" y="118" width="28" height="5" rx="2.5" fill="#E2E8F0" />
            <rect x="44" y="128" width="34" height="5" rx="2.5" fill="#E2E8F0" />
          </g>

          {/* Animated Incoming File B (DOC) */}
          <g className="bento-file-b">
            <rect x="34" y="74" width="58" height="72" rx="14" fill="#FFFFFF" />
            <rect x="44" y="86" width="30" height="14" rx="7" fill="#2563EB" />
            <text x="59" y="96" textAnchor="middle" fontFamily="JetBrains Mono, monospace" fontSize="7" fontWeight="700" fill="#FFFFFF">
              DOC
            </text>
            <rect x="44" y="108" width="38" height="5" rx="2.5" fill="#BFDBFE" />
            <rect x="44" y="118" width="30" height="5" rx="2.5" fill="#E2E8F0" />
            <rect x="44" y="128" width="24" height="5" rx="2.5" fill="#E2E8F0" />
          </g>

          {/* Center Processing & Optical Scan Hub */}
          <g transform="translate(216, 60)">
            <rect className="bento-core-ring" x="-7" y="-7" width="102" height="114" rx="24" stroke="#60A5FA" strokeWidth="2.5" />
            <rect x="0" y="0" width="88" height="100" rx="20" fill="#0F172A" />

            {/* Inner Soft Document Block */}
            <rect x="24" y="22" width="40" height="48" rx="9" fill="#1E293B" />
            <rect x="32" y="34" width="24" height="4.5" rx="2.25" fill="#94A3B8" />
            <rect x="32" y="44" width="18" height="4.5" rx="2.25" fill="#475569" />
            <rect x="32" y="54" width="22" height="4.5" rx="2.25" fill="#475569" />

            {/* Animated Laser Scan Sweep */}
            <g className="bento-scan-laser">
              <rect x="10" y="36" width="68" height="18" rx="6" fill="url(#scanGlowH)" />
              <line x1="12" y1="45" x2="76" y2="45" stroke="#60A5FA" strokeWidth="2.5" strokeLinecap="round" />
            </g>

            <text x="44" y="86" textAnchor="middle" fontFamily="Inter, Noto Sans SC, sans-serif" fontSize="9.5" fontWeight="600" fill="#CBD5E1">
              本地解析
            </text>
          </g>

          {/* Right: Smooth Rounded Structured Data Pills */}
          <g transform="translate(376, 31)">
            <g transform="translate(0, 0)">
              <g className="bento-row-1">
                <rect x="0" y="0" width="156" height="44" rx="14" fill="#FFFFFF" />
                <circle cx="17" cy="22" r="4.5" fill="#2563EB" />
                <text x="30" y="19" fontFamily="Inter, Noto Sans SC, sans-serif" fontSize="9" fontWeight="600" fill="#64748B">
                  报告编号
                </text>
                <text x="30" y="34" fontFamily="JetBrains Mono, monospace" fontSize="11" fontWeight="700" fill="#0F172A">
                  SH-26-08412
                </text>
              </g>
            </g>

            <g transform="translate(0, 57)">
              <g className="bento-row-2">
                <rect x="0" y="0" width="156" height="44" rx="14" fill="#FFFFFF" />
                <circle cx="17" cy="22" r="4.5" fill="#2563EB" />
                <text x="30" y="19" fontFamily="Inter, Noto Sans SC, sans-serif" fontSize="9" fontWeight="600" fill="#64748B">
                  材料牌号
                </text>
                <text x="30" y="34" fontFamily="Inter, Noto Sans SC, sans-serif" fontSize="11" fontWeight="700" fill="#0F172A">
                  HR-45D · 阻燃发泡
                </text>
              </g>
            </g>

            <g transform="translate(0, 114)">
              <g className="bento-row-3">
                <rect x="0" y="0" width="156" height="44" rx="14" fill="#E6F7F0" />
                <circle cx="17" cy="22" r="4.5" fill="#059669" />
                <text x="30" y="19" fontFamily="Inter, Noto Sans SC, sans-serif" fontSize="9" fontWeight="600" fill="#059669">
                  结构化完成
                </text>
                <text x="30" y="34" fontFamily="Inter, Noto Sans SC, sans-serif" fontSize="11" fontWeight="700" fill="#065F46">
                  PASS · 校验通过 ✓
                </text>
              </g>
            </g>
          </g>
        </svg>
      </div>

      <div className="bento-card__copy">
        <div className="bento-card__head">
          <h3 className="bento-card__title">文件传递与混合解析</h3>
        </div>
        <p className="bento-card__desc">
          多格式文档自动去重分流，经本地离线引擎扫描输出零串行结构化数据。
        </p>
      </div>
    </article>
  )
}
