import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { gsap } from 'gsap'

interface CycleSample {
  docTag: string
  docType: string
  reportNo: string
  date: string
  fmeaStatus: string
  l1: string
  l2: string
  l3: string
  l4: string
  count: number
}

const CYCLES: CycleSample[] = [
  {
    docTag: 'RPT-0418',
    docType: '数字表格 · 14P',
    reportNo: 'SH-26-084',
    date: '2026-03-18',
    fmeaStatus: 'PASS',
    l1: '非金属',
    l2: '华东聚合',
    l3: '高回弹发泡',
    l4: 'HR-45D',
    count: 1224,
  },
  {
    docTag: 'RPT-0419',
    docType: '扫描签章 · 8P',
    reportNo: 'TJ-26-031',
    date: '2026-03-22',
    fmeaStatus: 'PASS',
    l1: '非金属',
    l2: '江南织造',
    l3: '超纤包覆',
    l4: 'MF-L902',
    count: 1225,
  },
  {
    docTag: 'RPT-0421',
    docType: '混合图文 · 18P',
    reportNo: 'CN-26-119',
    date: '2026-03-26',
    fmeaStatus: 'PASS',
    l1: '金属',
    l2: '精密紧固',
    l3: '高强螺栓',
    l4: 'M10-10.9',
    count: 1226,
  },
]

const PHASE_STEPS = [
  { num: '01', label: '报告入台' },
  { num: '02', label: 'AI 放大镜抽取' },
  { num: '03', label: 'ESO 装配签章' },
  { num: '04', label: 'FMEA 自动填报' },
  { num: '05', label: '四级目录归档' },
]

interface Props {
  paused: boolean
  stepSignal: number
}

