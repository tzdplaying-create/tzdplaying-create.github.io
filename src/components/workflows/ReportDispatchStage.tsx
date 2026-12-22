import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { gsap } from 'gsap'

type HighlightTone = 'blue' | 'orange' | 'emerald'

interface ScanBox {
  x: number
  y: number
  w: number
  h: number
  tone: HighlightTone
}

interface ReportSample {
  reportNo: string
  testItem: string
  testItemShort: string
  date: string
  result: string
  category: string
  manufacturer: string
  grade: string
  spec: string
  esoPartFile: string
  image: string
  // 5 boxes aligned to each actual scanned report layout: [reportNo, grade, testItem, date, result]
  boxes: [ScanBox, ScanBox, ScanBox, ScanBox, ScanBox]
}

const TONE_STYLE: Record<HighlightTone, { fill: string; stroke: string }> = {
  blue: { fill: '#2563EB', stroke: '#2563EB' },
  orange: { fill: '#EA580C', stroke: '#EA580C' },
  emerald: { fill: '#059669', stroke: '#059669' },
}

const SAMPLES: ReportSample[] = [
  {
    reportNo: 'SH-26-0842',
    testItem: '拉伸与撕裂强度',
    testItemShort: '拉伸与撕裂',
    date: '2026-03-18',
    result: 'PASS ✓',
    category: '非金属',
    manufacturer: '华东聚合',
    grade: 'HR-45D',
    spec: '50mm高回弹发泡',
    esoPartFile: '801052001AAABN-前排左座椅总成.xlsm',
    image: '/assets/reports/report-1.jpg',
    boxes: [
      { x: 188, y: 47, w: 62, h: 14, tone: 'blue' },
      { x: 60, y: 97, w: 118, h: 14, tone: 'blue' },
      { x: 60, y: 118, w: 84, h: 14, tone: 'orange' },
      { x: 149, y: 118, w: 80, h: 14, tone: 'orange' },
      { x: 80, y: 281, w: 140, h: 18, tone: 'emerald' },
    ],
  },
  {
    reportNo: 'WH-26-1109',
    testItem: '中性盐雾耐腐蚀(480h)',
    testItemShort: '盐雾耐腐蚀',
    date: '2026-04-02',
    result: 'PASS ✓',
    category: '金属',
    manufacturer: '宝钢汽车板',
    grade: 'HC420LA',
    spec: '1.5mm冷轧高强钢',
    esoPartFile: '801052002AAABK-前排右座椅总成.xlsm',
    image: '/assets/reports/report-2.jpg',
    boxes: [
      { x: 190, y: 88, w: 60, h: 13, tone: 'blue' },
      { x: 56, y: 100, w: 106, h: 14, tone: 'blue' },
      { x: 56, y: 121, w: 104, h: 13, tone: 'orange' },
      { x: 56, y: 133, w: 82, h: 13, tone: 'orange' },
      { x: 56, y: 255, w: 112, h: 16, tone: 'emerald' },
    ],
  },
  {
    reportNo: 'NJ-26-0531',
    testItem: '水平燃烧与气味等级',
    testItemShort: '燃烧与气味',
    date: '2026-04-15',
    result: 'PASS ✓',
    category: '非金属',
    manufacturer: '科思创内饰',
    grade: 'PU-MF80',
    spec: '1.2mm超纤打孔皮',
    esoPartFile: '801052011AAABN-第二排左座椅总成.xlsm',
    image: '/assets/reports/report-3.jpg',
    boxes: [
      { x: 196, y: 51, w: 56, h: 13, tone: 'blue' },
      { x: 56, y: 94, w: 100, h: 13, tone: 'blue' },
      { x: 56, y: 112, w: 92, h: 13, tone: 'orange' },
      { x: 56, y: 123, w: 76, h: 13, tone: 'orange' },
      { x: 56, y: 280, w: 96, h: 16, tone: 'emerald' },
    ],
  },
  {
    reportNo: 'SZ-26-0977',
    testItem: '高低温交变冲击',
    testItemShort: '高低温冲击',
    date: '2026-05-06',
    result: 'PASS ✓',
    category: '非金属',
    manufacturer: '金发科技',
    grade: 'PP-TD20',
    spec: '3.0mm背板注塑件',
    esoPartFile: '801052012AAABK-第二排右座椅总成.xlsm',
    image: '/assets/reports/report-4.jpg',
    boxes: [
      { x: 202, y: 82, w: 50, h: 13, tone: 'blue' },
      { x: 54, y: 96, w: 100, h: 13, tone: 'blue' },
      { x: 150, y: 105, w: 88, h: 13, tone: 'orange' },
      { x: 54, y: 114, w: 82, h: 13, tone: 'orange' },
      { x: 54, y: 257, w: 168, h: 15, tone: 'emerald' },
    ],
  },
]

const PHASE_STEPS = [
  { num: '01', label: '报告入台' },
  { num: '02', label: 'AI 识别抽取' },
  { num: '03', label: '写入数据中枢' },
  { num: '04', label: 'ESO/FESO/FMEA 交付' },
  { num: '05', label: '四级目录归档' },
]

function FolderIcon({
  fill = '#60A5FA',
  tabFill = '#2563EB',
}: {
  fill?: string
  tabFill?: string
}) {
  return (
    <g>
      <path
        d="M 0 4 C 0 1.8, 1.8 0, 4 0 L 8.5 0 L 11 3 L 18 3 C 20 3, 21 4.2, 21 6 L 21 15 C 21 16.6, 19.6 18, 18 18 L 3 18 C 1.4 18, 0 16.6, 0 15 Z"
        fill={tabFill}
      />
      <rect x="0" y="5" width="21" height="13" rx="3.2" fill={fill} />
    </g>
  )
}

interface Props {
  paused: boolean
}

