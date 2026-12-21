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

interface Props {
  paused: boolean
  stepSignal: number
  onCycleChange?: (index: number, total: number) => void
}

export function ReportDispatchStage({ paused, stepSignal, onCycleChange }: Props) {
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
  // Previous 3 samples in reverse chronological order for the Master Ledger history rows
  const historyRows = [
    SAMPLES[(cycleIdx + 3) % SAMPLES.length],
    SAMPLES[(cycleIdx + 2) % SAMPLES.length],
    SAMPLES[(cycleIdx + 1) % SAMPLES.length],
  ]

  useEffect(() => {
    onCycleChange?.(cycleIdx, SAMPLES.length)
  }, [cycleIdx, onCycleChange])

  useEffect(() => {
    if (stepSignal === 0) return
    setCycleIdx((i) => (i + 1) % SAMPLES.length)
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
    setTypedReportNo('')
    setTypedDate('')
    setLedgerWritten(false)
    setUploadDone(false)
    setArchivedCount(sample.baseArchivedCount)

    const ctx = gsap.context(() => {
      // Helper to position an element precisely along any SVGPathElement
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

      // Initial reset — Zone 1: PDF & AI Magnifier
      gsap.set('#active-doc', { x: -58, y: 18, scale: 0.92, opacity: 0, transformOrigin: 'center center' })
      gsap.set('#stack-mid', { x: 0, y: 0 })
      gsap.set('#stack-back', { x: 0, y: 0 })

      gsap.set('#ai-lens', { x: -24, y: -20, scale: 0.72, opacity: 0, transformOrigin: '38px 38px' })
      gsap.set('#lens-beam', { opacity: 0, scaleY: 0, transformOrigin: 'top center' })
      gsap.set('#lens-aura', { scale: 0.92, opacity: 0.35, transformOrigin: '38px 38px' })
      gsap.set('#lens-ring-spin', { rotate: 0, transformOrigin: '38px 38px' })
      gsap.set('#lens-spark-1, #lens-spark-2, #lens-spark-3', { opacity: 0, scale: 0.4, transformOrigin: 'center center' })
      gsap.set('#doc-hl-1, #doc-hl-2, #doc-hl-3, #doc-hl-4, #doc-hl-5', {
        opacity: 0,
        scaleX: 0,
        transformOrigin: 'left center',
      })

      // 5 Extracted Pill Chips (positioned via outer fixed anchors)
      gsap.set('#chip-1, #chip-2, #chip-3, #chip-4, #chip-5', {
        x: -16,
        y: 0,
        opacity: 0,
        scale: 0.72,
        transformOrigin: 'center center',
      })

      // Conduits & pulses
      gsap.set('#trail-in', { strokeDashoffset: 120, opacity: 0 })
      gsap.set('#trail-eso, #trail-fmea', { strokeDashoffset: 220, opacity: 0 })
      gsap.set('#trail-archive, #trail-ledger-archive', { strokeDashoffset: 620, opacity: 0 })
      gsap.set('#pulse-eso, #pulse-fmea', { opacity: 0, scale: 0.7, transformOrigin: 'center center' })

      // Zone 2: Master Ledger
      gsap.set('#ledger-slot-1, #ledger-slot-2, #ledger-slot-3, #ledger-slot-4, #ledger-slot-5', {
        fill: '#E2E8F0',
      })
      gsap.set('#ledger-slot-t1, #ledger-slot-t2, #ledger-slot-t3, #ledger-slot-t4, #ledger-slot-t5', {
        fill: '#64748B',
      })
      gsap.set('#ledger-new-row', { y: -24, opacity: 0 })
      gsap.set('#ledger-hist-rows', { y: 0 })
      gsap.set('#ledger-card-glow', { opacity: 0 })

      // Zone 3A: ESO Switchable Queue
      gsap.set('#eso-active-card', { x: 0, y: 0, scale: 1, opacity: 1, transformOrigin: 'center center' })
      gsap.set('#eso-next-card', { x: 8, y: 8, scale: 0.985, opacity: 0.92, transformOrigin: 'center center' })
      gsap.set('#eso-f1, #eso-f2, #eso-f3, #eso-f4', { opacity: 0 })
      gsap.set('#eso-fill-hl', { opacity: 0 })
      gsap.set('#eso-stamp', { scale: 1.9, opacity: 0, rotate: -18, transformOrigin: 'center center' })

      // Zone 3B: Customer FMEA Mini Browser
      gsap.set('#pw-cursor', { x: 34, y: 54, opacity: 0 })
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

      // Zone 4: Four-Level Auto Archive
      gsap.set('#dir-l1-bg, #dir-l2-bg, #dir-l3-bg', { fill: '#EEF2F7' })
      gsap.set('#dir-l1-txt, #dir-l2-txt, #dir-l3-txt', { fill: '#64748B' })
      gsap.set('#dir-l4-group', { scale: 1, transformOrigin: '72px 38px' })
      gsap.set('#folder-flap', { y: 0, fill: '#EAF1FE', stroke: '#2563EB' })
      gsap.set('#folder-badge', { scale: 0.5, opacity: 0, transformOrigin: 'center center' })
      gsap.set('#archive-path-bg', { fill: '#F1F5F9' })
      gsap.set('#archive-count-pill', { scale: 1, transformOrigin: 'center center' })
      gsap.set('#archive-pdf', { opacity: 0, x: 150, y: 360, scale: 0.92, transformOrigin: 'center center' })

      if (reduced) {
        setActivePhase(4)
        setTypedReportNo(sample.reportNo)
        setTypedDate(sample.date)
        setLedgerWritten(true)
        setUploadDone(true)
        setArchivedCount(sample.baseArchivedCount + 1)
        gsap.set('#active-doc', { x: 0, y: 0, scale: 1, opacity: 1 })
        gsap.set('#ai-lens', { x: 16, y: 74, scale: 1, opacity: 1 })
        gsap.set('#doc-hl-1, #doc-hl-2, #doc-hl-3, #doc-hl-4, #doc-hl-5', { opacity: 1, scaleX: 1 })
        gsap.set('#ledger-new-row', { y: 0, opacity: 1 })
        gsap.set('#ledger-hist-rows', { y: 28 })
        gsap.set('#eso-f1, #eso-f2, #eso-f3, #eso-f4, #eso-stamp, #fmea-val-pass, #fmea-upload-pdf, #folder-badge', {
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
        gsap.set('#dir-l1-bg, #dir-l2-bg, #dir-l3-bg', { fill: '#EAF1FE' })
        gsap.set('#dir-l1-txt, #dir-l2-txt, #dir-l3-txt', { fill: '#2563EB' })
        gsap.set('#folder-flap', { fill: '#E6F7F0', stroke: '#059669' })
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
        0.92 - p * 0.34,
      )

      const tl = gsap.timeline({
        paused: pausedRef.current,
        onComplete: () => {
          setCycleIdx((i) => (i + 1) % SAMPLES.length)
        },
      })

      // =====================================================
      // PHASE 1 (0.00s – 0.80s): PDF 报告入台
      // =====================================================
      tl.call(() => setActivePhase(0), [], 0.04)
        .to('#active-doc', { x: 0, y: 0, scale: 1, opacity: 1, duration: 0.68, ease: 'power3.out' }, 0.08)
        .to('#stack-mid', { x: 4, y: -4, duration: 0.45, ease: 'power2.out' }, 0.25)
        .to('#stack-back', { x: 4, y: -4, duration: 0.45, ease: 'power2.out' }, 0.3)

      // =====================================================
      // PHASE 2 (0.80s – 2.55s): AI 放大镜逐行扫描 & 5 字段抽离
      // =====================================================
        .call(() => setActivePhase(1), [], 0.78)
        .to('#ai-lens', { x: 18, y: 0, scale: 1, opacity: 1, duration: 0.38, ease: 'back.out(1.4)' }, 0.8)
        .to('#lens-aura', { scale: 1.12, opacity: 0.75, duration: 0.5, yoyo: true, repeat: 3, ease: 'sine.inOut' }, 0.85)
        .to('#lens-ring-spin', { rotate: 240, duration: 1.9, ease: 'none' }, 0.82)
        .to('#lens-beam', { opacity: 0.8, scaleY: 1, duration: 0.22 }, 0.96)
        .to('#lens-spark-1, #lens-spark-2, #lens-spark-3', {
          opacity: 1,
          scale: 1,
          duration: 0.25,
          stagger: 0.14,
          yoyo: true,
          repeat: 3,
        }, 0.98)

        // Row 1: 报告编号
        .to('#doc-hl-1', { opacity: 1, scaleX: 1, duration: 0.2, ease: 'power2.out' }, 1.04)
        .to('#chip-1', { x: 24, y: 0, opacity: 1, scale: 1, duration: 0.28, ease: 'back.out(1.5)' }, 1.12)

        // Row 2: 试验条目
        .to('#ai-lens', { x: 44, y: 40, duration: 0.28, ease: 'power2.inOut' }, 1.24)
        .to('#doc-hl-2', { opacity: 1, scaleX: 1, duration: 0.2, ease: 'power2.out' }, 1.38)
        .to('#chip-2', { x: 28, y: 0, opacity: 1, scale: 1, duration: 0.28, ease: 'back.out(1.5)' }, 1.44)

        // Row 3: 材料牌号
        .to('#ai-lens', { x: 8, y: 80, duration: 0.28, ease: 'power2.inOut' }, 1.56)
        .to('#doc-hl-3', { opacity: 1, scaleX: 1, duration: 0.2, ease: 'power2.out' }, 1.7)
        .to('#chip-3', { x: 24, y: 0, opacity: 1, scale: 1, duration: 0.28, ease: 'back.out(1.5)' }, 1.76)

        // Row 4: 试验日期
        .to('#ai-lens', { x: 42, y: 120, duration: 0.28, ease: 'power2.inOut' }, 1.88)
        .to('#doc-hl-4', { opacity: 1, scaleX: 1, duration: 0.2, ease: 'power2.out' }, 2.02)
        .to('#chip-4', { x: 28, y: 0, opacity: 1, scale: 1, duration: 0.28, ease: 'back.out(1.5)' }, 2.08)

        // Row 5: 试验结论
        .to('#ai-lens', { x: 16, y: 162, duration: 0.28, ease: 'power2.inOut' }, 2.2)
        .to('#doc-hl-5', { opacity: 1, scaleX: 1, duration: 0.2, ease: 'power2.out' }, 2.34)
        .to('#chip-5', { x: 24, y: 0, opacity: 1, scale: 1, duration: 0.28, ease: 'back.out(1.5)' }, 2.4)

        // Magnifier smoothly exits
        .to('#lens-beam', { opacity: 0, duration: 0.16 }, 2.52)
        .to('#ai-lens', { scale: 0.72, opacity: 0, duration: 0.3, ease: 'power2.in' }, 2.56)

      // =====================================================
      // PHASE 3 (2.60s – 3.70s): 写入结构化数据中枢 (Master Ledger)
      // =====================================================
        .call(() => setActivePhase(2), [], 2.6)
        .to('#trail-in', { opacity: 1, strokeDashoffset: 0, duration: 0.45, ease: 'power2.inOut' }, 2.62)

        // 5 chips converge cleanly into Master Ledger 5-slot dock
        .to('#chip-1', { x: 168, y: 34, scale: 0.62, duration: 0.48, ease: 'power3.inOut' }, 2.64)
        .to('#chip-2', { x: 176, y: -4, scale: 0.62, duration: 0.48, ease: 'power3.inOut' }, 2.7)
        .to('#chip-3', { x: 184, y: -42, scale: 0.62, duration: 0.48, ease: 'power3.inOut' }, 2.76)
        .to('#chip-4', { x: 192, y: -80, scale: 0.62, duration: 0.48, ease: 'power3.inOut' }, 2.82)
        .to('#chip-5', { x: 200, y: -118, scale: 0.62, duration: 0.48, ease: 'power3.inOut' }, 2.88)
        .to('#chip-1, #chip-2, #chip-3, #chip-4, #chip-5', { opacity: 0, duration: 0.18, stagger: 0.05 }, 3.04)

        // Light up the 5 structured slots inside Master Ledger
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

        // Real-time ledger row inserts at top & shifts historical rows down
        .call(() => setLedgerWritten(true), [], 3.28)
        .to('#ledger-card-glow', { opacity: 1, duration: 0.22 }, 3.26)
        .to('#ledger-card-glow', { opacity: 0, duration: 0.45 }, 3.55)
        .to('#ledger-hist-rows', { y: 28, duration: 0.36, ease: 'power3.out' }, 3.28)
        .to('#ledger-new-row', { y: 0, opacity: 1, duration: 0.38, ease: 'power3.out' }, 3.3)

      // =====================================================
      // PHASE 4 (3.70s – 5.95s): 双路自动交付 (ESO 队列切换 + FMEA 网页填报)
      // =====================================================
        .call(() => setActivePhase(3), [], 3.68)
        .to('#trail-eso, #trail-fmea', { opacity: 1, strokeDashoffset: 0, duration: 0.52, ease: 'power2.inOut' }, 3.7)

        // Glowing data pulses traveling from Master Ledger to ESO & FMEA
        .to('#pulse-eso, #pulse-fmea', { opacity: 1, scale: 1, duration: 0.14 }, 3.74)
        .to(esoPulseObj, { p: 1, duration: 0.5, ease: 'power2.inOut', onUpdate: updateEsoPulse }, 3.74)
        .to(fmeaPulseObj, { p: 1, duration: 0.54, ease: 'power2.inOut', onUpdate: updateFmeaPulse }, 3.78)
        .to('#pulse-eso', { opacity: 0, scale: 0.5, duration: 0.15 }, 4.22)
        .to('#pulse-fmea', { opacity: 0, scale: 0.5, duration: 0.15 }, 4.3)

        // --- Module A: ESO Auto-Fill + Stamp + Batch Slide-Out Queue Switch ---
        .to('#eso-fill-hl', { opacity: 1, duration: 0.2 }, 4.18)
        .to(['#eso-f1', '#eso-f2', '#eso-f3', '#eso-f4'], { opacity: 1, duration: 0.2, stagger: 0.08 }, 4.22)
        .to('#eso-stamp', { scale: 1, opacity: 1, rotate: -7, duration: 0.4, ease: 'back.out(2.2)' }, 4.65)
        // Completed ESO document slides up-left into archive stack & next blank ESO glides forward!
        .to('#eso-active-card', { x: -24, y: -18, scale: 0.92, opacity: 0, duration: 0.48, ease: 'power3.inOut' }, 5.45)
        .to('#eso-next-card', { x: 0, y: 0, scale: 1, opacity: 1, duration: 0.48, ease: 'power3.out' }, 5.52)

        // --- Module B: Customer FMEA Mini Browser (Type 3 fields + Drag PDF Upload + Submit) ---
        .to('#pw-cursor', { opacity: 1, x: 76, y: 78, duration: 0.26, ease: 'power2.out' }, 4.12)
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

        .to('#pw-cursor', { x: 216, y: 78, duration: 0.22, ease: 'power2.inOut' }, 4.72)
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

        .to('#pw-cursor', { x: 352, y: 78, duration: 0.2, ease: 'power2.inOut' }, 5.23)
        .to('#fmea-in-3', { stroke: '#059669', duration: 0.12 }, 5.38)
        .to('#fmea-val-pass', { opacity: 1, duration: 0.18 }, 5.4)

        // PDF Original drags & snaps into Upload Dropzone + progress bar fills to 100%
        .to('#pw-cursor', { x: 46, y: 136, duration: 0.24, ease: 'power2.inOut' }, 5.45)
        .to('#fmea-upload-pdf', { x: 0, y: 0, scale: 1, opacity: 1, duration: 0.32, ease: 'back.out(1.6)' }, 5.5)
        .to('#fmea-upload-zone', { stroke: '#2563EB', fill: '#EAF1FE', duration: 0.16 }, 5.64)
        .to('#fmea-upload-bar', { scaleX: 1, duration: 0.36, ease: 'power2.out' }, 5.66)
        .to('#fmea-upload-bar', { fill: '#059669', duration: 0.14 }, 5.98)
        .to('#fmea-upload-zone', { stroke: '#059669', fill: '#E6F7F0', duration: 0.18 }, 5.98)
        .call(() => setUploadDone(true), [], 5.98)

        // Cursor clicks Auto Submit -> Ripple + Success Toast
        .to('#pw-cursor', { x: 357, y: 143, duration: 0.24, ease: 'power2.inOut' }, 5.98)
        .to('#pw-ripple', { scale: 1.75, opacity: 0.7, duration: 0.24, ease: 'power2.out' }, 6.22)
        .to('#pw-ripple', { opacity: 0, duration: 0.2 }, 6.42)
        .to('#fmea-submit-bg', { fill: '#059669', duration: 0.18 }, 6.24)
        .to('#fmea-submit-txt', { opacity: 0, duration: 0.1 }, 6.22)
        .to('#fmea-submit-ok', { opacity: 1, duration: 0.2 }, 6.28)
        .to('#fmea-toast', { y: 0, opacity: 1, duration: 0.26, ease: 'back.out(1.6)' }, 6.32)

      // =====================================================
      // PHASE 5 (5.45s – 6.95s): 千份级四级目录自动归档（并行支路）
      // =====================================================
        .call(() => setActivePhase(4), [], 5.85)
        .to('#trail-archive, #trail-ledger-archive', { opacity: 1, strokeDashoffset: 0, duration: 0.72, ease: 'power2.inOut' }, 5.35)
        .to('#archive-pdf', { opacity: 1, duration: 0.14 }, 5.45)
        .to(archiveFlightObj, { p: 1, duration: 1.05, ease: 'power2.inOut', onUpdate: updateArchivePdf }, 5.48)

        // Strict 4-level cascade: 1.金属/非金属 → 2.厂家 → 3.材料牌号 → 4.材料规格
        .to('#dir-l1-bg', { fill: '#EAF1FE', duration: 0.16 }, 5.75)
        .to('#dir-l1-txt', { fill: '#2563EB', duration: 0.16 }, 5.75)
        .to('#dir-l2-bg', { fill: '#EAF1FE', duration: 0.16 }, 5.95)
        .to('#dir-l2-txt', { fill: '#2563EB', duration: 0.16 }, 5.95)
        .to('#dir-l3-bg', { fill: '#EAF1FE', duration: 0.16 }, 6.15)
        .to('#dir-l3-txt', { fill: '#2563EB', duration: 0.16 }, 6.15)
        .to('#folder-flap', { y: -7, duration: 0.2, ease: 'power2.out' }, 6.28)
        .to('#archive-pdf', { opacity: 0, scale: 0.25, duration: 0.18, ease: 'power2.in' }, 6.46)
        .to('#folder-flap', { y: 0, fill: '#E6F7F0', stroke: '#059669', duration: 0.26, ease: 'back.out(2)' }, 6.56)
        .to('#dir-l4-group', { scale: 1.07, duration: 0.14, yoyo: true, repeat: 1, ease: 'power2.out' }, 6.56)
        .to('#archive-path-bg', { fill: '#E6F7F0', duration: 0.22 }, 6.58)
        .to('#folder-badge', { scale: 1, opacity: 1, duration: 0.3, ease: 'back.out(2.2)' }, 6.62)
        .call(() => setArchivedCount(sample.baseArchivedCount + 1), [], 6.64)
        .to('#archive-count-pill', { scale: 1.08, duration: 0.14, yoyo: true, repeat: 1, ease: 'power2.out' }, 6.64)

      // Hold finished closed-loop view briefly before seamlessly advancing to next sample (~7.7s total)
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
          viewBox="0 0 1160 556"
          fill="none"
          role="img"
          aria-label="四段式闭环自动化工作流：PDF 报告经 AI 放大镜识别 5 项核心字段写入结构化数据中枢，随后同步驱动 ESO 文档队列装配、客户 FMEA 系统自动填报附原件，以及千份级四级目录自动归档"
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
            <clipPath id="ledgerRowsClip">
              <rect x="14" y="132" width="274" height="106" rx="8" />
            </clipPath>
          </defs>

          {/* Top 4-Stage Architectural Labels */}
          <text x="20" y="26" fontFamily="Inter, Noto Sans SC, sans-serif" fontSize="12.5" fontWeight="700" fill="#2563EB">
            ① PDF 入台与 AI 识别
          </text>
          <text x="344" y="26" fontFamily="Inter, Noto Sans SC, sans-serif" fontSize="12.5" fontWeight="700" fill="#0F172A">
            ② 结构化数据中枢
          </text>
          <text x="708" y="26" fontFamily="Inter, Noto Sans SC, sans-serif" fontSize="12.5" fontWeight="700" fill="#475569">
            ③ 双路系统自动交付 &amp; ④ 四级目录归档
          </text>

          {/* Hidden Mathematical Flight Path for Mini PDF into L4 Folder */}
          <path
            id="archive-flight-path"
            d="M 150 360 C 206 476, 480 482, 718 474 C 836 470, 944 452, 1054 474"
            fill="none"
            stroke="none"
          />

          {/* =========================================================
              SMOOTH ROUNDED BEZIER CONDUITS (Base Tracks + Animated Pulses)
             ========================================================= */}
          {/* Zone 1 -> Zone 2 */}
          <path d="M 284 226 L 344 226" stroke="#CBD5E1" strokeWidth="3.5" strokeLinecap="round" />
          <path id="trail-in" d="M 284 226 L 344 226" stroke="#2563EB" strokeWidth="4" strokeLinecap="round" strokeDasharray="120" />

          {/* Zone 2 -> Zone 3A (ESO) */}
          <path d="M 646 168 C 678 168, 676 118, 708 118" stroke="#CBD5E1" strokeWidth="3.5" strokeLinecap="round" />
          <path id="trail-eso" d="M 646 168 C 678 168, 676 118, 708 118" stroke="#2563EB" strokeWidth="4" strokeLinecap="round" strokeDasharray="220" />

          {/* Zone 2 -> Zone 3B (FMEA) */}
          <path d="M 646 254 C 678 254, 676 298, 708 298" stroke="#CBD5E1" strokeWidth="3.5" strokeLinecap="round" />
          <path id="trail-fmea" d="M 646 254 C 678 254, 676 298, 708 298" stroke="#0F172A" strokeWidth="4" strokeLinecap="round" strokeDasharray="220" />

          {/* Parallel Archive Branch (PDF + Ledger -> Zone 4 Archive) */}
          <path d="M 206 426 C 244 494, 492 480, 708 476" stroke="#CBD5E1" strokeWidth="3.5" strokeLinecap="round" />
          <path d="M 495 372 C 495 456, 578 478, 708 476" stroke="#CBD5E1" strokeWidth="3.2" strokeLinecap="round" />
          <path id="trail-archive" d="M 206 426 C 244 494, 492 480, 708 476" stroke="#059669" strokeWidth="4" strokeLinecap="round" strokeDasharray="620" />
          <path id="trail-ledger-archive" d="M 495 372 C 495 456, 578 478, 708 476" stroke="#34D399" strokeWidth="3.5" strokeLinecap="round" strokeDasharray="620" />

          {/* =========================================================
              ZONE 1: LEFT PDF INSPECTION DESK & AI OPTICAL MAGNIFIER
             ========================================================= */}
          <rect x="18" y="44" width="266" height="382" rx="24" fill="#E3ECF8" />
          <text x="151" y="410" textAnchor="middle" fontFamily="Inter, Noto Sans SC, sans-serif" fontSize="10.5" fontWeight="600" fill="#475569">
            本地离线解析 · 数据不出内网
          </text>

          {/* Incoming Batch Queue Peeking Behind Active Report */}
          <g id="stack-back" opacity="0.52">
            <rect x="30" y="76" width="212" height="304" rx="16" fill="#FFFFFF" />
          </g>
          <g id="stack-mid" opacity="0.78">
            <rect x="37" y="70" width="212" height="304" rx="16" fill="#FFFFFF" />
          </g>

          {/* Active PDF Test Report Card (5 Core Extractable Fields) */}
          <g id="active-doc">
            <rect x="44" y="64" width="214" height="320" rx="18" fill="#FFFFFF" />

            {/* PDF Header */}
            <rect x="56" y="76" width="38" height="19" rx="9.5" fill="#0F172A" />
            <text x="75" y="89" textAnchor="middle" fontFamily="JetBrains Mono, monospace" fontSize="9" fontWeight="700" fill="#FFFFFF">
              PDF
            </text>
            <text x="101" y="89" fontFamily="Inter, Noto Sans SC, sans-serif" fontSize="10.5" fontWeight="700" fill="#0F172A">
              材料试验报告原件
            </text>

            {/* Field 1: 报告编号 */}
            <rect x="56" y="104" width="190" height="34" rx="9" fill="#F8FAFC" />
            <rect id="doc-hl-1" x="56" y="104" width="190" height="34" rx="9" fill="#EAF1FE" stroke="#2563EB" strokeWidth="1.6" />
            <text x="65" y="116" fontFamily="Inter, Noto Sans SC, sans-serif" fontSize="8.5" fontWeight="600" fill="#64748B">
              报告编号
            </text>
            <text x="65" y="131" fontFamily="JetBrains Mono, monospace" fontSize="11" fontWeight="700" fill="#0F172A">
              {sample.reportNo}
            </text>

            {/* Field 2: 试验条目 */}
            <rect x="56" y="144" width="190" height="34" rx="9" fill="#F8FAFC" />
            <rect id="doc-hl-2" x="56" y="144" width="190" height="34" rx="9" fill="#EAF1FE" stroke="#2563EB" strokeWidth="1.6" />
            <text x="65" y="156" fontFamily="Inter, Noto Sans SC, sans-serif" fontSize="8.5" fontWeight="600" fill="#64748B">
              试验条目
            </text>
            <text x="65" y="171" fontFamily="Inter, Noto Sans SC, sans-serif" fontSize="10.2" fontWeight="700" fill="#0F172A">
              {sample.testItem}
            </text>

            {/* Field 3: 材料牌号 */}
            <rect x="56" y="184" width="190" height="34" rx="9" fill="#F8FAFC" />
            <rect id="doc-hl-3" x="56" y="184" width="190" height="34" rx="9" fill="#EAF1FE" stroke="#2563EB" strokeWidth="1.6" />
            <text x="65" y="196" fontFamily="Inter, Noto Sans SC, sans-serif" fontSize="8.5" fontWeight="600" fill="#64748B">
              材料牌号 · 供应商
            </text>
            <text x="65" y="211" fontFamily="Inter, Noto Sans SC, sans-serif" fontSize="10.5" fontWeight="700" fill="#0F172A">
              {sample.grade} · {sample.manufacturer}
            </text>

            {/* Field 4: 试验日期 */}
            <rect x="56" y="224" width="190" height="34" rx="9" fill="#F8FAFC" />
            <rect id="doc-hl-4" x="56" y="224" width="190" height="34" rx="9" fill="#EAF1FE" stroke="#2563EB" strokeWidth="1.6" />
            <text x="65" y="236" fontFamily="Inter, Noto Sans SC, sans-serif" fontSize="8.5" fontWeight="600" fill="#64748B">
              试验日期
            </text>
            <text x="65" y="251" fontFamily="JetBrains Mono, monospace" fontSize="11" fontWeight="700" fill="#0F172A">
              {sample.date}
            </text>

            {/* Field 5: 试验结论 */}
            <rect x="56" y="264" width="190" height="38" rx="9" fill="#F8FAFC" />
            <rect id="doc-hl-5" x="56" y="264" width="190" height="38" rx="9" fill="#E6F7F0" stroke="#059669" strokeWidth="1.6" />
            <text x="65" y="277" fontFamily="Inter, Noto Sans SC, sans-serif" fontSize="8.5" fontWeight="600" fill="#64748B">
              试验结论
            </text>
            <text x="65" y="295" fontFamily="JetBrains Mono, monospace" fontSize="12" fontWeight="700" fill="#059669">
              {sample.result}
            </text>

            {/* Spec tag & Authentic Lab Seal */}
            <rect x="56" y="346" width="144" height="22" rx="11" fill="#F1F5F9" />
            <text x="66" y="360.5" fontFamily="Inter, Noto Sans SC, sans-serif" fontSize="9" fontWeight="600" fill="#475569">
              {sample.category} · {sample.spec}
            </text>

            <g transform="translate(226, 354)">
              <circle cx="0" cy="0" r="15" stroke="#DC2626" strokeWidth="1.5" strokeDasharray="3 1.5" fill="rgba(220,38,38,0.06)" />
              <circle cx="0" cy="0" r="10.5" stroke="#DC2626" strokeWidth="0.9" />
              <text x="0" y="3" textAnchor="middle" fontFamily="Inter, Noto Sans SC, sans-serif" fontSize="7.5" fontWeight="700" fill="#DC2626">
                检印
              </text>
            </g>
          </g>

          {/* AI Optical Magnifier with Aura Ring & Micro-Particle Sparkles */}
          <g transform="translate(106, 86)">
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
          <g transform="translate(344, 88)">
            <rect id="ledger-card-glow" x="-4" y="-4" width="310" height="292" rx="24" fill="none" stroke="#2563EB" strokeWidth="2.8" />
            <rect x="0" y="0" width="302" height="284" rx="20" fill="#FFFFFF" />

            {/* Header */}
            <rect x="14" y="12" width="28" height="28" rx="9" fill="#0F172A" />
            <rect x="21" y="19" width="14" height="3.2" rx="1.6" fill="#60A5FA" />
            <rect x="21" y="24.5" width="10" height="3.2" rx="1.6" fill="#FFFFFF" />
            <rect x="21" y="30" width="14" height="3.2" rx="1.6" fill="#34D399" />

            <text x="50" y="24" fontFamily="Inter, Noto Sans SC, sans-serif" fontSize="12.5" fontWeight="700" fill="#0F172A">
              结构化数据中枢
            </text>
            <text x="50" y="38" fontFamily="Inter, Noto Sans SC, sans-serif" fontSize="9.5" fontWeight="600" fill="#64748B">
              Master Ledger · 自动入库
            </text>

            <rect
              x="212"
              y="14"
              width="76"
              height="24"
              rx="12"
              fill={ledgerWritten ? '#E6F7F0' : '#EEF2F7'}
            />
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

            {/* 5-Field Structured Intake Dock */}
            <rect x="14" y="52" width="274" height="40" rx="12" fill="#F8FAFC" />
            <g transform="translate(20, 60)">
              <rect id="ledger-slot-1" x="0" y="0" width="48" height="24" rx="8" fill="#E2E8F0" />
              <text id="ledger-slot-t1" x="24" y="15.5" textAnchor="middle" fontFamily="Inter, Noto Sans SC, sans-serif" fontSize="9.5" fontWeight="700" fill="#64748B">
                编号
              </text>

              <rect id="ledger-slot-2" x="54" y="0" width="48" height="24" rx="8" fill="#E2E8F0" />
              <text id="ledger-slot-t2" x="78" y="15.5" textAnchor="middle" fontFamily="Inter, Noto Sans SC, sans-serif" fontSize="9.5" fontWeight="700" fill="#64748B">
                条目
              </text>

              <rect id="ledger-slot-3" x="108" y="0" width="48" height="24" rx="8" fill="#E2E8F0" />
              <text id="ledger-slot-t3" x="132" y="15.5" textAnchor="middle" fontFamily="Inter, Noto Sans SC, sans-serif" fontSize="9.5" fontWeight="700" fill="#64748B">
                牌号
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
              {/* New Highlighted Top Row */}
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

              {/* Historical Ledger Rows (Smoothly Shift Down Upon New Insert) */}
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

            {/* Bottom Sync Telemetry Pill */}
            <rect x="14" y="250" width="274" height="22" rx="11" fill="#EEF2F7" />
            <text x="151" y="264.5" textAnchor="middle" fontFamily="Inter, Noto Sans SC, sans-serif" fontSize="9.5" fontWeight="600" fill="#475569">
              统一中枢分发 → ESO 队列 · FMEA 平台 · 四级目录
            </text>
          </g>

          {/* =========================================================
              ZONE 3A (TOP RIGHT): ESO 交付文档队列自动装配（支持翻页切换）
             ========================================================= */}
          <g transform="translate(708, 44)">
            {/* Next Queued Blank ESO Document Peeking Underneath */}
            <g id="eso-next-card">
              <rect x="0" y="0" width="424" height="146" rx="18" fill="#E6EEF9" />
              <rect x="16" y="14" width="42" height="20" rx="10" fill="#64748B" />
              <text x="37" y="27.5" textAnchor="middle" fontFamily="JetBrains Mono, monospace" fontSize="8.5" fontWeight="700" fill="#FFFFFF">
                DOCX
              </text>
              <text x="66" y="27.5" fontFamily="Inter, Noto Sans SC, sans-serif" fontSize="11.5" fontWeight="700" fill="#334155">
                {nextSample.esoDoc}
              </text>
              <rect x="332" y="14" width="76" height="20" rx="10" fill="#FFFFFF" />
              <text x="370" y="27.5" textAnchor="middle" fontFamily="Inter, Noto Sans SC, sans-serif" fontSize="9.5" fontWeight="700" fill="#2563EB">
                下一份就位
              </text>
              <rect x="16" y="46" width="392" height="84" rx="12" fill="#F8FAFC" />
              <rect x="30" y="64" width="90" height="7" rx="3.5" fill="#CBD5E1" />
              <rect x="180" y="64" width="110" height="7" rx="3.5" fill="#CBD5E1" />
              <rect x="30" y="96" width="130" height="7" rx="3.5" fill="#E2E8F0" />
              <rect x="180" y="96" width="76" height="7" rx="3.5" fill="#E2E8F0" />
            </g>

            {/* Active Front ESO Document */}
            <g id="eso-active-card">
              <rect x="0" y="0" width="424" height="146" rx="18" fill="#FFFFFF" />

              {/* Header with Word Doc Filename */}
              <rect x="16" y="14" width="42" height="20" rx="10" fill="#2563EB" />
              <text x="37" y="27.5" textAnchor="middle" fontFamily="JetBrains Mono, monospace" fontSize="8.5" fontWeight="700" fill="#FFFFFF">
                DOCX
              </text>
              <text x="66" y="27.5" fontFamily="Inter, Noto Sans SC, sans-serif" fontSize="11.5" fontWeight="700" fill="#0F172A">
                {sample.esoDoc}
              </text>
              <rect x="336" y="14" width="72" height="20" rx="10" fill="#EAF1FE" />
              <text x="372" y="27.5" textAnchor="middle" fontFamily="Inter, Noto Sans SC, sans-serif" fontSize="9.5" fontWeight="700" fill="#2563EB">
                ESO 队列
              </text>

              {/* 4-Field Structured Document Grid */}
              <rect x="16" y="44" width="318" height="88" rx="12" fill="#F8FAFC" />
              <rect id="eso-fill-hl" x="20" y="48" width="310" height="80" rx="10" fill="#EAF1FE" fillOpacity="0.55" />

              {/* Row 1 Labels + Values */}
              <text x="28" y="61" fontFamily="Inter, Noto Sans SC, sans-serif" fontSize="8.5" fontWeight="600" fill="#64748B">
                材料牌号
              </text>
              <text id="eso-f1" x="28" y="77" fontFamily="JetBrains Mono, monospace" fontSize="11" fontWeight="700" fill="#0F172A">
                {sample.grade}
              </text>

              <text x="176" y="61" fontFamily="Inter, Noto Sans SC, sans-serif" fontSize="8.5" fontWeight="600" fill="#64748B">
                正式报告号
              </text>
              <text id="eso-f2" x="176" y="77" fontFamily="JetBrains Mono, monospace" fontSize="11" fontWeight="700" fill="#2563EB">
                {sample.reportNo}
              </text>

              {/* Row 2 Labels + Values */}
              <text x="28" y="101" fontFamily="Inter, Noto Sans SC, sans-serif" fontSize="8.5" fontWeight="600" fill="#64748B">
                试验条目
              </text>
              <text id="eso-f3" x="28" y="118" fontFamily="Inter, Noto Sans SC, sans-serif" fontSize="10.2" fontWeight="700" fill="#0F172A">
                {sample.testItem}
              </text>

              <text x="176" y="101" fontFamily="Inter, Noto Sans SC, sans-serif" fontSize="8.5" fontWeight="600" fill="#64748B">
                判定结论
              </text>
              <text id="eso-f4" x="176" y="118" fontFamily="JetBrains Mono, monospace" fontSize="11" fontWeight="700" fill="#059669">
                {sample.result}
              </text>

              {/* Green Completion Stamp */}
              <g transform="translate(377, 88)">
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
              ZONE 3B (MID RIGHT): 客户 FMEA 迷你浏览器自动填报 + 原件上传
             ========================================================= */}
          <g transform="translate(708, 210)">
            <rect x="0" y="0" width="434" height="180" rx="18" fill="#FFFFFF" />

            {/* Mini Browser Address Bar */}
            <path d="M 0 18 C 0 8, 8 0, 18 0 L 416 0 C 426 0, 434 8, 434 18 L 434 38 L 0 38 Z" fill="#F1F5F9" />
            <rect x="14" y="8" width="268" height="22" rx="11" fill="#FFFFFF" />
            {/* Minimal Lock Glyph */}
            <rect x="24" y="17" width="8" height="6.5" rx="1.8" fill="#059669" />
            <path d="M 26 17 V 15 A 2 2 0 0 1 30 15 V 17" stroke="#059669" strokeWidth="1.5" fill="none" />
            <text x="38" y="22.5" fontFamily="JetBrains Mono, monospace" fontSize="9.5" fontWeight="600" fill="#475569">
              https://oem-fmea.portal/submit
            </text>

            <rect x="292" y="8" width="128" height="22" rx="11" fill="#0F172A" />
            <text x="356" y="22.5" textAnchor="middle" fontFamily="Inter, Noto Sans SC, sans-serif" fontSize="9.5" fontWeight="700" fill="#FFFFFF">
              Playwright 自动执行
            </text>

            {/* 3 Auto-Typed Form Fields */}
            <text x="16" y="55" fontFamily="Inter, Noto Sans SC, sans-serif" fontSize="9" fontWeight="600" fill="#64748B">
              报告编号
            </text>
            <rect id="fmea-in-1" x="16" y="61" width="128" height="32" rx="10" fill="#F8FAFC" stroke="#E2E8F0" strokeWidth="1.6" />
            <text x="25" y="81" fontFamily="JetBrains Mono, monospace" fontSize="11" fontWeight="700" fill="#0F172A">
              {typedReportNo}
            </text>
            <rect id="fmea-caret-1" x={27 + typedReportNo.length * 6.8} y="69" width="2" height="15" rx="1" fill="#2563EB" />

            <text x="154" y="55" fontFamily="Inter, Noto Sans SC, sans-serif" fontSize="9" fontWeight="600" fill="#64748B">
              试验日期
            </text>
            <rect id="fmea-in-2" x="154" y="61" width="130" height="32" rx="10" fill="#F8FAFC" stroke="#E2E8F0" strokeWidth="1.6" />
            <text x="163" y="81" fontFamily="JetBrains Mono, monospace" fontSize="11" fontWeight="700" fill="#0F172A">
              {typedDate}
            </text>
            <rect id="fmea-caret-2" x={165 + typedDate.length * 6.8} y="69" width="2" height="15" rx="1" fill="#2563EB" />

            <text x="294" y="55" fontFamily="Inter, Noto Sans SC, sans-serif" fontSize="9" fontWeight="600" fill="#64748B">
              试验结论
            </text>
            <rect id="fmea-in-3" x="294" y="61" width="124" height="32" rx="10" fill="#F8FAFC" stroke="#E2E8F0" strokeWidth="1.6" />
            <text id="fmea-val-pass" x="306" y="81" fontFamily="JetBrains Mono, monospace" fontSize="11.5" fontWeight="700" fill="#059669">
              {sample.result}
            </text>

            {/* Original PDF Upload Dropzone */}
            <rect
              id="fmea-upload-zone"
              x="16"
              y="106"
              width="268"
              height="58"
              rx="13"
              fill="#F1F5F9"
              stroke="#CBD5E1"
              strokeWidth="1.5"
              strokeDasharray="4 3"
            />
            {/* Snapping Mini PDF File Icon */}
            <g transform="translate(28, 118)">
              <g id="fmea-upload-pdf">
                <rect x="0" y="0" width="28" height="34" rx="7" fill="#FFFFFF" stroke="#2563EB" strokeWidth="1.5" />
                <rect x="4" y="6" width="20" height="9" rx="4.5" fill="#2563EB" />
                <text x="14" y="13" textAnchor="middle" fontFamily="JetBrains Mono, monospace" fontSize="6" fontWeight="700" fill="#FFFFFF">
                  PDF
                </text>
                <rect x="5" y="19" width="18" height="3" rx="1.5" fill="#CBD5E1" />
                <rect x="5" y="25" width="12" height="3" rx="1.5" fill="#E2E8F0" />
              </g>
            </g>

            <text x="66" y="124" fontFamily="Inter, Noto Sans SC, sans-serif" fontSize="9.5" fontWeight="700" fill="#475569">
              报告原件上传区
            </text>
            <text
              x="274"
              y="124"
              textAnchor="end"
              fontFamily="Inter, Noto Sans SC, sans-serif"
              fontSize="9.5"
              fontWeight="700"
              fill={uploadDone ? '#059669' : '#64748B'}
            >
              {uploadDone ? '已附原件.pdf ✓' : '自动拖拽上传中'}
            </text>
            <rect x="66" y="136" width="208" height="7" rx="3.5" fill="#E2E8F0" />
            <rect id="fmea-upload-bar" x="66" y="136" width="208" height="7" rx="3.5" fill="#2563EB" />
            <text x="66" y="156" fontFamily="JetBrains Mono, monospace" fontSize="8.5" fontWeight="600" fill="#64748B">
              {sample.reportNo}_原件.pdf
            </text>

            {/* Bottom-Right Auto Submit Button + Toast (outer anchor preserves y=103 cleanly) */}
            <g transform="translate(296, 102)">
              <g id="fmea-toast">
                <rect x="0" y="0" width="122" height="19" rx="9.5" fill="#E6F7F0" />
                <text x="61" y="13" textAnchor="middle" fontFamily="Inter, Noto Sans SC, sans-serif" fontSize="9.5" fontWeight="700" fill="#059669">
                  ✓ 平台已接收回执
                </text>
              </g>
            </g>

            <g transform="translate(296, 126)">
              <rect id="fmea-submit-bg" x="0" y="0" width="122" height="36" rx="18" fill="#0F172A" />
              <text id="fmea-submit-txt" x="61" y="22" textAnchor="middle" fontFamily="Inter, Noto Sans SC, sans-serif" fontSize="11.5" fontWeight="700" fill="#FFFFFF">
                自动提交
              </text>
              <text id="fmea-submit-ok" x="61" y="22" textAnchor="middle" fontFamily="Inter, Noto Sans SC, sans-serif" fontSize="11.5" fontWeight="700" fill="#FFFFFF">
                提交成功 ✓
              </text>
            </g>

            <circle id="pw-ripple" cx="357" cy="144" r="16" fill="none" stroke="#059669" strokeWidth="2.8" />

            <g id="pw-cursor">
              <path d="M0 0 L0 18 L5 14 L9 22 L12 20.5 L8 12.5 L14 12.5 Z" fill="#0F172A" stroke="#FFFFFF" strokeWidth="1.5" strokeLinejoin="round" />
            </g>
          </g>

          {/* =========================================================
              ZONE 4 (BOTTOM RIGHT): 1000+ 报告四级目录自动归档
             ========================================================= */}
          <g transform="translate(708, 404)">
            <rect x="0" y="0" width="434" height="142" rx="18" fill="#FFFFFF" />

            {/* Header + 1,000+ Scale Project Archive Counter */}
            <text x="16" y="25" fontFamily="Inter, Noto Sans SC, sans-serif" fontSize="12.5" fontWeight="700" fill="#0F172A">
              四级目录自动分类归档
            </text>
            <g transform="translate(238, 9)">
              <g id="archive-count-pill">
                <rect x="0" y="0" width="180" height="24" rx="12" fill="#E6F7F0" />
                <text x="90" y="15.5" textAnchor="middle" fontFamily="Inter, Noto Sans SC, sans-serif" fontSize="10" fontWeight="700" fill="#059669">
                  项目已归档 {archivedCount.toLocaleString()} / 1,500+
                </text>
              </g>
            </g>

            {/* Strict 4-Level Hierarchy: 1.金属/非金属 → 2.厂家 → 3.材料牌号 → 4.材料规格 */}
            {/* Level 1 */}
            <g transform="translate(16, 48)">
              <rect id="dir-l1-bg" x="0" y="0" width="60" height="32" rx="11" fill="#EEF2F7" />
              <text x="30" y="12" textAnchor="middle" fontFamily="Inter, Noto Sans SC, sans-serif" fontSize="7.5" fontWeight="600" fill="#94A3B8">
                1. 类别
              </text>
              <text id="dir-l1-txt" x="30" y="25.5" textAnchor="middle" fontFamily="Inter, Noto Sans SC, sans-serif" fontSize="10.5" fontWeight="700" fill="#64748B">
                {sample.category}
              </text>
            </g>
            <text x="82" y="68" textAnchor="middle" fontFamily="Inter, sans-serif" fontSize="13" fontWeight="700" fill="#94A3B8">
              ›
            </text>

            {/* Level 2 */}
            <g transform="translate(90, 48)">
              <rect id="dir-l2-bg" x="0" y="0" width="76" height="32" rx="11" fill="#EEF2F7" />
              <text x="38" y="12" textAnchor="middle" fontFamily="Inter, Noto Sans SC, sans-serif" fontSize="7.5" fontWeight="600" fill="#94A3B8">
                2. 厂家
              </text>
              <text id="dir-l2-txt" x="38" y="25.5" textAnchor="middle" fontFamily="Inter, Noto Sans SC, sans-serif" fontSize="10.2" fontWeight="700" fill="#64748B">
                {sample.manufacturer}
              </text>
            </g>
            <text x="172" y="68" textAnchor="middle" fontFamily="Inter, sans-serif" fontSize="13" fontWeight="700" fill="#94A3B8">
              ›
            </text>

            {/* Level 3 */}
            <g transform="translate(180, 48)">
              <rect id="dir-l3-bg" x="0" y="0" width="74" height="32" rx="11" fill="#EEF2F7" />
              <text x="37" y="12" textAnchor="middle" fontFamily="Inter, Noto Sans SC, sans-serif" fontSize="7.5" fontWeight="600" fill="#94A3B8">
                3. 牌号
              </text>
              <text id="dir-l3-txt" x="37" y="25.5" textAnchor="middle" fontFamily="JetBrains Mono, monospace" fontSize="10" fontWeight="700" fill="#64748B">
                {sample.grade}
              </text>
            </g>
            <text x="262" y="68" textAnchor="middle" fontFamily="Inter, sans-serif" fontSize="13" fontWeight="700" fill="#94A3B8">
              ›
            </text>

            {/* Level 4 Target Folder: 材料规格 */}
            <g transform="translate(272, 39)">
              <g id="dir-l4-group">
                <path
                  d="M 0 13 C 0 8, 4 5, 10 5 L 44 5 L 52 13 L 136 13 C 142 13, 146 17, 146 22 L 146 58 C 146 63, 142 66, 136 66 L 10 66 C 4 66, 0 63, 0 58 Z"
                  fill="#DBEAFE"
                />
                <rect id="folder-flap" x="0" y="18" width="146" height="48" rx="12" fill="#EAF1FE" stroke="#2563EB" strokeWidth="2" />
                <text x="73" y="34" textAnchor="middle" fontFamily="Inter, Noto Sans SC, sans-serif" fontSize="8" fontWeight="600" fill="#475569">
                  4. 材料规格
                </text>
                <text x="73" y="51" textAnchor="middle" fontFamily="Inter, Noto Sans SC, sans-serif" fontSize="10.5" fontWeight="700" fill="#0F172A">
                  {sample.spec}
                </text>

                <g transform="translate(126, 4)">
                  <g id="folder-badge">
                    <rect x="-18" y="-11" width="46" height="22" rx="11" fill="#059669" />
                    <text x="5" y="3.5" textAnchor="middle" fontFamily="JetBrains Mono, monospace" fontSize="10" fontWeight="700" fill="#FFFFFF">
                      +1 ✓
                    </text>
                  </g>
                </g>
              </g>
            </g>

            {/* Full 4-Level Path Pill */}
            <rect id="archive-path-bg" x="16" y="108" width="402" height="24" rx="12" fill="#F1F5F9" />
            <text x="28" y="123.5" fontFamily="Inter, Noto Sans SC, sans-serif" fontSize="10" fontWeight="600" fill="#475569">
              /{sample.category}/{sample.manufacturer}/{sample.grade}/{sample.spec}/
            </text>
          </g>

          {/* =========================================================
              TOP-LAYER ANIMATED TRAVELERS (Never Clipped Behind Cards)
             ========================================================= */}
          {/* 5 Extracted Structured Pill Chips (PDF -> Master Ledger) */}
          <g transform="translate(212, 108)">
            <g id="chip-1">
              <rect x="0" y="0" width="112" height="26" rx="13" fill="#2563EB" />
              <text x="56" y="16.5" textAnchor="middle" fontFamily="JetBrains Mono, monospace" fontSize="9.5" fontWeight="700" fill="#FFFFFF">
                {sample.reportNo}
              </text>
            </g>
          </g>

          <g transform="translate(212, 148)">
            <g id="chip-2">
              <rect x="0" y="0" width="104" height="26" rx="13" fill="#0F172A" />
              <text x="52" y="16.5" textAnchor="middle" fontFamily="Inter, Noto Sans SC, sans-serif" fontSize="9.5" fontWeight="700" fill="#FFFFFF">
                {sample.testItemShort}
              </text>
            </g>
          </g>

          <g transform="translate(212, 188)">
            <g id="chip-3">
              <rect x="0" y="0" width="96" height="26" rx="13" fill="#2563EB" />
              <text x="48" y="16.5" textAnchor="middle" fontFamily="JetBrains Mono, monospace" fontSize="9.5" fontWeight="700" fill="#FFFFFF">
                {sample.grade}
              </text>
            </g>
          </g>

          <g transform="translate(212, 228)">
            <g id="chip-4">
              <rect x="0" y="0" width="108" height="26" rx="13" fill="#334155" />
              <text x="54" y="16.5" textAnchor="middle" fontFamily="JetBrains Mono, monospace" fontSize="9.5" fontWeight="700" fill="#FFFFFF">
                {sample.date}
              </text>
            </g>
          </g>

          <g transform="translate(212, 268)">
            <g id="chip-5">
              <rect x="0" y="0" width="98" height="26" rx="13" fill="#059669" />
              <text x="49" y="16.5" textAnchor="middle" fontFamily="Inter, Noto Sans SC, sans-serif" fontSize="9.5" fontWeight="700" fill="#FFFFFF">
                结论 {sample.result}
              </text>
            </g>
          </g>

          {/* Glowing Pulse Nodes Leaving Master Ledger */}
          <g id="pulse-eso">
            <circle cx="0" cy="0" r="10" fill="#2563EB" fillOpacity="0.22" />
            <circle cx="0" cy="0" r="5" fill="#2563EB" />
          </g>

          <g id="pulse-fmea">
            <circle cx="0" cy="0" r="10" fill="#0F172A" fillOpacity="0.2" />
            <circle cx="0" cy="0" r="5" fill="#0F172A" />
          </g>

          {/* Mini PDF Flying Along Bottom Arc Into L4 Spec Folder */}
          <g id="archive-pdf">
            <rect x="-20" y="-24" width="40" height="48" rx="9" fill="#FFFFFF" stroke="#059669" strokeWidth="2.2" />
            <rect x="-13" y="-16" width="26" height="11" rx="5.5" fill="#059669" />
            <text x="0" y="-8" textAnchor="middle" fontFamily="JetBrains Mono, monospace" fontSize="7" fontWeight="700" fill="#FFFFFF">
              PDF
            </text>
            <rect x="-12" y="1" width="24" height="3.5" rx="1.75" fill="#CBD5E1" />
            <rect x="-12" y="9" width="16" height="3.5" rx="1.75" fill="#E2E8F0" />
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