export function ReportDispatchStage({ paused, stepSignal }: Props) {
  const svgRef = useRef<SVGSVGElement>(null)
  const tlRef = useRef<gsap.core.Timeline | null>(null)
  const [cycleIdx, setCycleIdx] = useState(0)
  const [activePhase, setActivePhase] = useState(0)
  const [typedDate, setTypedDate] = useState('')

  const sample = CYCLES[cycleIdx]

  useEffect(() => {
    if (stepSignal === 0) return
    setCycleIdx((i) => (i + 1) % CYCLES.length)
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
    setActivePhase(0)
    setTypedDate('')

    const ctx = gsap.context(() => {
      gsap.set('#active-doc', { x: 0, y: 0, scale: 1, rotate: 0, opacity: 1, transformOrigin: 'center center' })
      gsap.set('#stack-mid', { x: 0, y: 0 })
      gsap.set('#stack-back', { x: 0, y: 0 })

      // AI Lens starts gently offset relative to its outer translate(290, 152)
      gsap.set('#ai-lens', { x: -34, y: -26, scale: 0.72, opacity: 0, transformOrigin: '42px 42px' })
      gsap.set('#lens-beam', { opacity: 0, scaleY: 0, transformOrigin: 'top center' })
      gsap.set('#lens-ring-spin', { rotate: 0, transformOrigin: '42px 42px' })
      gsap.set('#doc-hl-1, #doc-hl-2, #doc-hl-3', { opacity: 0, scaleX: 0, transformOrigin: 'left center' })

      // Extracted chips start tucked over their report fields (relative to outer translates)
      gsap.set('#chip-report', { x: -30, y: 0, opacity: 0, scale: 0.72, transformOrigin: 'center center' })
      gsap.set('#chip-pass', { x: -30, y: 0, opacity: 0, scale: 0.72, transformOrigin: 'center center' })
      gsap.set('#chip-date', { x: -30, y: 0, opacity: 0, scale: 0.72, transformOrigin: 'center center' })

      gsap.set('#trail-eso, #trail-fmea, #trail-folder', { strokeDashoffset: 480, opacity: 0 })

      gsap.set('#eso-val-1, #eso-val-2', { opacity: 0 })
      gsap.set('#eso-row-hl', { opacity: 0 })
      gsap.set('#eso-stamp', { scale: 1.85, opacity: 0, rotate: -18, transformOrigin: 'center center' })

      // Playwright cursor lives directly in FMEA card local coords (398 x 148)
      gsap.set('#pw-cursor', { x: 44, y: 52, opacity: 0 })
      gsap.set('#pw-ripple', { scale: 0.2, opacity: 0, transformOrigin: 'center center' })
      gsap.set('#fmea-val-pass', { opacity: 0 })
      gsap.set('#fmea-caret', { opacity: 0 })
      gsap.set('#fmea-input-1, #fmea-input-2', { stroke: '#E2E8F0' })
      gsap.set('#fmea-submit-bg', { fill: '#0F172A' })
      gsap.set('#fmea-submit-ok', { opacity: 0 })
      gsap.set('#fmea-submit-txt', { opacity: 1 })

      gsap.set('#folder-l1, #folder-l2, #folder-l3, #folder-l4', { opacity: 0.45 })
      gsap.set('#folder-flap', { y: 0, fill: '#EAF1FE', stroke: '#2563EB' })
      gsap.set('#folder-badge', { scale: 0.6, opacity: 0, transformOrigin: 'center center' })

      if (reduced) {
        setActivePhase(4)
        setTypedDate(sample.date)
        gsap.set('#active-doc', { x: 204, y: -18, scale: 1.08 })
        gsap.set('#ai-lens', { x: 18, y: 36, scale: 1, opacity: 1 })
        gsap.set('#eso-val-1, #eso-val-2, #eso-stamp, #fmea-val-pass, #folder-badge', {
          opacity: 1,
          scale: 1,
          rotate: -6,
        })
        gsap.set('#folder-l1, #folder-l2, #folder-l3, #folder-l4', { opacity: 1 })
        return
      }

      const typeObj = { len: 0 }

      const tl = gsap.timeline({
        paused,
        onComplete: () => {
          setCycleIdx((i) => (i + 1) % CYCLES.length)
        },
      })

      // PHASE 1: Report glides from queue stack onto inspection desk
      tl.call(() => setActivePhase(0), [], 0.05)
        .to('#active-doc', { x: 204, y: -18, scale: 1.08, duration: 0.8, ease: 'power3.out' }, 0.12)
        .to('#stack-mid', { x: 7, y: -6, duration: 0.55, ease: 'power2.out' }, 0.34)
        .to('#stack-back', { x: 7, y: -6, duration: 0.55, ease: 'power2.out' }, 0.4)

        // PHASE 2: AI Optical Magnifier sweeps directly across the 3 target fields on the report
        .call(() => setActivePhase(1), [], 0.8)
        .to('#ai-lens', { x: 0, y: 4, scale: 1, opacity: 1, duration: 0.52, ease: 'back.out(1.4)' }, 0.82)
        .to('#lens-ring-spin', { rotate: 160, duration: 2.0, ease: 'none' }, 0.82)
        .to('#lens-beam', { opacity: 0.72, scaleY: 1, duration: 0.28 }, 1.06)
        .to('#doc-hl-1', { opacity: 1, scaleX: 1, duration: 0.28, ease: 'power2.out' }, 1.16)

        // Sweep to PASS table cell
        .to('#ai-lens', { x: 32, y: 54, duration: 0.52, ease: 'power2.inOut' }, 1.46)
        .to('#doc-hl-2', { opacity: 1, scaleX: 1, duration: 0.28, ease: 'power2.out' }, 1.7)

        // Sweep to Date & Lab Seal
        .to('#ai-lens', { x: -14, y: 100, duration: 0.5, ease: 'power2.inOut' }, 2.0)
        .to('#doc-hl-3', { opacity: 1, scaleX: 1, duration: 0.28, ease: 'power2.out' }, 2.22)

        // Chips physically lift & detach right beside the scanned report
        .to('#chip-report', { x: 96, y: -12, opacity: 1, scale: 1, duration: 0.42, ease: 'back.out(1.5)' }, 1.4)
        .to('#chip-pass', { x: 108, y: 4, opacity: 1, scale: 1, duration: 0.42, ease: 'back.out(1.5)' }, 1.9)
        .to('#chip-date', { x: 96, y: 12, opacity: 1, scale: 1, duration: 0.42, ease: 'back.out(1.5)' }, 2.38)

        .to('#lens-beam', { opacity: 0, duration: 0.2 }, 2.62)
        .to('#ai-lens', { x: -34, y: -26, scale: 0.72, opacity: 0, duration: 0.42, ease: 'power2.in' }, 2.66)

        // PHASE 3: ESO File Assembly + Stamp (chips fly straight into ESO cells)
        .call(() => setActivePhase(2), [], 2.82)
        .to('#trail-eso', { opacity: 1, strokeDashoffset: 0, duration: 0.82, ease: 'power2.inOut' }, 2.84)
        .to('#chip-report', { x: 416, y: -68, scale: 0.82, duration: 0.72, ease: 'power3.inOut' }, 2.88)
        .to('#chip-pass', { x: 520, y: -116, scale: 0.82, duration: 0.76, ease: 'power3.inOut' }, 2.98)
        .to(['#chip-report', '#chip-pass'], { opacity: 0, scale: 0.5, duration: 0.2 }, 3.58)
        .to('#eso-row-hl', { opacity: 1, duration: 0.22 }, 3.56)
        .to(['#eso-val-1', '#eso-val-2'], { opacity: 1, duration: 0.28, stagger: 0.1 }, 3.62)
        .to('#eso-stamp', { scale: 1, opacity: 1, rotate: -6, duration: 0.44, ease: 'back.out(2.2)' }, 3.9)

        // PHASE 4: Playwright Cursor Fills & Submits FMEA Portal (exact input & button coords)
        .call(() => setActivePhase(3), [], 3.55)
        .to('#trail-fmea', { opacity: 1, strokeDashoffset: 0, duration: 0.82, ease: 'power2.inOut' }, 3.04)
        .to('#chip-date', { x: 344, y: -26, scale: 0.8, duration: 0.7, ease: 'power3.inOut' }, 3.08)
        .to('#chip-date', { opacity: 0, scale: 0.5, duration: 0.2 }, 3.72)
        .to('#pw-cursor', { opacity: 1, x: 86, y: 78, duration: 0.34, ease: 'power2.out' }, 3.58)
        .to('#fmea-input-1', { stroke: '#2563EB', duration: 0.16 }, 3.88)
        .to('#fmea-caret', { opacity: 1, duration: 0.1 }, 3.9)
        .to(
          typeObj,
          {
            len: sample.date.length,
            duration: 0.44,
            ease: 'none',
            onUpdate: () => {
              setTypedDate(sample.date.slice(0, Math.round(typeObj.len)))
            },
          },
          3.92,
        )
        .to('#fmea-caret', { opacity: 0, duration: 0.1 }, 4.38)
        .to('#pw-cursor', { x: 276, y: 78, duration: 0.32, ease: 'power2.inOut' }, 4.38)
        .to('#fmea-input-2', { stroke: '#2563EB', duration: 0.16 }, 4.64)
        .to('#fmea-val-pass', { opacity: 1, duration: 0.2 }, 4.7)
        .to('#pw-cursor', { x: 324, y: 117, duration: 0.34, ease: 'power2.inOut' }, 4.9)
        .to('#pw-ripple', { scale: 1.75, opacity: 0.65, duration: 0.26, ease: 'power2.out' }, 5.24)
        .to('#pw-ripple', { opacity: 0, duration: 0.22 }, 5.44)
        .to('#fmea-submit-bg', { fill: '#059669', duration: 0.2 }, 5.26)
        .to('#fmea-submit-txt', { opacity: 0, duration: 0.12 }, 5.24)
        .to('#fmea-submit-ok', { opacity: 1, duration: 0.22 }, 5.32)

        // PHASE 5: Original PDF shrinks & flies directly INTO the opening L4 folder lip
        .call(() => setActivePhase(4), [], 4.1)
        .to('#trail-folder', { opacity: 1, strokeDashoffset: 0, duration: 0.95, ease: 'power2.inOut' }, 3.16)
        .to(
          '#active-doc',
          { x: 890, y: 176, scale: 0.32, rotate: 5, duration: 1.08, ease: 'power3.inOut' },
          3.22,
        )
        .to('#folder-l1', { opacity: 1, duration: 0.18 }, 3.48)
        .to('#folder-l2', { opacity: 1, duration: 0.18 }, 3.68)
        .to('#folder-l3', { opacity: 1, duration: 0.18 }, 3.88)
        .to('#folder-l4', { opacity: 1, duration: 0.2 }, 4.08)
        .to('#folder-flap', { y: -7, duration: 0.22, ease: 'power2.out' }, 4.08)
        .to('#active-doc', { opacity: 0, scale: 0.18, duration: 0.22, ease: 'power2.in' }, 4.26)
        .to('#folder-flap', { y: 0, fill: '#E6F7F0', stroke: '#059669', duration: 0.28, ease: 'back.out(2)' }, 4.4)
        .to('#folder-badge', { scale: 1, opacity: 1, duration: 0.34, ease: 'back.out(2)' }, 4.5)

        // Hold complete closed-loop state before cycling to next report
        .to(['#trail-eso', '#trail-fmea', '#trail-folder', '#pw-cursor'], { opacity: 0, duration: 0.45 }, 6.55)
        .to({}, { duration: 0.45 })

      tlRef.current = tl
    }, svg)

    return () => {
      tlRef.current?.kill()
      ctx.revert()
    }
  }, [cycleIdx, sample.date])

  return (
    <div>
      <div className="motion-svg-scroll">
        <svg
          ref={svgRef}
          className="motion-svg"
          viewBox="0 0 1120 510"
          fill="none"
          role="img"
          aria-label="试验报告经过 AI 放大镜提取关键信息，分别装配至 ESO 文件、通过 Playwright 自动填报 FMEA 系统，并将原报告归档到四级目录"
        >
          <defs>
            <linearGradient id="lensGlass" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.92" />
              <stop offset="55%" stopColor="#EAF1FE" stopOpacity="0.52" />
              <stop offset="100%" stopColor="#2563EB" stopOpacity="0.18" />
            </linearGradient>
            <linearGradient id="beamGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#2563EB" stopOpacity="0.24" />
              <stop offset="100%" stopColor="#2563EB" stopOpacity="0" />
            </linearGradient>
          </defs>

          {/* Clean Chinese Stage Headings */}
          <text x="44" y="34" fontFamily="Inter, Noto Sans SC, sans-serif" fontSize="13" fontWeight="700" fill="#64748B">
            原始报告
          </text>
          <text x="234" y="34" fontFamily="Inter, Noto Sans SC, sans-serif" fontSize="13" fontWeight="700" fill="#2563EB">
            AI 光学识别抽取
          </text>
          <text x="688" y="34" fontFamily="Inter, Noto Sans SC, sans-serif" fontSize="13" fontWeight="700" fill="#64748B">
            三路并发自动交付
          </text>

          {/* Soft Solid Tinted Center Inspection Mat (No Harsh Dashed Frame) */}
          <rect x="224" y="76" width="250" height="352" rx="26" fill="#E3ECF8" />
          <text x="349" y="408" textAnchor="middle" fontFamily="Inter, Noto Sans SC, sans-serif" fontSize="11" fontWeight="600" fill="#475569">
            本地离线解析 · 数据不出内网
          </text>

          {/* Smooth Thick Rounded Bezier Guides + Animated Fluid Trails */}
          <path d="M 454 196 C 560 196, 578 96, 684 96" stroke="#CBD5E1" strokeWidth="3.5" strokeLinecap="round" />
          <path d="M 454 256 C 554 256, 584 260, 684 260" stroke="#CBD5E1" strokeWidth="3.5" strokeLinecap="round" />
          <path d="M 380 340 C 446 446, 560 442, 684 442" stroke="#CBD5E1" strokeWidth="3.5" strokeLinecap="round" />

          <path id="trail-eso" d="M 454 196 C 560 196, 578 96, 684 96" stroke="#2563EB" strokeWidth="4" strokeLinecap="round" strokeDasharray="480" />
          <path id="trail-fmea" d="M 454 256 C 554 256, 584 260, 684 260" stroke="#0F172A" strokeWidth="4" strokeLinecap="round" strokeDasharray="480" />
          <path id="trail-folder" d="M 380 340 C 446 446, 560 442, 684 442" stroke="#059669" strokeWidth="4" strokeLinecap="round" strokeDasharray="480" />

          {/* Left Queue Stack (Soft Solid Rounded Documents) */}
          <g id="stack-back" opacity="0.58">
            <rect x="38" y="182" width="124" height="164" rx="16" fill="#FFFFFF" />
            <rect x="54" y="206" width="56" height="7" rx="3.5" fill="#CBD5E1" />
            <rect x="54" y="222" width="88" height="6" rx="3" fill="#E2E8F0" />
          </g>

          <g id="stack-mid" opacity="0.86">
            <rect x="47" y="174" width="124" height="164" rx="16" fill="#FFFFFF" />
            <rect x="63" y="198" width="58" height="7" rx="3.5" fill="#CBD5E1" />
            <rect x="63" y="214" width="86" height="6" rx="3" fill="#E2E8F0" />
            <rect x="63" y="234" width="92" height="44" rx="10" fill="#F1F5F9" />
          </g>

          {/* Active Report Graphic */}
          <g id="active-doc">
            <rect x="56" y="166" width="144" height="190" rx="16" fill="#FFFFFF" />
            <rect x="68" y="178" width="44" height="18" rx="9" fill="#0F172A" />
            <text x="90" y="190.5" textAnchor="middle" fontFamily="JetBrains Mono, monospace" fontSize="9" fontWeight="700" fill="#FFFFFF">
              PDF
            </text>
            <text x="119" y="190.5" fontFamily="JetBrains Mono, monospace" fontSize="9.5" fontWeight="600" fill="#64748B">
              {sample.docTag}
            </text>

            <rect id="doc-hl-1" x="66" y="205" width="124" height="24" rx="8" fill="#EAF1FE" stroke="#2563EB" strokeWidth="1.6" />
            <text x="74" y="220.5" fontFamily="JetBrains Mono, monospace" fontSize="9.5" fontWeight="700" fill="#0F172A">
              NO: {sample.reportNo}
            </text>

            <rect x="68" y="236" width="120" height="58" rx="10" fill="#F1F5F9" />
            <rect id="doc-hl-2" x="72" y="256" width="112" height="18" rx="6" fill="#E6F7F0" stroke="#059669" strokeWidth="1.5" />
            <text x="78" y="250" fontFamily="Inter, Noto Sans SC, sans-serif" fontSize="8.5" fontWeight="600" fill="#64748B">
              测试项
            </text>
            <text x="134" y="250" fontFamily="Inter, Noto Sans SC, sans-serif" fontSize="8.5" fontWeight="600" fill="#64748B">
              结论
            </text>
            <text x="78" y="269" fontFamily="Inter, Noto Sans SC, sans-serif" fontSize="8.5" fontWeight="700" fill="#0F172A">
              力学 / 阻燃
            </text>
            <text x="134" y="269" fontFamily="JetBrains Mono, monospace" fontSize="8.5" fontWeight="700" fill="#059669">
              PASS ✓
            </text>
            <rect x="78" y="281" width="38" height="4.5" rx="2.25" fill="#CBD5E1" />
            <rect x="134" y="281" width="34" height="4.5" rx="2.25" fill="#CBD5E1" />

            <rect id="doc-hl-3" x="66" y="303" width="88" height="22" rx="8" fill="#EAF1FE" stroke="#2563EB" strokeWidth="1.6" />
            <text x="73" y="317.5" fontFamily="JetBrains Mono, monospace" fontSize="8.8" fontWeight="700" fill="#0F172A">
              {sample.date}
            </text>

            {/* Clean Rounded Lab Seal */}
            <g transform="translate(168, 326)">
              <circle cx="0" cy="0" r="15" stroke="#DC2626" strokeWidth="1.6" strokeDasharray="3 1.5" fill="rgba(220,38,38,0.06)" />
              <circle cx="0" cy="0" r="10.5" stroke="#DC2626" strokeWidth="1" />
              <text x="0" y="3" textAnchor="middle" fontFamily="Inter, Noto Sans SC, sans-serif" fontSize="7.5" fontWeight="700" fill="#DC2626">
                检印
              </text>
            </g>

            <text x="68" y="344" fontFamily="Inter, Noto Sans SC, sans-serif" fontSize="8.5" fontWeight="600" fill="#64748B">
              {sample.docType}
            </text>
          </g>

          {/* AI Optical Magnifier (Outer translate keeps base anchored; inner id animates cleanly) */}
          <g transform="translate(290, 152)">
            <g id="ai-lens">
              <polygon id="lens-beam" points="16,42 68,42 96,112 -12,112" fill="url(#beamGrad)" />
              <line x1="74" y1="74" x2="108" y2="108" stroke="#0F172A" strokeWidth="12" strokeLinecap="round" />
              <line x1="74" y1="74" x2="108" y2="108" stroke="#334155" strokeWidth="4.5" strokeLinecap="round" />
              <circle cx="42" cy="42" r="44" fill="url(#lensGlass)" stroke="#2563EB" strokeWidth="4.2" />
              <circle id="lens-ring-spin" cx="42" cy="42" r="35" stroke="#2563EB" strokeOpacity="0.35" strokeWidth="1.6" strokeDasharray="6 6" strokeLinecap="round" />
              <line x1="28" y1="42" x2="56" y2="42" stroke="#2563EB" strokeWidth="1.6" strokeOpacity="0.65" strokeLinecap="round" />
              <line x1="42" y1="28" x2="42" y2="56" stroke="#2563EB" strokeWidth="1.6" strokeOpacity="0.65" strokeLinecap="round" />
              <path d="M 18 26 A 30 30 0 0 1 44 12" stroke="#FFFFFF" strokeWidth="3.2" strokeLinecap="round" strokeOpacity="0.92" />
              <rect x="6" y="-12" width="38" height="18" rx="9" fill="#2563EB" />
              <text x="25" y="0" textAnchor="middle" fontFamily="JetBrains Mono, monospace" fontSize="9.5" fontWeight="700" fill="#FFFFFF">
                AI
              </text>
            </g>
          </g>

          {/* DEST 01: ESO Deliverable Assembly */}
          <g transform="translate(684, 46)">
            <rect x="0" y="0" width="398" height="124" rx="18" fill="#FFFFFF" />
            <text x="18" y="26" fontFamily="Inter, Noto Sans SC, sans-serif" fontSize="12.5" fontWeight="700" fill="#0F172A">
              ESO 交付文件自动组装
            </text>
            <rect x="314" y="10" width="68" height="22" rx="11" fill="#EAF1FE" />
            <text x="348" y="24.5" textAnchor="middle" fontFamily="Inter, Noto Sans SC, sans-serif" fontSize="10" fontWeight="700" fill="#2563EB">
              自动装配
            </text>

            <rect x="16" y="42" width="276" height="68" rx="12" fill="#F1F5F9" />
            <rect id="eso-row-hl" x="20" y="64" width="268" height="22" rx="7" fill="#EAF1FE" />

            <text x="28" y="58" fontFamily="Inter, Noto Sans SC, sans-serif" fontSize="9.5" fontWeight="600" fill="#64748B">
              材料项
            </text>
            <text x="122" y="58" fontFamily="Inter, Noto Sans SC, sans-serif" fontSize="9.5" fontWeight="600" fill="#64748B">
              正式报告号
            </text>
            <text x="224" y="58" fontFamily="Inter, Noto Sans SC, sans-serif" fontSize="9.5" fontWeight="600" fill="#64748B">
              判定结论
            </text>

            <text x="28" y="79" fontFamily="Inter, Noto Sans SC, sans-serif" fontSize="10.5" fontWeight="700" fill="#0F172A">
              {sample.l4}
            </text>
            <text id="eso-val-1" x="122" y="79" fontFamily="JetBrains Mono, monospace" fontSize="10.5" fontWeight="700" fill="#2563EB">
              {sample.reportNo}
            </text>
            <text id="eso-val-2" x="224" y="79" fontFamily="JetBrains Mono, monospace" fontSize="10.5" fontWeight="700" fill="#059669">
              {sample.fmeaStatus} ✓
            </text>

            <rect x="28" y="95" width="60" height="5" rx="2.5" fill="#CBD5E1" />
            <rect x="122" y="95" width="68" height="5" rx="2.5" fill="#CBD5E1" />
            <rect x="224" y="95" width="44" height="5" rx="2.5" fill="#CBD5E1" />

            <g transform="translate(345, 76)">
              <g id="eso-stamp">
                <circle cx="0" cy="0" r="27" fill="#E6F7F0" stroke="#059669" strokeWidth="2.2" strokeDasharray="4 2" />
                <circle cx="0" cy="0" r="21" stroke="#059669" strokeWidth="1" />
                <text x="0" y="-2" textAnchor="middle" fontFamily="JetBrains Mono, monospace" fontSize="8.5" fontWeight="700" fill="#059669">
                  SIGNED
                </text>
                <text x="0" y="10" textAnchor="middle" fontFamily="Inter, Noto Sans SC, sans-serif" fontSize="9" fontWeight="700" fill="#059669">
                  已核验
                </text>
              </g>
            </g>
          </g>

          {/* DEST 02: FMEA Portal + Playwright Live Typing */}
          <g transform="translate(684, 186)">
            <rect x="0" y="0" width="398" height="148" rx="18" fill="#FFFFFF" />
            <text x="18" y="26" fontFamily="Inter, Noto Sans SC, sans-serif" fontSize="12.5" fontWeight="700" fill="#0F172A">
              客户 FMEA 系统自动填报
            </text>
            <rect x="298" y="10" width="84" height="22" rx="11" fill="#0F172A" />
            <text x="340" y="24.5" textAnchor="middle" fontFamily="JetBrains Mono, monospace" fontSize="9" fontWeight="700" fill="#FFFFFF">
              Playwright
            </text>

            <text x="18" y="54" fontFamily="Inter, Noto Sans SC, sans-serif" fontSize="10" fontWeight="600" fill="#64748B">
              试验起始日期
            </text>
            <rect id="fmea-input-1" x="18" y="61" width="166" height="32" rx="10" fill="#F1F5F9" stroke="#E2E8F0" strokeWidth="1.8" />
            <text x="28" y="81" fontFamily="JetBrains Mono, monospace" fontSize="11.5" fontWeight="700" fill="#0F172A">
              {typedDate}
            </text>
            <rect id="fmea-caret" x={30 + typedDate.length * 7.1} y="69" width="2" height="16" rx="1" fill="#2563EB" />

            <text x="200" y="54" fontFamily="Inter, Noto Sans SC, sans-serif" fontSize="10" fontWeight="600" fill="#64748B">
              试验结论
            </text>
            <rect id="fmea-input-2" x="200" y="61" width="180" height="32" rx="10" fill="#F1F5F9" stroke="#E2E8F0" strokeWidth="1.8" />
            <text id="fmea-val-pass" x="212" y="81" fontFamily="Inter, Noto Sans SC, sans-serif" fontSize="11.5" fontWeight="700" fill="#059669">
              {sample.fmeaStatus} · 已校验
            </text>

            <text x="18" y="121" fontFamily="Inter, Noto Sans SC, sans-serif" fontSize="10.5" fontWeight="600" fill="#64748B">
              浏览器自动录入 · 人工可终审
            </text>
            <g transform="translate(268, 101)">
              <rect id="fmea-submit-bg" x="0" y="0" width="112" height="32" rx="16" fill="#0F172A" />
              <text id="fmea-submit-txt" x="56" y="20" textAnchor="middle" fontFamily="Inter, Noto Sans SC, sans-serif" fontSize="11" fontWeight="700" fill="#FFFFFF">
                自动提交表单
              </text>
              <text id="fmea-submit-ok" x="56" y="20" textAnchor="middle" fontFamily="Inter, Noto Sans SC, sans-serif" fontSize="11" fontWeight="700" fill="#FFFFFF">
                填报已提交 ✓
              </text>
            </g>

            <circle id="pw-ripple" cx="324" cy="117" r="14" fill="none" stroke="#059669" strokeWidth="2.8" />

            <g id="pw-cursor">
              <path d="M0 0 L0 18 L5 14 L9 22 L12 20.5 L8 12.5 L14 12.5 Z" fill="#0F172A" stroke="#FFFFFF" strokeWidth="1.5" strokeLinejoin="round" />
            </g>
          </g>

          {/* DEST 03: 4-Level Auto Folder Archive */}
          <g transform="translate(684, 350)">
            <rect x="0" y="0" width="398" height="136" rx="18" fill="#FFFFFF" />
            <text x="18" y="26" fontFamily="Inter, Noto Sans SC, sans-serif" fontSize="12.5" fontWeight="700" fill="#0F172A">
              四级目录自动分类归档
            </text>
            <rect x="292" y="10" width="90" height="22" rx="11" fill="#E6F7F0" />
            <text x="337" y="24.5" textAnchor="middle" fontFamily="Inter, Noto Sans SC, sans-serif" fontSize="10" fontWeight="700" fill="#059669">
              已归档 {sample.count.toLocaleString()}
            </text>

            <g id="folder-l1" transform="translate(18, 48)">
              <rect x="0" y="0" width="64" height="26" rx="13" fill="#EEF2F7" />
              <text x="32" y="17" textAnchor="middle" fontFamily="Inter, Noto Sans SC, sans-serif" fontSize="10.5" fontWeight="700" fill="#0F172A">
                {sample.l1}
              </text>
            </g>
            <text x="88" y="65" fontFamily="Inter, sans-serif" fontSize="12" fontWeight="700" fill="#94A3B8">
              /
            </text>
            <g id="folder-l2" transform="translate(99, 48)">
              <rect x="0" y="0" width="76" height="26" rx="13" fill="#EEF2F7" />
              <text x="38" y="17" textAnchor="middle" fontFamily="Inter, Noto Sans SC, sans-serif" fontSize="10.5" fontWeight="700" fill="#0F172A">
                {sample.l2}
              </text>
            </g>
            <text x="181" y="65" fontFamily="Inter, sans-serif" fontSize="12" fontWeight="700" fill="#94A3B8">
              /
            </text>
            <g id="folder-l3" transform="translate(192, 48)">
              <rect x="0" y="0" width="84" height="26" rx="13" fill="#EEF2F7" />
              <text x="42" y="17" textAnchor="middle" fontFamily="Inter, Noto Sans SC, sans-serif" fontSize="10.5" fontWeight="700" fill="#0F172A">
                {sample.l3}
              </text>
            </g>

            <g id="folder-l4" transform="translate(292, 42)">
              <path d="M 0 14 C 0 8, 4 6, 10 6 L 34 6 L 42 14 L 80 14 C 86 14, 88 18, 88 23 L 88 68 C 88 74, 84 76, 78 76 L 10 76 C 4 76, 0 74, 0 68 Z" fill="#DBEAFE" />
              <rect id="folder-flap" x="0" y="21" width="88" height="55" rx="12" fill="#EAF1FE" stroke="#2563EB" strokeWidth="2" />
              <text x="44" y="46" textAnchor="middle" fontFamily="JetBrains Mono, monospace" fontSize="10.5" fontWeight="700" fill="#0F172A">
                {sample.l4}
              </text>
              <text x="44" y="62" textAnchor="middle" fontFamily="Inter, Noto Sans SC, sans-serif" fontSize="9" fontWeight="600" fill="#475569">
                牌号目录
              </text>

              <g transform="translate(69, 4)">
                <g id="folder-badge">
                  <rect x="-18" y="-11" width="46" height="22" rx="11" fill="#059669" />
                  <text x="5" y="3.5" textAnchor="middle" fontFamily="JetBrains Mono, monospace" fontSize="10" fontWeight="700" fill="#FFFFFF">
                    +1 ✓
                  </text>
                </g>
              </g>
            </g>

            <rect x="18" y="92" width="258" height="26" rx="13" fill="#F1F5F9" />
            <text x="30" y="109" fontFamily="Inter, Noto Sans SC, sans-serif" fontSize="10" fontWeight="600" fill="#64748B">
              /{sample.l1}/{sample.l2}/{sample.l3}/{sample.l4}/
            </text>
          </g>

          {/* Floating Extracted Smooth Pill Chips (rendered above target cards so flight never clips) */}
          <g transform="translate(362, 184)">
            <g id="chip-report">
              <rect x="0" y="0" width="124" height="32" rx="16" fill="#2563EB" />
              <text x="62" y="20" textAnchor="middle" fontFamily="JetBrains Mono, monospace" fontSize="11" fontWeight="700" fill="#FFFFFF">
                {sample.reportNo}
              </text>
            </g>
          </g>

          <g transform="translate(362, 232)">
            <g id="chip-pass">
              <rect x="0" y="0" width="106" height="32" rx="16" fill="#059669" />
              <text x="53" y="20" textAnchor="middle" fontFamily="Inter, Noto Sans SC, sans-serif" fontSize="11" fontWeight="700" fill="#FFFFFF">
                结论 · {sample.fmeaStatus}
              </text>
            </g>
          </g>

          <g transform="translate(362, 282)">
            <g id="chip-date">
              <rect x="0" y="0" width="126" height="32" rx="16" fill="#0F172A" />
              <text x="63" y="20" textAnchor="middle" fontFamily="JetBrains Mono, monospace" fontSize="11" fontWeight="700" fill="#FFFFFF">
                {sample.date}
              </text>
            </g>
          </g>
        </svg>
      </div>

      {/* Live Synchronized 5-Stage Pill Rail */}
      <div className="phase-rail" aria-label="实时阶段进度">
        {PHASE_STEPS.map((st, idx) => (
          <div
            key={st.num}
            className={`phase-rail__step${idx === activePhase ? ' is-current' : idx < activePhase ? ' is-done' : ''}`}
          >
            <span className="mono phase-rail__num">{st.num}</span>
            <span className="phase-rail__label">{st.label}</span>
          </div>
        ))}
      </div>
    </div>
  )
}
