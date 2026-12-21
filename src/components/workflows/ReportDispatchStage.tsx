import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { gsap } from 'gsap'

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
  esoDoc: string
  image: string
  baseArchivedCount: number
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
    esoDoc: 'ESO-014_发泡力学性能.docx',
    image: '/assets/reports/report-1.jpg',
    baseArchivedCount: 1248,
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
    esoDoc: 'ESO-015_骨架防腐试验.docx',
    image: '/assets/reports/report-2.jpg',
    baseArchivedCount: 1249,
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
    esoDoc: 'ESO-016_面套阻燃VOC.docx',
    image: '/assets/reports/report-3.jpg',
    baseArchivedCount: 1250,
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
    esoDoc: 'ESO-017_塑料件环境耐久.docx',
    image: '/assets/reports/report-4.jpg',
    baseArchivedCount: 1251,
  },
]

const PHASE_STEPS = [
  { num: '01', label: '报告入台' },
  { num: '02', label: 'AI 识别抽取' },
  { num: '03', label: '写入数据中枢' },
  { num: '04', label: 'ESO / FMEA 自动交付' },
  { num: '05', label: '四级目录归档' },
]

function FolderIcon({
  id,
  fill = '#CBD5E1',
  tabFill = '#94A3B8',
}: {
  id?: string
  fill?: string
  tabFill?: string
}) {
  return (
    <g id={id}>
      <path d="M 0 4 C 0 1.8, 1.8 0, 4 0 L 8.5 0 L 11 3 L 18 3 C 20 3, 21 4.2, 21 6 L 21 15 C 21 16.6, 19.6 18, 18 18 L 3 18 C 1.4 18, 0 16.6, 0 15 Z" fill={tabFill} />
      <rect x="0" y="5" width="21" height="13" rx="3.2" fill={fill} />
    </g>
  )
}

interface Props {
  paused: boolean
}

