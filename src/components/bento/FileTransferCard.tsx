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
            <linearGradient id="ocrSweepGrad" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#EA580C" stopOpacity="0" />
              <stop offset="50%" stopColor="#EA580C" stopOpacity="0.22" />
              <stop offset="100%" stopColor="#EA580C" stopOpacity="0" />
            </linearGradient>
            <clipPath id="fastLaneClip">
              <rect x="200" y="54" width="234" height="34" rx="12" />
            </clipPath>
            <clipPath id="deepLaneClip">
              <rect x="200" y="150" width="234" height="34" rx="12" />
            </clipPath>
          </defs>

          {/* Short Horizontal Couplers (Gate -> Parallel Lanes) */}
          <path d="M 152 62 L 182 62" stroke="#93C5FD" strokeWidth="4" strokeLinecap="round" />
          <path d="M 152 158 L 182 158" stroke="#FDBA74" strokeWidth="4" strokeLinecap="round" />

          {/* LEFT PANEL: Pre-Check & SHA-256 Deduplication Gate */}
          <g transform="translate(14, 16)">
            <rect x="0" y="0" width="138" height="188" rx="18" fill="#FFFFFF" />
            <text x="16" y="28" fontFamily="Inter, Noto Sans SC, sans-serif" fontSize="11.5" fontWeight="800" fill="#0F172A">
              预检分流
            </text>
            <rect x="78" y="14" width="46" height="19" rx="9.5" fill="#EEF2F7" />
            <text x="101" y="26.5" textAnchor="middle" fontFamily="JetBrains Mono, monospace" fontSize="8" fontWeight="700" fill="#64748B">
              去重
            </text>

            {/* Incoming Type Badges */}
            <rect x="14" y="42" width="110" height="32" rx="11" fill="#EAF1FE" />
            <circle cx="28" cy="58" r="4" fill="#2563EB" />
            <text x="38" y="62" fontFamily="Inter, Noto Sans SC, sans-serif" fontSize="10.5" fontWeight="700" fill="#2563EB">
              纯文本 PDF
            </text>

            <rect x="14" y="84" width="110" height="32" rx="11" fill="#FFF7ED" />
            <circle cx="28" cy="100" r="4" fill="#EA580C" />
            <text x="38" y="104" fontFamily="Inter, Noto Sans SC, sans-serif" fontSize="10.5" fontWeight="700" fill="#EA580C">
              扫描件图像
            </text>

            {/* Animated Duplicate Intercept Slot */}
            <rect x="14" y="128" width="110" height="46" rx="12" fill="#F8FAFC" />
            <text x="24" y="146" fontFamily="Inter, Noto Sans SC, sans-serif" fontSize="9" fontWeight="700" fill="#94A3B8">
              SHA-256 校验
            </text>
            <g className="sorter-dedup-chip">
              <rect x="20" y="151" width="98" height="18" rx="9" fill="#FEF3C7" stroke="#D97706" strokeWidth="1.2" />
              <text x="69" y="163" textAnchor="middle" fontFamily="Inter, Noto Sans SC, sans-serif" fontSize="9" fontWeight="700" fill="#B45309">
                重复项拦截 ×
              </text>
            </g>
          </g>

          {/* TOP PARALLEL LANE: Fast Text Track (2.5ms/页) */}
          <g transform="translate(182, 16)">
            <rect x="0" y="0" width="364" height="88" rx="18" fill="#FFFFFF" />

            <circle cx="20" cy="24" r="4.5" fill="#2563EB" />
            <text x="31" y="28" fontFamily="Inter, Noto Sans SC, sans-serif" fontSize="11.5" fontWeight="800" fill="#0F172A">
              纯文本快轨
            </text>
            <rect x="102" y="14" width="66" height="20" rx="10" fill="#EAF1FE" />
            <text x="135" y="27" textAnchor="middle" fontFamily="JetBrains Mono, monospace" fontSize="8.8" fontWeight="700" fill="#2563EB">
              2.5ms/页
            </text>

            {/* Smooth Conveyor Track */}
            <rect x="18" y="45" width="234" height="26" rx="13" fill="#EEF2F7" />
            <line x1="30" y1="58" x2="240" y2="58" stroke="#BFDBFE" strokeWidth="3.5" strokeLinecap="round" strokeDasharray="6 8" />

            {/* Moving Fast Packets (Clipped cleanly to lane track) */}
            <g clipPath="url(#fastLaneClip)" transform="translate(-182, -16)">
              <g className="sorter-fast-a">
                <rect x="192" y="59" width="66" height="24" rx="12" fill="#2563EB" />
                <text x="225" y="74.5" textAnchor="middle" fontFamily="JetBrains Mono, monospace" fontSize="9" fontWeight="700" fill="#FFFFFF">
                  PDF 文本
                </text>
              </g>
              <g className="sorter-fast-b">
                <rect x="192" y="59" width="66" height="24" rx="12" fill="#3B82F6" />
                <text x="225" y="74.5" textAnchor="middle" fontFamily="JetBrains Mono, monospace" fontSize="9" fontWeight="700" fill="#FFFFFF">
                  BOM.xlsx
                </text>
              </g>
            </g>

            {/* Output Pill with Arrival Pulse */}
            <g transform="translate(266, 40)">
              <rect className="sorter-out-halo sorter-out-halo--fast" x="-4" y="-4" width="90" height="42" rx="16" fill="none" stroke="#34D399" strokeWidth="2.2" />
              <rect x="0" y="0" width="82" height="34" rx="13" fill="#E6F7F0" />
              <text x="41" y="21" textAnchor="middle" fontFamily="JetBrains Mono, monospace" fontSize="10.5" fontWeight="700" fill="#059669">
                JSON ✓
              </text>
            </g>
          </g>

          {/* BOTTOM PARALLEL LANE: Deep OCR Track (扫描件深度轨) */}
          <g transform="translate(182, 116)">
            <rect x="0" y="0" width="364" height="88" rx="18" fill="#FFFFFF" />

            <circle cx="20" cy="24" r="4.5" fill="#EA580C" />
            <text x="31" y="28" fontFamily="Inter, Noto Sans SC, sans-serif" fontSize="11.5" fontWeight="800" fill="#0F172A">
              扫描件深度轨
            </text>
            <rect x="114" y="14" width="64" height="20" rx="10" fill="#FFF7ED" />
            <text x="146" y="27" textAnchor="middle" fontFamily="Inter, Noto Sans SC, sans-serif" fontSize="8.8" fontWeight="700" fill="#EA580C">
              本地 OCR
            </text>

            {/* Smooth Conveyor Track with Optical Zone */}
            <rect x="18" y="45" width="234" height="26" rx="13" fill="#EEF2F7" />
            <rect x="94" y="45" width="84" height="26" rx="11" fill="url(#ocrSweepGrad)" />
            <line x1="30" y1="58" x2="240" y2="58" stroke="#FED7AA" strokeWidth="3.5" strokeLinecap="round" strokeDasharray="6 8" />

            {/* Moving Deep OCR Packet */}
            <g clipPath="url(#deepLaneClip)" transform="translate(-182, -116)">
              <g className="sorter-deep-a">
                <rect x="192" y="155" width="68" height="24" rx="12" fill="#EA580C" />
                <text x="226" y="170.5" textAnchor="middle" fontFamily="Inter, Noto Sans SC, sans-serif" fontSize="9" fontWeight="700" fill="#FFFFFF">
                  扫描报告
                </text>
              </g>
              <g className="sorter-deep-b">
                <rect x="192" y="155" width="68" height="24" rx="12" fill="#F97316" />
                <text x="226" y="170.5" textAnchor="middle" fontFamily="Inter, Noto Sans SC, sans-serif" fontSize="9" fontWeight="700" fill="#FFFFFF">
                  表格图片
                </text>
              </g>
            </g>

            {/* Output Pill with Arrival Pulse */}
            <g transform="translate(266, 40)">
              <rect className="sorter-out-halo sorter-out-halo--deep" x="-4" y="-4" width="90" height="42" rx="16" fill="none" stroke="#34D399" strokeWidth="2.2" />
              <rect x="0" y="0" width="82" height="34" rx="13" fill="#E6F7F0" />
              <text x="41" y="21" textAnchor="middle" fontFamily="Inter, Noto Sans SC, sans-serif" fontSize="10.5" fontWeight="700" fill="#059669">
                结构表 ✓
              </text>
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
