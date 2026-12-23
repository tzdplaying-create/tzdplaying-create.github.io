import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { gsap } from 'gsap'

interface ComplianceSample {
  assembly: string
  parts: [
    { code: string; name: string; shortName: string; color: string },
    { code: string; name: string; shortName: string; color: string },
    { code: string; name: string; shortName: string; color: string },
  ]
  weightText: string
  carbonText: string
  bars: [number, number, number]
  issue2: string
  issue3: string
}

const COMPLIANCE_SAMPLES: ComplianceSample[] = [
  {
    assembly: '前排左座椅总成',
    parts: [
      { code: '801052-A', name: '靠背骨架', shortName: '骨架', color: '#2563EB' },
      { code: '801052-B', name: '高回弹发泡', shortName: '发泡', color: '#EA580C' },
      { code: '801052-C', name: '阻燃表皮', shortName: '表皮', color: '#059669' },
    ],
    weightText: '5.95 kg · 3 项材料',
    carbonText: '4.82 kgCO₂',
    bars: [134, 152, 98],
    issue2: '号错',
    issue3: '缺件',
  },
  {
    assembly: '前排右座椅总成',
    parts: [
      { code: '801053-A', name: '坐垫骨架', shortName: '骨架', color: '#2563EB' },
      { code: '801053-B', name: '环保发泡', shortName: '发泡', color: '#EA580C' },
      { code: '801053-C', name: '超纤皮面', shortName: '皮面', color: '#059669' },
    ],
    weightText: '6.12 kg · 3 项材料',
    carbonText: '5.06 kgCO₂',
    bars: [146, 138, 114],
    issue2: '未区分',
    issue3: '缺件',
  },
  {
    assembly: '第二排座椅总成',
    parts: [
      { code: '801055-A', name: '侧翼钢架', shortName: '钢架', color: '#2563EB' },
      { code: '801055-B', name: '注塑背板', shortName: '背板', color: '#EA580C' },
      { code: '801055-C', name: '阻燃织物', shortName: '织物', color: '#059669' },
    ],
    weightText: '7.40 kg · 3 项材料',
    carbonText: '5.88 kgCO₂',
    bars: [158, 126, 108],
    issue2: '号错',
    issue3: '未区分',
  },
]

const PHASE_STEPS = [
  { num: '01', label: 'BOM 入账' },
  { num: '02', label: 'CICES 填报' },
  { num: '03', label: '核验打回' },
  { num: '04', label: '复核全绿' },
  { num: '05', label: 'CAMDS 搭建' },
]

function approxTextWidth(text: string, asciiW = 6.5, cjkW = 10.6): number {
  let w = 0
  for (const ch of text) {
    w += ch.charCodeAt(0) > 127 ? cjkW : asciiW
  }
  return w
}

type LedgerMode = 'idle' | 'loaded' | 'rejected' | 'allgreen'
type SubmitMode = 'idle' | 'submitted1' | 'revising' | 'submitted2'
type CamdsBadgeMode = 'idle' | 'auditing1' | 'rejected' | 'auditing2' | 'allpassed' | 'building' | 'sent'
type AuditRowVerdict = 'pending' | 'approved' | 'rejected' | 'fixed'

function MiniFolder({ fill, tabFill }: { fill: string; tabFill: string }) {
  return (
    <g>
      <path
        d="M 0 3.5 C 0 1.6, 1.6 0, 3.5 0 L 7.5 0 L 9.8 2.6 L 16 2.6 C 17.8 2.6, 18.8 3.6, 18.8 5.2 L 18.8 13.5 C 18.8 15, 17.6 16, 16 16 L 2.8 16 C 1.2 16, 0 15, 0 13.5 Z"
        fill={tabFill}
      />
      <rect x="0" y="4.5" width="18.8" height="11.5" rx="2.8" fill={fill} />
    </g>
  )
}

function CicesLogo({ x, y, height = 20.6 }: { x: number; y: number; height?: number }) {
  const width = (height * 180) / 62
  return (
    <svg
      x={x}
      y={y}
      width={width}
      height={height}
      viewBox="0 0 180 62"
      overflow="visible"
      aria-hidden="true"
    >
      {/* c (blue) */}
      <path
        d="M 37.77 27.36 A 21 21 0 1 0 37.77 52.64 L 30.74 47.34 A 12.2 12.2 0 1 1 30.74 32.66 Z"
        fill="#288DEE"
      />
      {/* i (coral red: circular dot + flat-capped stem) */}
      <circle cx="46.5" cy="5.4" r="5.3" fill="#F13632" />
      <rect x="41.9" y="20" width="9.2" height="40" fill="#F13632" />
      {/* c (tangerine orange) */}
      <path
        d="M 92.77 27.36 A 21 21 0 1 0 92.77 52.64 L 85.74 47.34 A 12.2 12.2 0 1 1 85.74 32.66 Z"
        fill="#F39338"
      />
      {/* e (blue) */}
      <path
        fillRule="evenodd"
        d="M 138.51 44.5 L 106.66 44.5 A 12.2 12.2 0 0 0 127.61 47.51 L 134.55 52.93 A 21 21 0 1 1 138.51 44.5 Z M 106.17 37.0 A 12.2 12.2 0 0 1 129.83 37.0 Z"
        fill="#288DEE"
      />
      {/* s (emerald teal) */}
      <path
        d="M 176.5 26.6 L 169.2 30.8 C 166.8 27.6, 163.8 26.5, 160.3 26.5 C 155.8 26.5, 153.2 28.2, 153.2 30.5 C 153.2 33.0, 155.8 34.4, 161.6 35.6 L 165.4 36.5 C 174.4 38.6, 179.0 42.8, 179.0 49.3 C 179.0 56.5, 171.8 61.0, 161.0 61.0 C 152.2 61.0, 145.6 57.6, 142.8 52.2 L 150.4 47.8 C 152.8 51.4, 156.4 53.2, 161.2 53.2 C 166.6 53.2, 169.8 51.4, 169.8 48.7 C 169.8 46.2, 167.2 44.8, 161.0 43.5 L 157.2 42.6 C 148.6 40.5, 144.4 36.5, 144.4 30.5 C 144.4 23.6, 151.0 19.0, 160.6 19.0 C 168.4 19.0, 173.8 21.8, 176.5 26.6 Z"
        fill="#09A07D"
      />
    </svg>
  )
}

function CamdsLogo({ x, y, height = 22.5 }: { x: number; y: number; height?: number }) {
  const width = (height * 210) / 62
  return (
    <svg
      x={x}
      y={y}
      width={width}
      height={height}
      viewBox="0 0 210 62"
      overflow="visible"
      aria-hidden="true"
    >
      <g fill="#0035AE">
        {/* Sweeping curved arrow */}
        <path d="M 0 62 L 0 29 L 8.5 33.8 C 24 19, 49 0.4, 69 0.4 C 82 0.4, 89.5 11.5, 89.5 29.5 C 88.2 14.5, 81.5 6.2, 70 6.2 C 55 8.5, 42 25.5, 31.5 42.5 L 38.5 45.8 Z" />
        {/* C */}
        <path d="M 85 33.2 L 76.2 33.2 L 76.2 26.8 C 76.2 25.5, 75.4 25.0, 74.3 25.0 C 73.2 25.0, 72.4 25.5, 72.4 26.8 L 72.4 49.2 C 72.4 50.5, 73.2 51.0, 74.3 51.0 C 75.4 51.0, 76.2 50.5, 76.2 49.2 L 76.2 43.2 L 85 43.2 L 85 48.2 C 85 54.4, 80.5 57.2, 74.0 57.2 C 67.5 57.2, 63 54.4, 63 48.2 L 63 27.8 C 63 21.6, 67.5 18.8, 74.0 18.8 C 80.5 18.8, 85 21.6, 85 27.8 Z" />
        {/* A */}
        <path
          fillRule="evenodd"
          d="M 95.0 19 L 108.0 19 L 115.0 57 L 105.5 57 L 104.7 48.5 L 98.3 48.5 L 97.5 57 L 88.0 57 Z M 101.5 26.5 L 104.0 42.5 L 99.0 42.5 Z"
        />
        {/* M */}
        <path d="M 119 19 L 132.0 19 L 137.0 38.5 L 142.0 19 L 155 19 L 155 57 L 146.8 57 L 146.8 35.5 L 140.6 57 L 133.4 57 L 127.2 35.5 L 127.2 57 L 119 57 Z" />
        {/* D */}
        <path
          fillRule="evenodd"
          d="M 159 19 L 171.2 19 C 177.8 19, 181 22.2, 181 28.4 L 181 47.6 C 181 53.8, 177.8 57, 171.2 57 L 159 57 Z M 168.4 25.2 L 170.0 25.2 C 171.4 25.2, 172.0 26.2, 172.0 27.6 L 172.0 48.4 C 172.0 49.8, 171.4 50.8, 170.0 50.8 L 168.4 50.8 Z"
        />
        {/* S */}
        <path d="M 207.8 31.8 L 198.8 31.8 L 198.8 26.8 C 198.8 25.5, 198.1 25.0, 197.0 25.0 C 195.8 25.0, 195.0 25.7, 195.0 27.2 L 195.0 28.4 C 195.0 29.8, 195.6 30.8, 197.8 32.6 L 204.2 37.8 C 206.8 40.0, 208 42.0, 208 45.8 L 208 48.4 C 208 54.4, 203.4 57.2, 197.0 57.2 C 190.5 57.2, 186 54.4, 186 48.4 L 186 43.4 L 195.0 43.4 L 195.0 49.0 C 195.0 50.4, 195.8 51.0, 197.0 51.0 C 198.2 51.0, 199.0 50.3, 199.0 48.8 L 199.0 46.8 C 199.0 45.2, 198.2 44.2, 196.0 42.4 L 189.6 37.2 C 187.0 35.0, 186 33.0, 186 29.6 L 186 27.6 C 186 21.6, 190.5 18.8, 197.0 18.8 C 203.4 18.8, 207.8 21.6, 207.8 27.6 Z" />
      </g>
    </svg>
  )
}

interface Props {
  paused: boolean
}