export function ReportDispatchStage({ paused }: Props) {
  const rootRef = useRef<HTMLDivElement>(null)
  const svgRef = useRef<SVGSVGElement>(null)
  const tlRef = useRef<gsap.core.Timeline | null>(null)
  const pausedRef = useRef(paused)
  pausedRef.current = paused

  const [cycleCount, setCycleCount] = useState(0)
  const cycleIdx = cycleCount % SAMPLES.length
  const hasPrevious = cycleCount > 0

  const [archivedCount, setArchivedCount] = useState(1248)
  const [activePhase, setActivePhase] = useState(0)
  const [typedReportNo, setTypedReportNo] = useState('')
  const [typedDate, setTypedDate] = useState('')
  const [ledgerWritten, setLedgerWritten] = useState(false)
  const [uploadDone, setUploadDone] = useState(false)

  const sample = SAMPLES[cycleIdx]
  const prevSample = SAMPLES[(cycleIdx + SAMPLES.length - 1) % SAMPLES.length]
  const nextSample = SAMPLES[(cycleIdx + 1) % SAMPLES.length]
  const afterNextSample = SAMPLES[(cycleIdx + 2) % SAMPLES.length]

  const historyRows = [
    SAMPLES[(cycleIdx + 3) % SAMPLES.length],
    SAMPLES[(cycleIdx + 2) % SAMPLES.length],
    SAMPLES[(cycleIdx + 1) % SAMPLES.length],
  ]

  useEffect(() => {
    SAMPLES.forEach((s) => {
      const img = new Image()
      img.src = s.image
    })
  }, [])

  useEffect(() => {
    if (!tlRef.current) return
    if (paused) tlRef.current.pause()
    else tlRef.current.play()
  }, [paused])

  useLayoutEffect(() => {
    const root = rootRef.current
    const svg = svgRef.current
    if (!root || !svg) return

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    setActivePhase(0)
    setTypedReportNo('')
    setTypedDate('')
    setLedgerWritten(false)
    setUploadDone(false)

    const lensTargets = sample.boxes.map((b) => ({
      x: b.x + b.w / 2 - 38,
      y: b.y + b.h / 2 - 38,
    }))

    const ctx = gsap.context(() => {
      const attachPathMotion = (
        pathSelector: string,
        elSelector: string,
        progressObj: { p: number },
        extraScale?: (p: number) => number,
      ) => {
        const pathEl = svg.querySelector<SVGPathElement>(pathSelector)
        const targetEl = svg.querySelector<SVGGElement>(elSelector)
        if (!pathEl || !targetEl) return () => {}
        const total = pathEl.getTotalLength()
        return () => {
          const pt = pathEl.getPointAtLength(progressObj.p * total)
          const props: gsap.TweenVars = { x: pt.x, y: pt.y }
          if (extraScale) props.scale = extraScale(progressObj.p)
          gsap.set(targetEl, props)
        }
      }

      // =====================================================
      // SEAMLESS CONVEYOR START STATE (Pixel-exact match to previous cycle end!)
      // =====================================================
      if (hasPrevious) {
        gsap.set('#prev-doc', { x: 0, y: 0, scale: 1, opacity: 1, transformOrigin: 'center center' })
        gsap.set('#active-doc', { x: -6, y: 6, scale: 1, opacity: 0.82, transformOrigin: 'center center' })
        gsap.set('#stack-mid', { x: -6, y: 6, opacity: 0.54 })
        gsap.set('#stack-back', { x: -6, y: 6, opacity: 0 })

        gsap.set('#eso-prev-card', { x: 0, y: 0, scale: 1, opacity: 1, transformOrigin: 'center center' })
        gsap.set('#eso-active-card', { x: 8, y: 8, scale: 0.985, opacity: 0.92, transformOrigin: 'center center' })
        gsap.set('#eso-next-card', { x: 14, y: 14, scale: 0.97, opacity: 0, transformOrigin: 'center center' })

        // Archive card starts in its freshly-archived ACTIVE glow state and gracefully settles to calm ready state!
        gsap.set('#archive-card-glow', { opacity: 1 })
        gsap.set('#tree-pill-1, #tree-pill-2, #tree-pill-3', { fill: '#DBEAFE' })
        gsap.set('#dir-l4-box', { fill: '#D1FAE5', stroke: '#059669' })
        gsap.set('#folder-badge', { scale: 1, opacity: 1, transformOrigin: 'center center' })
        gsap.set('#tree-branch-flow-1, #tree-branch-flow-2, #tree-branch-flow-3', { strokeDashoffset: 0, opacity: 1 })
        gsap.set('#trail-ledger-archive', { strokeDashoffset: 0, opacity: 0.95 })
        gsap.set('#trail-archive', { strokeDashoffset: 0, opacity: 0.95 })
      } else {
        gsap.set('#prev-doc', { opacity: 0 })
        gsap.set('#active-doc', { x: -34, y: 14, scale: 0.95, opacity: 0, transformOrigin: 'center center' })
        gsap.set('#stack-mid', { x: -6, y: 6, opacity: 0.6 })
        gsap.set('#stack-back', { x: -6, y: 6, opacity: 0.35 })

        gsap.set('#eso-prev-card', { opacity: 0 })
        gsap.set('#eso-active-card', { x: 0, y: 0, scale: 1, opacity: 1, transformOrigin: 'center center' })
        gsap.set('#eso-next-card', { x: 8, y: 8, scale: 0.985, opacity: 0.92, transformOrigin: 'center center' })

        // First mount starts in Calm Permanently-Lit Ready State
        gsap.set('#archive-card-glow', { opacity: 0 })
        gsap.set('#tree-pill-1, #tree-pill-2, #tree-pill-3', { fill: '#EEF4FC' })
        gsap.set('#dir-l4-box', { fill: '#ECFDF5', stroke: '#6EE7B7' })
        gsap.set('#folder-badge', { scale: 0.65, opacity: 0, transformOrigin: 'center center' })
        gsap.set('#tree-branch-flow-1, #tree-branch-flow-2, #tree-branch-flow-3', { strokeDashoffset: 60, opacity: 0 })
        gsap.set('#trail-ledger-archive', { strokeDashoffset: 420, opacity: 0 })
        gsap.set('#trail-archive', { strokeDashoffset: 680, opacity: 0 })
      }

      // 4-Level Slot-Roll Text Initial Pose: old (prevSample) visible at y=0, new (sample) tucked below at y=16
      gsap.set('#tree-old-1, #tree-old-2, #tree-old-3, #tree-old-4', { y: 0, opacity: 1 })
      gsap.set('#tree-new-1, #tree-new-2, #tree-new-3, #tree-new-4', { y: 16, opacity: 0 })
      gsap.set('#dir-l4-group', { scale: 1, transformOrigin: '140px 15px' })
      gsap.set('#archive-count-pill', { scale: 1, transformOrigin: 'center center' })
      gsap.set('#archive-pdf', { opacity: 0, x: 152, y: 332, scale: 0.92, transformOrigin: 'center center' })

      // AI Optical Magnifier
      gsap.set('#ai-lens', {
        x: lensTargets[0].x - 16,
        y: lensTargets[0].y - 14,
        scale: 0.78,
        opacity: 0,
        transformOrigin: '38px 38px',
      })
      gsap.set('#lens-beam', { opacity: 0, scaleY: 0, transformOrigin: 'top center' })
      gsap.set('#lens-aura', { scale: 0.92, opacity: 0.35, transformOrigin: '38px 38px' })
      gsap.set('#lens-ring-spin', { rotate: 0, transformOrigin: '38px 38px' })
      gsap.set('#lens-spark-1, #lens-spark-2, #lens-spark-3', { opacity: 0, scale: 0.4, transformOrigin: 'center center' })
      gsap.set('#doc-hl-1, #doc-hl-2, #doc-hl-3, #doc-hl-4, #doc-hl-5', {
        opacity: 0,
        scaleX: 0,
        transformOrigin: 'left center',
      })

      // 5 Extracted Chips
      gsap.set('#chip-1, #chip-2, #chip-3, #chip-4, #chip-5', {
        x: -14,
        y: 0,
        opacity: 0,
        scale: 0.72,
        transformOrigin: 'center center',
      })

      // Upper Conduits & Pulses
      gsap.set('#trail-in', { strokeDashoffset: 120, opacity: 0 })
      gsap.set('#trail-eso, #trail-fmea', { strokeDashoffset: 220, opacity: 0 })
      gsap.set('#pulse-eso, #pulse-fmea, #pulse-archive', { opacity: 0, scale: 0.7, transformOrigin: 'center center' })

      // Zone 1 / 2 / 3A / 3B Breathing Border Glows
      gsap.set('#report-card-glow, #ledger-card-glow, #eso-card-glow, #fmea-card-glow', { opacity: 0 })

      // Zone 2: Master Ledger
      gsap.set('#ledger-slot-1, #ledger-slot-2, #ledger-slot-3, #ledger-slot-4, #ledger-slot-5', { fill: '#E2E8F0' })
      gsap.set('#ledger-slot-t1, #ledger-slot-t2, #ledger-slot-t3, #ledger-slot-t4, #ledger-slot-t5', { fill: '#64748B' })
      gsap.set('#ledger-new-row', { y: -26, opacity: 0 })
      gsap.set('#ledger-hist-rows', { y: 0 })

      // Zone 3A: ESO Active Card internals
      gsap.set('#eso-f1, #eso-f2, #eso-f3, #eso-f4', { opacity: 0 })
      gsap.set('#eso-fill-hl', { opacity: 0 })
      gsap.set('#eso-stamp', { scale: 1.85, opacity: 0, rotate: -18, transformOrigin: 'center center' })

      // Zone 3B: 客户FMEA系统
      gsap.set('#pw-cursor', { x: 34, y: 54, opacity: 0 })
      gsap.set('#pw-ripple', { scale: 0.2, opacity: 0, transformOrigin: 'center center' })
      gsap.set('#fmea-in-1, #fmea-in-2, #fmea-in-3', { stroke: '#E2E8F0' })
      gsap.set('#fmea-caret-1, #fmea-caret-2', { opacity: 0 })
      gsap.set('#fmea-val-pass', { opacity: 0 })
      gsap.set('#fmea-vals-wrap', { opacity: 1 })
      gsap.set('#fmea-upload-pdf', { x: -42, y: -12, scale: 0.8, opacity: 0, transformOrigin: 'center center' })
      gsap.set('#fmea-upload-zone', { stroke: '#CBD5E1', fill: '#F1F5F9' })
      gsap.set('#fmea-upload-bar', { scaleX: 0, transformOrigin: 'left center', fill: '#2563EB' })
      gsap.set('#fmea-submit-bg', { fill: '#0F172A' })
      gsap.set('#fmea-submit-txt', { opacity: 1 })
      gsap.set('#fmea-submit-ok', { opacity: 0 })
      gsap.set('#fmea-toast', { y: 8, opacity: 0 })

      if (reduced) {
        setActivePhase(4)
        setTypedReportNo(sample.reportNo)
        setTypedDate(sample.date)
        setLedgerWritten(true)
        setUploadDone(true)
        gsap.set('#prev-doc, #eso-prev-card', { opacity: 0 })
        gsap.set('#active-doc', { x: 0, y: 0, scale: 1, opacity: 1 })
        gsap.set('#eso-active-card', { x: 0, y: 0, scale: 1, opacity: 1 })
        gsap.set('#ai-lens', { x: lensTargets[2].x, y: lensTargets[2].y, scale: 1, opacity: 1 })
        gsap.set('#doc-hl-1, #doc-hl-2, #doc-hl-3, #doc-hl-4, #doc-hl-5', { opacity: 1, scaleX: 1 })
        gsap.set('#ledger-new-row', { y: 0, opacity: 1 })
        gsap.set('#ledger-hist-rows', { y: 28 })
        gsap.set('#tree-old-1, #tree-old-2, #tree-old-3, #tree-old-4', { opacity: 0 })
        gsap.set('#tree-new-1, #tree-new-2, #tree-new-3, #tree-new-4', { y: 0, opacity: 1 })
        gsap.set('#eso-f1, #eso-f2, #eso-f3, #eso-f4, #eso-stamp, #fmea-val-pass, #fmea-upload-pdf, #fmea-toast, #folder-badge', {
          opacity: 1,
          scale: 1,
          x: 0,
          y: 0,
          rotate: -6,
        })
        gsap.set('#fmea-upload-bar', { scaleX: 1, fill: '#059669' })
        gsap.set('#fmea-submit-bg', { fill: '#059669' })
        gsap.set('#fmea-submit-txt', { opacity: 0 })
        gsap.set('#fmea-submit-ok', { opacity: 1 })
        return
      }

      const typeReportObj = { len: 0 }
      const typeDateObj = { len: 0 }
      const esoPulseObj = { p: 0 }
      const fmeaPulseObj = { p: 0 }
      const archivePulseObj = { p: 0 }
      const archiveFlightObj = { p: 0 }

      const updateEsoPulse = attachPathMotion('#trail-eso', '#pulse-eso', esoPulseObj)
      const updateFmeaPulse = attachPathMotion('#trail-fmea', '#pulse-fmea', fmeaPulseObj)
      const updateArchivePulse = attachPathMotion('#trail-ledger-archive', '#pulse-archive', archivePulseObj)
      const updateArchivePdf = attachPathMotion('#archive-flight-path', '#archive-pdf', archiveFlightObj, (p) =>
        0.92 - p * 0.42,
      )

      const tl = gsap.timeline({
        paused: pausedRef.current,
        onComplete: () => {
          setCycleCount((c) => c + 1)
        },
      })

      // =====================================================
      // REGULAR EQUAL-TEMPO 5-STAGE CADENCE (5 × 2.50s = 12.50s, NO BOTTOM LINE)
      // =====================================================
      tl.call(() => setActivePhase(0), [], 0.0)
        .call(() => setActivePhase(1), [], 2.5)
        .call(() => setActivePhase(2), [], 5.0)
        .call(() => setActivePhase(3), [], 7.5)
        .call(() => setActivePhase(4), [], 10.0)

      // =====================================================
      // BEAT 1 (0.00s – 2.50s): 01 报告入台 + 上轮「试验报告整理」优雅退亮回落常亮待命态
      // =====================================================
      if (hasPrevious) {
        // Unhurried ~1.0s conveyor shift for Report & ESO queue
        tl.to('#prev-doc', { x: -48, y: -22, scale: 0.92, opacity: 0, duration: 0.95, ease: 'power3.inOut' }, 0.1)
          .to('#active-doc', { x: 0, y: 0, opacity: 1, duration: 1.0, ease: 'power3.out' }, 0.22)
          .to('#stack-mid', { x: 0, y: 0, opacity: 0.82, duration: 0.92, ease: 'power3.out' }, 0.3)
          .to('#stack-back', { x: 0, y: 0, opacity: 0.54, duration: 0.85, ease: 'power2.out' }, 0.38)

          .to('#eso-prev-card', { x: -26, y: -18, scale: 0.92, opacity: 0, duration: 0.92, ease: 'power3.inOut' }, 0.12)
          .to('#eso-active-card', { x: 0, y: 0, scale: 1, opacity: 1, duration: 0.95, ease: 'power3.out' }, 0.24)
          .to('#eso-next-card', { x: 8, y: 8, scale: 0.985, opacity: 0.92, duration: 0.85, ease: 'power2.out' }, 0.36)

          // Graceful 0.95s Active-Lit -> Calm Ready dim-down on 试验报告整理 (smooth, never abrupt!)
          .to('#archive-card-glow', { opacity: 0, duration: 0.95, ease: 'power2.inOut' }, 0.25)
          .to('#tree-pill-1, #tree-pill-2, #tree-pill-3', {
            fill: '#EEF4FC',
            duration: 0.9,
            stagger: 0.08,
            ease: 'power2.inOut',
          }, 0.28)
          .to('#dir-l4-box', { fill: '#ECFDF5', stroke: '#6EE7B7', duration: 0.9, ease: 'power2.inOut' }, 0.42)
          .to('#folder-badge', { opacity: 0, scale: 0.65, duration: 0.65, ease: 'power2.inOut' }, 0.3)
          .to('#tree-branch-flow-1, #tree-branch-flow-2, #tree-branch-flow-3', {
            opacity: 0,
            duration: 0.8,
            stagger: 0.08,
            ease: 'power2.inOut',
          }, 0.3)
          .set('#tree-branch-flow-1, #tree-branch-flow-2, #tree-branch-flow-3', { strokeDashoffset: 60 }, 1.35)
          .to('#trail-ledger-archive, #trail-archive', { opacity: 0, duration: 0.85, ease: 'power2.inOut' }, 0.22)
          .set('#trail-ledger-archive', { strokeDashoffset: 420 }, 1.15)
          .set('#trail-archive', { strokeDashoffset: 680 }, 1.15)
      } else {
        tl.to('#active-doc', { x: 0, y: 0, scale: 1, opacity: 1, duration: 1.0, ease: 'power3.out' }, 0.14)
          .to('#stack-mid', { x: 0, y: 0, opacity: 0.82, duration: 0.85, ease: 'power2.out' }, 0.32)
          .to('#stack-back', { x: 0, y: 0, opacity: 0.54, duration: 0.78, ease: 'power2.out' }, 0.42)
      }

      // Magnifier gently floats into ready position at end of Beat 1
      tl.to('#ai-lens', {
        x: lensTargets[0].x,
        y: lensTargets[0].y,
        scale: 1,
        opacity: 1,
        duration: 0.62,
        ease: 'back.out(1.25)',
      }, 1.72)

      // =====================================================
      // BEAT 2 (2.50s – 5.00s): 02 AI 识别抽取（从容扫过蓝/橘/绿 5 字段 + 报告台蓝色边框呼吸灯）
      // =====================================================
      tl.to('#report-card-glow', { opacity: 0.95, duration: 0.42, ease: 'sine.inOut' }, 2.45)
        .to('#report-card-glow', { opacity: 0.42, duration: 0.65, yoyo: true, repeat: 2, ease: 'sine.inOut' }, 2.92)
        .to('#report-card-glow', { opacity: 0, duration: 0.56, ease: 'sine.inOut' }, 4.9)
        .to('#lens-aura', { scale: 1.12, opacity: 0.72, duration: 0.55, yoyo: true, repeat: 3, ease: 'sine.inOut' }, 2.5)
        .to('#lens-ring-spin', { rotate: 240, duration: 2.35, ease: 'none' }, 2.5)
        .to('#lens-beam', { opacity: 0.78, scaleY: 1, duration: 0.24 }, 2.52)
        .to('#lens-spark-1, #lens-spark-2, #lens-spark-3', {
          opacity: 1,
          scale: 1,
          duration: 0.28,
          stagger: 0.14,
          yoyo: true,
          repeat: 3,
        }, 2.56)

        // Field 1 (blue): 报告编号
        .to('#doc-hl-1', { opacity: 1, scaleX: 1, duration: 0.22, ease: 'power2.out' }, 2.6)
        .to('#chip-1', { x: 24, y: 0, opacity: 1, scale: 1, duration: 0.32, ease: 'back.out(1.4)' }, 2.68)

        // Field 2 (blue): 材料牌号
        .to('#ai-lens', { x: lensTargets[1].x, y: lensTargets[1].y, duration: 0.38, ease: 'power2.inOut' }, 2.92)
        .to('#doc-hl-2', { opacity: 1, scaleX: 1, duration: 0.22, ease: 'power2.out' }, 3.16)
        .to('#chip-2', { x: 28, y: 0, opacity: 1, scale: 1, duration: 0.32, ease: 'back.out(1.4)' }, 3.24)

        // Field 3 (orange): 试验条目
        .to('#ai-lens', { x: lensTargets[2].x, y: lensTargets[2].y, duration: 0.38, ease: 'power2.inOut' }, 3.42)
        .to('#doc-hl-3', { opacity: 1, scaleX: 1, duration: 0.22, ease: 'power2.out' }, 3.66)
        .to('#chip-3', { x: 24, y: 0, opacity: 1, scale: 1, duration: 0.32, ease: 'back.out(1.4)' }, 3.74)

        // Field 4 (orange): 试验日期
        .to('#ai-lens', { x: lensTargets[3].x, y: lensTargets[3].y, duration: 0.38, ease: 'power2.inOut' }, 3.92)
        .to('#doc-hl-4', { opacity: 1, scaleX: 1, duration: 0.22, ease: 'power2.out' }, 4.16)
        .to('#chip-4', { x: 28, y: 0, opacity: 1, scale: 1, duration: 0.32, ease: 'back.out(1.4)' }, 4.24)

        // Field 5 (emerald): 试验结论 PASS
        .to('#ai-lens', { x: lensTargets[4].x, y: lensTargets[4].y, duration: 0.4, ease: 'power2.inOut' }, 4.38)
        .to('#doc-hl-5', { opacity: 1, scaleX: 1, duration: 0.22, ease: 'power2.out' }, 4.64)
        .to('#chip-5', { x: 24, y: 0, opacity: 1, scale: 1, duration: 0.32, ease: 'back.out(1.4)' }, 4.72)

        .to('#lens-beam', { opacity: 0, duration: 0.18 }, 4.86)
        .to('#ai-lens', { scale: 0.72, opacity: 0, duration: 0.34, ease: 'power2.in' }, 4.9)

      // =====================================================
      // BEAT 3 (5.00s – 7.50s): 03 写入数据中枢（放慢至从容飞入）
      // =====================================================
      tl.to('#trail-in', { opacity: 1, strokeDashoffset: 0, duration: 0.65, ease: 'power2.inOut' }, 5.06)

        .to('#chip-1', { x: 168, y: 58, scale: 0.62, duration: 0.78, ease: 'power2.inOut' }, 5.12)
        .to('#chip-2', { x: 176, y: 20, scale: 0.62, duration: 0.78, ease: 'power2.inOut' }, 5.22)
        .to('#chip-3', { x: 184, y: -18, scale: 0.62, duration: 0.78, ease: 'power2.inOut' }, 5.32)
        .to('#chip-4', { x: 192, y: -56, scale: 0.62, duration: 0.78, ease: 'power2.inOut' }, 5.42)
        .to('#chip-5', { x: 200, y: -96, scale: 0.62, duration: 0.78, ease: 'power2.inOut' }, 5.52)
        .to('#chip-1, #chip-2, #chip-3, #chip-4, #chip-5', { opacity: 0, duration: 0.24, stagger: 0.08 }, 5.76)

        .to('#ledger-slot-1, #ledger-slot-2', { fill: '#EAF1FE', duration: 0.22, stagger: 0.08 }, 5.82)
        .to('#ledger-slot-t1, #ledger-slot-t2', { fill: '#2563EB', duration: 0.22, stagger: 0.08 }, 5.82)
        .to('#ledger-slot-3, #ledger-slot-4', { fill: '#FFF7ED', duration: 0.22, stagger: 0.08 }, 5.98)
        .to('#ledger-slot-t3, #ledger-slot-t4', { fill: '#EA580C', duration: 0.22, stagger: 0.08 }, 5.98)
        .to('#ledger-slot-5', { fill: '#E6F7F0', duration: 0.24 }, 6.14)
        .to('#ledger-slot-t5', { fill: '#059669', duration: 0.24 }, 6.14)

        .call(() => setLedgerWritten(true), [], 6.26)
        .to('#ledger-card-glow', { opacity: 1, duration: 0.34 }, 6.24)
        .to('#ledger-card-glow', { opacity: 0, duration: 0.62 }, 6.68)
        .to('#ledger-hist-rows', { y: 28, duration: 0.56, ease: 'power3.out' }, 6.26)
        .to('#ledger-new-row', { y: 0, opacity: 1, duration: 0.58, ease: 'power3.out' }, 6.28)

      // =====================================================
      // BEAT 4 (7.50s – 10.00s): 04 ESO / FMEA 自动交付（双条暖橘色慢速曲线 + 光点）
      // =====================================================
      tl.to('#trail-eso, #trail-fmea', { opacity: 1, strokeDashoffset: 0, duration: 0.88, ease: 'power2.inOut' }, 7.52)
        .to('#pulse-eso, #pulse-fmea', { opacity: 1, scale: 1, duration: 0.18 }, 7.54)
        .to(esoPulseObj, { p: 1, duration: 0.88, ease: 'power2.inOut', onUpdate: updateEsoPulse }, 7.54)
        .to(fmeaPulseObj, { p: 1, duration: 0.92, ease: 'power2.inOut', onUpdate: updateFmeaPulse }, 7.58)
        .to('#pulse-eso', { opacity: 0, scale: 0.5, duration: 0.18 }, 8.38)
        .to('#pulse-fmea', { opacity: 0, scale: 0.5, duration: 0.18 }, 8.46)

        // ESO/FESO资料 fill + stamp + orange breathing border glow
        .to('#eso-card-glow', { opacity: 0.95, duration: 0.36, ease: 'sine.inOut' }, 8.26)
        .to('#eso-card-glow', { opacity: 0.45, duration: 0.36, ease: 'sine.inOut' }, 8.68)
        .to('#eso-card-glow', { opacity: 1, duration: 0.32, ease: 'sine.inOut' }, 9.04)
        .to('#eso-card-glow', { opacity: 0, duration: 0.68, ease: 'sine.inOut' }, 9.46)
        .to('#eso-fill-hl', { opacity: 1, duration: 0.26 }, 8.3)
        .to(['#eso-f1', '#eso-f2', '#eso-f3', '#eso-f4'], { opacity: 1, duration: 0.24, stagger: 0.1 }, 8.36)
        .to('#eso-stamp', { scale: 1, opacity: 1, rotate: -7, duration: 0.46, ease: 'back.out(2.1)' }, 8.92)

        // 客户FMEA系统 auto-type + real report thumbnail upload + submit + orange breathing border glow
        .to('#fmea-card-glow', { opacity: 0.92, duration: 0.36, ease: 'sine.inOut' }, 8.3)
        .to('#fmea-card-glow', { opacity: 0.42, duration: 0.48, ease: 'sine.inOut' }, 8.72)
        .to('#fmea-card-glow', { opacity: 0.92, duration: 0.46, ease: 'sine.inOut' }, 9.2)
        .to('#fmea-card-glow', { opacity: 0.55, duration: 0.32, ease: 'sine.inOut' }, 9.66)
        .to('#fmea-card-glow', { opacity: 1, duration: 0.28, ease: 'sine.inOut' }, 9.98)
        .to('#fmea-card-glow', { opacity: 0, duration: 0.68, ease: 'sine.inOut' }, 10.36)
        .to('#pw-cursor', { opacity: 1, x: 76, y: 74, duration: 0.28, ease: 'power2.out' }, 8.06)
        .to('#fmea-in-1', { stroke: '#2563EB', duration: 0.14 }, 8.3)
        .to('#fmea-caret-1', { opacity: 1, duration: 0.08 }, 8.3)
        .to(
          typeReportObj,
          {
            len: sample.reportNo.length,
            duration: 0.34,
            ease: 'none',
            onUpdate: () => setTypedReportNo(sample.reportNo.slice(0, Math.round(typeReportObj.len))),
          },
          8.32,
        )
        .to('#fmea-caret-1', { opacity: 0, duration: 0.08 }, 8.67)

        .to('#pw-cursor', { x: 216, y: 74, duration: 0.2, ease: 'power2.inOut' }, 8.68)
        .to('#fmea-in-2', { stroke: '#EA580C', duration: 0.14 }, 8.84)
        .to('#fmea-caret-2', { opacity: 1, duration: 0.08 }, 8.84)
        .to(
          typeDateObj,
          {
            len: sample.date.length,
            duration: 0.3,
            ease: 'none',
            onUpdate: () => setTypedDate(sample.date.slice(0, Math.round(typeDateObj.len))),
          },
          8.86,
        )
        .to('#fmea-caret-2', { opacity: 0, duration: 0.08 }, 9.17)

        .to('#pw-cursor', { x: 352, y: 74, duration: 0.18, ease: 'power2.inOut' }, 9.18)
        .to('#fmea-in-3', { stroke: '#059669', duration: 0.14 }, 9.32)
        .to('#fmea-val-pass', { opacity: 1, duration: 0.18 }, 9.34)

        .to('#pw-cursor', { x: 46, y: 132, duration: 0.2, ease: 'power2.inOut' }, 9.38)
        .to('#fmea-upload-pdf', { x: 0, y: 0, scale: 1, opacity: 1, duration: 0.28, ease: 'back.out(1.6)' }, 9.42)
        .to('#fmea-upload-zone', { stroke: '#2563EB', fill: '#EAF1FE', duration: 0.16 }, 9.52)
        .to('#fmea-upload-bar', { scaleX: 1, duration: 0.3, ease: 'power2.out' }, 9.54)
        .to('#fmea-upload-bar', { fill: '#059669', duration: 0.14 }, 9.82)
        .to('#fmea-upload-zone', { stroke: '#059669', fill: '#E6F7F0', duration: 0.16 }, 9.82)
        .call(() => setUploadDone(true), [], 9.82)

        .to('#pw-cursor', { x: 357, y: 142, duration: 0.2, ease: 'power2.inOut' }, 9.8)
        .to('#pw-ripple', { scale: 1.75, opacity: 0.7, duration: 0.24, ease: 'power2.out' }, 9.98)
        .to('#pw-ripple', { opacity: 0, duration: 0.2 }, 10.18)
        .to('#fmea-submit-bg', { fill: '#059669', duration: 0.18 }, 10.0)
        .to('#fmea-submit-txt', { opacity: 0, duration: 0.1 }, 9.98)
        .to('#fmea-submit-ok', { opacity: 1, duration: 0.18 }, 10.04)
        .to('#fmea-toast', { y: 0, opacity: 1, duration: 0.24, ease: 'back.out(1.6)' }, 10.08)

      // =====================================================
      // BEAT 5 (10.00s – 12.50s): 05 四级目录归档（慢速三步因果 + 逐层滚动切换 + 激活高亮）
      //   Step 1 (10.00s -> 10.68s): 中枢先发蓝光脉冲至「试验报告整理」，卡片柔和提亮激活
      //   Step 2 (10.56s -> 11.48s): 1级 类别 → 2级 厂家 → 3级 牌号 → 4级 规格 逐层垂直滚动切换 + 树枝绘制
      //   Step 3 (11.38s -> 12.38s): 报告原件缩略图沿底部绿色曲线从容飞入已切换好的 4 级文件夹 (+1 ✓)
      // =====================================================
      // Step 1: Slow blue classification command pulse from Master Ledger
      tl.to('#trail-ledger-archive', { opacity: 0.95, strokeDashoffset: 0, duration: 0.68, ease: 'power2.inOut' }, 10.0)
        .to('#pulse-archive', { opacity: 1, scale: 1, duration: 0.16 }, 10.02)
        .to(archivePulseObj, { p: 1, duration: 0.68, ease: 'power2.inOut', onUpdate: updateArchivePulse }, 10.02)
        .to('#pulse-archive', { opacity: 0, scale: 0.5, duration: 0.16 }, 10.64)
        .to('#archive-card-glow', { opacity: 0.92, duration: 0.42, ease: 'sine.inOut' }, 10.45)
        .to('#archive-card-glow', { opacity: 0.45, duration: 0.45, ease: 'sine.inOut' }, 10.95)
        .to('#archive-card-glow', { opacity: 0.85, duration: 0.42, ease: 'sine.inOut' }, 11.4)
        .to('#archive-card-glow', { opacity: 0.55, duration: 0.4, ease: 'sine.inOut' }, 11.82)
        .to('#archive-card-glow', { opacity: 1, duration: 0.24, ease: 'sine.inOut' }, 12.22)

        // Step 2: 4-Level Independent Cascading Vertical Slot-Roll Text Transition + Tree Branch Trace!
        // L1 类别
        .to('#tree-pill-1', { fill: '#DBEAFE', duration: 0.26, ease: 'power2.out' }, 10.56)
        .to('#tree-old-1', { y: -15, opacity: 0, duration: 0.26, ease: 'power2.inOut' }, 10.56)
        .to('#tree-new-1', { y: 0, opacity: 1, duration: 0.28, ease: 'power3.out' }, 10.6)
        .to('#tree-branch-flow-1', { opacity: 1, strokeDashoffset: 0, duration: 0.24, ease: 'power2.out' }, 10.68)

        // L2 厂家
        .to('#tree-pill-2', { fill: '#DBEAFE', duration: 0.26, ease: 'power2.out' }, 10.8)
        .to('#tree-old-2', { y: -15, opacity: 0, duration: 0.26, ease: 'power2.inOut' }, 10.8)
        .to('#tree-new-2', { y: 0, opacity: 1, duration: 0.28, ease: 'power3.out' }, 10.84)
        .to('#tree-branch-flow-2', { opacity: 1, strokeDashoffset: 0, duration: 0.24, ease: 'power2.out' }, 10.92)

        // L3 牌号
        .to('#tree-pill-3', { fill: '#DBEAFE', duration: 0.26, ease: 'power2.out' }, 11.04)
        .to('#tree-old-3', { y: -15, opacity: 0, duration: 0.26, ease: 'power2.inOut' }, 11.04)
        .to('#tree-new-3', { y: 0, opacity: 1, duration: 0.28, ease: 'power3.out' }, 11.08)
        .to('#tree-branch-flow-3', { opacity: 1, strokeDashoffset: 0, duration: 0.24, ease: 'power2.out' }, 11.16)

        // L4 规格
        .to('#dir-l4-box', { fill: '#D1FAE5', stroke: '#059669', duration: 0.28, ease: 'power2.out' }, 11.28)
        .to('#tree-old-4', { y: -15, opacity: 0, duration: 0.26, ease: 'power2.inOut' }, 11.28)
        .to('#tree-new-4', { y: 0, opacity: 1, duration: 0.28, ease: 'power3.out' }, 11.32)

        // Step 3: Unhurried 0.98s Report Miniature Flight along Green Conduit into ALREADY-UPDATED L4 Folder!
        .to('#trail-archive', { opacity: 0.95, strokeDashoffset: 0, duration: 0.82, ease: 'power2.inOut' }, 11.36)
        .to('#archive-pdf', { opacity: 1, duration: 0.14 }, 11.42)
        .to(archiveFlightObj, { p: 1, duration: 0.92, ease: 'power2.inOut', onUpdate: updateArchivePdf }, 11.44)
        .to('#archive-pdf', { opacity: 0, scale: 0.26, duration: 0.16, ease: 'power2.in' }, 12.26)
        .to('#dir-l4-group', { scale: 1.05, duration: 0.14, yoyo: true, repeat: 1, ease: 'power2.out' }, 12.3)
        .to('#folder-badge', { scale: 1, opacity: 1, duration: 0.26, ease: 'back.out(2.1)' }, 12.3)
        .call(() => setArchivedCount((c) => c + 1), [], 12.3)
        .to('#archive-count-pill', { scale: 1.08, duration: 0.14, yoyo: true, repeat: 1, ease: 'power2.out' }, 12.3)

        // Gently settle upper trails & FMEA form while viewer watches the archive complete (archive card itself stays warmly lit and gracefully dims during next Beat 1!)
        .to(['#trail-in', '#trail-eso', '#trail-fmea', '#pw-cursor'], {
          opacity: 0,
          duration: 0.55,
          ease: 'power2.inOut',
        }, 11.65)
        .to('#fmea-vals-wrap, #fmea-upload-pdf, #fmea-toast', { opacity: 0, duration: 0.45, ease: 'power2.inOut' }, 11.75)
        .to('#fmea-upload-bar', { scaleX: 0, duration: 0.4, ease: 'power2.inOut' }, 11.82)
        .to('#fmea-upload-zone', { stroke: '#CBD5E1', fill: '#F1F5F9', duration: 0.4 }, 11.82)
        .to('#fmea-in-1, #fmea-in-2, #fmea-in-3', { stroke: '#E2E8F0', duration: 0.4 }, 11.82)
        .to('#fmea-submit-bg', { fill: '#0F172A', duration: 0.4 }, 11.86)
        .to('#fmea-submit-ok', { opacity: 0, duration: 0.2 }, 11.84)
        .to('#fmea-submit-txt', { opacity: 1, duration: 0.3 }, 11.92)
        .to('#ledger-new-row rect', { fill: '#FFFFFF', stroke: 'none', duration: 0.5 }, 11.75)
        .to('#ledger-slot-1, #ledger-slot-2, #ledger-slot-3, #ledger-slot-4, #ledger-slot-5', {
          fill: '#E2E8F0',
          duration: 0.45,
        }, 11.8)
        .to('#ledger-slot-t1, #ledger-slot-t2, #ledger-slot-t3, #ledger-slot-t4, #ledger-slot-t5', {
          fill: '#64748B',
          duration: 0.45,
        }, 11.8)
        .to({}, { duration: 0.02 }, 12.48)

      tlRef.current = tl
    }, root)

    return () => {
      tlRef.current?.kill()
      ctx.revert()
    }
  }, [cycleCount, hasPrevious, sample])

  return (
    <div ref={rootRef}>
      <div className="motion-svg-scroll">
        <svg
          ref={svgRef}
          className="motion-svg"
          viewBox="0 0 1160 560"
          fill="none"
          role="img"
          aria-label="四段式闭环自动化工作流：真实试验报告原件经 AI 放大镜识别写入结构化数据中枢，同步驱动 ESO/FESO资料、客户FMEA系统与试验报告四级目录整理"
        >
          <defs>
            <linearGradient id="lensGlass" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.92" />
              <stop offset="52%" stopColor="#EAF1FE" stopOpacity="0.54" />
              <stop offset="100%" stopColor="#2563EB" stopOpacity="0.2" />
            </linearGradient>
            <linearGradient id="beamGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#2563EB" stopOpacity="0.24" />
              <stop offset="100%" stopColor="#2563EB" stopOpacity="0" />
            </linearGradient>
            <clipPath id="reportPaperClip">
              <rect x="40" y="36" width="222" height="296" rx="12" />
            </clipPath>
            <clipPath id="reportMidClip">
              <rect x="34" y="42" width="222" height="296" rx="12" />
            </clipPath>
            <clipPath id="reportBackClip">
              <rect x="28" y="48" width="222" height="296" rx="12" />
            </clipPath>
            <clipPath id="miniUploadClip">
              <rect x="1" y="1" width="26" height="34" rx="5" />
            </clipPath>
            <clipPath id="miniFlyClip">
              <rect x="-18" y="-24" width="36" height="48" rx="6" />
            </clipPath>
            <clipPath id="ledgerRowsClip">
              <rect x="14" y="132" width="274" height="106" rx="8" />
            </clipPath>
            {/* Clean Vertical Slot-Roll Clip Windows for 4-Level Folder Text Transitions */}
            <clipPath id="slotClipL1">
              <rect x="82" y="1" width="76" height="20" />
            </clipPath>
            <clipPath id="slotClipL2">
              <rect x="82" y="1" width="102" height="20" />
            </clipPath>
            <clipPath id="slotClipL3">
              <rect x="82" y="1" width="102" height="20" />
            </clipPath>
            <clipPath id="slotClipL4">
              <rect x="78" y="3" width="114" height="22" />
            </clipPath>
          </defs>

          {/* Hidden Flight Path for Real PDF Miniature into L4 Spec Folder */}
          <path
            id="archive-flight-path"
            d="M 152 332 C 204 476, 492 486, 712 486 C 780 486, 816 514, 852 514"
            fill="none"
            stroke="none"
          />

          {/* =========================================================
              SMOOTH ROUNDED BEZIER CONDUITS (Flush butt endpoints -> zero piercing inside inset card glows!)
             ========================================================= */}
          <path d="M 284 196 L 344 196" stroke="#CBD5E1" strokeWidth="3.5" strokeLinecap="butt" />
          <path id="trail-in" d="M 284 196 L 344 196" stroke="#2563EB" strokeWidth="4" strokeLinecap="butt" strokeDasharray="120" />

          {/* Zone 2 -> ESO/FESO资料 (Orange) */}
          <path d="M 646 150 C 678 150, 676 88, 708 88" stroke="#CBD5E1" strokeWidth="3.5" strokeLinecap="butt" />
          <path id="trail-eso" d="M 646 150 C 678 150, 676 88, 708 88" stroke="#EA580C" strokeWidth="4" strokeLinecap="butt" strokeDasharray="220" />

          {/* Zone 2 -> 客户FMEA系统 (Orange) */}
          <path d="M 646 236 C 678 236, 676 264, 708 264" stroke="#CBD5E1" strokeWidth="3.5" strokeLinecap="butt" />
          <path id="trail-fmea" d="M 646 236 C 678 236, 676 264, 708 264" stroke="#EA580C" strokeWidth="4" strokeLinecap="butt" strokeDasharray="220" />

          {/* Step 1 Conduit: Master Ledger -> 试验报告整理 (Directory Classification Command) */}
          <path d="M 495 330 C 495 452, 578 468, 708 468" stroke="#CBD5E1" strokeWidth="3.4" strokeLinecap="butt" />
          <path id="trail-ledger-archive" d="M 495 330 C 495 452, 578 468, 708 468" stroke="#2563EB" strokeWidth="4" strokeLinecap="butt" strokeDasharray="420" />

          {/* Step 3 Conduit: Report PDF -> 试验报告整理 (Physical Report File Delivery) */}
          <path d="M 192 354 C 228 486, 488 484, 708 484" stroke="#CBD5E1" strokeWidth="3.5" strokeLinecap="butt" />
          <path id="trail-archive" d="M 192 354 C 228 486, 488 484, 708 484" stroke="#059669" strokeWidth="4" strokeLinecap="butt" strokeDasharray="680" />

          {/* =========================================================
              ZONE 1: SEAMLESS CONVEYOR REAL LAB TEST REPORTS & AI MAGNIFIER
             ========================================================= */}
          <rect x="18" y="14" width="266" height="340" rx="24" fill="#E3ECF8" />

          {/* 3rd Report in Queue */}
          <g id="stack-back">
            <rect x="28" y="48" width="222" height="296" rx="12" fill="#FFFFFF" />
            <image
              href={afterNextSample.image}
              x="28"
              y="48"
              width="222"
              height="296"
              preserveAspectRatio="xMidYMid slice"
              clipPath="url(#reportBackClip)"
            />
            <rect x="28" y="48" width="222" height="296" rx="12" fill="none" stroke="rgba(15,23,42,0.06)" strokeWidth="1" />
          </g>

          {/* 2nd Report in Queue */}
          <g id="stack-mid">
            <rect x="34" y="42" width="222" height="296" rx="12" fill="#FFFFFF" />
            <image
              href={nextSample.image}
              x="34"
              y="42"
              width="222"
              height="296"
              preserveAspectRatio="xMidYMid slice"
              clipPath="url(#reportMidClip)"
            />
            <rect x="34" y="42" width="222" height="296" rx="12" fill="none" stroke="rgba(15,23,42,0.08)" strokeWidth="1" />
          </g>

          {/* Active Real Scanned A4 Report + Per-Report Dynamic Highlight Boxes */}
          <g id="active-doc">
            <rect x="40" y="36" width="222" height="296" rx="12" fill="#FFFFFF" />
            <image
              href={sample.image}
              x="40"
              y="36"
              width="222"
              height="296"
              preserveAspectRatio="xMidYMid slice"
              clipPath="url(#reportPaperClip)"
            />
            <rect x="40" y="36" width="222" height="296" rx="12" fill="none" stroke="rgba(15,23,42,0.1)" strokeWidth="1.2" />

            <rect x="48" y="43" width="34" height="16" rx="8" fill="#0F172A" />
            <text x="65" y="54" textAnchor="middle" fontFamily="JetBrains Mono, monospace" fontSize="8" fontWeight="700" fill="#FFFFFF">
              PDF
            </text>

            {sample.boxes.map((b, i) => {
              const palette = TONE_STYLE[b.tone]
              return (
                <rect
                  key={`${sample.reportNo}-box-${i}`}
                  id={`doc-hl-${i + 1}`}
                  x={b.x}
                  y={b.y}
                  width={b.w}
                  height={b.h}
                  rx="4.5"
                  fill={palette.fill}
                  fillOpacity="0.18"
                  stroke={palette.stroke}
                  strokeWidth="1.7"
                />
              )
            })}
          </g>

          {/* Previous Completed Report Exiting Smoothly During Beat 1 */}
          <g id="prev-doc">
            <rect x="40" y="36" width="222" height="296" rx="12" fill="#FFFFFF" />
            <image
              href={prevSample.image}
              x="40"
              y="36"
              width="222"
              height="296"
              preserveAspectRatio="xMidYMid slice"
              clipPath="url(#reportPaperClip)"
            />
            <rect x="40" y="36" width="222" height="296" rx="12" fill="none" stroke="rgba(15,23,42,0.1)" strokeWidth="1.2" />
            <rect x="48" y="43" width="34" height="16" rx="8" fill="#0F172A" />
            <text x="65" y="54" textAnchor="middle" fontFamily="JetBrains Mono, monospace" fontSize="8" fontWeight="700" fill="#FFFFFF">
              PDF
            </text>
          </g>

          {/* Zone 1 Inset Flush Breathing Border Glow (sits inside tray edge, underneath AI Lens) */}
          <rect id="report-card-glow" x="19.4" y="15.4" width="263.2" height="337.2" rx="22.6" fill="none" stroke="#2563EB" strokeWidth="2.8" />

          {/* AI Optical Magnifier */}
          <g id="ai-lens">
            <polygon id="lens-beam" points="16,38 60,38 86,94 -10,94" fill="url(#beamGrad)" />
            <circle id="lens-aura" cx="38" cy="38" r="46" fill="none" stroke="#60A5FA" strokeWidth="2.5" strokeOpacity="0.55" />
            <line x1="66" y1="66" x2="96" y2="96" stroke="#0F172A" strokeWidth="11" strokeLinecap="round" />
            <line x1="66" y1="66" x2="96" y2="96" stroke="#334155" strokeWidth="4" strokeLinecap="round" />
            <circle cx="38" cy="38" r="38" fill="url(#lensGlass)" stroke="#2563EB" strokeWidth="4" />
            <circle id="lens-ring-spin" cx="38" cy="38" r="30" stroke="#2563EB" strokeOpacity="0.4" strokeWidth="1.6" strokeDasharray="6 6" strokeLinecap="round" />
            <line x1="25" y1="38" x2="51" y2="38" stroke="#2563EB" strokeWidth="1.5" strokeOpacity="0.65" strokeLinecap="round" />
            <line x1="38" y1="25" x2="38" y2="51" stroke="#2563EB" strokeWidth="1.5" strokeOpacity="0.65" strokeLinecap="round" />
            <circle id="lens-spark-1" cx="24" cy="26" r="2.6" fill="#2563EB" />
            <circle id="lens-spark-2" cx="53" cy="29" r="2.4" fill="#EA580C" />
            <circle id="lens-spark-3" cx="46" cy="52" r="2.4" fill="#059669" />
            <path d="M 16 24 A 26 26 0 0 1 40 12" stroke="#FFFFFF" strokeWidth="3" strokeLinecap="round" strokeOpacity="0.92" />
            <rect x="8" y="-11" width="34" height="17" rx="8.5" fill="#2563EB" />
            <text x="25" y="0.5" textAnchor="middle" fontFamily="JetBrains Mono, monospace" fontSize="9" fontWeight="700" fill="#FFFFFF">
              AI
            </text>
          </g>

          {/* =========================================================
              ZONE 2: MASTER LEDGER (结构化数据中枢)
             ========================================================= */}
          <g transform="translate(344, 74)">
            <rect x="0" y="0" width="302" height="256" rx="20" fill="#FFFFFF" />

            <rect x="14" y="12" width="28" height="28" rx="9" fill="#0F172A" />
            <rect x="21" y="19" width="14" height="3.2" rx="1.6" fill="#60A5FA" />
            <rect x="21" y="24.5" width="10" height="3.2" rx="1.6" fill="#FB923C" />
            <rect x="21" y="30" width="14" height="3.2" rx="1.6" fill="#34D399" />

            <text x="50" y="24" fontFamily="Inter, Noto Sans SC, sans-serif" fontSize="13" fontWeight="800" fill="#0F172A">
              结构化数据中枢
            </text>
            <text x="50" y="38" fontFamily="Inter, Noto Sans SC, sans-serif" fontSize="9.5" fontWeight="600" fill="#64748B">
              Master Ledger · 自动入库
            </text>

            <rect x="212" y="14" width="76" height="24" rx="12" fill={ledgerWritten ? '#E6F7F0' : '#EEF2F7'} />
            <text
              x="250"
              y="29.5"
              textAnchor="middle"
              fontFamily="Inter, Noto Sans SC, sans-serif"
              fontSize="10"
              fontWeight="700"
              fill={ledgerWritten ? '#059669' : '#64748B'}
            >
              {ledgerWritten ? '已入库 +1' : '自动同步中'}
            </text>

            <rect x="14" y="52" width="274" height="40" rx="12" fill="#F8FAFC" />
            <g transform="translate(20, 60)">
              <rect id="ledger-slot-1" x="0" y="0" width="48" height="24" rx="8" fill="#E2E8F0" />
              <text id="ledger-slot-t1" x="24" y="15.5" textAnchor="middle" fontFamily="Inter, Noto Sans SC, sans-serif" fontSize="9.5" fontWeight="700" fill="#64748B">
                编号
              </text>

              <rect id="ledger-slot-2" x="54" y="0" width="48" height="24" rx="8" fill="#E2E8F0" />
              <text id="ledger-slot-t2" x="78" y="15.5" textAnchor="middle" fontFamily="Inter, Noto Sans SC, sans-serif" fontSize="9.5" fontWeight="700" fill="#64748B">
                牌号
              </text>

              <rect id="ledger-slot-3" x="108" y="0" width="48" height="24" rx="8" fill="#E2E8F0" />
              <text id="ledger-slot-t3" x="132" y="15.5" textAnchor="middle" fontFamily="Inter, Noto Sans SC, sans-serif" fontSize="9.5" fontWeight="700" fill="#64748B">
                条目
              </text>

              <rect id="ledger-slot-4" x="162" y="0" width="48" height="24" rx="8" fill="#E2E8F0" />
              <text id="ledger-slot-t4" x="186" y="15.5" textAnchor="middle" fontFamily="Inter, Noto Sans SC, sans-serif" fontSize="9.5" fontWeight="700" fill="#64748B">
                日期
              </text>

              <rect id="ledger-slot-5" x="216" y="0" width="46" height="24" rx="8" fill="#E2E8F0" />
              <text id="ledger-slot-t5" x="239" y="15.5" textAnchor="middle" fontFamily="Inter, Noto Sans SC, sans-serif" fontSize="9.5" fontWeight="700" fill="#64748B">
                结论
              </text>
            </g>

            <rect x="14" y="102" width="274" height="140" rx="14" fill="#F8FAFC" />
            <text x="24" y="121" fontFamily="Inter, Noto Sans SC, sans-serif" fontSize="9" fontWeight="700" fill="#64748B">
              报告编号
            </text>
            <text x="102" y="121" fontFamily="Inter, Noto Sans SC, sans-serif" fontSize="9" fontWeight="700" fill="#64748B">
              材料牌号
            </text>
            <text x="166" y="121" fontFamily="Inter, Noto Sans SC, sans-serif" fontSize="9" fontWeight="700" fill="#64748B">
              试验条目
            </text>
            <text x="244" y="121" fontFamily="Inter, Noto Sans SC, sans-serif" fontSize="9" fontWeight="700" fill="#64748B">
              结论
            </text>

            <g clipPath="url(#ledgerRowsClip)">
              <g id="ledger-new-row">
                <rect x="18" y="133" width="266" height="24" rx="8" fill="#EAF1FE" stroke="#2563EB" strokeWidth="1.2" />
                <text x="24" y="148.5" fontFamily="JetBrains Mono, monospace" fontSize="9.2" fontWeight="700" fill="#2563EB">
                  {sample.reportNo}
                </text>
                <text x="102" y="148.5" fontFamily="JetBrains Mono, monospace" fontSize="9" fontWeight="700" fill="#0F172A">
                  {sample.grade}
                </text>
                <text x="166" y="148.5" fontFamily="Inter, Noto Sans SC, sans-serif" fontSize="9" fontWeight="700" fill="#0F172A">
                  {sample.testItemShort}
                </text>
                <text x="244" y="148.5" fontFamily="JetBrains Mono, monospace" fontSize="9" fontWeight="700" fill="#059669">
                  PASS ✓
                </text>
              </g>

              <g id="ledger-hist-rows">
                {historyRows.map((row, idx) => {
                  const rowY = 133 + idx * 28
                  return (
                    <g key={row.reportNo} transform={`translate(0, ${rowY})`} opacity={idx === 2 ? 0.58 : 0.9}>
                      <rect x="18" y="0" width="266" height="24" rx="8" fill="#FFFFFF" />
                      <text x="24" y="15.5" fontFamily="JetBrains Mono, monospace" fontSize="9" fontWeight="600" fill="#475569">
                        {row.reportNo}
                      </text>
                      <text x="102" y="15.5" fontFamily="JetBrains Mono, monospace" fontSize="8.8" fontWeight="600" fill="#64748B">
                        {row.grade}
                      </text>
                      <text x="166" y="15.5" fontFamily="Inter, Noto Sans SC, sans-serif" fontSize="8.8" fontWeight="600" fill="#64748B">
                        {row.testItemShort}
                      </text>
                      <text x="244" y="15.5" fontFamily="JetBrains Mono, monospace" fontSize="8.8" fontWeight="700" fill="#059669">
                        PASS
                      </text>
                    </g>
                  )
                })}
              </g>
            </g>

            {/* Zone 2 Inset Flush Breathing Border Glow */}
            <rect id="ledger-card-glow" x="1.4" y="1.4" width="299.2" height="253.2" rx="18.6" fill="none" stroke="#2563EB" strokeWidth="2.8" />
          </g>

          {/* =========================================================
              ZONE 3A (TOP RIGHT): ESO/FESO资料（零件号-零件名称.xlsm 无缝队列）
             ========================================================= */}
          <g transform="translate(708, 14)">
            <g id="eso-next-card">
              <rect x="0" y="0" width="424" height="148" rx="18" fill="#F8FAFC" stroke="rgba(15,23,42,0.07)" strokeWidth="1" />
              <text x="16" y="27" fontFamily="Inter, Noto Sans SC, sans-serif" fontSize="12.5" fontWeight="800" fill="#0F172A">
                ESO/FESO资料
              </text>
              <rect x="112" y="12.5" width="38" height="21" rx="10.5" fill="#059669" />
              <text x="131" y="26.2" textAnchor="middle" fontFamily="JetBrains Mono, monospace" fontSize="8" fontWeight="700" fill="#FFFFFF">
                XLSM
              </text>
              <text x="156" y="26.2" fontFamily="Inter, Noto Sans SC, sans-serif" fontSize="9.4" fontWeight="600" fill="#475569">
                {nextSample.esoPartFile}
              </text>
              <rect x="16" y="46" width="318" height="88" rx="12" fill="#FFFFFF" />
            </g>

            <g id="eso-active-card">
              <rect x="0" y="0" width="424" height="148" rx="18" fill="#FFFFFF" stroke="rgba(15,23,42,0.06)" strokeWidth="1" />
              <text x="16" y="27" fontFamily="Inter, Noto Sans SC, sans-serif" fontSize="12.5" fontWeight="800" fill="#0F172A">
                ESO/FESO资料
              </text>
              <rect x="112" y="12.5" width="38" height="21" rx="10.5" fill="#059669" />
              <text x="131" y="26.2" textAnchor="middle" fontFamily="JetBrains Mono, monospace" fontSize="8" fontWeight="700" fill="#FFFFFF">
                XLSM
              </text>
              <text x="156" y="26.2" fontFamily="Inter, Noto Sans SC, sans-serif" fontSize="9.4" fontWeight="600" fill="#475569">
                {sample.esoPartFile}
              </text>

              <rect x="16" y="46" width="318" height="88" rx="12" fill="#F8FAFC" />
              <rect id="eso-fill-hl" x="20" y="50" width="310" height="80" rx="10" fill="#FFF7ED" fillOpacity="0.85" />

              <text x="28" y="63" fontFamily="Inter, Noto Sans SC, sans-serif" fontSize="8.5" fontWeight="600" fill="#64748B">
                材料牌号
              </text>
              <text id="eso-f1" x="28" y="79" fontFamily="JetBrains Mono, monospace" fontSize="11" fontWeight="700" fill="#0F172A">
                {sample.grade}
              </text>

              <text x="176" y="63" fontFamily="Inter, Noto Sans SC, sans-serif" fontSize="8.5" fontWeight="600" fill="#64748B">
                正式报告号
              </text>
              <text id="eso-f2" x="176" y="79" fontFamily="JetBrains Mono, monospace" fontSize="11" fontWeight="700" fill="#EA580C">
                {sample.reportNo}
              </text>

              <text x="28" y="103" fontFamily="Inter, Noto Sans SC, sans-serif" fontSize="8.5" fontWeight="600" fill="#64748B">
                试验条目
              </text>
              <text id="eso-f3" x="28" y="120" fontFamily="Inter, Noto Sans SC, sans-serif" fontSize="10.2" fontWeight="700" fill="#0F172A">
                {sample.testItem}
              </text>

              <text x="176" y="103" fontFamily="Inter, Noto Sans SC, sans-serif" fontSize="8.5" fontWeight="600" fill="#64748B">
                判定结论
              </text>
              <text id="eso-f4" x="176" y="120" fontFamily="JetBrains Mono, monospace" fontSize="11" fontWeight="700" fill="#059669">
                {sample.result}
              </text>

              <g transform="translate(377, 90)">
                <g id="eso-stamp">
                  <circle cx="0" cy="0" r="29" fill="#E6F7F0" stroke="#059669" strokeWidth="2.2" strokeDasharray="4 2" />
                  <circle cx="0" cy="0" r="22.5" stroke="#059669" strokeWidth="1" />
                  <text x="0" y="-2" textAnchor="middle" fontFamily="JetBrains Mono, monospace" fontSize="7.4" fontWeight="700" fill="#059669">
                    ESO/FESO
                  </text>
                  <text x="0" y="10.5" textAnchor="middle" fontFamily="Inter, Noto Sans SC, sans-serif" fontSize="9.2" fontWeight="700" fill="#059669">
                    已完成 ✓
                  </text>
                </g>
              </g>

              {/* Zone 3A Inset Flush Breathing Border Glow */}
              <rect id="eso-card-glow" x="1.4" y="1.4" width="421.2" height="145.2" rx="16.6" fill="none" stroke="#EA580C" strokeWidth="2.8" />
            </g>

            {/* Previous Completed ESO/FESO Card Gliding Away Smoothly During Beat 1 */}
            <g id="eso-prev-card">
              <rect x="0" y="0" width="424" height="148" rx="18" fill="#FFFFFF" stroke="rgba(15,23,42,0.06)" strokeWidth="1" />
              <text x="16" y="27" fontFamily="Inter, Noto Sans SC, sans-serif" fontSize="12.5" fontWeight="800" fill="#0F172A">
                ESO/FESO资料
              </text>
              <rect x="112" y="12.5" width="38" height="21" rx="10.5" fill="#059669" />
              <text x="131" y="26.2" textAnchor="middle" fontFamily="JetBrains Mono, monospace" fontSize="8" fontWeight="700" fill="#FFFFFF">
                XLSM
              </text>
              <text x="156" y="26.2" fontFamily="Inter, Noto Sans SC, sans-serif" fontSize="9.4" fontWeight="600" fill="#475569">
                {prevSample.esoPartFile}
              </text>

              <rect x="16" y="46" width="318" height="88" rx="12" fill="#FFF7ED" fillOpacity="0.85" />
              <text x="28" y="63" fontFamily="Inter, Noto Sans SC, sans-serif" fontSize="8.5" fontWeight="600" fill="#64748B">
                材料牌号
              </text>
              <text x="28" y="79" fontFamily="JetBrains Mono, monospace" fontSize="11" fontWeight="700" fill="#0F172A">
                {prevSample.grade}
              </text>
              <text x="176" y="63" fontFamily="Inter, Noto Sans SC, sans-serif" fontSize="8.5" fontWeight="600" fill="#64748B">
                正式报告号
              </text>
              <text x="176" y="79" fontFamily="JetBrains Mono, monospace" fontSize="11" fontWeight="700" fill="#EA580C">
                {prevSample.reportNo}
              </text>
              <text x="28" y="103" fontFamily="Inter, Noto Sans SC, sans-serif" fontSize="8.5" fontWeight="600" fill="#64748B">
                试验条目
              </text>
              <text x="28" y="120" fontFamily="Inter, Noto Sans SC, sans-serif" fontSize="10.2" fontWeight="700" fill="#0F172A">
                {prevSample.testItem}
              </text>
              <text x="176" y="103" fontFamily="Inter, Noto Sans SC, sans-serif" fontSize="8.5" fontWeight="600" fill="#64748B">
                判定结论
              </text>
              <text x="176" y="120" fontFamily="JetBrains Mono, monospace" fontSize="11" fontWeight="700" fill="#059669">
                {prevSample.result}
              </text>
              <g transform="translate(377, 90) rotate(-7)">
                <circle cx="0" cy="0" r="29" fill="#E6F7F0" stroke="#059669" strokeWidth="2.2" strokeDasharray="4 2" />
                <circle cx="0" cy="0" r="22.5" stroke="#059669" strokeWidth="1" />
                <text x="0" y="-2" textAnchor="middle" fontFamily="JetBrains Mono, monospace" fontSize="7.4" fontWeight="700" fill="#059669">
                  ESO/FESO
                </text>
                <text x="0" y="10.5" textAnchor="middle" fontFamily="Inter, Noto Sans SC, sans-serif" fontSize="9.2" fontWeight="700" fill="#059669">
                  已完成 ✓
                </text>
              </g>
            </g>
          </g>

          {/* =========================================================
              ZONE 3B (MID RIGHT): 客户FMEA系统
             ========================================================= */}
          <g transform="translate(708, 178)">
            <rect x="0" y="0" width="434" height="174" rx="18" fill="#FFFFFF" />

            <text x="18" y="28" fontFamily="Inter, Noto Sans SC, sans-serif" fontSize="13.5" fontWeight="800" fill="#0F172A">
              客户FMEA系统
            </text>

            <text x="18" y="51" fontFamily="Inter, Noto Sans SC, sans-serif" fontSize="9" fontWeight="600" fill="#64748B">
              报告编号
            </text>
            <rect id="fmea-in-1" x="18" y="57" width="126" height="32" rx="10" fill="#F8FAFC" stroke="#E2E8F0" strokeWidth="1.6" />

            <text x="154" y="51" fontFamily="Inter, Noto Sans SC, sans-serif" fontSize="9" fontWeight="600" fill="#64748B">
              试验日期
            </text>
            <rect id="fmea-in-2" x="154" y="57" width="130" height="32" rx="10" fill="#F8FAFC" stroke="#E2E8F0" strokeWidth="1.6" />

            <text x="294" y="51" fontFamily="Inter, Noto Sans SC, sans-serif" fontSize="9" fontWeight="600" fill="#64748B">
              试验结论
            </text>
            <rect id="fmea-in-3" x="294" y="57" width="122" height="32" rx="10" fill="#F8FAFC" stroke="#E2E8F0" strokeWidth="1.6" />

            <g id="fmea-vals-wrap">
              <text x="27" y="77" fontFamily="JetBrains Mono, monospace" fontSize="11" fontWeight="700" fill="#0F172A">
                {typedReportNo}
              </text>
              <rect id="fmea-caret-1" x={29 + typedReportNo.length * 6.8} y="66" width="2" height="14" rx="1" fill="#2563EB" />

              <text x="163" y="77" fontFamily="JetBrains Mono, monospace" fontSize="11" fontWeight="700" fill="#0F172A">
                {typedDate}
              </text>
              <rect id="fmea-caret-2" x={165 + typedDate.length * 6.8} y="66" width="2" height="14" rx="1" fill="#EA580C" />

              <text id="fmea-val-pass" x="306" y="77" fontFamily="JetBrains Mono, monospace" fontSize="11.5" fontWeight="700" fill="#059669">
                {sample.result}
              </text>
            </g>

            <rect
              id="fmea-upload-zone"
              x="18"
              y="102"
              width="266"
              height="58"
              rx="13"
              fill="#F1F5F9"
              stroke="#CBD5E1"
              strokeWidth="1.5"
              strokeDasharray="4 3"
            />
            <g transform="translate(29, 113)">
              <g id="fmea-upload-pdf">
                <rect x="0" y="0" width="28" height="36" rx="6" fill="#FFFFFF" stroke="#2563EB" strokeWidth="1.5" />
                <image
                  href={sample.image}
                  x="1"
                  y="1"
                  width="26"
                  height="34"
                  preserveAspectRatio="xMidYMid slice"
                  clipPath="url(#miniUploadClip)"
                />
              </g>
            </g>

            <text x="67" y="120" fontFamily="Inter, Noto Sans SC, sans-serif" fontSize="9.5" fontWeight="700" fill="#475569">
              报告原件上传区
            </text>
            <text
              x="274"
              y="120"
              textAnchor="end"
              fontFamily="Inter, Noto Sans SC, sans-serif"
              fontSize="9.5"
              fontWeight="700"
              fill={uploadDone ? '#059669' : '#64748B'}
            >
              {uploadDone ? '已附原件.pdf ✓' : '等待附带原件'}
            </text>
            <rect x="67" y="131" width="207" height="7" rx="3.5" fill="#E2E8F0" />
            <rect id="fmea-upload-bar" x="67" y="131" width="207" height="7" rx="3.5" fill="#2563EB" />
            <text x="67" y="151" fontFamily="JetBrains Mono, monospace" fontSize="8.5" fontWeight="600" fill="#64748B">
              {sample.reportNo}_原件.pdf
            </text>

            <g transform="translate(296, 100)">
              <g id="fmea-toast">
                <rect x="0" y="0" width="120" height="19" rx="9.5" fill="#E6F7F0" />
                <text x="60" y="13" textAnchor="middle" fontFamily="Inter, Noto Sans SC, sans-serif" fontSize="9.5" fontWeight="700" fill="#059669">
                  ✓ 提交成功
                </text>
              </g>
            </g>

            <g transform="translate(296, 124)">
              <rect id="fmea-submit-bg" x="0" y="0" width="120" height="36" rx="18" fill="#0F172A" />
              <text id="fmea-submit-txt" x="60" y="22" textAnchor="middle" fontFamily="Inter, Noto Sans SC, sans-serif" fontSize="11.5" fontWeight="700" fill="#FFFFFF">
                自动提交
              </text>
              <text id="fmea-submit-ok" x="60" y="22" textAnchor="middle" fontFamily="Inter, Noto Sans SC, sans-serif" fontSize="11.5" fontWeight="700" fill="#FFFFFF">
                已提交 ✓
              </text>
            </g>

            <circle id="pw-ripple" cx="356" cy="142" r="16" fill="none" stroke="#059669" strokeWidth="2.8" />

            {/* Zone 3B Inset Flush Breathing Border Glow (underneath cursor) */}
            <rect id="fmea-card-glow" x="1.4" y="1.4" width="431.2" height="171.2" rx="16.6" fill="none" stroke="#EA580C" strokeWidth="2.8" />

            <g id="pw-cursor">
              <path d="M0 0 L0 18 L5 14 L9 22 L12 20.5 L8 12.5 L14 12.5 Z" fill="#0F172A" stroke="#FFFFFF" strokeWidth="1.5" strokeLinejoin="round" />
            </g>
          </g>

          {/* =========================================================
              ZONE 4 (BOTTOM RIGHT): 试验报告整理
              常亮底态 ↔ 激活高亮柔和过渡 + 1级→2级→3级→4级 逐层滚动切换文字动画
             ========================================================= */}
          <g transform="translate(708, 368)">
            <rect x="0" y="0" width="434" height="178" rx="18" fill="#FFFFFF" />

            <text x="16" y="25" fontFamily="Inter, Noto Sans SC, sans-serif" fontSize="13.5" fontWeight="800" fill="#0F172A">
              试验报告整理
            </text>
            <g transform="translate(238, 9)">
              <g id="archive-count-pill">
                <rect x="0" y="0" width="180" height="24" rx="12" fill="#E6F7F0" />
                <text x="90" y="15.5" textAnchor="middle" fontFamily="Inter, Noto Sans SC, sans-serif" fontSize="10" fontWeight="700" fill="#059669">
                  项目已归档 {archivedCount.toLocaleString()} / 1,500+
                </text>
              </g>
            </g>

            <rect x="14" y="40" width="406" height="126" rx="14" fill="#F8FAFC" />

            {/* Permanently Lit Calm Tree Connectors */}
            <path d="M 34 69 V 86 H 58" stroke="#93C5FD" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" fill="none" />
            <path d="M 70 98 V 115 H 94" stroke="#93C5FD" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" fill="none" />
            <path d="M 106 127 V 147 H 130" stroke="#6EE7B7" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" fill="none" />

            {/* Cascading Active Highlight Tree Branch Overlays */}
            <path id="tree-branch-flow-1" d="M 34 69 V 86 H 58" stroke="#2563EB" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" strokeDasharray="60" fill="none" />
            <path id="tree-branch-flow-2" d="M 70 98 V 115 H 94" stroke="#2563EB" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" strokeDasharray="60" fill="none" />
            <path id="tree-branch-flow-3" d="M 106 127 V 147 H 130" stroke="#059669" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" strokeDasharray="60" fill="none" />

            {/* LEVEL 1: 1级 类别 (Vertical Slot-Roll Window) */}
            <g transform="translate(24, 47)">
              <FolderIcon fill="#60A5FA" tabFill="#2563EB" />
              <rect id="tree-pill-1" x="28" y="0" width="132" height="22" rx="11" fill="#EEF4FC" />
              <text x="38" y="14.5" fontFamily="Inter, Noto Sans SC, sans-serif" fontSize="9" fontWeight="700" fill="#64748B">
                1级 类别
              </text>
              <g clipPath="url(#slotClipL1)">
                <text id="tree-old-1" x="86" y="14.5" fontFamily="Inter, Noto Sans SC, sans-serif" fontSize="10.5" fontWeight="800" fill="#2563EB">
                  {prevSample.category}
                </text>
                <text id="tree-new-1" x="86" y="14.5" fontFamily="Inter, Noto Sans SC, sans-serif" fontSize="10.5" fontWeight="800" fill="#2563EB">
                  {sample.category}
                </text>
              </g>
              <text x="386" y="14.5" textAnchor="end" fontFamily="Inter, Noto Sans SC, sans-serif" fontSize="8.5" fontWeight="600" fill="#94A3B8">
                金属 / 非金属自动分库
              </text>
            </g>

            {/* LEVEL 2: 2级 厂家 (Vertical Slot-Roll Window) */}
            <g transform="translate(60, 76)">
              <FolderIcon fill="#60A5FA" tabFill="#2563EB" />
              <rect id="tree-pill-2" x="28" y="0" width="158" height="22" rx="11" fill="#EEF4FC" />
              <text x="38" y="14.5" fontFamily="Inter, Noto Sans SC, sans-serif" fontSize="9" fontWeight="700" fill="#64748B">
                2级 厂家
              </text>
              <g clipPath="url(#slotClipL2)">
                <text id="tree-old-2" x="86" y="14.5" fontFamily="Inter, Noto Sans SC, sans-serif" fontSize="10.5" fontWeight="800" fill="#2563EB">
                  {prevSample.manufacturer}
                </text>
                <text id="tree-new-2" x="86" y="14.5" fontFamily="Inter, Noto Sans SC, sans-serif" fontSize="10.5" fontWeight="800" fill="#2563EB">
                  {sample.manufacturer}
                </text>
              </g>
            </g>

            {/* LEVEL 3: 3级 牌号 (Vertical Slot-Roll Window) */}
            <g transform="translate(96, 105)">
              <FolderIcon fill="#60A5FA" tabFill="#2563EB" />
              <rect id="tree-pill-3" x="28" y="0" width="158" height="22" rx="11" fill="#EEF4FC" />
              <text x="38" y="14.5" fontFamily="Inter, Noto Sans SC, sans-serif" fontSize="9" fontWeight="700" fill="#64748B">
                3级 牌号
              </text>
              <g clipPath="url(#slotClipL3)">
                <text id="tree-old-3" x="86" y="14.5" fontFamily="JetBrains Mono, monospace" fontSize="10.5" fontWeight="800" fill="#2563EB">
                  {prevSample.grade}
                </text>
                <text id="tree-new-3" x="86" y="14.5" fontFamily="JetBrains Mono, monospace" fontSize="10.5" fontWeight="800" fill="#2563EB">
                  {sample.grade}
                </text>
              </g>
            </g>

            {/* LEVEL 4: 4级 规格 (Vertical Slot-Roll Window + Target Leaf Catch) */}
            <g transform="translate(132, 132)">
              <g id="dir-l4-group">
                <rect id="dir-l4-box" x="0" y="0" width="280" height="28" rx="12" fill="#ECFDF5" stroke="#6EE7B7" strokeWidth="1.5" />
                <g transform="translate(8, 5)">
                  <FolderIcon fill="#34D399" tabFill="#059669" />
                </g>
                <text x="36" y="17.5" fontFamily="Inter, Noto Sans SC, sans-serif" fontSize="9" fontWeight="700" fill="#059669">
                  4级 规格
                </text>
                <g clipPath="url(#slotClipL4)">
                  <text id="tree-old-4" x="82" y="18" fontFamily="Inter, Noto Sans SC, sans-serif" fontSize="10.5" fontWeight="800" fill="#0F172A">
                    {prevSample.spec}
                  </text>
                  <text id="tree-new-4" x="82" y="18" fontFamily="Inter, Noto Sans SC, sans-serif" fontSize="10.5" fontWeight="800" fill="#0F172A">
                    {sample.spec}
                  </text>
                </g>

                <g transform="translate(194, 5)">
                  <rect x="0" y="0" width="38" height="18" rx="9" fill="#FFFFFF" stroke="#059669" strokeWidth="1.2" />
                  <text x="19" y="12.5" textAnchor="middle" fontFamily="JetBrains Mono, monospace" fontSize="8.5" fontWeight="700" fill="#059669">
                    PDF
                  </text>
                </g>

                <g transform="translate(260, 14)">
                  <g id="folder-badge">
                    <rect x="-20" y="-10" width="40" height="20" rx="10" fill="#059669" />
                    <text x="0" y="3.5" textAnchor="middle" fontFamily="JetBrains Mono, monospace" fontSize="9.5" fontWeight="700" fill="#FFFFFF">
                      +1 ✓
                    </text>
                  </g>
                </g>
              </g>
            </g>

            {/* Zone 4 Inset Flush Breathing Border Glow */}
            <rect id="archive-card-glow" x="1.4" y="1.4" width="431.2" height="175.2" rx="16.6" fill="none" stroke="#059669" strokeWidth="2.8" />
          </g>

          {/* =========================================================
              TOP-LAYER ANIMATED TRAVELERS (Never Clipped Behind Cards)
             ========================================================= */}
          <g transform="translate(212, 62)">
            <g id="chip-1">
              <rect x="0" y="0" width="112" height="26" rx="13" fill="#2563EB" />
              <text x="56" y="16.5" textAnchor="middle" fontFamily="JetBrains Mono, monospace" fontSize="9.5" fontWeight="700" fill="#FFFFFF">
                {sample.reportNo}
              </text>
            </g>
          </g>

          <g transform="translate(212, 100)">
            <g id="chip-2">
              <rect x="0" y="0" width="96" height="26" rx="13" fill="#2563EB" />
              <text x="48" y="16.5" textAnchor="middle" fontFamily="JetBrains Mono, monospace" fontSize="9.5" fontWeight="700" fill="#FFFFFF">
                {sample.grade}
              </text>
            </g>
          </g>

          <g transform="translate(212, 138)">
            <g id="chip-3">
              <rect x="0" y="0" width="104" height="26" rx="13" fill="#EA580C" />
              <text x="52" y="16.5" textAnchor="middle" fontFamily="Inter, Noto Sans SC, sans-serif" fontSize="9.5" fontWeight="700" fill="#FFFFFF">
                {sample.testItemShort}
              </text>
            </g>
          </g>

          <g transform="translate(212, 176)">
            <g id="chip-4">
              <rect x="0" y="0" width="108" height="26" rx="13" fill="#EA580C" />
              <text x="54" y="16.5" textAnchor="middle" fontFamily="JetBrains Mono, monospace" fontSize="9.5" fontWeight="700" fill="#FFFFFF">
                {sample.date}
              </text>
            </g>
          </g>

          <g transform="translate(212, 258)">
            <g id="chip-5">
              <rect x="0" y="0" width="98" height="26" rx="13" fill="#059669" />
              <text x="49" y="16.5" textAnchor="middle" fontFamily="Inter, Noto Sans SC, sans-serif" fontSize="9.5" fontWeight="700" fill="#FFFFFF">
                结论 {sample.result}
              </text>
            </g>
          </g>

          {/* Glowing Orange Data Pulses Leaving Master Ledger to ESO & FMEA */}
          <g id="pulse-eso">
            <circle cx="0" cy="0" r="11" fill="#EA580C" fillOpacity="0.22" />
            <circle cx="0" cy="0" r="5.5" fill="#EA580C" />
          </g>

          <g id="pulse-fmea">
            <circle cx="0" cy="0" r="11" fill="#EA580C" fillOpacity="0.22" />
            <circle cx="0" cy="0" r="5.5" fill="#EA580C" />
          </g>

          {/* Glowing Blue Classification Pulse Leaving Master Ledger to 试验报告整理 */}
          <g id="pulse-archive">
            <circle cx="0" cy="0" r="11" fill="#2563EB" fillOpacity="0.24" />
            <circle cx="0" cy="0" r="5.5" fill="#2563EB" />
          </g>

          {/* Real Report Scan Miniature Flying Along Bottom Arc Into ALREADY-UPDATED L4 Spec Folder */}
          <g id="archive-pdf">
            <rect x="-20" y="-26" width="40" height="52" rx="7" fill="#FFFFFF" stroke="#059669" strokeWidth="2.2" />
            <image
              href={sample.image}
              x="-18"
              y="-24"
              width="36"
              height="48"
              preserveAspectRatio="xMidYMid slice"
              clipPath="url(#miniFlyClip)"
            />
          </g>
        </svg>
      </div>

      {/* Clean Equal-Tempo 5-Step Bottom Phase Rail (No Bottom Line) */}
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
