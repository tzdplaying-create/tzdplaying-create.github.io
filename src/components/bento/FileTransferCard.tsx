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
              <stop offset="50%" stopColor="#2563EB" stopOpacity="0.45" />
              <stop offset="100%" stopColor="#2563EB" stopOpacity="0" />
            </linearGradient>
            <filter id="bentoShadow" x="-15%" y="-15%" width="130%" height="140%">
              <feDropShadow dx="0" dy="6" stdDeviation="7" floodColor="#09090B" floodOpacity="0.06" />
            </filter>
          </defs>

          {/* Left-to-Center & Center-to-Right Precision Rails */}
          <line x1="44" y1="110" x2="218" y2="110" stroke="rgba(9,9,11,0.12)" strokeWidth="1.2" strokeDasharray="3 4" />
          <path d="M 304 110 C 334 110, 342 54, 376 54" stroke="rgba(9,9,11,0.12)" strokeWidth="1.2" />
          <line x1="304" y1="110" x2="376" y2="110" stroke="rgba(9,9,11,0.12)" strokeWidth="1.2" />
          <path d="M 304 110 C 334 110, 342 166, 376 166" stroke="rgba(9,9,11,0.12)" strokeWidth="1.2" />

          {/* Animated Incoming File A (PDF) */}
          <g className="bento-file-a" filter="url(#bentoShadow)">
            <rect x="34" y="76" width="56" height="68" rx="8" fill="#FFFFFF" stroke="rgba(9,9,11,0.14)" />
            <path d="M74 76 L90 92 L74 92 Z" fill="#F4F4F6" />
            <rect x="43" y="88" width="24" height="11" rx="3" fill="#09090B" />
            <text x="55" y="96.5" textAnchor="middle" fontFamily="JetBrains Mono, monospace" fontSize="6.5" fontWeight="600" fill="#FFFFFF">
              PDF
            </text>
            <rect x="43" y="106" width="36" height="4" rx="2" fill="#D4D4D8" />
            <rect x="43" y="115" width="28" height="4" rx="2" fill="#E4E4E7" />
            <rect x="43" y="124" width="34" height="4" rx="2" fill="#E4E4E7" />
          </g>

          {/* Animated Incoming File B (XLSX) */}
          <g className="bento-file-b" filter="url(#bentoShadow)">
            <rect x="34" y="76" width="56" height="68" rx="8" fill="#FFFFFF" stroke="rgba(9,9,11,0.14)" />
            <path d="M74 76 L90 92 L74 92 Z" fill="#F4F4F6" />
            <rect x="43" y="88" width="26" height="11" rx="3" fill="#2563EB" />
            <text x="56" y="96.5" textAnchor="middle" fontFamily="JetBrains Mono, monospace" fontSize="6.5" fontWeight="600" fill="#FFFFFF">
              DOC
            </text>
            <rect x="43" y="106" width="36" height="4" rx="2" fill="#BFDBFE" />
            <rect x="43" y="115" width="30" height="4" rx="2" fill="#E4E4E7" />
            <rect x="43" y="124" width="24" height="4" rx="2" fill="#E4E4E7" />
          </g>

          {/* Center Processing & Optical Scan Node */}
          <g transform="translate(218, 64)">
            <rect className="bento-core-ring" x="-6" y="-6" width="98" height="104" rx="20" stroke="#2563EB" strokeWidth="1.2" />
            <rect x="0" y="0" width="86" height="92" rx="14" fill="#FFFFFF" stroke="rgba(9,9,11,0.16)" filter="url(#bentoShadow)" />

            {/* Precision Corner Brackets */}
            <path d="M 12 20 L 12 12 L 20 12" stroke="#2563EB" strokeWidth="1.5" strokeLinecap="round" />
            <path d="M 66 12 L 74 12 L 74 20" stroke="#2563EB" strokeWidth="1.5" strokeLinecap="round" />
            <path d="M 12 72 L 12 80 L 20 80" stroke="#2563EB" strokeWidth="1.5" strokeLinecap="round" />
            <path d="M 66 80 L 74 80 L 74 72" stroke="#2563EB" strokeWidth="1.5" strokeLinecap="round" />

            {/* Inner Document Silhouette */}
            <rect x="26" y="24" width="34" height="42" rx="4" fill="#F4F4F6" stroke="rgba(9,9,11,0.1)" />
            <rect x="32" y="34" width="22" height="3.5" rx="1.5" fill="#A1A1AA" />
            <rect x="32" y="42" width="16" height="3.5" rx="1.5" fill="#D4D4D8" />
            <rect x="32" y="50" width="20" height="3.5" rx="1.5" fill="#D4D4D8" />

            {/* Animated Laser Scan Sweep */}
            <g className="bento-scan-laser">
              <rect x="10" y="34" width="66" height="18" fill="url(#scanGlowH)" />
              <line x1="10" y1="43" x2="76" y2="43" stroke="#2563EB" strokeWidth="1.8" />
            </g>

            <text x="43" y="109" textAnchor="middle" fontFamily="JetBrains Mono, monospace" fontSize="9" letterSpacing="1" fill="#71717A">
              LOCAL PARSER
            </text>
          </g>

          {/* Right: Structured Data Cards Emerging Row by Row */}
          <g transform="translate(376, 32)">
            <g transform="translate(0, 0)">
              <g className="bento-row-1" filter="url(#bentoShadow)">
                <rect x="0" y="0" width="154" height="42" rx="9" fill="#FFFFFF" stroke="rgba(9,9,11,0.11)" />
                <circle cx="15" cy="21" r="3.5" fill="#2563EB" />
                <text x="26" y="18" fontFamily="JetBrains Mono, monospace" fontSize="8.5" fill="#71717A">
                  REPORT_NO
                </text>
                <text x="26" y="32" fontFamily="JetBrains Mono, monospace" fontSize="10.5" fontWeight="600" fill="#09090B">
                  SH-26-08412
                </text>
              </g>
            </g>

            <g transform="translate(0, 56)">
              <g className="bento-row-2" filter="url(#bentoShadow)">
                <rect x="0" y="0" width="154" height="42" rx="9" fill="#FFFFFF" stroke="rgba(9,9,11,0.11)" />
                <circle cx="15" cy="21" r="3.5" fill="#2563EB" />
                <text x="26" y="18" fontFamily="JetBrains Mono, monospace" fontSize="8.5" fill="#71717A">
                  MATERIAL_GRADE
                </text>
                <text x="26" y="32" fontFamily="JetBrains Mono, monospace" fontSize="10.5" fontWeight="600" fill="#09090B">
                  HR-45D · 阻燃发泡
                </text>
              </g>
            </g>

            <g transform="translate(0, 112)">
              <g className="bento-row-3" filter="url(#bentoShadow)">
                <rect x="0" y="0" width="154" height="42" rx="9" fill="#ECFDF5" stroke="rgba(5,150,105,0.28)" />
                <circle cx="15" cy="21" r="3.5" fill="#059669" />
                <text x="26" y="18" fontFamily="JetBrains Mono, monospace" fontSize="8.5" fill="#059669">
                  VERIFICATION
                </text>
                <text x="26" y="32" fontFamily="JetBrains Mono, monospace" fontSize="10.5" fontWeight="600" fill="#065F46">
                  PASS · 字段已结构化 ✓
                </text>
              </g>
            </g>
          </g>
        </svg>
      </div>

      <div className="bento-card__copy">
        <div className="bento-card__head">
          <h3 className="bento-card__title">文件传递与混合解析</h3>
          <span className="bento-card__code">01 / INGEST</span>
        </div>
        <p className="bento-card__desc">
          多格式文档自动去重分流，经本地离线引擎扫描输出零串行结构化数据。
        </p>
      </div>
    </article>
  )
}