export function ComplianceBatchStage({ paused }: Props) {
  const rootRef = useRef<HTMLDivElement>(null)
  const svgRef = useRef<SVGSVGElement>(null)
  const tlRef = useRef<gsap.core.Timeline | null>(null)
  const pausedRef = useRef(paused)
  pausedRef.current = paused

  const [cycleCount, setCycleCount] = useState(0)
  const sample = COMPLIANCE_SAMPLES[cycleCount % COMPLIANCE_SAMPLES.length]
  const hasPrevious = cycleCount > 0

  const [activePhase, setActivePhase] = useState(0)
  const [ledgerMode, setLedgerMode] = useState<LedgerMode>('idle')
  const [submitMode, setSubmitMode] = useState<SubmitMode>('idle')
  const [camdsBadge, setCamdsBadge] = useState<CamdsBadgeMode>('idle')
  const [auditVerdicts, setAuditVerdicts] = useState<[AuditRowVerdict, AuditRowVerdict, AuditRowVerdict]>([
    'pending',
    'pending',
    'pending',
  ])
  const [cicesSent, setCicesSent] = useState(false)
  const [typedWeight, setTypedWeight] = useState('')
  const [typedCarbon, setTypedCarbon] = useState('')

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
    setLedgerMode('idle')
    setSubmitMode('idle')
    setCamdsBadge('idle')
    setAuditVerdicts(['pending', 'pending', 'pending'])
    setCicesSent(false)
    setTypedWeight('')
    setTypedCarbon('')

    const ctx = gsap.context(() => {
      const attachPathMotion = (
        pathSelector: string,
        elSelector: string,
        progressObj: { p: number },
      ) => {
        const pathEl = svg.querySelector<SVGPathElement>(pathSelector)
        const targetEl = svg.querySelector<SVGGElement>(elSelector)
        if (!pathEl || !targetEl) return () => {}
        const total = pathEl.getTotalLength()
        return () => {
          const pt = pathEl.getPointAtLength(progressObj.p * total)
          gsap.set(targetEl, { x: pt.x, y: pt.y })
        }
      }

      // Inset Flush Breathing Border Glows (0.00px flush inside each card edge!)
      gsap.set('#comp-in-glow, #comp-ledger-glow, #comp-cices-glow, #comp-submit-glow', { opacity: 0 })
      gsap.set('#comp-ledger-glow', { stroke: '#2563EB' })
      gsap.set('#comp-submit-glow', { stroke: '#2563EB' })
      gsap.set('#comp-camds-glow', { stroke: '#059669', opacity: hasPrevious ? 0.68 : 0 })

      // Left dual spreadsheets highlights & scan beams
      gsap.set('#bom-hl-1, #bom-hl-2, #bom-hl-3, #mat-hl-1, #mat-hl-2, #mat-hl-3', {
        opacity: 0,
        scaleX: 0,
        transformOrigin: 'left center',
      })
      gsap.set('#bom-scan-bar, #mat-scan-bar', { y: 0, opacity: 0 })

      // Ledger rows entrance
      gsap.set('#lg-row-1, #lg-row-2, #lg-row-3', { y: 10, opacity: 0.25 })

      // Conduits (ZERO arrowheads!) & Glowing Orbs
      gsap.set('#comp-trail-in', { strokeDashoffset: 60, opacity: 0 })
      gsap.set('#comp-trail-cices', { strokeDashoffset: 160, opacity: 0 })
      gsap.set('#comp-trail-issue, #comp-trail-feedback', { strokeDashoffset: 80, opacity: 0 })
      gsap.set('#comp-trail-submit, #comp-trail-resubmit', { strokeDashoffset: 90, opacity: 0 })
      gsap.set('#comp-trail-reject, #comp-trail-confirm, #comp-trail-build', { strokeDashoffset: 700, opacity: 0 })
      gsap.set(
        '#comp-orb-in, #comp-orb-cices, #comp-orb-issue, #comp-orb-feedback, #comp-orb-submit, #comp-orb-resubmit, #comp-orb-reject, #comp-orb-confirm, #comp-orb-build',
        { opacity: 0, scale: 0.6, transformOrigin: 'center center' },
      )

      // CICES form internals
      gsap.set('#cices-bar-1, #cices-bar-2, #cices-bar-3', { scaleX: 0, transformOrigin: 'left center' })
      gsap.set('#cices-form-vals', { opacity: 1 })
      gsap.set('#cices-in-1, #cices-in-2', { stroke: '#E2E8F0', fill: '#F8FAFC' })
      gsap.set('#cices-caret-1, #cices-caret-2', { opacity: 0 })
      gsap.set('#cices-submit-bg', { fill: '#0F172A' })
      gsap.set('#cices-submit-txt', { opacity: 1 })
      gsap.set('#cices-submit-ok', { opacity: 0 })
      gsap.set('#cices-ripple', { scale: 0.2, opacity: 0, transformOrigin: 'center center' })
      gsap.set('#cices-cursor', { x: 280, y: 74, opacity: 0 })

      // Supplier submission pills & inner text wrappers
      gsap.set('#sub-pill-1, #sub-pill-2, #sub-pill-3', { scale: 0.96, opacity: 0.52, transformOrigin: 'center center' })
      gsap.set('#sub-txt-1, #sub-txt-2, #sub-txt-3', { y: 0, opacity: 1 })

      // CAMDS Dual Views: View A (Audit) visible in calm standby, View B (Tree Build) hidden until Beat 5!
      gsap.set('#camds-view-audit', { opacity: 1, y: 0 })
      gsap.set('#camds-view-build', { opacity: 0, y: 8 })
      gsap.set('#audit-scan-beam', { y: 0, opacity: 0 })
      gsap.set('#audit-scan-beam-green', { y: 0, opacity: 0 })

      // CAMDS View B (AI Browser Assembly Tree) internals
      gsap.set('#camds-branch-1, #camds-branch-2, #camds-branch-3', { strokeDashoffset: 80, opacity: 0 })
      gsap.set('#camds-node-1, #camds-node-2, #camds-node-3', { opacity: 0.3, x: -8 })
      gsap.set('#camds-chk-1, #camds-chk-2, #camds-chk-3', { scale: 0.4, opacity: 0, transformOrigin: 'center center' })
      gsap.set('#camds-submit-bg', { fill: '#0F172A' })
      gsap.set('#camds-submit-txt', { opacity: 1 })
      gsap.set('#camds-submit-ok', { opacity: 0 })
      gsap.set('#camds-ripple', { scale: 0.2, opacity: 0, transformOrigin: 'center center' })
      gsap.set('#camds-cursor', { x: 74, y: 80, opacity: 0 })

      if (reduced) {
        setActivePhase(4)
        setLedgerMode('allgreen')
        setSubmitMode('submitted2')
        setCamdsBadge('sent')
        setAuditVerdicts(['approved', 'fixed', 'fixed'])
        setCicesSent(true)
        setTypedWeight(sample.weightText)
        setTypedCarbon(sample.carbonText)
        gsap.set('#bom-hl-1, #bom-hl-2, #bom-hl-3, #mat-hl-1, #mat-hl-2, #mat-hl-3', { opacity: 1, scaleX: 1 })
        gsap.set('#lg-row-1, #lg-row-2, #lg-row-3', { y: 0, opacity: 1 })
        gsap.set('#cices-bar-1, #cices-bar-2, #cices-bar-3', { scaleX: 1 })
        gsap.set('#cices-submit-bg, #camds-submit-bg', { fill: '#059669' })
        gsap.set('#cices-submit-txt, #camds-submit-txt', { opacity: 0 })
        gsap.set('#cices-submit-ok, #camds-submit-ok', { opacity: 1 })
        gsap.set('#sub-pill-1, #sub-pill-2, #sub-pill-3', { scale: 1, opacity: 1 })
        gsap.set('#camds-view-audit', { opacity: 0 })
        gsap.set('#camds-view-build', { opacity: 1, y: 0 })
        gsap.set('#camds-branch-1, #camds-branch-2, #camds-branch-3', { strokeDashoffset: 0, opacity: 1 })
        gsap.set('#camds-node-1, #camds-node-2, #camds-node-3', { opacity: 1, x: 0 })
        gsap.set('#camds-chk-1, #camds-chk-2, #camds-chk-3', { scale: 1, opacity: 1 })
        return
      }

      const weightObj = { len: 0 }
      const carbonObj = { len: 0 }
      const orbInObj = { p: 0 }
      const orbCicesObj = { p: 0 }
      const orbIssueObj = { p: 0 }
      const orbFeedbackObj = { p: 0 }
      const orbSubmitObj = { p: 0 }
      const orbResubmitObj = { p: 0 }
      const orbRejectObj = { p: 0 }
      const orbConfirmObj = { p: 0 }
      const orbBuildObj = { p: 0 }

      const updateOrbIn = attachPathMotion('#comp-trail-in', '#comp-orb-in', orbInObj)
      const updateOrbCices = attachPathMotion('#comp-trail-cices', '#comp-orb-cices', orbCicesObj)
      const updateOrbIssue = attachPathMotion('#comp-trail-issue', '#comp-orb-issue', orbIssueObj)
      const updateOrbFeedback = attachPathMotion('#comp-trail-feedback', '#comp-orb-feedback', orbFeedbackObj)
      const updateOrbSubmit = attachPathMotion('#comp-trail-submit', '#comp-orb-submit', orbSubmitObj)
      const updateOrbResubmit = attachPathMotion('#comp-trail-resubmit', '#comp-orb-resubmit', orbResubmitObj)
      const updateOrbReject = attachPathMotion('#comp-trail-reject', '#comp-orb-reject', orbRejectObj)
      const updateOrbConfirm = attachPathMotion('#comp-trail-confirm', '#comp-orb-confirm', orbConfirmObj)
      const updateOrbBuild = attachPathMotion('#comp-trail-build', '#comp-orb-build', orbBuildObj)

      const tl = gsap.timeline({
        paused: pausedRef.current,
        onComplete: () => {
          setCycleCount((c) => c + 1)
        },
      })

      // =====================================================
      // REGULAR EQUAL-TEMPO 5-BEAT CADENCE (5 × 3.60s = 18.00s, Unhurried & Smooth!)
      // =====================================================
      tl.call(() => setActivePhase(0), [], 0.0)
        .call(() => setActivePhase(1), [], 3.6)
        .call(() => setActivePhase(2), [], 7.2)
        .call(() => setActivePhase(3), [], 10.8)
        .call(() => setActivePhase(4), [], 14.4)

      // =====================================================
      // BEAT 1 (0.00s – 3.60s): 01 BOM + 材料清单扫描提取 → 建立零件信息台账
      // =====================================================
      if (hasPrevious) {
        // Silky exhale of previous cycle's CAMDS glow into calm standby
        tl.to('#comp-camds-glow', { opacity: 0, duration: 0.95, ease: 'power2.inOut' }, 0.06)
      }

      tl.to('#comp-in-glow', { opacity: 0.95, duration: 0.46, ease: 'sine.inOut' }, 0.16)
        .to('#comp-in-glow', { opacity: 0.45, duration: 0.6, yoyo: true, repeat: 1, ease: 'sine.inOut' }, 0.7)
        .to('#comp-in-glow', { opacity: 0, duration: 0.58, ease: 'sine.inOut' }, 2.0)

        .to('#bom-scan-bar', { opacity: 0.9, duration: 0.18 }, 0.28)
        .to('#bom-scan-bar', { y: 74, duration: 0.95, ease: 'power2.inOut' }, 0.3)
        .to('#bom-scan-bar', { opacity: 0, duration: 0.22 }, 1.2)

        .to('#mat-scan-bar', { opacity: 0.9, duration: 0.18 }, 0.44)
        .to('#mat-scan-bar', { y: 74, duration: 0.95, ease: 'power2.inOut' }, 0.46)
        .to('#mat-scan-bar', { opacity: 0, duration: 0.22 }, 1.36)

        .to(['#bom-hl-1', '#bom-hl-2', '#bom-hl-3'], {
          opacity: 1,
          scaleX: 1,
          duration: 0.28,
          stagger: 0.22,
          ease: 'power2.out',
        }, 0.4)
        .to(['#mat-hl-1', '#mat-hl-2', '#mat-hl-3'], {
          opacity: 1,
          scaleX: 1,
          duration: 0.28,
          stagger: 0.22,
          ease: 'power2.out',
        }, 0.56)

        // Pulse into 零件信息台账
        .to('#comp-trail-in', { opacity: 1, strokeDashoffset: 0, duration: 0.56, ease: 'power2.inOut' }, 1.54)
        .to('#comp-orb-in', { opacity: 1, scale: 1, duration: 0.14 }, 1.56)
        .to(orbInObj, { p: 1, duration: 0.56, ease: 'power2.inOut', onUpdate: updateOrbIn }, 1.56)
        .to('#comp-orb-in', { opacity: 0, scale: 0.5, duration: 0.14 }, 2.08)

        .call(() => setLedgerMode('loaded'), [], 2.02)
        .to('#comp-ledger-glow', { stroke: '#2563EB', opacity: 0.95, duration: 0.4, ease: 'sine.inOut' }, 2.0)
        .to(['#lg-row-1', '#lg-row-2', '#lg-row-3'], {
          y: 0,
          opacity: 1,
          duration: 0.42,
          stagger: 0.18,
          ease: 'power3.out',
        }, 2.04)
        .to('#comp-ledger-glow', { opacity: 0, duration: 0.68, ease: 'sine.inOut' }, 2.68)

      // =====================================================
      // BEAT 2 (3.60s – 7.20s): 02 CICES 碳排放快车道直填 → 发送客户 ✓
      // =====================================================
      tl.to('#comp-trail-cices', { opacity: 1, strokeDashoffset: 0, duration: 0.68, ease: 'power2.inOut' }, 3.62)
        .to('#comp-orb-cices', { opacity: 1, scale: 1, duration: 0.14 }, 3.64)
        .to(orbCicesObj, { p: 1, duration: 0.68, ease: 'power2.inOut', onUpdate: updateOrbCices }, 3.64)
        .to('#comp-orb-cices', { opacity: 0, scale: 0.5, duration: 0.14 }, 4.28)

        .to('#comp-cices-glow', { opacity: 0.95, duration: 0.38, ease: 'sine.inOut' }, 4.18)
        .to('#comp-cices-glow', { opacity: 0.45, duration: 0.58, ease: 'sine.inOut' }, 4.64)
        .to('#comp-cices-glow', { opacity: 1, duration: 0.36, ease: 'sine.inOut' }, 5.76)
        .to('#comp-cices-glow', { opacity: 0, duration: 0.72, ease: 'sine.inOut' }, 6.24)

        .to(['#cices-bar-1', '#cices-bar-2', '#cices-bar-3'], {
          scaleX: 1,
          duration: 0.62,
          stagger: 0.18,
          ease: 'power3.out',
        }, 4.32)

        .to('#cices-cursor', { opacity: 1, x: 318, y: 74, duration: 0.26, ease: 'power2.out' }, 4.3)
        .to('#cices-in-1', { stroke: '#2563EB', fill: '#FFFFFF', duration: 0.16 }, 4.56)
        .to('#cices-caret-1', { opacity: 1, duration: 0.06 }, 4.56)
        .to(
          weightObj,
          {
            len: sample.weightText.length,
            duration: 0.5,
            ease: 'none',
            onUpdate: () => setTypedWeight(sample.weightText.slice(0, Math.round(weightObj.len))),
          },
          4.58,
        )
        .to('#cices-caret-1', { opacity: 0, duration: 0.06 }, 5.09)

        .to('#cices-cursor', { x: 318, y: 120, duration: 0.2, ease: 'power2.inOut' }, 5.1)
        .to('#cices-in-2', { stroke: '#EA580C', fill: '#FFF7ED', duration: 0.16 }, 5.28)
        .to('#cices-caret-2', { opacity: 1, duration: 0.06 }, 5.28)
        .to(
          carbonObj,
          {
            len: sample.carbonText.length,
            duration: 0.4,
            ease: 'none',
            onUpdate: () => setTypedCarbon(sample.carbonText.slice(0, Math.round(carbonObj.len))),
          },
          5.3,
        )
        .to('#cices-caret-2', { opacity: 0, duration: 0.06 }, 5.71)

        .to('#cices-cursor', { x: 458, y: 170, duration: 0.24, ease: 'power2.inOut' }, 5.72)
        .to('#cices-ripple', { scale: 1.75, opacity: 0.72, duration: 0.26, ease: 'power2.out' }, 5.94)
        .to('#cices-ripple', { opacity: 0, duration: 0.22 }, 6.16)
        .to('#cices-submit-bg', { fill: '#059669', duration: 0.2 }, 5.96)
        .to('#cices-submit-txt', { opacity: 0, duration: 0.12 }, 5.94)
        .to('#cices-submit-ok', { opacity: 1, duration: 0.2 }, 6.02)
        .call(() => setCicesSent(true), [], 6.02)
        .to('#cices-cursor', { opacity: 0, duration: 0.26 }, 6.48)

      // =====================================================
      // BEAT 3 (7.20s – 10.80s): 03 下发需求 → 供应商CAMDS逐项平滑提交 → CAMDS 平台核验 → 回写台账
      // =====================================================
      // Step 3.1: 零件信息台账 —(蓝脉冲)→ 供应商CAMDS提交
      tl.to('#comp-trail-issue', { opacity: 1, strokeDashoffset: 0, duration: 0.44, ease: 'power2.inOut' }, 7.22)
        .to('#comp-orb-issue', { opacity: 1, scale: 1, duration: 0.12 }, 7.24)
        .to(orbIssueObj, { p: 1, duration: 0.44, ease: 'power2.inOut', onUpdate: updateOrbIssue }, 7.24)
        .to('#comp-orb-issue', { opacity: 0, scale: 0.5, duration: 0.12 }, 7.66)

        // Smooth soft-fade text glide + staggered pill wake-up (待提交 -> 已提交, unhurried ~0.78s!)
        .to('#comp-submit-glow', { stroke: '#2563EB', opacity: 0.92, duration: 0.36, ease: 'sine.inOut' }, 7.62)
        .to(['#sub-txt-1', '#sub-txt-2', '#sub-txt-3'], {
          opacity: 0,
          y: -4,
          duration: 0.18,
          stagger: 0.06,
          ease: 'power2.in',
        }, 7.58)
        .call(() => setSubmitMode('submitted1'), [], 7.78)
        .to(['#sub-pill-1', '#sub-pill-2', '#sub-pill-3'], {
          scale: 1,
          opacity: 1,
          duration: 0.36,
          stagger: 0.12,
          ease: 'power3.out',
        }, 7.78)
        .fromTo(
          ['#sub-txt-1', '#sub-txt-2', '#sub-txt-3'],
          { y: 6, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.32, stagger: 0.12, ease: 'power3.out' },
          7.8,
        )
        .to('#comp-submit-glow', { opacity: 0, duration: 0.48, ease: 'sine.inOut' }, 8.34)

        // Step 3.2: 供应商CAMDS提交 —(蓝脉冲)→ CAMDS 平台 (after clear breathing pause!)
        .to('#comp-trail-submit', { opacity: 1, strokeDashoffset: 0, duration: 0.44, ease: 'power2.inOut' }, 8.34)
        .to('#comp-orb-submit', { opacity: 1, scale: 1, duration: 0.12 }, 8.36)
        .to(orbSubmitObj, { p: 1, duration: 0.44, ease: 'power2.inOut', onUpdate: updateOrbSubmit }, 8.36)
        .to('#comp-orb-submit', { opacity: 0, scale: 0.5, duration: 0.12 }, 8.78)

        // Step 3.3: CAMDS 平台 (视图 A) 逐行扫描核验供应商数据 -> 发现 1 批准 + 2 异常!
        .call(() => setCamdsBadge('auditing1'), [], 8.74)
        .to('#comp-camds-glow', { stroke: '#2563EB', opacity: 0.92, duration: 0.3, ease: 'sine.inOut' }, 8.74)
        .to('#audit-scan-beam', { opacity: 0.95, duration: 0.14 }, 8.8)
        .to('#audit-scan-beam', { y: 96, duration: 0.92, ease: 'power1.inOut' }, 8.82)
        .to('#audit-scan-beam', { opacity: 0, duration: 0.18 }, 9.7)

        .call(() => setAuditVerdicts(['approved', 'pending', 'pending']), [], 9.02)
        .call(() => setAuditVerdicts(['approved', 'rejected', 'pending']), [], 9.34)
        .to('#comp-camds-glow', { stroke: '#D97706', opacity: 1, duration: 0.28, ease: 'sine.inOut' }, 9.36)
        .call(() => setAuditVerdicts(['approved', 'rejected', 'rejected']), [], 9.64)
        .call(() => setCamdsBadge('rejected'), [], 9.66)
        .to('#comp-camds-glow', { opacity: 0, duration: 0.5, ease: 'sine.inOut' }, 10.12)

        // Step 3.4: CAMDS 平台 —(底部大琥珀回流弧)→ 零件信息台账
        .to('#comp-trail-reject', { opacity: 1, strokeDashoffset: 0, duration: 0.86, ease: 'power2.inOut' }, 9.76)
        .to('#comp-orb-reject', { opacity: 1, scale: 1, duration: 0.12 }, 9.78)
        .to(orbRejectObj, { p: 1, duration: 0.86, ease: 'power2.inOut', onUpdate: updateOrbReject }, 9.78)
        .to('#comp-orb-reject', { opacity: 0, scale: 0.5, duration: 0.12 }, 10.62)

        .call(() => setLedgerMode('rejected'), [], 10.56)
        .to('#comp-ledger-glow', { stroke: '#D97706', opacity: 0.95, duration: 0.28, ease: 'sine.inOut' }, 10.56)
        .to('#comp-ledger-glow', { opacity: 0, duration: 0.44, ease: 'sine.inOut' }, 10.92)

      // =====================================================
      // BEAT 4 (10.80s – 14.40s): 04 台账反馈供应商 → 从容修改(停留可见) → 平滑重提 → 二审全绿 → 回写台账
      // =====================================================
      // Step 4.1: 零件信息台账 —(琥珀反馈脉冲)→ 供应商CAMDS提交
      tl.to('#comp-trail-issue', { opacity: 0, duration: 0.26 }, 10.82)
        .to('#comp-trail-feedback', { opacity: 1, strokeDashoffset: 0, duration: 0.44, ease: 'power2.inOut' }, 10.86)
        .to('#comp-orb-feedback', { opacity: 1, scale: 1, duration: 0.12 }, 10.88)
        .to(orbFeedbackObj, { p: 1, duration: 0.44, ease: 'power2.inOut', onUpdate: updateOrbFeedback }, 10.88)
        .to('#comp-orb-feedback', { opacity: 0, scale: 0.5, duration: 0.12 }, 11.3)

        // Smooth glide into "已通过 / 修改中" (holds clearly for ~0.95s so user can comfortably read!)
        .to('#comp-submit-glow', { stroke: '#D97706', opacity: 0.92, duration: 0.34, ease: 'sine.inOut' }, 11.24)
        .to(['#sub-txt-1', '#sub-txt-2', '#sub-txt-3'], {
          opacity: 0,
          y: -4,
          duration: 0.18,
          stagger: 0.06,
          ease: 'power2.in',
        }, 11.18)
        .call(() => setSubmitMode('revising'), [], 11.38)
        .fromTo(
          ['#sub-txt-1', '#sub-txt-2', '#sub-txt-3'],
          { y: 6, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.32, stagger: 0.12, ease: 'power3.out' },
          11.4,
        )
        .to('#comp-submit-glow', { opacity: 0.5, duration: 0.4, ease: 'sine.inOut' }, 11.68)

        // Smooth glide from "修改中" -> "已重提" on pills 2 & 3 only (pill 1 stays calm green!)
        .to(['#sub-txt-2', '#sub-txt-3'], {
          opacity: 0,
          y: -4,
          duration: 0.18,
          stagger: 0.08,
          ease: 'power2.in',
        }, 12.14)
        .call(() => setSubmitMode('submitted2'), [], 12.34)
        .fromTo(
          ['#sub-txt-2', '#sub-txt-3'],
          { y: 6, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.32, stagger: 0.12, ease: 'power3.out' },
          12.36,
        )
        .to('#comp-submit-glow', { stroke: '#2563EB', opacity: 0.92, duration: 0.32, ease: 'sine.inOut' }, 12.34)
        .to('#comp-submit-glow', { opacity: 0, duration: 0.44, ease: 'sine.inOut' }, 12.78)

        // Step 4.2: 供应商CAMDS提交 —(重提脉冲)→ CAMDS 平台 (二审复核!)
        .to('#comp-trail-submit', { opacity: 0, duration: 0.26 }, 12.48)
        .to('#comp-trail-resubmit', { opacity: 1, strokeDashoffset: 0, duration: 0.44, ease: 'power2.inOut' }, 12.68)
        .to('#comp-orb-resubmit', { opacity: 1, scale: 1, duration: 0.12 }, 12.7)
        .to(orbResubmitObj, { p: 1, duration: 0.44, ease: 'power2.inOut', onUpdate: updateOrbResubmit }, 12.7)
        .to('#comp-orb-resubmit', { opacity: 0, scale: 0.5, duration: 0.12 }, 13.12)

        // Step 4.3: CAMDS 平台 (视图 A) 二次审核全线通过 ✓
        .call(() => setCamdsBadge('auditing2'), [], 13.08)
        .to('#comp-trail-reject', { opacity: 0, duration: 0.32 }, 13.08)
        .to('#comp-camds-glow', { stroke: '#059669', opacity: 0.95, duration: 0.3, ease: 'sine.inOut' }, 13.08)
        .to('#audit-scan-beam-green', { opacity: 0.95, duration: 0.14 }, 13.14)
        .to('#audit-scan-beam-green', { y: 96, duration: 0.62, ease: 'power1.inOut' }, 13.16)
        .to('#audit-scan-beam-green', { opacity: 0, duration: 0.16 }, 13.74)

        .call(() => setAuditVerdicts(['approved', 'fixed', 'rejected']), [], 13.38)
        .call(() => setAuditVerdicts(['approved', 'fixed', 'fixed']), [], 13.62)
        .call(() => setCamdsBadge('allpassed'), [], 13.64)
        .to('#comp-camds-glow', { opacity: 0, duration: 0.44, ease: 'sine.inOut' }, 13.94)

        // Step 4.4: CAMDS 平台 —(底部翠绿回流弧)→ 零件信息台账 (全通过回写，台账齐全 100%!)
        .to('#comp-trail-confirm', { opacity: 1, strokeDashoffset: 0, duration: 0.68, ease: 'power2.inOut' }, 13.66)
        .to('#comp-orb-confirm', { opacity: 1, scale: 1, duration: 0.1 }, 13.68)
        .to(orbConfirmObj, { p: 1, duration: 0.68, ease: 'power2.inOut', onUpdate: updateOrbConfirm }, 13.68)
        .to('#comp-orb-confirm', { opacity: 0, scale: 0.5, duration: 0.1 }, 14.34)

        .call(() => setLedgerMode('allgreen'), [], 14.3)
        .to('#comp-ledger-glow', { stroke: '#059669', opacity: 1, duration: 0.28, ease: 'sine.inOut' }, 14.3)
        .to('#comp-ledger-glow', { opacity: 0, duration: 0.48, ease: 'sine.inOut' }, 14.66)

      // =====================================================
      // BEAT 5 (14.40s – 18.00s): 05 台账发令(沿底部同轨左→右) → CAMDS 切换搭建视图 → 发送客户 + 丝滑收尾
      // =====================================================
      // Step 5.1: 零件信息台账 —(沿底部双向弧线 左→右 发令)→ CAMDS 平台!
      tl.to('#comp-trail-confirm', { opacity: 0, duration: 0.22, ease: 'power2.inOut' }, 14.38)
        .to('#comp-trail-build', { opacity: 1, strokeDashoffset: 0, duration: 0.72, ease: 'power2.inOut' }, 14.48)
        .to('#comp-orb-build', { opacity: 1, scale: 1, duration: 0.12 }, 14.5)
        .to(orbBuildObj, { p: 1, duration: 0.72, ease: 'power2.inOut', onUpdate: updateOrbBuild }, 14.5)
        .to('#comp-orb-build', { opacity: 0, scale: 0.5, duration: 0.12 }, 15.18)

        // Step 5.2: CAMDS 平台丝滑由 视图 A (核验清单) 切换为 视图 B (AI 自动搭建总成树)!
        .call(() => setCamdsBadge('building'), [], 15.04)
        .to('#comp-camds-glow', { stroke: '#059669', opacity: 0.92, duration: 0.36, ease: 'sine.inOut' }, 15.02)
        .to('#comp-camds-glow', { opacity: 0.52, duration: 0.5, ease: 'sine.inOut' }, 15.46)
        .to('#comp-camds-glow', { opacity: 1, duration: 0.32, ease: 'sine.inOut' }, 16.34)

        .to('#camds-view-audit', { opacity: 0, y: -6, duration: 0.28, ease: 'power2.in' }, 15.0)
        .to('#camds-view-build', { opacity: 1, y: 0, duration: 0.34, ease: 'power2.out' }, 15.2)

        // Step 5.3: AI 光标逐级挂载 3 个子零件 MDS 并点击提交客户 ✓
        .to('#camds-cursor', { opacity: 1, x: 86, y: 108, duration: 0.22, ease: 'power2.out' }, 15.28)
        .to('#camds-branch-1', { opacity: 1, strokeDashoffset: 0, duration: 0.22, ease: 'power2.out' }, 15.46)
        .to('#camds-node-1', { opacity: 1, x: 0, duration: 0.24, ease: 'power2.out' }, 15.49)
        .to('#camds-chk-1', { scale: 1, opacity: 1, duration: 0.2, ease: 'back.out(2)' }, 15.58)

        .to('#camds-cursor', { x: 106, y: 139, duration: 0.2, ease: 'power2.inOut' }, 15.7)
        .to('#camds-branch-2', { opacity: 1, strokeDashoffset: 0, duration: 0.22, ease: 'power2.out' }, 15.86)
        .to('#camds-node-2', { opacity: 1, x: 0, duration: 0.24, ease: 'power2.out' }, 15.89)
        .to('#camds-chk-2', { scale: 1, opacity: 1, duration: 0.2, ease: 'back.out(2)' }, 15.98)

        .to('#camds-cursor', { x: 126, y: 170, duration: 0.2, ease: 'power2.inOut' }, 16.1)
        .to('#camds-branch-3', { opacity: 1, strokeDashoffset: 0, duration: 0.22, ease: 'power2.out' }, 16.26)
        .to('#camds-node-3', { opacity: 1, x: 0, duration: 0.24, ease: 'power2.out' }, 16.29)
        .to('#camds-chk-3', { scale: 1, opacity: 1, duration: 0.2, ease: 'back.out(2)' }, 16.38)

        .to('#camds-cursor', { x: 299, y: 164, duration: 0.22, ease: 'power2.inOut' }, 16.46)
        .to('#camds-ripple', { scale: 1.75, opacity: 0.72, duration: 0.24, ease: 'power2.out' }, 16.66)
        .to('#camds-ripple', { opacity: 0, duration: 0.2 }, 16.86)
        .to('#camds-submit-bg', { fill: '#059669', duration: 0.18 }, 16.68)
        .to('#camds-submit-txt', { opacity: 0, duration: 0.1 }, 16.66)
        .to('#camds-submit-ok', { opacity: 1, duration: 0.18 }, 16.72)
        .call(() => setCamdsBadge('sent'), [], 16.72)

        // Step 5.4: Silky seamless settle (17.28s -> 17.96s) — pixel-exact match to next cycle 0.00s!
        .to(
          [
            '#comp-trail-in',
            '#comp-trail-cices',
            '#comp-trail-feedback',
            '#comp-trail-resubmit',
            '#comp-trail-confirm',
            '#comp-trail-build',
            '#camds-cursor',
          ],
          { opacity: 0, duration: 0.56, ease: 'power2.inOut' },
          17.28,
        )
        .to(['#bom-hl-1', '#bom-hl-2', '#bom-hl-3', '#mat-hl-1', '#mat-hl-2', '#mat-hl-3'], {
          opacity: 0,
          duration: 0.48,
          ease: 'power2.inOut',
        }, 17.28)
        .to(['#cices-bar-1', '#cices-bar-2', '#cices-bar-3'], {
          scaleX: 0,
          duration: 0.54,
          ease: 'power2.inOut',
        }, 17.28)
        .to('#cices-form-vals', { opacity: 0, duration: 0.44, ease: 'power2.inOut' }, 17.28)
        .to('#cices-in-1, #cices-in-2', { stroke: '#E2E8F0', fill: '#F8FAFC', duration: 0.48, ease: 'power2.inOut' }, 17.3)
        .to('#cices-submit-bg', { fill: '#0F172A', duration: 0.48, ease: 'power2.inOut' }, 17.32)
        .to('#cices-submit-ok', { opacity: 0, duration: 0.24 }, 17.3)
        .to('#cices-submit-txt', { opacity: 1, duration: 0.34 }, 17.46)
        .to(['#lg-row-1', '#lg-row-2', '#lg-row-3'], {
          y: 10,
          opacity: 0.25,
          duration: 0.54,
          stagger: 0.05,
          ease: 'power2.inOut',
        }, 17.32)
        .to(['#sub-pill-1', '#sub-pill-2', '#sub-pill-3'], {
          scale: 0.96,
          opacity: 0.52,
          duration: 0.52,
          stagger: 0.05,
          ease: 'power2.inOut',
        }, 17.32)
        .to(['#sub-txt-1', '#sub-txt-2', '#sub-txt-3'], {
          opacity: 0,
          y: -3,
          duration: 0.24,
          ease: 'power2.inOut',
        }, 17.4)
        .to('#camds-view-build', { opacity: 0, y: 8, duration: 0.38, ease: 'power2.inOut' }, 17.34)
        .call(() => {
          setAuditVerdicts(['pending', 'pending', 'pending'])
          setCamdsBadge('idle')
          setCicesSent(false)
          setSubmitMode('idle')
          setLedgerMode('idle')
        }, [], 17.66)
        .to(['#sub-txt-1', '#sub-txt-2', '#sub-txt-3'], {
          opacity: 1,
          y: 0,
          duration: 0.26,
          ease: 'power2.out',
        }, 17.68)
        .to('#camds-view-audit', { opacity: 1, y: 0, duration: 0.28, ease: 'power2.out' }, 17.68)
        .to('#comp-camds-glow', { opacity: 0.68, duration: 0.5, ease: 'power2.inOut' }, 17.44)
        .to({}, { duration: 0.02 }, 17.98)

      tlRef.current = tl
    }, root)

    return () => {
      tlRef.current?.kill()
      ctx.revert()
    }
  }, [cycleCount, hasPrevious, sample])

  const ledgerBadge =
    ledgerMode === 'allgreen'
      ? { text: '齐全 100%', bg: '#E6F7F0', fg: '#059669' }
      : ledgerMode === 'rejected'
        ? { text: '2 项待改', bg: '#FEF3C7', fg: '#D97706' }
        : ledgerMode === 'loaded'
          ? { text: '已入账', bg: '#EAF1FE', fg: '#2563EB' }
          : { text: '同步中', bg: '#EEF2F7', fg: '#64748B' }

  const camdsBadgeStyle =
    camdsBadge === 'sent'
      ? { text: '已发客户 ✓', bg: '#E6F7F0', fg: '#059669' }
      : camdsBadge === 'building'
        ? { text: 'AI 搭建中', bg: '#E6F7F0', fg: '#059669' }
        : camdsBadge === 'allpassed'
          ? { text: '全部通过 ✓', bg: '#E6F7F0', fg: '#059669' }
          : camdsBadge === 'auditing2'
            ? { text: '二次复核中', bg: '#EAF1FE', fg: '#2563EB' }
            : camdsBadge === 'rejected'
              ? { text: '2 项打回 ↩', bg: '#FEF3C7', fg: '#D97706' }
              : camdsBadge === 'auditing1'
                ? { text: '系统核验中', bg: '#EAF1FE', fg: '#2563EB' }
                : { text: '待核验', bg: '#EEF2F7', fg: '#64748B' }

  const getRowPill = (idx: 0 | 1 | 2) => {
    if (ledgerMode === 'idle') return { text: '待同步', bg: '#EEF2F7', fg: '#94A3B8', rowFill: '#F8FAFC', rowStroke: 'none' }
    if (ledgerMode === 'loaded') return { text: '已入账', bg: '#EAF1FE', fg: '#2563EB', rowFill: '#F8FAFC', rowStroke: 'none' }
    if (ledgerMode === 'rejected') {
      if (idx === 0) return { text: '✓ 批准', bg: '#E6F7F0', fg: '#059669', rowFill: '#F8FAFC', rowStroke: 'none' }
      if (idx === 1) return { text: `↩ ${sample.issue2}`, bg: '#FEF3C7', fg: '#D97706', rowFill: '#FFFBEB', rowStroke: '#FDE68A' }
      return { text: `↩ ${sample.issue3}`, bg: '#FFEDD5', fg: '#EA580C', rowFill: '#FFF7ED', rowStroke: '#FED7AA' }
    }
    if (idx === 0) return { text: '✓ 批准', bg: '#E6F7F0', fg: '#059669', rowFill: '#F8FAFC', rowStroke: 'none' }
    if (idx === 1) return { text: '✓ 通过', bg: '#E6F7F0', fg: '#059669', rowFill: '#F8FAFC', rowStroke: 'none' }
    return { text: '✓ 齐全', bg: '#E6F7F0', fg: '#059669', rowFill: '#F8FAFC', rowStroke: 'none' }
  }

  const getSubmitPill = (idx: 0 | 1 | 2) => {
    const short = sample.parts[idx].shortName
    if (submitMode === 'idle') {
      return { text: `${short} · 待提交`, fill: '#F8FAFC', stroke: '#E2E8F0', fg: '#94A3B8' }
    }
    if (submitMode === 'submitted1') {
      return { text: `${short} · 已提交`, fill: '#EAF1FE', stroke: '#BFDBFE', fg: '#2563EB' }
    }
    if (submitMode === 'revising') {
      if (idx === 0) return { text: `${short} · 已通过`, fill: '#ECFDF5', stroke: '#A7F3D0', fg: '#059669' }
      return { text: `${short} · 修改中`, fill: '#FFFBEB', stroke: '#FDE68A', fg: '#D97706' }
    }
    // submitted2
    if (idx === 0) return { text: `${short} · 已通过`, fill: '#ECFDF5', stroke: '#A7F3D0', fg: '#059669' }
    return { text: `${short} · 已重提`, fill: '#EAF1FE', stroke: '#93C5FD', fg: '#2563EB' }
  }

  const getAuditRowStyle = (idx: 0 | 1 | 2) => {
    const v = auditVerdicts[idx]
    if (v === 'pending') return { label: '待核验', pillBg: '#EEF2F7', pillFg: '#94A3B8', rowFill: '#FFFFFF', rowStroke: '#EEF2F7' }
    if (v === 'approved') return { label: '✓ 批准', pillBg: '#E6F7F0', pillFg: '#059669', rowFill: '#FFFFFF', rowStroke: '#A7F3D0' }
    if (v === 'rejected') {
      const issue = idx === 1 ? sample.issue2 : sample.issue3
      return idx === 1
        ? { label: `↩ ${issue}`, pillBg: '#FEF3C7', pillFg: '#D97706', rowFill: '#FFFBEB', rowStroke: '#FDE68A' }
        : { label: `↩ ${issue}`, pillBg: '#FFEDD5', pillFg: '#EA580C', rowFill: '#FFF7ED', rowStroke: '#FED7AA' }
    }
    return {
      label: idx === 1 ? '✓ 已补正' : '✓ 已补齐',
      pillBg: '#E6F7F0',
      pillFg: '#059669',
      rowFill: '#FFFFFF',
      rowStroke: '#A7F3D0',
    }
  }

  return (
    <div ref={rootRef}>
      <div className="motion-svg-scroll">
        <svg
          ref={svgRef}
          className="motion-svg"
          viewBox="0 0 1160 548"
          fill="none"
          role="img"
          aria-label="两份网页的批量填报自动化工作流：BOM 与材料清单入账零件信息台账，直通 CICES 碳排放自动填报发客户；同时下发至供应商CAMDS提交并送入 CAMDS 平台对照台账核验，异常回写台账反馈修改重提，全部通过后由台账发令切换 CAMDS 搭建界面自动装配并发送客户"
        >
          <defs>
            <linearGradient id="compScanBlue" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#2563EB" stopOpacity="0" />
              <stop offset="50%" stopColor="#2563EB" stopOpacity="0.24" />
              <stop offset="100%" stopColor="#2563EB" stopOpacity="0" />
            </linearGradient>
            <linearGradient id="compScanGreen" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#059669" stopOpacity="0" />
              <stop offset="50%" stopColor="#059669" stopOpacity="0.24" />
              <stop offset="100%" stopColor="#059669" stopOpacity="0" />
            </linearGradient>
          </defs>

          {/* =========================================================
              BASE CONDUITS & ACTIVE FLOW TRAILS (ZERO ARROWHEADS, ALL FLUSH WITH CARD EDGES!)
             ========================================================= */}
          {/* 1. Input -> 零件信息台账 */}
          <path d="M 206 262 L 244 262" stroke="#CBD5E1" strokeWidth="3.4" strokeLinecap="butt" />
          <path id="comp-trail-in" d="M 206 262 L 244 262" stroke="#2563EB" strokeWidth="3.8" strokeLinecap="butt" strokeDasharray="60" />

          {/* 2. Top Fast Track: 零件信息台账 -> CICES 碳排放 */}
          <path d="M 466 126 L 592 126" stroke="#CBD5E1" strokeWidth="3.4" strokeLinecap="butt" />
          <path id="comp-trail-cices" d="M 466 126 L 592 126" stroke="#EA580C" strokeWidth="3.8" strokeLinecap="butt" strokeDasharray="160" />

          {/* 3. 零件信息台账 -> 供应商CAMDS提交 (Demand Issue Blue / Reject Feedback Amber) */}
          <path d="M 466 373 L 516 373" stroke="#CBD5E1" strokeWidth="3.4" strokeLinecap="butt" />
          <path id="comp-trail-issue" d="M 466 373 L 516 373" stroke="#2563EB" strokeWidth="3.8" strokeLinecap="butt" strokeDasharray="80" />
          <path id="comp-trail-feedback" d="M 466 373 L 516 373" stroke="#D97706" strokeWidth="3.8" strokeLinecap="butt" strokeDasharray="80" />

          {/* 4. 供应商CAMDS提交 -> CAMDS 平台 (Initial Submit / Corrected Resubmit) */}
          <path d="M 692 373 L 754 373" stroke="#CBD5E1" strokeWidth="3.4" strokeLinecap="butt" />
          <path id="comp-trail-submit" d="M 692 373 L 754 373" stroke="#2563EB" strokeWidth="3.8" strokeLinecap="butt" strokeDasharray="90" />
          <path id="comp-trail-resubmit" d="M 692 373 L 754 373" stroke="#059669" strokeWidth="3.8" strokeLinecap="butt" strokeDasharray="90" />

          {/* 5. Single Bidirectional Sweeping Bottom Bus: CAMDS 平台 <-> 零件信息台账
                 Right->Left: Reject (Amber) & All-Pass Confirm (Emerald)
                 Left->Right: Build Trigger Command from Ledger -> CAMDS (Emerald) */}
          <path d="M 860 482 C 860 534, 355 534, 355 452" stroke="#CBD5E1" strokeWidth="3" strokeDasharray="6 6" strokeLinecap="butt" />
          <path id="comp-trail-reject" d="M 860 482 C 860 534, 355 534, 355 452" stroke="#D97706" strokeWidth="3.6" strokeDasharray="700" strokeLinecap="butt" />
          <path id="comp-trail-confirm" d="M 860 482 C 860 534, 355 534, 355 452" stroke="#059669" strokeWidth="3.6" strokeDasharray="700" strokeLinecap="butt" />
          <path id="comp-trail-build" d="M 355 452 C 355 534, 860 534, 860 482" stroke="#059669" strokeWidth="3.8" strokeDasharray="700" strokeLinecap="butt" />

          {/* =========================================================
              FAR LEFT: DUAL MINIATURE SPREADSHEETS (BOM + 材料清单)
             ========================================================= */}
          <rect x="20" y="92" width="186" height="340" rx="22" fill="#E3ECF8" />

          {/* Sheet 1: BOM */}
          <g transform="translate(38, 112)">
            <rect x="0" y="0" width="150" height="138" rx="15" fill="#FFFFFF" />
            <rect x="12" y="13" width="46" height="20" rx="10" fill="#2563EB" />
            <text x="35" y="26.5" textAnchor="middle" fontFamily="JetBrains Mono, monospace" fontSize="9.5" fontWeight="700" fill="#FFFFFF">
              BOM
            </text>
            <rect x="66" y="20" width="68" height="6" rx="3" fill="#E2E8F0" />

            <rect x="12" y="44" width="126" height="11" rx="4" fill="#EEF2F7" />
            <rect x="12" y="62" width="58" height="13" rx="4" fill="#F8FAFC" />
            <rect id="bom-hl-1" x="12" y="62" width="58" height="13" rx="4" fill="#DBEAFE" stroke="#2563EB" strokeWidth="1" />
            <rect x="76" y="62" width="62" height="13" rx="4" fill="#F1F5F9" />

            <rect x="12" y="82" width="58" height="13" rx="4" fill="#F8FAFC" />
            <rect id="bom-hl-2" x="12" y="82" width="58" height="13" rx="4" fill="#FFEDD5" stroke="#EA580C" strokeWidth="1" />
            <rect x="76" y="82" width="62" height="13" rx="4" fill="#F1F5F9" />

            <rect x="12" y="102" width="58" height="13" rx="4" fill="#F8FAFC" />
            <rect id="bom-hl-3" x="12" y="102" width="58" height="13" rx="4" fill="#D1FAE5" stroke="#059669" strokeWidth="1" />
            <rect x="76" y="102" width="62" height="13" rx="4" fill="#F1F5F9" />

            <rect x="12" y="122" width="84" height="6" rx="3" fill="#E2E8F0" />

            <g id="bom-scan-bar">
              <rect x="8" y="42" width="134" height="18" rx="6" fill="url(#compScanBlue)" />
              <line x1="12" y1="51" x2="138" y2="51" stroke="#2563EB" strokeWidth="2" strokeLinecap="round" />
            </g>
          </g>

          {/* Sheet 2: 材料清单 */}
          <g transform="translate(38, 272)">
            <rect x="0" y="0" width="150" height="138" rx="15" fill="#FFFFFF" />
            <rect x="12" y="13" width="60" height="20" rx="10" fill="#059669" />
            <text x="42" y="26.5" textAnchor="middle" fontFamily="Inter, Noto Sans SC, sans-serif" fontSize="9.5" fontWeight="700" fill="#FFFFFF">
              材料清单
            </text>
            <rect x="80" y="20" width="54" height="6" rx="3" fill="#E2E8F0" />

            <rect x="12" y="44" width="126" height="11" rx="4" fill="#EEF2F7" />
            <rect x="12" y="62" width="56" height="13" rx="4" fill="#F1F5F9" />
            <rect x="74" y="62" width="64" height="13" rx="4" fill="#F8FAFC" />
            <rect id="mat-hl-1" x="74" y="62" width="64" height="13" rx="4" fill="#DBEAFE" stroke="#2563EB" strokeWidth="1" />

            <rect x="12" y="82" width="56" height="13" rx="4" fill="#F1F5F9" />
            <rect x="74" y="82" width="64" height="13" rx="4" fill="#F8FAFC" />
            <rect id="mat-hl-2" x="74" y="82" width="64" height="13" rx="4" fill="#FFEDD5" stroke="#EA580C" strokeWidth="1" />

            <rect x="12" y="102" width="56" height="13" rx="4" fill="#F1F5F9" />
            <rect x="74" y="102" width="64" height="13" rx="4" fill="#F8FAFC" />
            <rect id="mat-hl-3" x="74" y="102" width="64" height="13" rx="4" fill="#D1FAE5" stroke="#059669" strokeWidth="1" />

            <rect x="12" y="122" width="76" height="6" rx="3" fill="#E2E8F0" />

            <g id="mat-scan-bar">
              <rect x="8" y="42" width="134" height="18" rx="6" fill="url(#compScanGreen)" />
              <line x1="12" y1="51" x2="138" y2="51" stroke="#059669" strokeWidth="2" strokeLinecap="round" />
            </g>
          </g>

          {/* Inset Flush Border Glow (drawn ON TOP of mat edge so conduits NEVER cross inside!) */}
          <rect id="comp-in-glow" x="21.4" y="93.4" width="183.2" height="337.2" rx="20.6" fill="none" stroke="#2563EB" strokeWidth="2.8" />

          {/* =========================================================
              MID-LEFT: 零件信息台账 (Real-Time Central Status Spine)
             ========================================================= */}
          <g transform="translate(244, 58)">
            <rect x="0" y="0" width="222" height="394" rx="20" fill="#FFFFFF" />

            <rect x="16" y="16" width="26" height="26" rx="8.5" fill="#0F172A" />
            <rect x="22.5" y="22.5" width="13" height="2.8" rx="1.4" fill="#60A5FA" />
            <rect x="22.5" y="27.5" width="9" height="2.8" rx="1.4" fill="#FB923C" />
            <rect x="22.5" y="32.5" width="13" height="2.8" rx="1.4" fill="#34D399" />

            <text x="49" y="33.5" fontFamily="Inter, Noto Sans SC, sans-serif" fontSize="13.2" fontWeight="800" fill="#0F172A">
              零件信息台账
            </text>

            <rect x="142" y="17" width="64" height="24" rx="12" fill={ledgerBadge.bg} />
            <text x="174" y="32.5" textAnchor="middle" fontFamily="Inter, Noto Sans SC, sans-serif" fontSize="9.5" fontWeight="700" fill={ledgerBadge.fg}>
              {ledgerBadge.text}
            </text>

            <text x="18" y="61" fontFamily="Inter, Noto Sans SC, sans-serif" fontSize="9.5" fontWeight="600" fill="#94A3B8">
              {sample.assembly}
            </text>

            {([0, 1, 2] as const).map((idx) => {
              const part = sample.parts[idx]
              const st = getRowPill(idx)
              const rowY = 76 + idx * 98
              return (
                <g key={part.code} transform={`translate(16, ${rowY})`}>
                  <g id={`lg-row-${idx + 1}`}>
                    <rect
                      x="0"
                      y="0"
                      width="190"
                      height="84"
                      rx="14"
                      fill={st.rowFill}
                      stroke={st.rowStroke}
                      strokeWidth={st.rowStroke === 'none' ? 0 : 1.3}
                    />
                    <circle cx="18" cy="26" r="4.8" fill={part.color} />
                    <text x="31" y="30" fontFamily="JetBrains Mono, monospace" fontSize="10.8" fontWeight="700" fill="#0F172A">
                      {part.code}
                    </text>
                    <rect x="118" y="14" width="60" height="23" rx="11.5" fill={st.bg} />
                    <text x="148" y="29" textAnchor="middle" fontFamily="Inter, Noto Sans SC, sans-serif" fontSize="9.8" fontWeight="700" fill={st.fg}>
                      {st.text}
                    </text>
                    <text x="18" y="54" fontFamily="Inter, Noto Sans SC, sans-serif" fontSize="10.5" fontWeight="600" fill="#64748B">
                      {part.name}
                    </text>
                    <rect x="18" y="64" width={idx === 0 ? 116 : idx === 1 ? 132 : 102} height="6" rx="3" fill={st.rowStroke === 'none' ? '#E2E8F0' : st.rowStroke} />
                  </g>
                </g>
              )
            })}

            {/* Inset Flush Breathing Border Glow */}
            <rect id="comp-ledger-glow" x="1.4" y="1.4" width="219.2" height="391.2" rx="18.6" fill="none" stroke="#2563EB" strokeWidth="2.8" />
          </g>

          {/* =========================================================
              TOP RIGHT: WEB PORTAL 1 — CICES 碳排放 (Fast Direct Track)
             ========================================================= */}
          <g transform="translate(592, 20)">
            <rect x="0" y="0" width="548" height="212" rx="19" fill="#FFFFFF" />

            <CicesLogo x={22} y={15.5} height={20.6} />
            <text x="89.5" y="33.5" fontFamily="Inter, Noto Sans SC, sans-serif" fontSize="14" fontWeight="800" fill="#0F172A">
              碳排放
            </text>
            <rect x="434" y="15" width="92" height="25" rx="12.5" fill={cicesSent ? '#E6F7F0' : '#EEF2F7'} />
            <text
              x="480"
              y="31"
              textAnchor="middle"
              fontFamily="Inter, Noto Sans SC, sans-serif"
              fontSize="10.2"
              fontWeight="700"
              fill={cicesSent ? '#059669' : '#64748B'}
            >
              {cicesSent ? '已发客户 ✓' : '待填报'}
            </text>

            {/* Left Visual Carbon Bars Panel */}
            <rect x="22" y="54" width="220" height="136" rx="15" fill="#F8FAFC" />
            <text x="36" y="76" fontFamily="Inter, Noto Sans SC, sans-serif" fontSize="9.5" fontWeight="700" fill="#64748B">
              材料碳排占比
            </text>

            <rect x="36" y="90" width="188" height="14" rx="7" fill="#DBEAFE" />
            <rect id="cices-bar-1" x="36" y="90" width={sample.bars[0]} height="14" rx="7" fill="#2563EB" />

            <rect x="36" y="116" width="188" height="14" rx="7" fill="#FFEDD5" />
            <rect id="cices-bar-2" x="36" y="116" width={sample.bars[1]} height="14" rx="7" fill="#EA580C" />

            <rect x="36" y="142" width="188" height="14" rx="7" fill="#D1FAE5" />
            <rect id="cices-bar-3" x="36" y="142" width={sample.bars[2]} height="14" rx="7" fill="#059669" />

            <text x="36" y="176" fontFamily="Inter, Noto Sans SC, sans-serif" fontSize="9" fontWeight="600" fill="#94A3B8">
              台账数据直填 · 零手工录表
            </text>

            {/* Right Clean Web Form Inputs + Auto Submit */}
            <text x="260" y="62" fontFamily="Inter, Noto Sans SC, sans-serif" fontSize="9.2" fontWeight="600" fill="#64748B">
              总成重量汇总
            </text>
            <rect id="cices-in-1" x="260" y="68" width="264" height="32" rx="10" fill="#F8FAFC" stroke="#E2E8F0" strokeWidth="1.5" />

            <text x="260" y="114" fontFamily="Inter, Noto Sans SC, sans-serif" fontSize="9.2" fontWeight="600" fill="#64748B">
              碳足迹核算值
            </text>
            <rect id="cices-in-2" x="260" y="120" width="264" height="32" rx="10" fill="#F8FAFC" stroke="#E2E8F0" strokeWidth="1.5" />

            <g id="cices-form-vals">
              <text x="272" y="88" fontFamily="JetBrains Mono, Noto Sans SC, sans-serif" fontSize="10.8" fontWeight="700" fill="#0F172A">
                {typedWeight}
              </text>
              <rect id="cices-caret-1" x={274 + approxTextWidth(typedWeight)} y="77" width="2" height="14" rx="1" fill="#2563EB" />

              <text x="272" y="140" fontFamily="JetBrains Mono, monospace" fontSize="11" fontWeight="700" fill="#EA580C">
                {typedCarbon}
              </text>
              <rect id="cices-caret-2" x={274 + approxTextWidth(typedCarbon, 6.7, 9)} y="129" width="2" height="14" rx="1" fill="#EA580C" />
            </g>

            <g transform="translate(392, 158)">
              <rect id="cices-submit-bg" x="0" y="0" width="132" height="36" rx="18" fill="#0F172A" />
              <text id="cices-submit-txt" x="66" y="22" textAnchor="middle" fontFamily="Inter, Noto Sans SC, sans-serif" fontSize="11.5" fontWeight="700" fill="#FFFFFF">
                自动提交
              </text>
              <text id="cices-submit-ok" x="66" y="22" textAnchor="middle" fontFamily="Inter, Noto Sans SC, sans-serif" fontSize="11.5" fontWeight="700" fill="#FFFFFF">
                已发客户 ✓
              </text>
            </g>
            <circle id="cices-ripple" cx="458" cy="176" r="16" fill="none" stroke="#059669" strokeWidth="2.8" />

            <g id="cices-cursor">
              <path d="M0 0 L0 18 L5 14 L9 22 L12 20.5 L8 12.5 L14 12.5 Z" fill="#0F172A" stroke="#FFFFFF" strokeWidth="1.5" strokeLinejoin="round" />
            </g>

            {/* Inset Flush Breathing Border Glow */}
            <rect id="comp-cices-glow" x="1.4" y="1.4" width="545.2" height="209.2" rx="17.6" fill="none" stroke="#EA580C" strokeWidth="2.8" />
          </g>

          {/* =========================================================
              BOTTOM MIDDLE: 供应商CAMDS提交 (Supplier Demand & Submission Card)
             ========================================================= */}
          <g transform="translate(516, 264)">
            <rect x="0" y="0" width="176" height="218" rx="20" fill="#FFFFFF" />

            <text x="88" y="33" textAnchor="middle" fontFamily="Inter, Noto Sans SC, sans-serif" fontSize="13.2" fontWeight="800" fill="#0F172A">
              供应商CAMDS提交
            </text>

            {([0, 1, 2] as const).map((idx) => {
              const pill = getSubmitPill(idx)
              const pillY = 52 + idx * 54
              return (
                <g key={`sub-${idx}`} transform={`translate(18, ${pillY})`}>
                  <g id={`sub-pill-${idx + 1}`}>
                    <rect
                      x="0"
                      y="0"
                      width="140"
                      height="44"
                      rx="13"
                      fill={pill.fill}
                      stroke={pill.stroke}
                      strokeWidth="1.3"
                      style={{ transition: 'fill 420ms ease, stroke 420ms ease' }}
                    />
                    <g id={`sub-txt-${idx + 1}`}>
                      <text
                        x="70"
                        y="26.5"
                        textAnchor="middle"
                        fontFamily="Inter, Noto Sans SC, sans-serif"
                        fontSize="11.5"
                        fontWeight="700"
                        fill={pill.fg}
                        style={{ transition: 'fill 420ms ease' }}
                      >
                        {pill.text}
                      </text>
                    </g>
                  </g>
                </g>
              )
            })}

            {/* Inset Flush Breathing Border Glow */}
            <rect id="comp-submit-glow" x="1.4" y="1.4" width="173.2" height="215.2" rx="18.6" fill="none" stroke="#2563EB" strokeWidth="2.8" />
          </g>

          {/* =========================================================
              BOTTOM RIGHT: WEB PORTAL 2 — CAMDS 平台 (DUAL-VIEW: AUDIT -> AI BUILD)
             ========================================================= */}
          <g transform="translate(754, 264)">
            <rect x="0" y="0" width="386" height="218" rx="19" fill="#FFFFFF" />

            <CamdsLogo x={20} y={14.5} height={22.5} />
            <text x="103" y="33.5" fontFamily="Inter, Noto Sans SC, sans-serif" fontSize="14" fontWeight="800" fill="#0F172A">
              平台
            </text>
            <rect x="272" y="15" width="92" height="25" rx="12.5" fill={camdsBadgeStyle.bg} />
            <text
              x="318"
              y="31"
              textAnchor="middle"
              fontFamily="Inter, Noto Sans SC, sans-serif"
              fontSize="10.2"
              fontWeight="700"
              fill={camdsBadgeStyle.fg}
            >
              {camdsBadgeStyle.text}
            </text>

            {/* Shared Soft Inner Browser Canvas */}
            <rect x="20" y="54" width="346" height="144" rx="15" fill="#F8FAFC" />

            {/* ---------- VIEW A: 供应商 CAMDS 核验审核界面 (Beats 1–4) ---------- */}
            <g id="camds-view-audit">
              <text x="34" y="72" fontFamily="Inter, Noto Sans SC, sans-serif" fontSize="9.2" fontWeight="700" fill="#64748B">
                对照零件信息台账核验
              </text>
              <text x="352" y="72" textAnchor="end" fontFamily="Inter, Noto Sans SC, sans-serif" fontSize="9" fontWeight="600" fill="#94A3B8">
                MDS 审核视图
              </text>

              {([0, 1, 2] as const).map((idx) => {
                const part = sample.parts[idx]
                const a = getAuditRowStyle(idx)
                const ry = 82 + idx * 36
                return (
                  <g key={`audit-${part.code}`} transform={`translate(32, ${ry})`}>
                    <rect x="0" y="0" width="322" height="30" rx="9" fill={a.rowFill} stroke={a.rowStroke} strokeWidth="1.2" />
                    <circle cx="14" cy="15" r="4" fill={part.color} />
                    <text x="25" y="18.8" fontFamily="JetBrains Mono, monospace" fontSize="10" fontWeight="700" fill="#0F172A">
                      {part.code}
                    </text>
                    <text x="102" y="18.8" fontFamily="Inter, Noto Sans SC, sans-serif" fontSize="10" fontWeight="600" fill="#475569">
                      {part.name}
                    </text>
                    <rect x="244" y="4.5" width="70" height="21" rx="10.5" fill={a.pillBg} />
                    <text x="279" y="18.2" textAnchor="middle" fontFamily="Inter, Noto Sans SC, sans-serif" fontSize="9.6" fontWeight="700" fill={a.pillFg}>
                      {a.label}
                    </text>
                  </g>
                )
              })}

              {/* Optical Blue Scan Beam (1st Audit) */}
              <g id="audit-scan-beam">
                <rect x="30" y="78" width="326" height="20" rx="6" fill="url(#compScanBlue)" />
                <line x1="34" y1="88" x2="352" y2="88" stroke="#2563EB" strokeWidth="2.2" strokeLinecap="round" />
              </g>

              {/* Optical Emerald Scan Beam (2nd Re-Audit) */}
              <g id="audit-scan-beam-green">
                <rect x="30" y="78" width="326" height="20" rx="6" fill="url(#compScanGreen)" />
                <line x1="34" y1="88" x2="352" y2="88" stroke="#059669" strokeWidth="2.2" strokeLinecap="round" />
              </g>
            </g>

            {/* ---------- VIEW B: AI 自动搭建总成树界面 (Beat 5 Only!) ---------- */}
            <g id="camds-view-build">
              <path d="M 39 84 V 107 H 50" stroke="#CBD5E1" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
              <path d="M 59 115 V 138 H 70" stroke="#CBD5E1" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
              <path d="M 79 146 V 169 H 90" stroke="#CBD5E1" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />

              <path id="camds-branch-1" d="M 39 84 V 107 H 50" stroke="#2563EB" strokeWidth="2.4" strokeDasharray="80" strokeLinecap="round" strokeLinejoin="round" />
              <path id="camds-branch-2" d="M 59 115 V 138 H 70" stroke="#2563EB" strokeWidth="2.4" strokeDasharray="80" strokeLinecap="round" strokeLinejoin="round" />
              <path id="camds-branch-3" d="M 79 146 V 169 H 90" stroke="#059669" strokeWidth="2.6" strokeDasharray="80" strokeLinecap="round" strokeLinejoin="round" />

              <g transform="translate(30, 68)">
                <MiniFolder fill="#60A5FA" tabFill="#2563EB" />
                <rect x="24" y="0" width="108" height="18" rx="9" fill="#DBEAFE" />
                <text x="33" y="12.5" fontFamily="Inter, Noto Sans SC, sans-serif" fontSize="9.5" fontWeight="700" fill="#1D4ED8">
                  {sample.assembly}
                </text>
              </g>

              <g transform="translate(50, 99)">
                <g id="camds-node-1">
                  <MiniFolder fill="#60A5FA" tabFill="#2563EB" />
                  <rect x="24" y="0" width="88" height="18" rx="9" fill="#EEF4FC" />
                  <text x="33" y="12.5" fontFamily="Inter, Noto Sans SC, sans-serif" fontSize="9.5" fontWeight="700" fill="#0F172A">
                    {sample.parts[0].name}
                  </text>
                  <g transform="translate(122, 9)">
                    <g id="camds-chk-1">
                      <circle cx="0" cy="0" r="7.5" fill="#059669" />
                      <text x="0" y="3" textAnchor="middle" fontSize="8.8" fontWeight="800" fill="#FFFFFF">✓</text>
                    </g>
                  </g>
                </g>
              </g>

              <g transform="translate(70, 130)">
                <g id="camds-node-2">
                  <MiniFolder fill="#60A5FA" tabFill="#2563EB" />
                  <rect x="24" y="0" width="88" height="18" rx="9" fill="#EEF4FC" />
                  <text x="33" y="12.5" fontFamily="Inter, Noto Sans SC, sans-serif" fontSize="9.5" fontWeight="700" fill="#0F172A">
                    {sample.parts[1].name}
                  </text>
                  <g transform="translate(122, 9)">
                    <g id="camds-chk-2">
                      <circle cx="0" cy="0" r="7.5" fill="#059669" />
                      <text x="0" y="3" textAnchor="middle" fontSize="8.8" fontWeight="800" fill="#FFFFFF">✓</text>
                    </g>
                  </g>
                </g>
              </g>

              <g transform="translate(90, 161)">
                <g id="camds-node-3">
                  <MiniFolder fill="#34D399" tabFill="#059669" />
                  <rect x="24" y="0" width="88" height="18" rx="9" fill="#D1FAE5" />
                  <text x="33" y="12.5" fontFamily="Inter, Noto Sans SC, sans-serif" fontSize="9.5" fontWeight="700" fill="#065F46">
                    {sample.parts[2].name}
                  </text>
                  <g transform="translate(122, 9)">
                    <g id="camds-chk-3">
                      <circle cx="0" cy="0" r="7.5" fill="#059669" />
                      <text x="0" y="3" textAnchor="middle" fontSize="8.8" fontWeight="800" fill="#FFFFFF">✓</text>
                    </g>
                  </g>
                </g>
              </g>

              <g transform="translate(246, 146)">
                <rect id="camds-submit-bg" x="0" y="0" width="106" height="36" rx="18" fill="#0F172A" />
                <text id="camds-submit-txt" x="53" y="22" textAnchor="middle" fontFamily="Inter, Noto Sans SC, sans-serif" fontSize="11.2" fontWeight="700" fill="#FFFFFF">
                  搭建发送
                </text>
                <text id="camds-submit-ok" x="53" y="22" textAnchor="middle" fontFamily="Inter, Noto Sans SC, sans-serif" fontSize="11.2" fontWeight="700" fill="#FFFFFF">
                  已发客户 ✓
                </text>
              </g>
              <circle id="camds-ripple" cx="299" cy="164" r="16" fill="none" stroke="#059669" strokeWidth="2.8" />

              <g id="camds-cursor">
                <path d="M0 0 L0 18 L5 14 L9 22 L12 20.5 L8 12.5 L14 12.5 Z" fill="#0F172A" stroke="#FFFFFF" strokeWidth="1.5" strokeLinejoin="round" />
              </g>
            </g>

            {/* Inset Flush Breathing Border Glow */}
            <rect id="comp-camds-glow" x="1.4" y="1.4" width="383.2" height="215.2" rx="17.6" fill="none" stroke="#059669" strokeWidth="2.8" />
          </g>

          {/* =========================================================
              TOP-LAYER GLOWING PULSES (Zero Arrowheads, Clean Soft Orbs)
             ========================================================= */}
          <g id="comp-orb-in">
            <circle cx="0" cy="0" r="10" fill="#2563EB" fillOpacity="0.22" />
            <circle cx="0" cy="0" r="5" fill="#2563EB" />
          </g>
          <g id="comp-orb-cices">
            <circle cx="0" cy="0" r="11" fill="#EA580C" fillOpacity="0.22" />
            <circle cx="0" cy="0" r="5.5" fill="#EA580C" />
          </g>
          <g id="comp-orb-issue">
            <circle cx="0" cy="0" r="10" fill="#2563EB" fillOpacity="0.22" />
            <circle cx="0" cy="0" r="5" fill="#2563EB" />
          </g>
          <g id="comp-orb-feedback">
            <circle cx="0" cy="0" r="10" fill="#D97706" fillOpacity="0.24" />
            <circle cx="0" cy="0" r="5" fill="#D97706" />
          </g>
          <g id="comp-orb-submit">
            <circle cx="0" cy="0" r="10" fill="#2563EB" fillOpacity="0.22" />
            <circle cx="0" cy="0" r="5" fill="#2563EB" />
          </g>
          <g id="comp-orb-resubmit">
            <circle cx="0" cy="0" r="10" fill="#059669" fillOpacity="0.24" />
            <circle cx="0" cy="0" r="5" fill="#059669" />
          </g>
          <g id="comp-orb-reject">
            <circle cx="0" cy="0" r="11" fill="#D97706" fillOpacity="0.24" />
            <circle cx="0" cy="0" r="5.5" fill="#D97706" />
          </g>
          <g id="comp-orb-confirm">
            <circle cx="0" cy="0" r="11" fill="#059669" fillOpacity="0.24" />
            <circle cx="0" cy="0" r="5.5" fill="#059669" />
          </g>
          <g id="comp-orb-build">
            <circle cx="0" cy="0" r="11" fill="#059669" fillOpacity="0.24" />
            <circle cx="0" cy="0" r="5.5" fill="#059669" />
          </g>
        </svg>
      </div>

      {/* Clean Equal-Tempo 5-Step Bottom Phase Rail (No Bottom Line) */}
      <div className="phase-rail" aria-label="合规批量填报实时阶段进度">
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