export function ReportDispatchStage({ paused }: Props) {
  const svgRef = useRef<SVGSVGElement>(null)
  const tlRef = useRef<gsap.core.Timeline | null>(null)
  const pausedRef = useRef(paused)
  pausedRef.current = paused

  const [cycleIdx, setCycleIdx] = useState(0)
  const [activePhase, setActivePhase] = useState(0)
  const [typedReportNo, setTypedReportNo] = useState('')
  const [typedDate, setTypedDate] = useState('')
  const [ledgerWritten, setLedgerWritten] = useState(false)
  const [uploadDone, setUploadDone] = useState(false)
  const [archivedCount, setArchivedCount] = useState(SAMPLES[0].baseArchivedCount)

  const sample = SAMPLES[cycleIdx]
  const nextSample = SAMPLES[(cycleIdx + 1) % SAMPLES.length]
  const afterNextSample = SAMPLES[(cycleIdx + 2) % SAMPLES.length]
  const historyRows = [
    SAMPLES[(cycleIdx + 3) % SAMPLES.length],
    SAMPLES[(cycleIdx + 2) % SAMPLES.length],
    SAMPLES[(cycleIdx + 1) % SAMPLES.length],
  ]

  // Preload all 4 report images once for zero-flicker transitions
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
    const svg = svgRef.current
    if (!svg) return

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    setActivePhase(0)
    setTypedReportNo('')
    setTypedDate('')
    setLedgerWritten(false)
    setUploadDone(false)
    setArchivedCount(sample.baseArchivedCount)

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

      // Reset Zone 1: Authentic PDF Report Scan & AI Magnifier
      gsap.set('#active-doc', { x: -56, y: 18, scale: 0.92, opacity: 0, transformOrigin: 'center center' })
      gsap.set('#stack-mid', { x: 0, y: 0 })
      gsap.set('#stack-back', { x: 0, y: 0 })

      gsap.set('#ai-lens', { x: -18, y: -14, scale: 0.72, opacity: 0, transformOrigin: '38px 38px' })
      gsap.set('#lens-beam', { opacity: 0, scaleY: 0, transformOrigin: 'top center' })
      gsap.set('#lens-aura', { scale: 0.92, opacity: 0.35, transformOrigin: '38px 38px' })
      gsap.set('#lens-ring-spin', { rotate: 0, transformOrigin: '38px 38px' })
      gsap.set('#lens-spark-1, #lens-spark-2, #lens-spark-3', { opacity: 0, scale: 0.4, transformOrigin: 'center center' })
      gsap.set('#doc-hl-1, #doc-hl-2, #doc-hl-3, #doc-hl-4, #doc-hl-5', {
        opacity: 0,
        scaleX: 0,
        transformOrigin: 'left center',
      })

      // Reset 5 Extracted Chips
      gsap.set('#chip-1, #chip-2, #chip-3, #chip-4, #chip-5', {
        x: -14,
        y: 0,
        opacity: 0,
        scale: 0.72,
        transformOrigin: 'center center',
      })

      // Reset Conduits & Pulses
      gsap.set('#trail-in', { strokeDashoffset: 120, opacity: 0 })
      gsap.set('#trail-eso, #trail-fmea', { strokeDashoffset: 220, opacity: 0 })
      gsap.set('#trail-archive, #trail-ledger-archive', { strokeDashoffset: 680, opacity: 0 })
      gsap.set('#pulse-eso, #pulse-fmea', { opacity: 0, scale: 0.7, transformOrigin: 'center center' })

      // Reset Zone 2: Master Ledger
      gsap.set('#ledger-slot-1, #ledger-slot-2, #ledger-slot-3, #ledger-slot-4, #ledger-slot-5', { fill: '#E2E8F0' })
      gsap.set('#ledger-slot-t1, #ledger-slot-t2, #ledger-slot-t3, #ledger-slot-t4, #ledger-slot-t5', { fill: '#64748B' })
      gsap.set('#ledger-new-row', { y: -24, opacity: 0 })
      gsap.set('#ledger-hist-rows', { y: 0 })
      gsap.set('#ledger-card-glow', { opacity: 0 })

      // Reset Zone 3A: ESO资料 Queue
      gsap.set('#eso-active-card', { x: 0, y: 0, scale: 1, opacity: 1, transformOrigin: 'center center' })
      gsap.set('#eso-next-card', { x: 8, y: 8, scale: 0.985, opacity: 0.92, transformOrigin: 'center center' })
      gsap.set('#eso-f1, #eso-f2, #eso-f3, #eso-f4', { opacity: 0 })
      gsap.set('#eso-fill-hl', { opacity: 0 })
      gsap.set('#eso-stamp', { scale: 1.9, opacity: 0, rotate: -18, transformOrigin: 'center center' })

      // Reset Zone 3B: 客户FMEA系统
      gsap.set('#pw-cursor', { x: 34, y: 62, opacity: 0 })
      gsap.set('#pw-ripple', { scale: 0.2, opacity: 0, transformOrigin: 'center center' })
      gsap.set('#fmea-in-1, #fmea-in-2, #fmea-in-3', { stroke: '#E2E8F0' })
      gsap.set('#fmea-caret-1, #fmea-caret-2', { opacity: 0 })
      gsap.set('#fmea-val-pass', { opacity: 0 })
      gsap.set('#fmea-upload-pdf', { x: -46, y: -14, scale: 0.8, opacity: 0, transformOrigin: 'center center' })
      gsap.set('#fmea-upload-zone', { stroke: '#CBD5E1', fill: '#F1F5F9' })
      gsap.set('#fmea-upload-bar', { scaleX: 0, transformOrigin: 'left center', fill: '#2563EB' })
      gsap.set('#fmea-submit-bg', { fill: '#0F172A' })
      gsap.set('#fmea-submit-txt', { opacity: 1 })
      gsap.set('#fmea-submit-ok', { opacity: 0 })
      gsap.set('#fmea-toast', { y: 8, opacity: 0 })

      // Reset Zone 4: 试验报告整理 — Stepped 4-Level Folder Tree
      gsap.set('#tree-row-1, #tree-row-2, #tree-row-3', { opacity: 0.48 })
      gsap.set('#tree-row-4', { opacity: 0.56 })
      gsap.set('#tree-pill-1, #tree-pill-2, #tree-pill-3', { fill: '#EEF2F7' })
      gsap.set('#tree-val-1, #tree-val-2, #tree-val-3', { fill: '#475569' })
      gsap.set('#tree-branch-1, #tree-branch-2, #tree-branch-3', { strokeDashoffset: 60, opacity: 0 })
      gsap.set('#dir-l4-box', { fill: '#EEF2F7', stroke: '#CBD5E1' })
      gsap.set('#dir-l4-group', { scale: 1, transformOrigin: '140px 15px' })
      gsap.set('#dir-l4-file', { opacity: 0, scale: 0.7, transformOrigin: 'center center' })
      gsap.set('#folder-badge', { scale: 0.5, opacity: 0, transformOrigin: 'center center' })
      gsap.set('#archive-count-pill', { scale: 1, transformOrigin: 'center center' })
      gsap.set('#archive-pdf', { opacity: 0, x: 152, y: 376, scale: 0.92, transformOrigin: 'center center' })

      if (reduced) {
        setActivePhase(4)
        setTypedReportNo(sample.reportNo)
        setTypedDate(sample.date)
        setLedgerWritten(true)
        setUploadDone(true)
        setArchivedCount(sample.baseArchivedCount + 1)
        gsap.set('#active-doc', { x: 0, y: 0, scale: 1, opacity: 1 })
        gsap.set('#ai-lens', { x: 24, y: 66, scale: 1, opacity: 1 })
        gsap.set('#doc-hl-1, #doc-hl-2, #doc-hl-3, #doc-hl-4, #doc-hl-5', { opacity: 1, scaleX: 1 })
        gsap.set('#ledger-new-row', { y: 0, opacity: 1 })
        gsap.set('#ledger-hist-rows', { y: 28 })
        gsap.set('#eso-f1, #eso-f2, #eso-f3, #eso-f4, #eso-stamp, #fmea-val-pass, #fmea-upload-pdf, #fmea-toast, #dir-l4-file, #folder-badge', {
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
        gsap.set('#tree-row-1, #tree-row-2, #tree-row-3, #tree-row-4', { opacity: 1 })
        gsap.set('#tree-branch-1, #tree-branch-2, #tree-branch-3', { strokeDashoffset: 0, opacity: 1 })
        gsap.set('#tree-pill-1, #tree-pill-2, #tree-pill-3', { fill: '#EAF1FE' })
        gsap.set('#tree-val-1, #tree-val-2, #tree-val-3', { fill: '#2563EB' })
        gsap.set('#dir-l4-box', { fill: '#E6F7F0', stroke: '#059669' })
        return
      }

      const typeReportObj = { len: 0 }
      const typeDateObj = { len: 0 }
      const esoPulseObj = { p: 0 }
      const fmeaPulseObj = { p: 0 }
      const archiveFlightObj = { p: 0 }

      const updateEsoPulse = attachPathMotion('#trail-eso', '#pulse-eso', esoPulseObj)
      const updateFmeaPulse = attachPathMotion('#trail-fmea', '#pulse-fmea', fmeaPulseObj)
      const updateArchivePdf = attachPathMotion('#archive-flight-path', '#archive-pdf', archiveFlightObj, (p) =>
        0.92 - p * 0.42,
      )

      const tl = gsap.timeline({
        paused: pausedRef.current,
        onComplete: () => {
          setCycleIdx((i) => (i + 1) % SAMPLES.length)
        },
      })

      // =====================================================
      // PHASE 1 (0.00s – 0.80s): 真实试验报告原件入台
      // =====================================================
      tl.call(() => setActivePhase(0), [], 0.04)
        .to('#active-doc', { x: 0, y: 0, scale: 1, opacity: 1, duration: 0.68, ease: 'power3.out' }, 0.08)
        .to('#stack-mid', { x: 4, y: -4, duration: 0.45, ease: 'power2.out' }, 0.25)
        .to('#stack-back', { x: 4, y: -4, duration: 0.45, ease: 'power2.out' }, 0.3)

      // =====================================================
      // PHASE 2 (0.80s – 2.55s): AI 放大镜在真实报告图上扫光抽离 5 字段
      // =====================================================
        .call(() => setActivePhase(1), [], 0.78)
        .to('#ai-lens', { x: 64, y: -6, scale: 1, opacity: 1, duration: 0.36, ease: 'back.out(1.4)' }, 0.8)
        .to('#lens-aura', { scale: 1.12, opacity: 0.75, duration: 0.5, yoyo: true, repeat: 3, ease: 'sine.inOut' }, 0.85)
        .to('#lens-ring-spin', { rotate: 240, duration: 1.9, ease: 'none' }, 0.82)
        .to('#lens-beam', { opacity: 0.8, scaleY: 1, duration: 0.22 }, 0.95)
        .to('#lens-spark-1, #lens-spark-2, #lens-spark-3', {
          opacity: 1,
          scale: 1,
          duration: 0.25,
          stagger: 0.14,
          yoyo: true,
          repeat: 3,
        }, 0.96)

        // 1: 报告编号 (top-right of report scan)
        .to('#doc-hl-1', { opacity: 1, scaleX: 1, duration: 0.2, ease: 'power2.out' }, 1.02)
        .to('#chip-1', { x: 24, y: 0, opacity: 1, scale: 1, duration: 0.28, ease: 'back.out(1.5)' }, 1.1)

        // 2: 材料牌号 (upper metadata table)
        .to('#ai-lens', { x: 12, y: 46, duration: 0.28, ease: 'power2.inOut' }, 1.24)
        .to('#doc-hl-2', { opacity: 1, scaleX: 1, duration: 0.2, ease: 'power2.out' }, 1.38)
        .to('#chip-2', { x: 28, y: 0, opacity: 1, scale: 1, duration: 0.28, ease: 'back.out(1.5)' }, 1.44)

        // 3: 试验条目 (metadata table row)
        .to('#ai-lens', { x: 46, y: 74, duration: 0.28, ease: 'power2.inOut' }, 1.56)
        .to('#doc-hl-3', { opacity: 1, scaleX: 1, duration: 0.2, ease: 'power2.out' }, 1.7)
        .to('#chip-3', { x: 24, y: 0, opacity: 1, scale: 1, duration: 0.28, ease: 'back.out(1.5)' }, 1.76)

        // 4: 试验日期 (table date cell)
        .to('#ai-lens', { x: 66, y: 102, duration: 0.28, ease: 'power2.inOut' }, 1.88)
        .to('#doc-hl-4', { opacity: 1, scaleX: 1, duration: 0.2, ease: 'power2.out' }, 2.02)
        .to('#chip-4', { x: 28, y: 0, opacity: 1, scale: 1, duration: 0.28, ease: 'back.out(1.5)' }, 2.08)

        // 5: 试验结论 PASS (bottom conclusion box of scan)
        .to('#ai-lens', { x: 24, y: 204, duration: 0.3, ease: 'power2.inOut' }, 2.2)
        .to('#doc-hl-5', { opacity: 1, scaleX: 1, duration: 0.2, ease: 'power2.out' }, 2.36)
        .to('#chip-5', { x: 24, y: 0, opacity: 1, scale: 1, duration: 0.28, ease: 'back.out(1.5)' }, 2.42)

        .to('#lens-beam', { opacity: 0, duration: 0.16 }, 2.54)
        .to('#ai-lens', { scale: 0.72, opacity: 0, duration: 0.28, ease: 'power2.in' }, 2.58)

      // =====================================================
      // PHASE 3 (2.60s – 3.70s): 写入结构化数据中枢
      // =====================================================
        .call(() => setActivePhase(2), [], 2.6)
        .to('#trail-in', { opacity: 1, strokeDashoffset: 0, duration: 0.45, ease: 'power2.inOut' }, 2.62)

        .to('#chip-1', { x: 168, y: 44, scale: 0.62, duration: 0.48, ease: 'power3.inOut' }, 2.64)
        .to('#chip-2', { x: 176, y: 6, scale: 0.62, duration: 0.48, ease: 'power3.inOut' }, 2.7)
        .to('#chip-3', { x: 184, y: -32, scale: 0.62, duration: 0.48, ease: 'power3.inOut' }, 2.76)
        .to('#chip-4', { x: 192, y: -70, scale: 0.62, duration: 0.48, ease: 'power3.inOut' }, 2.82)
        .to('#chip-5', { x: 200, y: -108, scale: 0.62, duration: 0.48, ease: 'power3.inOut' }, 2.88)
        .to('#chip-1, #chip-2, #chip-3, #chip-4, #chip-5', { opacity: 0, duration: 0.18, stagger: 0.05 }, 3.04)

        .to('#ledger-slot-1, #ledger-slot-2, #ledger-slot-3, #ledger-slot-4', {
          fill: '#EAF1FE',
          duration: 0.18,
          stagger: 0.05,
        }, 3.04)
        .to('#ledger-slot-t1, #ledger-slot-t2, #ledger-slot-t3, #ledger-slot-t4', {
          fill: '#2563EB',
          duration: 0.18,
          stagger: 0.05,
        }, 3.04)
        .to('#ledger-slot-5', { fill: '#E6F7F0', duration: 0.2 }, 3.24)
        .to('#ledger-slot-t5', { fill: '#059669', duration: 0.2 }, 3.24)

        .call(() => setLedgerWritten(true), [], 3.28)
        .to('#ledger-card-glow', { opacity: 1, duration: 0.22 }, 3.26)
        .to('#ledger-card-glow', { opacity: 0, duration: 0.45 }, 3.55)
        .to('#ledger-hist-rows', { y: 28, duration: 0.36, ease: 'power3.out' }, 3.28)
        .to('#ledger-new-row', { y: 0, opacity: 1, duration: 0.38, ease: 'power3.out' }, 3.3)

      // =====================================================
      // PHASE 4 (3.70s – 6.25s): ESO资料队列翻页 + 客户FMEA系统自动填报
      // =====================================================
        .call(() => setActivePhase(3), [], 3.68)
        .to('#trail-eso, #trail-fmea', { opacity: 1, strokeDashoffset: 0, duration: 0.52, ease: 'power2.inOut' }, 3.7)

        .to('#pulse-eso, #pulse-fmea', { opacity: 1, scale: 1, duration: 0.14 }, 3.74)
        .to(esoPulseObj, { p: 1, duration: 0.5, ease: 'power2.inOut', onUpdate: updateEsoPulse }, 3.74)
        .to(fmeaPulseObj, { p: 1, duration: 0.54, ease: 'power2.inOut', onUpdate: updateFmeaPulse }, 3.78)
        .to('#pulse-eso', { opacity: 0, scale: 0.5, duration: 0.15 }, 4.22)
        .to('#pulse-fmea', { opacity: 0, scale: 0.5, duration: 0.15 }, 4.3)

        // --- ESO资料: Fill + Stamp + Slide-Out Queue Switch ---
        .to('#eso-fill-hl', { opacity: 1, duration: 0.2 }, 4.18)
        .to(['#eso-f1', '#eso-f2', '#eso-f3', '#eso-f4'], { opacity: 1, duration: 0.2, stagger: 0.08 }, 4.22)
        .to('#eso-stamp', { scale: 1, opacity: 1, rotate: -7, duration: 0.4, ease: 'back.out(2.2)' }, 4.65)
        .to('#eso-active-card', { x: -24, y: -18, scale: 0.92, opacity: 0, duration: 0.48, ease: 'power3.inOut' }, 5.45)
        .to('#eso-next-card', { x: 0, y: 0, scale: 1, opacity: 1, duration: 0.48, ease: 'power3.out' }, 5.52)

        // --- 客户FMEA系统: Auto Type + Upload Real PDF + Submit ---
        .to('#pw-cursor', { opacity: 1, x: 76, y: 92, duration: 0.26, ease: 'power2.out' }, 4.12)
        .to('#fmea-in-1', { stroke: '#2563EB', duration: 0.12 }, 4.34)
        .to('#fmea-caret-1', { opacity: 1, duration: 0.08 }, 4.35)
        .to(
          typeReportObj,
          {
            len: sample.reportNo.length,
            duration: 0.34,
            ease: 'none',
            onUpdate: () => setTypedReportNo(sample.reportNo.slice(0, Math.round(typeReportObj.len))),
          },
          4.36,
        )
        .to('#fmea-caret-1', { opacity: 0, duration: 0.08 }, 4.71)

        .to('#pw-cursor', { x: 216, y: 92, duration: 0.22, ease: 'power2.inOut' }, 4.72)
        .to('#fmea-in-2', { stroke: '#2563EB', duration: 0.12 }, 4.88)
        .to('#fmea-caret-2', { opacity: 1, duration: 0.08 }, 4.89)
        .to(
          typeDateObj,
          {
            len: sample.date.length,
            duration: 0.32,
            ease: 'none',
            onUpdate: () => setTypedDate(sample.date.slice(0, Math.round(typeDateObj.len))),
          },
          4.9,
        )
        .to('#fmea-caret-2', { opacity: 0, duration: 0.08 }, 5.23)

        .to('#pw-cursor', { x: 352, y: 92, duration: 0.2, ease: 'power2.inOut' }, 5.23)
        .to('#fmea-in-3', { stroke: '#059669', duration: 0.12 }, 5.38)
        .to('#fmea-val-pass', { opacity: 1, duration: 0.18 }, 5.4)

        .to('#pw-cursor', { x: 46, y: 148, duration: 0.24, ease: 'power2.inOut' }, 5.45)
        .to('#fmea-upload-pdf', { x: 0, y: 0, scale: 1, opacity: 1, duration: 0.32, ease: 'back.out(1.6)' }, 5.5)
        .to('#fmea-upload-zone', { stroke: '#2563EB', fill: '#EAF1FE', duration: 0.16 }, 5.64)
        .to('#fmea-upload-bar', { scaleX: 1, duration: 0.36, ease: 'power2.out' }, 5.66)
        .to('#fmea-upload-bar', { fill: '#059669', duration: 0.14 }, 5.98)
        .to('#fmea-upload-zone', { stroke: '#059669', fill: '#E6F7F0', duration: 0.18 }, 5.98)
        .call(() => setUploadDone(true), [], 5.98)

        .to('#pw-cursor', { x: 357, y: 158, duration: 0.24, ease: 'power2.inOut' }, 5.98)
        .to('#pw-ripple', { scale: 1.75, opacity: 0.7, duration: 0.24, ease: 'power2.out' }, 6.22)
        .to('#pw-ripple', { opacity: 0, duration: 0.2 }, 6.42)
        .to('#fmea-submit-bg', { fill: '#059669', duration: 0.18 }, 6.24)
        .to('#fmea-submit-txt', { opacity: 0, duration: 0.1 }, 6.22)
        .to('#fmea-submit-ok', { opacity: 1, duration: 0.2 }, 6.28)
        .to('#fmea-toast', { y: 0, opacity: 1, duration: 0.26, ease: 'back.out(1.6)' }, 6.32)

      // =====================================================
      // PHASE 5 (5.35s – 6.95s): 试验报告整理 — 四级阶梯目录树逐级点亮归档
      // =====================================================
        .call(() => setActivePhase(4), [], 5.85)
        .to('#trail-archive, #trail-ledger-archive', { opacity: 1, strokeDashoffset: 0, duration: 0.72, ease: 'power2.inOut' }, 5.35)
        .to('#archive-pdf', { opacity: 1, duration: 0.14 }, 5.45)
        .to(archiveFlightObj, { p: 1, duration: 1.05, ease: 'power2.inOut', onUpdate: updateArchivePdf }, 5.48)

        // Cascade L1 类别 -> L2 厂家 -> L3 牌号 -> L4 规格 folder tree
        .to('#tree-row-1', { opacity: 1, duration: 0.16 }, 5.66)
        .to('#tree-pill-1', { fill: '#EAF1FE', duration: 0.16 }, 5.66)
        .to('#tree-val-1', { fill: '#2563EB', duration: 0.16 }, 5.66)
        .to('#tree-branch-1', { opacity: 1, strokeDashoffset: 0, duration: 0.2, ease: 'power2.out' }, 5.76)

        .to('#tree-row-2', { opacity: 1, duration: 0.16 }, 5.88)
        .to('#tree-pill-2', { fill: '#EAF1FE', duration: 0.16 }, 5.88)
        .to('#tree-val-2', { fill: '#2563EB', duration: 0.16 }, 5.88)
        .to('#tree-branch-2', { opacity: 1, strokeDashoffset: 0, duration: 0.2, ease: 'power2.out' }, 5.98)

        .to('#tree-row-3', { opacity: 1, duration: 0.16 }, 6.1)
        .to('#tree-pill-3', { fill: '#EAF1FE', duration: 0.16 }, 6.1)
        .to('#tree-val-3', { fill: '#2563EB', duration: 0.16 }, 6.1)
        .to('#tree-branch-3', { opacity: 1, strokeDashoffset: 0, duration: 0.2, ease: 'power2.out' }, 6.2)

        .to('#tree-row-4', { opacity: 1, duration: 0.18 }, 6.32)
        .to('#archive-pdf', { opacity: 0, scale: 0.24, duration: 0.16, ease: 'power2.in' }, 6.46)
        .to('#dir-l4-box', { fill: '#E6F7F0', stroke: '#059669', duration: 0.22 }, 6.52)
        .to('#dir-l4-group', { scale: 1.04, duration: 0.14, yoyo: true, repeat: 1, ease: 'power2.out' }, 6.52)
        .to('#dir-l4-file', { opacity: 1, scale: 1, duration: 0.24, ease: 'back.out(1.8)' }, 6.58)
        .to('#folder-badge', { scale: 1, opacity: 1, duration: 0.3, ease: 'back.out(2.2)' }, 6.62)
        .call(() => setArchivedCount(sample.baseArchivedCount + 1), [], 6.64)
        .to('#archive-count-pill', { scale: 1.08, duration: 0.14, yoyo: true, repeat: 1, ease: 'power2.out' }, 6.64)

        // Brief hold before looping seamlessly to next report (~7.7s total)
        .to(['#trail-in', '#trail-eso', '#trail-fmea', '#trail-archive', '#trail-ledger-archive', '#pw-cursor'], {
          opacity: 0,
          duration: 0.35,
        }, 7.35)
        .to({}, { duration: 0.25 })

      tlRef.current = tl
    }, svg)

    return () => {
      tlRef.current?.kill()
      ctx.revert()
    }
  }, [cycleIdx, sample.baseArchivedCount, sample.date, sample.reportNo])

  return (
    <div>
      <div className="motion-svg-scroll">
        <svg
          ref={svgRef}
          className="motion-svg"
          viewBox="0 0 1160 594"
          fill="none"
          role="img"
          aria-label="四段式闭环自动化工作流：真实试验报告原件经 AI 放大镜识别写入结构化数据中枢，同步驱动 ESO资料、客户FMEA系统与试验报告四级目录整理"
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
              <rect x="40" y="64" width="222" height="296" rx="12" />
            </clipPath>
            <clipPath id="reportBackClip">
              <rect x="28" y="76" width="218" height="290" rx="12" />
            </clipPath>
            <clipPath id="reportMidClip">
              <rect x="34" y="70" width="220" height="293" rx="12" />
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
          </defs>

          {/* Top Architectural Stage Labels */}
          <text x="20" y="24" fontFamily="Inter, Noto Sans SC, sans-serif" fontSize="12.5" fontWeight="700" fill="#2563EB">
            ① 试验报告原件与 AI 识别
          </text>
          <text x="344" y="24" fontFamily="Inter, Noto Sans SC, sans-serif" fontSize="12.5" fontWeight="700" fill="#0F172A">
            ② 结构化数据中枢
          </text>
          <text x="708" y="24" fontFamily="Inter, Noto Sans SC, sans-serif" fontSize="12.5" fontWeight="700" fill="#475569">
            ③ 自动交付与四级目录整理
          </text>

          {/* Hidden Mathematical Flight Path for Real PDF Miniature into L4 Spec Folder */}
          <path
            id="archive-flight-path"
            d="M 152 362 C 204 514, 492 522, 712 522 C 780 522, 816 556, 852 556"
            fill="none"
            stroke="none"
          />

          {/* =========================================================
              SMOOTH ROUNDED BEZIER CONDUITS
             ========================================================= */}
          <path d="M 284 228 L 344 228" stroke="#CBD5E1" strokeWidth="3.5" strokeLinecap="round" />
          <path id="trail-in" d="M 284 228 L 344 228" stroke="#2563EB" strokeWidth="4" strokeLinecap="round" strokeDasharray="120" />

          {/* Zone 2 -> ESO资料 */}
          <path d="M 646 174 C 678 174, 676 116, 708 116" stroke="#CBD5E1" strokeWidth="3.5" strokeLinecap="round" />
          <path id="trail-eso" d="M 646 174 C 678 174, 676 116, 708 116" stroke="#2563EB" strokeWidth="4" strokeLinecap="round" strokeDasharray="220" />

          {/* Zone 2 -> 客户FMEA系统 */}
          <path d="M 646 260 C 678 260, 676 298, 708 298" stroke="#CBD5E1" strokeWidth="3.5" strokeLinecap="round" />
          <path id="trail-fmea" d="M 646 260 C 678 260, 676 298, 708 298" stroke="#0F172A" strokeWidth="4" strokeLinecap="round" strokeDasharray="220" />

          {/* Parallel Archive Branch -> 试验报告整理 */}
          <path d="M 192 418 C 234 522, 488 514, 708 514" stroke="#CBD5E1" strokeWidth="3.5" strokeLinecap="round" />
          <path d="M 495 382 C 495 492, 578 514, 708 514" stroke="#CBD5E1" strokeWidth="3.2" strokeLinecap="round" />
          <path id="trail-archive" d="M 192 418 C 234 522, 488 514, 708 514" stroke="#059669" strokeWidth="4" strokeLinecap="round" strokeDasharray="680" />
          <path id="trail-ledger-archive" d="M 495 382 C 495 492, 578 514, 708 514" stroke="#34D399" strokeWidth="3.5" strokeLinecap="round" strokeDasharray="680" />

          {/* =========================================================
              ZONE 1: AUTHENTIC LAB TEST REPORT SCAN & AI MAGNIFIER
             ========================================================= */}
          <rect x="18" y="42" width="266" height="376" rx="24" fill="#E3ECF8" />
          <text x="151" y="400" textAnchor="middle" fontFamily="Inter, Noto Sans SC, sans-serif" fontSize="10.5" fontWeight="600" fill="#475569">
            真实格式试验报告 · 本地离线解析
          </text>

          {/* Incoming Batch Queue Peeking Behind Active Report */}
          <g id="stack-back" opacity="0.48">
            <rect x="28" y="76" width="218" height="290" rx="12" fill="#FFFFFF" />
            <image
              href={afterNextSample.image}
              x="28"
              y="76"
              width="218"
              height="290"
              preserveAspectRatio="xMidYMid slice"
              clipPath="url(#reportBackClip)"
            />
          </g>
          <g id="stack-mid" opacity="0.76">
            <rect x="34" y="70" width="220" height="293" rx="12" fill="#FFFFFF" />
            <image
              href={nextSample.image}
              x="34"
              y="70"
              width="220"
              height="293"
              preserveAspectRatio="xMidYMid slice"
              clipPath="url(#reportMidClip)"
            />
          </g>

          {/* Active Real Scanned A4 Lab Test Report Image + Translucent AI Scan Boxes */}
          <g id="active-doc">
            <rect x="40" y="64" width="222" height="296" rx="12" fill="#FFFFFF" />
            <image
              href={sample.image}
              x="40"
              y="64"
              width="222"
              height="296"
              preserveAspectRatio="xMidYMid slice"
              clipPath="url(#reportPaperClip)"
            />
            <rect x="40" y="64" width="222" height="296" rx="12" fill="none" stroke="rgba(15,23,42,0.1)" strokeWidth="1.2" />

            {/* Subtle top-left PDF corner pill */}
            <rect x="48" y="71" width="34" height="16" rx="8" fill="#0F172A" />
            <text x="65" y="82" textAnchor="middle" fontFamily="JetBrains Mono, monospace" fontSize="8" fontWeight="700" fill="#FFFFFF">
              PDF
            </text>

            {/* 5 Translucent Optical Lock-On Boxes aligned directly over the scanned report */}
            <rect id="doc-hl-1" x="150" y="74" width="102" height="20" rx="5" fill="#2563EB" fillOpacity="0.16" stroke="#2563EB" strokeWidth="1.6" />
            <rect id="doc-hl-2" x="54" y="122" width="194" height="22" rx="5" fill="#2563EB" fillOpacity="0.16" stroke="#2563EB" strokeWidth="1.6" />
            <rect id="doc-hl-3" x="54" y="148" width="194" height="22" rx="5" fill="#2563EB" fillOpacity="0.16" stroke="#2563EB" strokeWidth="1.6" />
            <rect id="doc-hl-4" x="144" y="174" width="104" height="22" rx="5" fill="#2563EB" fillOpacity="0.16" stroke="#2563EB" strokeWidth="1.6" />
            <rect id="doc-hl-5" x="54" y="294" width="174" height="26" rx="6" fill="#059669" fillOpacity="0.18" stroke="#059669" strokeWidth="1.8" />
          </g>

          {/* AI Optical Magnifier with Aura Halo & Micro-Particle Sparkles */}
          <g transform="translate(96, 62)">
            <g id="ai-lens">
              <polygon id="lens-beam" points="16,38 60,38 86,96 -10,96" fill="url(#beamGrad)" />
              <circle id="lens-aura" cx="38" cy="38" r="46" fill="none" stroke="#60A5FA" strokeWidth="2.5" strokeOpacity="0.55" />
              <line x1="66" y1="66" x2="96" y2="96" stroke="#0F172A" strokeWidth="11" strokeLinecap="round" />
              <line x1="66" y1="66" x2="96" y2="96" stroke="#334155" strokeWidth="4" strokeLinecap="round" />
              <circle cx="38" cy="38" r="38" fill="url(#lensGlass)" stroke="#2563EB" strokeWidth="4" />
              <circle id="lens-ring-spin" cx="38" cy="38" r="30" stroke="#2563EB" strokeOpacity="0.4" strokeWidth="1.6" strokeDasharray="6 6" strokeLinecap="round" />
              <line x1="25" y1="38" x2="51" y2="38" stroke="#2563EB" strokeWidth="1.5" strokeOpacity="0.65" strokeLinecap="round" />
              <line x1="38" y1="25" x2="38" y2="51" stroke="#2563EB" strokeWidth="1.5" strokeOpacity="0.65" strokeLinecap="round" />
              <circle id="lens-spark-1" cx="24" cy="26" r="2.6" fill="#2563EB" />
              <circle id="lens-spark-2" cx="53" cy="29" r="2.2" fill="#059669" />
              <circle id="lens-spark-3" cx="46" cy="52" r="2.4" fill="#60A5FA" />
              <path d="M 16 24 A 26 26 0 0 1 40 12" stroke="#FFFFFF" strokeWidth="3" strokeLinecap="round" strokeOpacity="0.92" />
              <rect x="8" y="-11" width="34" height="17" rx="8.5" fill="#2563EB" />
              <text x="25" y="0.5" textAnchor="middle" fontFamily="JetBrains Mono, monospace" fontSize="9" fontWeight="700" fill="#FFFFFF">
                AI
              </text>
            </g>
          </g>

          {/* =========================================================
              ZONE 2: MASTER LEDGER (结构化数据中枢 · 自动入库)
             ========================================================= */}
          <g transform="translate(344, 96)">
            <rect id="ledger-card-glow" x="-4" y="-4" width="310" height="292" rx="24" fill="none" stroke="#2563EB" strokeWidth="2.8" />
            <rect x="0" y="0" width="302" height="286" rx="20" fill="#FFFFFF" />

            <rect x="14" y="12" width="28" height="28" rx="9" fill="#0F172A" />
            <rect x="21" y="19" width="14" height="3.2" rx="1.6" fill="#60A5FA" />
            <rect x="21" y="24.5" width="10" height="3.2" rx="1.6" fill="#FFFFFF" />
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
              {ledgerWritten ? '已入库 +1' : '等待写入'}
            </text>

            {/* 5-Field Intake Dock */}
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

            {/* Real-time Master Table */}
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
                    <g key={row.reportNo} transform={`translate(0, ${rowY})`} opacity={idx === 2 ? 0.55 : 0.85}>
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

            <rect x="14" y="250" width="274" height="24" rx="12" fill="#EEF2F7" />
            <text x="151" y="265.5" textAnchor="middle" fontFamily="Inter, Noto Sans SC, sans-serif" fontSize="9.5" fontWeight="600" fill="#475569">
              中枢同步分发 → ESO资料 · 客户FMEA系统 · 试验报告整理
            </text>
          </g>

          {/* =========================================================
              ZONE 3A (TOP RIGHT): ESO资料（队列自动翻页装配）
             ========================================================= */}
          <g transform="translate(708, 42)">
            {/* Next Queued Blank ESO Document Peeking Underneath */}
            <g id="eso-next-card">
              <rect x="0" y="0" width="424" height="148" rx="18" fill="#E6EEF9" />
              <text x="18" y="27" fontFamily="Inter, Noto Sans SC, sans-serif" fontSize="13.5" fontWeight="800" fill="#0F172A">
                ESO资料
              </text>
              <rect x="82" y="12" width="222" height="22" rx="11" fill="#FFFFFF" />
              <text x="94" y="26.5" fontFamily="Inter, Noto Sans SC, sans-serif" fontSize="10" fontWeight="600" fill="#475569">
                {nextSample.esoDoc}
              </text>
              <rect x="332" y="12" width="76" height="22" rx="11" fill="#FFFFFF" />
              <text x="370" y="26.5" textAnchor="middle" fontFamily="Inter, Noto Sans SC, sans-serif" fontSize="9.5" fontWeight="700" fill="#2563EB">
                下一份就位
              </text>
              <rect x="16" y="46" width="392" height="86" rx="12" fill="#F8FAFC" />
              <rect x="30" y="66" width="90" height="7" rx="3.5" fill="#CBD5E1" />
              <rect x="180" y="66" width="110" height="7" rx="3.5" fill="#CBD5E1" />
              <rect x="30" y="98" width="130" height="7" rx="3.5" fill="#E2E8F0" />
              <rect x="180" y="98" width="76" height="7" rx="3.5" fill="#E2E8F0" />
            </g>

            {/* Active Front ESO Document */}
            <g id="eso-active-card">
              <rect x="0" y="0" width="424" height="148" rx="18" fill="#FFFFFF" />
              <text x="18" y="27" fontFamily="Inter, Noto Sans SC, sans-serif" fontSize="13.5" fontWeight="800" fill="#0F172A">
                ESO资料
              </text>
              <rect x="82" y="12" width="40" height="22" rx="11" fill="#2563EB" />
              <text x="102" y="26.5" textAnchor="middle" fontFamily="JetBrains Mono, monospace" fontSize="8.5" fontWeight="700" fill="#FFFFFF">
                DOCX
              </text>
              <text x="130" y="26.5" fontFamily="Inter, Noto Sans SC, sans-serif" fontSize="11" fontWeight="600" fill="#475569">
                {sample.esoDoc}
              </text>

              <rect x="16" y="46" width="318" height="88" rx="12" fill="#F8FAFC" />
              <rect id="eso-fill-hl" x="20" y="50" width="310" height="80" rx="10" fill="#EAF1FE" fillOpacity="0.55" />

              <text x="28" y="63" fontFamily="Inter, Noto Sans SC, sans-serif" fontSize="8.5" fontWeight="600" fill="#64748B">
                材料牌号
              </text>
              <text id="eso-f1" x="28" y="79" fontFamily="JetBrains Mono, monospace" fontSize="11" fontWeight="700" fill="#0F172A">
                {sample.grade}
              </text>

              <text x="176" y="63" fontFamily="Inter, Noto Sans SC, sans-serif" fontSize="8.5" fontWeight="600" fill="#64748B">
                正式报告号
              </text>
              <text id="eso-f2" x="176" y="79" fontFamily="JetBrains Mono, monospace" fontSize="11" fontWeight="700" fill="#2563EB">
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
                  <text x="0" y="-2" textAnchor="middle" fontFamily="JetBrains Mono, monospace" fontSize="8.5" fontWeight="700" fill="#059669">
                    ESO
                  </text>
                  <text x="0" y="11" textAnchor="middle" fontFamily="Inter, Noto Sans SC, sans-serif" fontSize="9.5" fontWeight="700" fill="#059669">
                    已完成 ✓
                  </text>
                </g>
              </g>
            </g>
          </g>

          {/* =========================================================
              ZONE 3B (MID RIGHT): 客户FMEA系统（迷你浏览器填报 + 原件上传）
             ========================================================= */}
          <g transform="translate(708, 204)">
            <rect x="0" y="0" width="434" height="190" rx="18" fill="#FFFFFF" />

            {/* Clean Title + Mini Browser Address Strip */}
            <path d="M 0 18 C 0 8, 8 0, 18 0 L 416 0 C 426 0, 434 8, 434 18 L 434 58 L 0 58 Z" fill="#F1F5F9" />
            <text x="16" y="23" fontFamily="Inter, Noto Sans SC, sans-serif" fontSize="13.5" fontWeight="800" fill="#0F172A">
              客户FMEA系统
            </text>
            <rect x="294" y="7" width="124" height="21" rx="10.5" fill="#0F172A" />
            <text x="356" y="20.5" textAnchor="middle" fontFamily="Inter, Noto Sans SC, sans-serif" fontSize="9.5" fontWeight="700" fill="#FFFFFF">
              Playwright 自动执行
            </text>

            <rect x="14" y="33" width="404" height="20" rx="10" fill="#FFFFFF" />
            <rect x="24" y="40.5" width="7.5" height="6" rx="1.6" fill="#059669" />
            <path d="M 26 40.5 V 38.8 A 1.8 1.8 0 0 1 29.5 38.8 V 40.5" stroke="#059669" strokeWidth="1.4" fill="none" />
            <text x="38" y="46.5" fontFamily="JetBrains Mono, monospace" fontSize="9.2" fontWeight="600" fill="#475569">
              https://oem-fmea.portal/submit
            </text>

            {/* 3 Auto-Typed Form Fields */}
            <text x="16" y="72" fontFamily="Inter, Noto Sans SC, sans-serif" fontSize="9" fontWeight="600" fill="#64748B">
              报告编号
            </text>
            <rect id="fmea-in-1" x="16" y="77" width="128" height="30" rx="10" fill="#F8FAFC" stroke="#E2E8F0" strokeWidth="1.6" />
            <text x="25" y="96" fontFamily="JetBrains Mono, monospace" fontSize="11" fontWeight="700" fill="#0F172A">
              {typedReportNo}
            </text>
            <rect id="fmea-caret-1" x={27 + typedReportNo.length * 6.8} y="85" width="2" height="14" rx="1" fill="#2563EB" />

            <text x="154" y="72" fontFamily="Inter, Noto Sans SC, sans-serif" fontSize="9" fontWeight="600" fill="#64748B">
              试验日期
            </text>
            <rect id="fmea-in-2" x="154" y="77" width="130" height="30" rx="10" fill="#F8FAFC" stroke="#E2E8F0" strokeWidth="1.6" />
            <text x="163" y="96" fontFamily="JetBrains Mono, monospace" fontSize="11" fontWeight="700" fill="#0F172A">
              {typedDate}
            </text>
            <rect id="fmea-caret-2" x={165 + typedDate.length * 6.8} y="85" width="2" height="14" rx="1" fill="#2563EB" />

            <text x="294" y="72" fontFamily="Inter, Noto Sans SC, sans-serif" fontSize="9" fontWeight="600" fill="#64748B">
              试验结论
            </text>
            <rect id="fmea-in-3" x="294" y="77" width="124" height="30" rx="10" fill="#F8FAFC" stroke="#E2E8F0" strokeWidth="1.6" />
            <text id="fmea-val-pass" x="306" y="96" fontFamily="JetBrains Mono, monospace" fontSize="11.5" fontWeight="700" fill="#059669">
              {sample.result}
            </text>

            {/* Original PDF Upload Dropzone with Actual Mini Report Scan */}
            <rect
              id="fmea-upload-zone"
              x="16"
              y="118"
              width="268"
              height="58"
              rx="13"
              fill="#F1F5F9"
              stroke="#CBD5E1"
              strokeWidth="1.5"
              strokeDasharray="4 3"
            />
            <g transform="translate(27, 129)">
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

            <text x="65" y="136" fontFamily="Inter, Noto Sans SC, sans-serif" fontSize="9.5" fontWeight="700" fill="#475569">
              报告原件上传区
            </text>
            <text
              x="274"
              y="136"
              textAnchor="end"
              fontFamily="Inter, Noto Sans SC, sans-serif"
              fontSize="9.5"
              fontWeight="700"
              fill={uploadDone ? '#059669' : '#64748B'}
            >
              {uploadDone ? '已附原件.pdf ✓' : '自动拖拽上传中'}
            </text>
            <rect x="65" y="147" width="209" height="7" rx="3.5" fill="#E2E8F0" />
            <rect id="fmea-upload-bar" x="65" y="147" width="209" height="7" rx="3.5" fill="#2563EB" />
            <text x="65" y="167" fontFamily="JetBrains Mono, monospace" fontSize="8.5" fontWeight="600" fill="#64748B">
              {sample.reportNo}_原件.pdf
            </text>

            {/* Outer-anchored Success Toast + Auto Submit Button */}
            <g transform="translate(296, 116)">
              <g id="fmea-toast">
                <rect x="0" y="0" width="122" height="19" rx="9.5" fill="#E6F7F0" />
                <text x="61" y="13" textAnchor="middle" fontFamily="Inter, Noto Sans SC, sans-serif" fontSize="9.5" fontWeight="700" fill="#059669">
                  ✓ 平台已接收回执
                </text>
              </g>
            </g>

            <g transform="translate(296, 140)">
              <rect id="fmea-submit-bg" x="0" y="0" width="122" height="36" rx="18" fill="#0F172A" />
              <text id="fmea-submit-txt" x="61" y="22" textAnchor="middle" fontFamily="Inter, Noto Sans SC, sans-serif" fontSize="11.5" fontWeight="700" fill="#FFFFFF">
                自动提交
              </text>
              <text id="fmea-submit-ok" x="61" y="22" textAnchor="middle" fontFamily="Inter, Noto Sans SC, sans-serif" fontSize="11.5" fontWeight="700" fill="#FFFFFF">
                提交成功 ✓
              </text>
            </g>

            <circle id="pw-ripple" cx="357" cy="158" r="16" fill="none" stroke="#059669" strokeWidth="2.8" />

            <g id="pw-cursor">
              <path d="M0 0 L0 18 L5 14 L9 22 L12 20.5 L8 12.5 L14 12.5 Z" fill="#0F172A" stroke="#FFFFFF" strokeWidth="1.5" strokeLinejoin="round" />
            </g>
          </g>

          {/* =========================================================
              ZONE 4 (BOTTOM RIGHT): 试验报告整理（清晰四级阶梯文件夹树）
             ========================================================= */}
          <g transform="translate(708, 408)">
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

            {/* Unmistakable 4-Level Indented Folder Tree Container */}
            <rect x="14" y="40" width="406" height="126" rx="14" fill="#F8FAFC" />

            {/* Base Faint Tree Guide Elbows */}
            <path d="M 34 69 V 86 H 58" stroke="#CBD5E1" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" fill="none" />
            <path d="M 70 98 V 115 H 94" stroke="#CBD5E1" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" fill="none" />
            <path d="M 106 127 V 147 H 130" stroke="#CBD5E1" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" fill="none" />

            {/* Animated Illuminated Tree Branch Elbows */}
            <path id="tree-branch-1" d="M 34 69 V 86 H 58" stroke="#2563EB" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" strokeDasharray="60" fill="none" />
            <path id="tree-branch-2" d="M 70 98 V 115 H 94" stroke="#2563EB" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" strokeDasharray="60" fill="none" />
            <path id="tree-branch-3" d="M 106 127 V 147 H 130" stroke="#059669" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" strokeDasharray="60" fill="none" />

            {/* LEVEL 1: 1级 类别（金属 / 非金属） */}
            <g id="tree-row-1" transform="translate(24, 47)">
              <FolderIcon fill="#60A5FA" tabFill="#2563EB" />
              <rect id="tree-pill-1" x="28" y="0" width="128" height="22" rx="11" fill="#EEF2F7" />
              <text x="38" y="14.5" fontFamily="Inter, Noto Sans SC, sans-serif" fontSize="9" fontWeight="700" fill="#64748B">
                1级 类别
              </text>
              <text id="tree-val-1" x="86" y="14.5" fontFamily="Inter, Noto Sans SC, sans-serif" fontSize="10.5" fontWeight="800" fill="#475569">
                {sample.category}
              </text>
              <text x="386" y="14.5" textAnchor="end" fontFamily="Inter, Noto Sans SC, sans-serif" fontSize="8.5" fontWeight="600" fill="#94A3B8">
                金属 / 非金属自动分库
              </text>
            </g>

            {/* LEVEL 2: 2级 厂家 */}
            <g id="tree-row-2" transform="translate(60, 76)">
              <FolderIcon fill="#60A5FA" tabFill="#2563EB" />
              <rect id="tree-pill-2" x="28" y="0" width="154" height="22" rx="11" fill="#EEF2F7" />
              <text x="38" y="14.5" fontFamily="Inter, Noto Sans SC, sans-serif" fontSize="9" fontWeight="700" fill="#64748B">
                2级 厂家
              </text>
              <text id="tree-val-2" x="86" y="14.5" fontFamily="Inter, Noto Sans SC, sans-serif" fontSize="10.5" fontWeight="800" fill="#475569">
                {sample.manufacturer}
              </text>
            </g>

            {/* LEVEL 3: 3级 牌号 */}
            <g id="tree-row-3" transform="translate(96, 105)">
              <FolderIcon fill="#60A5FA" tabFill="#2563EB" />
              <rect id="tree-pill-3" x="28" y="0" width="154" height="22" rx="11" fill="#EEF2F7" />
              <text x="38" y="14.5" fontFamily="Inter, Noto Sans SC, sans-serif" fontSize="9" fontWeight="700" fill="#64748B">
                3级 牌号
              </text>
              <text id="tree-val-3" x="86" y="14.5" fontFamily="JetBrains Mono, monospace" fontSize="10.5" fontWeight="800" fill="#475569">
                {sample.grade}
              </text>
            </g>

            {/* LEVEL 4: 4级 规格 (Target Leaf Folder Receiving PDF) */}
            <g id="tree-row-4" transform="translate(132, 132)">
              <g id="dir-l4-group">
                <rect id="dir-l4-box" x="0" y="0" width="280" height="28" rx="12" fill="#EEF2F7" stroke="#CBD5E1" strokeWidth="1.5" />
                <g transform="translate(8, 5)">
                  <FolderIcon fill="#34D399" tabFill="#059669" />
                </g>
                <text x="36" y="17.5" fontFamily="Inter, Noto Sans SC, sans-serif" fontSize="9" fontWeight="700" fill="#059669">
                  4级 规格
                </text>
                <text x="82" y="18" fontFamily="Inter, Noto Sans SC, sans-serif" fontSize="10.5" fontWeight="800" fill="#0F172A">
                  {sample.spec}
                </text>

                {/* Landed Mini File Pill + +1 Badge */}
                <g transform="translate(192, 5)">
                  <g id="dir-l4-file">
                    <rect x="0" y="0" width="38" height="18" rx="9" fill="#FFFFFF" stroke="#059669" strokeWidth="1.2" />
                    <text x="19" y="12.5" textAnchor="middle" fontFamily="JetBrains Mono, monospace" fontSize="8.5" fontWeight="700" fill="#059669">
                      PDF
                    </text>
                  </g>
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
          </g>

          {/* =========================================================
              TOP-LAYER ANIMATED TRAVELERS (Never Clipped Behind Cards)
             ========================================================= */}
          <g transform="translate(212, 92)">
            <g id="chip-1">
              <rect x="0" y="0" width="112" height="26" rx="13" fill="#2563EB" />
              <text x="56" y="16.5" textAnchor="middle" fontFamily="JetBrains Mono, monospace" fontSize="9.5" fontWeight="700" fill="#FFFFFF">
                {sample.reportNo}
              </text>
            </g>
          </g>

          <g transform="translate(212, 130)">
            <g id="chip-2">
              <rect x="0" y="0" width="96" height="26" rx="13" fill="#2563EB" />
              <text x="48" y="16.5" textAnchor="middle" fontFamily="JetBrains Mono, monospace" fontSize="9.5" fontWeight="700" fill="#FFFFFF">
                {sample.grade}
              </text>
            </g>
          </g>

          <g transform="translate(212, 168)">
            <g id="chip-3">
              <rect x="0" y="0" width="104" height="26" rx="13" fill="#0F172A" />
              <text x="52" y="16.5" textAnchor="middle" fontFamily="Inter, Noto Sans SC, sans-serif" fontSize="9.5" fontWeight="700" fill="#FFFFFF">
                {sample.testItemShort}
              </text>
            </g>
          </g>

          <g transform="translate(212, 206)">
            <g id="chip-4">
              <rect x="0" y="0" width="108" height="26" rx="13" fill="#334155" />
              <text x="54" y="16.5" textAnchor="middle" fontFamily="JetBrains Mono, monospace" fontSize="9.5" fontWeight="700" fill="#FFFFFF">
                {sample.date}
              </text>
            </g>
          </g>

          <g transform="translate(212, 286)">
            <g id="chip-5">
              <rect x="0" y="0" width="98" height="26" rx="13" fill="#059669" />
              <text x="49" y="16.5" textAnchor="middle" fontFamily="Inter, Noto Sans SC, sans-serif" fontSize="9.5" fontWeight="700" fill="#FFFFFF">
                结论 {sample.result}
              </text>
            </g>
          </g>

          {/* Glowing Data Pulses Leaving Master Ledger */}
          <g id="pulse-eso">
            <circle cx="0" cy="0" r="10" fill="#2563EB" fillOpacity="0.22" />
            <circle cx="0" cy="0" r="5" fill="#2563EB" />
          </g>

          <g id="pulse-fmea">
            <circle cx="0" cy="0" r="10" fill="#0F172A" fillOpacity="0.2" />
            <circle cx="0" cy="0" r="5" fill="#0F172A" />
          </g>

          {/* Real Report Scan Miniature Flying Along Bottom Arc Into L4 Spec Folder */}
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

      {/* Synchronized 5-Step Bottom Phase Rail */}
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
