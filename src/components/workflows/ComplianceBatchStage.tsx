import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { gsap } from 'gsap'

interface ComplianceSample {
  assembly: string
  parts: [
    { code: string; name: string; color: string },
    { code: string; name: string; color: string },
    { code: string; name: string; color: string },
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
      { code: '801052-A', name: '靠背骨架', color: '#2563EB' },
      { code: '801052-B', name: '高回弹发泡', color: '#EA580C' },
      { code: '801052-C', name: '阻燃表皮', color: '#059669' },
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
      { code: '801053-A', name: '坐垫骨架', color: '#2563EB' },
      { code: '801053-B', name: '环保发泡', color: '#EA580C' },
      { code: '801053-C', name: '超纤皮面', color: '#059669' },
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
      { code: '801055-A', name: '侧翼钢架', color: '#2563EB' },
      { code: '801055-B', name: '注塑背板', color: '#EA580C' },
      { code: '801055-C', name: '阻燃织物', color: '#059669' },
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
  { num: '04', label: '台账全绿' },
  { num: '05', label: 'CAMDS 交付' },
]

function approxTextWidth(text: string, asciiW = 6.5, cjkW = 10.6): number {
  let w = 0
  for (const ch of text) {
    w += ch.charCodeAt(0) > 127 ? cjkW : asciiW
  }
  return w
}

type LedgerMode = 'idle' | 'loaded' | 'rejected' | 'allgreen'
type GateMode = 'idle' | 'rejected' | 'passed'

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
  const [gateMode, setGateMode] = useState<GateMode>('idle')
  const [cicesSent, setCicesSent] = useState(false)
  const [camdsSent, setCamdsSent] = useState(false)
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
    setGateMode('idle')
    setCicesSent(false)
    setCamdsSent(false)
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

      // Initial poses
      gsap.set('#comp-in-glow, #comp-ledger-glow, #comp-cices-glow, #comp-gate-glow', { opacity: 0 })
      gsap.set('#comp-ledger-glow', { stroke: '#2563EB' })
      gsap.set('#comp-gate-glow', { stroke: '#D97706' })

      if (hasPrevious) {
        // Matches tail of previous Beat 5 smoothly so zero flash on loop restart!
        gsap.set('#comp-camds-glow', { opacity: 0.68 })
      } else {
        gsap.set('#comp-camds-glow', { opacity: 0 })
      }

      // Left dual spreadsheets highlights & scan beams
      gsap.set('#bom-hl-1, #bom-hl-2, #bom-hl-3, #mat-hl-1, #mat-hl-2, #mat-hl-3', {
        opacity: 0,
        scaleX: 0,
        transformOrigin: 'left center',
      })
      gsap.set('#bom-scan-bar', { y: 0, opacity: 0 })
      gsap.set('#mat-scan-bar', { y: 0, opacity: 0 })

      // Ledger rows entrance
      gsap.set('#lg-row-1, #lg-row-2, #lg-row-3', { y: 10, opacity: 0.25 })

      // Conduits & orbs
      gsap.set('#comp-trail-in', { strokeDashoffset: 60, opacity: 0 })
      gsap.set('#comp-trail-cices', { strokeDashoffset: 160, opacity: 0 })
      gsap.set('#comp-trail-issue', { strokeDashoffset: 80, opacity: 0 })
      gsap.set('#comp-trail-reject', { strokeDashoffset: 460, opacity: 0 })
      gsap.set('#comp-trail-confirm', { strokeDashoffset: 460, opacity: 0 })
      gsap.set('#comp-trail-unlock', { strokeDashoffset: 90, opacity: 0 })
      gsap.set(
        '#comp-orb-in, #comp-orb-cices, #comp-orb-issue, #comp-orb-reject, #comp-orb-confirm, #comp-orb-unlock',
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

      // Gate pills
      gsap.set('#gate-pill-1, #gate-pill-2, #gate-pill-3', { scale: 0.94, opacity: 0.45, transformOrigin: 'center center' })

      // CAMDS browser tree & cursor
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
        setGateMode('passed')
        setCicesSent(true)
        setCamdsSent(true)
        setTypedWeight(sample.weightText)
        setTypedCarbon(sample.carbonText)
        gsap.set('#bom-hl-1, #bom-hl-2, #bom-hl-3, #mat-hl-1, #mat-hl-2, #mat-hl-3', { opacity: 1, scaleX: 1 })
        gsap.set('#lg-row-1, #lg-row-2, #lg-row-3', { y: 0, opacity: 1 })
        gsap.set('#cices-bar-1, #cices-bar-2, #cices-bar-3', { scaleX: 1 })
        gsap.set('#cices-submit-bg, #camds-submit-bg', { fill: '#059669' })
        gsap.set('#cices-submit-txt, #camds-submit-txt', { opacity: 0 })
        gsap.set('#cices-submit-ok, #camds-submit-ok', { opacity: 1 })
        gsap.set('#gate-pill-1, #gate-pill-2, #gate-pill-3', { scale: 1, opacity: 1 })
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
      const orbRejectObj = { p: 0 }
      const orbConfirmObj = { p: 0 }
      const orbUnlockObj = { p: 0 }

      const updateOrbIn = attachPathMotion('#comp-trail-in', '#comp-orb-in', orbInObj)
      const updateOrbCices = attachPathMotion('#comp-trail-cices', '#comp-orb-cices', orbCicesObj)
      const updateOrbIssue = attachPathMotion('#comp-trail-issue', '#comp-orb-issue', orbIssueObj)
      const updateOrbReject = attachPathMotion('#comp-trail-reject', '#comp-orb-reject', orbRejectObj)
      const updateOrbConfirm = attachPathMotion('#comp-trail-confirm', '#comp-orb-confirm', orbConfirmObj)
      const updateOrbUnlock = attachPathMotion('#comp-trail-unlock', '#comp-orb-unlock', orbUnlockObj)

      const tl = gsap.timeline({
        paused: pausedRef.current,
        onComplete: () => {
          setCycleCount((c) => c + 1)
        },
      })

      // =====================================================
      // EQUAL-TEMPO 5-STAGE CADENCE (5 × 2.80s = 14.00s)
      // =====================================================
      tl.call(() => setActivePhase(0), [], 0.0)
        .call(() => setActivePhase(1), [], 2.8)
        .call(() => setActivePhase(2), [], 5.6)
        .call(() => setActivePhase(3), [], 8.4)
        .call(() => setActivePhase(4), [], 11.2)

      // =====================================================
      // BEAT 1 (0.00s – 2.80s): 01 BOM + 材料清单扫描提取 → 构建合规台账
      // =====================================================
      if (hasPrevious) {
        // Smooth gentle exhale of previous cycle's CAMDS glow into calm standby
        tl.to('#comp-camds-glow', { opacity: 0, duration: 0.85, ease: 'power2.inOut' }, 0.06)
      }

      tl.to('#comp-in-glow', { opacity: 0.95, duration: 0.42, ease: 'sine.inOut' }, 0.12)
        .to('#comp-in-glow', { opacity: 0.45, duration: 0.52, yoyo: true, repeat: 1, ease: 'sine.inOut' }, 0.6)
        .to('#comp-in-glow', { opacity: 0, duration: 0.55, ease: 'sine.inOut' }, 1.72)

        // Optical scan bars sweep cleanly over BOM & 材料清单 spreadsheets
        .to('#bom-scan-bar', { opacity: 0.9, duration: 0.16 }, 0.22)
        .to('#bom-scan-bar', { y: 74, duration: 0.85, ease: 'power2.inOut' }, 0.24)
        .to('#bom-scan-bar', { opacity: 0, duration: 0.2 }, 1.05)

        .to('#mat-scan-bar', { opacity: 0.9, duration: 0.16 }, 0.36)
        .to('#mat-scan-bar', { y: 74, duration: 0.85, ease: 'power2.inOut' }, 0.38)
        .to('#mat-scan-bar', { opacity: 0, duration: 0.2 }, 1.18)

        .to(['#bom-hl-1', '#bom-hl-2', '#bom-hl-3'], {
          opacity: 1,
          scaleX: 1,
          duration: 0.26,
          stagger: 0.18,
          ease: 'power2.out',
        }, 0.35)
        .to(['#mat-hl-1', '#mat-hl-2', '#mat-hl-3'], {
          opacity: 1,
          scaleX: 1,
          duration: 0.26,
          stagger: 0.18,
          ease: 'power2.out',
        }, 0.48)

        // Pulse into 合规台账 + Blue breathing border glow
        .to('#comp-trail-in', { opacity: 1, strokeDashoffset: 0, duration: 0.5, ease: 'power2.inOut' }, 1.22)
        .to('#comp-orb-in', { opacity: 1, scale: 1, duration: 0.14 }, 1.24)
        .to(orbInObj, { p: 1, duration: 0.52, ease: 'power2.inOut', onUpdate: updateOrbIn }, 1.24)
        .to('#comp-orb-in', { opacity: 0, scale: 0.5, duration: 0.14 }, 1.72)

        .call(() => setLedgerMode('loaded'), [], 1.66)
        .to('#comp-ledger-glow', { opacity: 0.95, duration: 0.36, ease: 'sine.inOut' }, 1.64)
        .to(['#lg-row-1', '#lg-row-2', '#lg-row-3'], {
          y: 0,
          opacity: 1,
          duration: 0.36,
          stagger: 0.14,
          ease: 'power3.out',
        }, 1.68)
        .to('#comp-ledger-glow', { opacity: 0, duration: 0.62, ease: 'sine.inOut' }, 2.15)

      // =====================================================
      // BEAT 2 (2.80s – 5.60s): 02 CICES 碳排放快车道直填 → 发送客户 ✓
      // =====================================================
      tl.to('#comp-trail-cices', { opacity: 1, strokeDashoffset: 0, duration: 0.62, ease: 'power2.inOut' }, 2.82)
        .to('#comp-orb-cices', { opacity: 1, scale: 1, duration: 0.14 }, 2.84)
        .to(orbCicesObj, { p: 1, duration: 0.62, ease: 'power2.inOut', onUpdate: updateOrbCices }, 2.84)
        .to('#comp-orb-cices', { opacity: 0, scale: 0.5, duration: 0.14 }, 3.42)

        // CICES Warm Orange Breathing Border Glow
        .to('#comp-cices-glow', { opacity: 0.95, duration: 0.36, ease: 'sine.inOut' }, 3.32)
        .to('#comp-cices-glow', { opacity: 0.45, duration: 0.52, ease: 'sine.inOut' }, 3.74)
        .to('#comp-cices-glow', { opacity: 1, duration: 0.32, ease: 'sine.inOut' }, 4.65)
        .to('#comp-cices-glow', { opacity: 0, duration: 0.65, ease: 'sine.inOut' }, 5.05)

        // Carbon breakdown bars smoothly grow
        .to(['#cices-bar-1', '#cices-bar-2', '#cices-bar-3'], {
          scaleX: 1,
          duration: 0.52,
          stagger: 0.14,
          ease: 'power3.out',
        }, 3.46)

        // AI Cursor types weight & CO2 into CICES form and clicks submit
        .to('#cices-cursor', { opacity: 1, x: 318, y: 74, duration: 0.24, ease: 'power2.out' }, 3.42)
        .to('#cices-in-1', { stroke: '#2563EB', fill: '#FFFFFF', duration: 0.14 }, 3.64)
        .to('#cices-caret-1', { opacity: 1, duration: 0.06 }, 3.64)
        .to(
          weightObj,
          {
            len: sample.weightText.length,
            duration: 0.42,
            ease: 'none',
            onUpdate: () => setTypedWeight(sample.weightText.slice(0, Math.round(weightObj.len))),
          },
          3.66,
        )
        .to('#cices-caret-1', { opacity: 0, duration: 0.06 }, 4.09)

        .to('#cices-cursor', { x: 318, y: 120, duration: 0.18, ease: 'power2.inOut' }, 4.1)
        .to('#cices-in-2', { stroke: '#EA580C', fill: '#FFF7ED', duration: 0.14 }, 4.26)
        .to('#cices-caret-2', { opacity: 1, duration: 0.06 }, 4.26)
        .to(
          carbonObj,
          {
            len: sample.carbonText.length,
            duration: 0.34,
            ease: 'none',
            onUpdate: () => setTypedCarbon(sample.carbonText.slice(0, Math.round(carbonObj.len))),
          },
          4.28,
        )
        .to('#cices-caret-2', { opacity: 0, duration: 0.06 }, 4.63)

        .to('#cices-cursor', { x: 458, y: 170, duration: 0.2, ease: 'power2.inOut' }, 4.64)
        .to('#cices-ripple', { scale: 1.75, opacity: 0.72, duration: 0.24, ease: 'power2.out' }, 4.82)
        .to('#cices-ripple', { opacity: 0, duration: 0.2 }, 5.02)
        .to('#cices-submit-bg', { fill: '#059669', duration: 0.18 }, 4.84)
        .to('#cices-submit-txt', { opacity: 0, duration: 0.1 }, 4.82)
        .to('#cices-submit-ok', { opacity: 1, duration: 0.18 }, 4.88)
        .call(() => setCicesSent(true), [], 4.88)
        .to('#cices-cursor', { opacity: 0, duration: 0.24 }, 5.25)

      // =====================================================
      // BEAT 3 (5.60s – 8.40s): 03 下发供应商 → 系统核验打回 → 回写台账反馈
      // =====================================================
      tl.to('#comp-trail-issue', { opacity: 1, strokeDashoffset: 0, duration: 0.44, ease: 'power2.inOut' }, 5.62)
        .to('#comp-orb-issue', { opacity: 1, scale: 1, duration: 0.12 }, 5.64)
        .to(orbIssueObj, { p: 1, duration: 0.44, ease: 'power2.inOut', onUpdate: updateOrbIssue }, 5.64)
        .to('#comp-orb-issue', { opacity: 0, scale: 0.5, duration: 0.12 }, 6.06)

        // Gate Node lights up Amber breathing glow + pops Approved / Rejected pills
        .call(() => setGateMode('rejected'), [], 6.06)
        .to('#comp-gate-glow', { stroke: '#D97706', opacity: 0.95, duration: 0.36, ease: 'sine.inOut' }, 6.06)
        .to('#comp-gate-glow', { opacity: 0.45, duration: 0.5, yoyo: true, repeat: 1, ease: 'sine.inOut' }, 6.5)
        .to(['#gate-pill-1', '#gate-pill-2', '#gate-pill-3'], {
          scale: 1,
          opacity: 1,
          duration: 0.3,
          stagger: 0.16,
          ease: 'back.out(1.6)',
        }, 6.1)

        // Iconic Bottom Sweeping Dashed Amber Return Arc -> Syncs Rejection Back to 合规台账!
        .to('#comp-trail-reject', { opacity: 1, strokeDashoffset: 0, duration: 0.86, ease: 'power2.inOut' }, 6.86)
        .to('#comp-orb-reject', { opacity: 1, scale: 1, duration: 0.14 }, 6.88)
        .to(orbRejectObj, { p: 1, duration: 0.86, ease: 'power2.inOut', onUpdate: updateOrbReject }, 6.88)
        .to('#comp-orb-reject', { opacity: 0, scale: 0.5, duration: 0.14 }, 7.7)

        // Ledger receives rejection sync & pulses subtle amber
        .call(() => setLedgerMode('rejected'), [], 7.66)
        .to('#comp-ledger-glow', { stroke: '#D97706', opacity: 0.9, duration: 0.3, ease: 'sine.inOut' }, 7.66)
        .to('#comp-ledger-glow', { opacity: 0, duration: 0.45, ease: 'sine.inOut' }, 8.0)

      // =====================================================
      // BEAT 4 (8.40s – 11.20s): 04 供应商补正重提 → 复核全通 → 台账全绿齐全
      // =====================================================
      tl.set(orbIssueObj, { p: 0 }, 8.42)
        .to('#comp-orb-issue', { opacity: 1, scale: 1, duration: 0.12 }, 8.44)
        .to(orbIssueObj, { p: 1, duration: 0.44, ease: 'power2.inOut', onUpdate: updateOrbIssue }, 8.44)
        .to('#comp-orb-issue', { opacity: 0, scale: 0.5, duration: 0.12 }, 8.86)

        // Gate transitions smoothly from Amber -> Emerald (All Passed ✓)
        .call(() => setGateMode('passed'), [], 8.88)
        .to('#comp-trail-reject', { opacity: 0, duration: 0.36, ease: 'power2.inOut' }, 8.84)
        .to('#comp-gate-glow', { stroke: '#059669', opacity: 1, duration: 0.36, ease: 'sine.inOut' }, 8.88)
        .fromTo(
          ['#gate-pill-2', '#gate-pill-3'],
          { scale: 0.92 },
          { scale: 1, duration: 0.32, stagger: 0.14, ease: 'back.out(1.8)' },
          8.92,
        )
        .to('#comp-gate-glow', { opacity: 0, duration: 0.62, ease: 'sine.inOut' }, 9.7)

        // Emerald confirmation sweeps back along bottom arc into 合规台账 -> All Green!
        .to('#comp-trail-confirm', { opacity: 1, strokeDashoffset: 0, duration: 0.82, ease: 'power2.inOut' }, 9.38)
        .to('#comp-orb-confirm', { opacity: 1, scale: 1, duration: 0.14 }, 9.4)
        .to(orbConfirmObj, { p: 1, duration: 0.82, ease: 'power2.inOut', onUpdate: updateOrbConfirm }, 9.4)
        .to('#comp-orb-confirm', { opacity: 0, scale: 0.5, duration: 0.14 }, 10.18)

        .call(() => setLedgerMode('allgreen'), [], 10.16)
        .to('#comp-ledger-glow', { stroke: '#059669', opacity: 1, duration: 0.34, ease: 'sine.inOut' }, 10.16)
        .to('#comp-ledger-glow', { opacity: 0, duration: 0.62, ease: 'sine.inOut' }, 10.62)

      // =====================================================
      // BEAT 5 (11.20s – 14.00s): 05 门禁放行 → AI 浏览器自动搭建 CAMDS → 发送客户 ✓ + 丝滑收尾归位
      // =====================================================
      tl.to('#comp-trail-unlock', { opacity: 1, strokeDashoffset: 0, duration: 0.44, ease: 'power2.inOut' }, 11.2)
        .to('#comp-orb-unlock', { opacity: 1, scale: 1, duration: 0.1 }, 11.22)
        .to(orbUnlockObj, { p: 1, duration: 0.44, ease: 'power2.inOut', onUpdate: updateOrbUnlock }, 11.22)
        .to('#comp-orb-unlock', { opacity: 0, scale: 0.5, duration: 0.1 }, 11.64)

        // CAMDS Emerald Breathing Border Glow
        .to('#comp-camds-glow', { opacity: 0.92, duration: 0.34, ease: 'sine.inOut' }, 11.52)
        .to('#comp-camds-glow', { opacity: 0.52, duration: 0.44, ease: 'sine.inOut' }, 11.92)
        .to('#comp-camds-glow', { opacity: 1, duration: 0.28, ease: 'sine.inOut' }, 12.66)

        // AI Cursor mounts 3 sub-part MDS nodes in stepped assembly tree
        .to('#camds-cursor', { opacity: 1, x: 86, y: 108, duration: 0.2, ease: 'power2.out' }, 11.56)
        .to('#camds-branch-1', { opacity: 1, strokeDashoffset: 0, duration: 0.2, ease: 'power2.out' }, 11.72)
        .to('#camds-node-1', { opacity: 1, x: 0, duration: 0.22, ease: 'power2.out' }, 11.75)
        .to('#camds-chk-1', { scale: 1, opacity: 1, duration: 0.18, ease: 'back.out(2)' }, 11.84)

        .to('#camds-cursor', { x: 106, y: 139, duration: 0.18, ease: 'power2.inOut' }, 11.94)
        .to('#camds-branch-2', { opacity: 1, strokeDashoffset: 0, duration: 0.2, ease: 'power2.out' }, 12.08)
        .to('#camds-node-2', { opacity: 1, x: 0, duration: 0.22, ease: 'power2.out' }, 12.11)
        .to('#camds-chk-2', { scale: 1, opacity: 1, duration: 0.18, ease: 'back.out(2)' }, 12.2)

        .to('#camds-cursor', { x: 126, y: 170, duration: 0.18, ease: 'power2.inOut' }, 12.3)
        .to('#camds-branch-3', { opacity: 1, strokeDashoffset: 0, duration: 0.2, ease: 'power2.out' }, 12.44)
        .to('#camds-node-3', { opacity: 1, x: 0, duration: 0.22, ease: 'power2.out' }, 12.47)
        .to('#camds-chk-3', { scale: 1, opacity: 1, duration: 0.18, ease: 'back.out(2)' }, 12.56)

        // Click "搭建发送" -> Sent to Customer ✓ (holds ~0.65s cleanly for viewer!)
        .to('#camds-cursor', { x: 299, y: 164, duration: 0.2, ease: 'power2.inOut' }, 12.62)
        .to('#camds-ripple', { scale: 1.75, opacity: 0.72, duration: 0.22, ease: 'power2.out' }, 12.8)
        .to('#camds-ripple', { opacity: 0, duration: 0.18 }, 12.98)
        .to('#camds-submit-bg', { fill: '#059669', duration: 0.18 }, 12.82)
        .to('#camds-submit-txt', { opacity: 0, duration: 0.1 }, 12.8)
        .to('#camds-submit-ok', { opacity: 1, duration: 0.18 }, 12.86)
        .call(() => setCamdsSent(true), [], 12.86)

        // Seamless graceful reset settle (13.34s -> 13.96s) — pixel-exact match to next cycle 0.00s!
        .to(
          ['#comp-trail-in', '#comp-trail-cices', '#comp-trail-issue', '#comp-trail-confirm', '#comp-trail-unlock', '#camds-cursor'],
          { opacity: 0, duration: 0.52, ease: 'power2.inOut' },
          13.34,
        )
        .to(['#bom-hl-1', '#bom-hl-2', '#bom-hl-3', '#mat-hl-1', '#mat-hl-2', '#mat-hl-3'], {
          opacity: 0,
          duration: 0.45,
          ease: 'power2.inOut',
        }, 13.34)
        .to(['#cices-bar-1', '#cices-bar-2', '#cices-bar-3'], {
          scaleX: 0,
          duration: 0.5,
          ease: 'power2.inOut',
        }, 13.34)
        .to('#cices-form-vals', { opacity: 0, duration: 0.42, ease: 'power2.inOut' }, 13.34)
        .to('#cices-in-1, #cices-in-2', { stroke: '#E2E8F0', fill: '#F8FAFC', duration: 0.45, ease: 'power2.inOut' }, 13.36)
        .to('#cices-submit-bg', { fill: '#0F172A', duration: 0.45, ease: 'power2.inOut' }, 13.38)
        .to('#cices-submit-ok', { opacity: 0, duration: 0.22 }, 13.36)
        .to('#cices-submit-txt', { opacity: 1, duration: 0.32 }, 13.52)
        .to(['#lg-row-1', '#lg-row-2', '#lg-row-3'], {
          y: 10,
          opacity: 0.25,
          duration: 0.5,
          stagger: 0.04,
          ease: 'power2.inOut',
        }, 13.38)
        .to(['#gate-pill-1', '#gate-pill-2', '#gate-pill-3'], {
          scale: 0.94,
          opacity: 0.45,
          duration: 0.48,
          stagger: 0.04,
          ease: 'power2.inOut',
        }, 13.38)
        .to(['#camds-branch-1', '#camds-branch-2', '#camds-branch-3'], {
          opacity: 0,
          duration: 0.45,
          ease: 'power2.inOut',
        }, 13.42)
        .to(['#camds-node-1', '#camds-node-2', '#camds-node-3'], {
          x: -8,
          opacity: 0.3,
          duration: 0.48,
          stagger: 0.04,
          ease: 'power2.inOut',
        }, 13.42)
        .to(['#camds-chk-1', '#camds-chk-2', '#camds-chk-3'], {
          scale: 0.4,
          opacity: 0,
          duration: 0.38,
          ease: 'power2.inOut',
        }, 13.4)
        .to('#camds-submit-bg', { fill: '#0F172A', duration: 0.45, ease: 'power2.inOut' }, 13.44)
        .to('#camds-submit-ok', { opacity: 0, duration: 0.22 }, 13.42)
        .to('#camds-submit-txt', { opacity: 1, duration: 0.32 }, 13.58)
        .to('#comp-camds-glow', { opacity: 0.68, duration: 0.48, ease: 'power2.inOut' }, 13.46)
        .call(() => {
          setCicesSent(false)
          setCamdsSent(false)
          setGateMode('idle')
          setLedgerMode('idle')
        }, [], 13.88)
        .to({}, { duration: 0.02 }, 13.98)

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

  return (
    <div ref={rootRef}>
      <div className="motion-svg-scroll">
        <svg
          ref={svgRef}
          className="motion-svg"
          viewBox="0 0 1160 548"
          fill="none"
          role="img"
          aria-label="两份网页的批量填报自动化工作流：BOM 与材料清单入账合规台账，直通 CICES 碳排放自动填报发客户，并通过供应商核验与异常打回回写闭环直至台账全绿，触发 AI 浏览器自动搭建 CAMDS 发送客户"
        >
          <defs>
            <linearGradient id="compScanBlue" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#2563EB" stopOpacity="0" />
              <stop offset="50%" stopColor="#2563EB" stopOpacity="0.24" />
              <stop offset="100%" stopColor="#2563EB" stopOpacity="0" />
            </linearGradient>
            <linearGradient id="compScanGreen" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#059669" stopOpacity="0" />
              <stop offset="50%" stopColor="#059669" stopOpacity="0.22" />
              <stop offset="100%" stopColor="#059669" stopOpacity="0" />
            </linearGradient>
          </defs>

          {/* =========================================================
              BASE CONDUITS & ACTIVE FLOW TRAILS (Proposal 3 Architecture)
             ========================================================= */}
          {/* Input -> 合规台账 */}
          <path d="M 206 262 L 244 262" stroke="#CBD5E1" strokeWidth="3.4" strokeLinecap="round" />
          <path id="comp-trail-in" d="M 206 262 L 244 262" stroke="#2563EB" strokeWidth="4" strokeLinecap="round" strokeDasharray="60" />

          {/* Top Fast Track: 合规台账 -> CICES 碳排放 (Short Straight Warm Orange Highway) */}
          <path d="M 466 126 L 584 126" stroke="#CBD5E1" strokeWidth="3.5" strokeLinecap="round" />
          <path id="comp-trail-cices" d="M 466 126 L 584 126" stroke="#EA580C" strokeWidth="4" strokeLinecap="round" strokeDasharray="160" />
          <polygon points="588,126 578,120.5 578,131.5" fill={cicesSent || activePhase === 1 ? '#EA580C' : '#CBD5E1'} />

          {/* Bottom Gate Outbound: 合规台账 -> 供应商核验 */}
          <path d="M 466 364 L 516 364" stroke="#CBD5E1" strokeWidth="3.4" strokeLinecap="round" />
          <path id="comp-trail-issue" d="M 466 364 L 516 364" stroke="#2563EB" strokeWidth="4" strokeLinecap="round" strokeDasharray="80" />

          {/* Sweeping Bottom Feedback Arc: 供应商核验 -> 回写合规台账 */}
          <path d="M 604 482 C 604 528, 355 528, 355 460" stroke="#CBD5E1" strokeWidth="3" strokeDasharray="6 6" strokeLinecap="round" />
          <path id="comp-trail-reject" d="M 604 482 C 604 528, 355 528, 355 460" stroke="#D97706" strokeWidth="3.6" strokeDasharray="460" strokeLinecap="round" />
          <path id="comp-trail-confirm" d="M 604 482 C 604 528, 355 528, 355 460" stroke="#059669" strokeWidth="3.6" strokeDasharray="460" strokeLinecap="round" />
          <polygon
            points="355,454 349.5,464 360.5,464"
            fill={ledgerMode === 'allgreen' ? '#059669' : ledgerMode === 'rejected' ? '#D97706' : '#CBD5E1'}
          />

          {/* Bottom Gate Unlock Forward: 供应商核验 -> CAMDS 平台 */}
          <path d="M 692 378 L 746 378" stroke="#CBD5E1" strokeWidth="3.5" strokeLinecap="round" />
          <path id="comp-trail-unlock" d="M 692 378 L 746 378" stroke="#059669" strokeWidth="4" strokeLinecap="round" strokeDasharray="90" />
          <polygon points="750,378 740,372.5 740,383.5" fill={activePhase === 4 ? '#059669' : '#CBD5E1'} />

          {/* =========================================================
              FAR LEFT: DUAL MINIATURE SPREADSHEETS (BOM + 材料清单)
             ========================================================= */}
          <rect id="comp-in-glow" x="16" y="88" width="194" height="348" rx="26" fill="none" stroke="#2563EB" strokeWidth="2.8" />
          <rect x="20" y="92" width="186" height="340" rx="22" fill="#E3ECF8" />

          {/* Sheet 1: BOM */}
          <g transform="translate(38, 112)">
            <rect x="0" y="0" width="150" height="138" rx="15" fill="#FFFFFF" />
            <rect x="12" y="13" width="46" height="20" rx="10" fill="#2563EB" />
            <text x="35" y="26.5" textAnchor="middle" fontFamily="JetBrains Mono, monospace" fontSize="9.5" fontWeight="700" fill="#FFFFFF">
              BOM
            </text>
            <rect x="66" y="20" width="68" height="6" rx="3" fill="#E2E8F0" />

            {/* Clean Spreadsheet Cell Grid */}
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

            {/* Optical Blue Scan Sweep */}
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

            {/* Optical Green Scan Sweep */}
            <g id="mat-scan-bar">
              <rect x="8" y="42" width="134" height="18" rx="6" fill="url(#compScanGreen)" />
              <line x1="12" y1="51" x2="138" y2="51" stroke="#059669" strokeWidth="2" strokeLinecap="round" />
            </g>
          </g>

          {/* =========================================================
              MID-LEFT: 合规台账 (Tall Minimalist Real-Time Status Spine)
             ========================================================= */}
          <g transform="translate(244, 58)">
            <rect id="comp-ledger-glow" x="-4" y="-4" width="230" height="402" rx="24" fill="none" stroke="#2563EB" strokeWidth="2.8" />
            <rect x="0" y="0" width="222" height="394" rx="20" fill="#FFFFFF" />

            <rect x="16" y="16" width="28" height="28" rx="9" fill="#0F172A" />
            <rect x="23" y="23" width="14" height="3" rx="1.5" fill="#60A5FA" />
            <rect x="23" y="28.5" width="10" height="3" rx="1.5" fill="#FB923C" />
            <rect x="23" y="34" width="14" height="3" rx="1.5" fill="#34D399" />

            <text x="52" y="34.5" fontFamily="Inter, Noto Sans SC, sans-serif" fontSize="14.5" fontWeight="800" fill="#0F172A">
              合规台账
            </text>

            <rect x="136" y="18" width="70" height="24" rx="12" fill={ledgerBadge.bg} />
            <text x="171" y="33.5" textAnchor="middle" fontFamily="Inter, Noto Sans SC, sans-serif" fontSize="9.8" fontWeight="700" fill={ledgerBadge.fg}>
              {ledgerBadge.text}
            </text>

            <text x="18" y="62" fontFamily="Inter, Noto Sans SC, sans-serif" fontSize="9.5" fontWeight="600" fill="#94A3B8">
              {sample.assembly}
            </text>

            {/* 3 Airy Real-Time Part Rows (Outer g owns static translate, inner g owns GSAP y/opacity!) */}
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
          </g>

          {/* =========================================================
              TOP RIGHT: WEB PORTAL 1 — CICES 碳排放 (Fast Direct Track)
             ========================================================= */}
          <g transform="translate(592, 20)">
            <rect id="comp-cices-glow" x="-4" y="-4" width="556" height="220" rx="23" fill="none" stroke="#EA580C" strokeWidth="2.8" />
            <rect x="0" y="0" width="548" height="212" rx="19" fill="#FFFFFF" />

            <text x="22" y="33" fontFamily="Inter, Noto Sans SC, sans-serif" fontSize="14.5" fontWeight="800" fill="#0F172A">
              CICES 碳排放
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
          </g>

          {/* =========================================================
              BOTTOM MIDDLE: SCULPTURAL GATE NODE — 供应商核验
             ========================================================= */}
          <g transform="translate(516, 264)">
            <rect id="comp-gate-glow" x="-4" y="-4" width="184" height="226" rx="24" fill="none" stroke="#D97706" strokeWidth="2.8" />
            <rect x="0" y="0" width="176" height="218" rx="20" fill="#FFFFFF" />

            <text x="88" y="33" textAnchor="middle" fontFamily="Inter, Noto Sans SC, sans-serif" fontSize="14" fontWeight="800" fill="#0F172A">
              供应商核验
            </text>

            {/* Gate Pill 1 */}
            <g transform="translate(18, 52)">
              <g id="gate-pill-1">
                <rect
                  x="0"
                  y="0"
                  width="140"
                  height="44"
                  rx="13"
                  fill={gateMode === 'idle' ? '#F8FAFC' : '#ECFDF5'}
                  stroke={gateMode === 'idle' ? '#E2E8F0' : '#A7F3D0'}
                  strokeWidth="1.3"
                />
                <text
                  x="70"
                  y="26.5"
                  textAnchor="middle"
                  fontFamily="Inter, Noto Sans SC, sans-serif"
                  fontSize="12"
                  fontWeight="800"
                  fill={gateMode === 'idle' ? '#94A3B8' : '#059669'}
                >
                  {gateMode === 'idle' ? '骨架待验' : '✓ 批准'}
                </text>
              </g>
            </g>

            {/* Gate Pill 2 */}
            <g transform="translate(18, 106)">
              <g id="gate-pill-2">
                <rect
                  x="0"
                  y="0"
                  width="140"
                  height="44"
                  rx="13"
                  fill={gateMode === 'passed' ? '#ECFDF5' : gateMode === 'rejected' ? '#FFFBEB' : '#F8FAFC'}
                  stroke={gateMode === 'passed' ? '#A7F3D0' : gateMode === 'rejected' ? '#FDE68A' : '#E2E8F0'}
                  strokeWidth="1.3"
                />
                <text
                  x="70"
                  y="26.5"
                  textAnchor="middle"
                  fontFamily="Inter, Noto Sans SC, sans-serif"
                  fontSize="12"
                  fontWeight="800"
                  fill={gateMode === 'passed' ? '#059669' : gateMode === 'rejected' ? '#D97706' : '#94A3B8'}
                >
                  {gateMode === 'passed' ? '✓ 已补正' : gateMode === 'rejected' ? `↩ ${sample.issue2}` : '发泡待验'}
                </text>
              </g>
            </g>

            {/* Gate Pill 3 */}
            <g transform="translate(18, 160)">
              <g id="gate-pill-3">
                <rect
                  x="0"
                  y="0"
                  width="140"
                  height="44"
                  rx="13"
                  fill={gateMode === 'passed' ? '#ECFDF5' : gateMode === 'rejected' ? '#FFF7ED' : '#F8FAFC'}
                  stroke={gateMode === 'passed' ? '#A7F3D0' : gateMode === 'rejected' ? '#FED7AA' : '#E2E8F0'}
                  strokeWidth="1.3"
                />
                <text
                  x="70"
                  y="26.5"
                  textAnchor="middle"
                  fontFamily="Inter, Noto Sans SC, sans-serif"
                  fontSize="12"
                  fontWeight="800"
                  fill={gateMode === 'passed' ? '#059669' : gateMode === 'rejected' ? '#EA580C' : '#94A3B8'}
                >
                  {gateMode === 'passed' ? '✓ 已补齐' : gateMode === 'rejected' ? `↩ ${sample.issue3}` : '表皮待验'}
                </text>
              </g>
            </g>
          </g>

          {/* =========================================================
              BOTTOM RIGHT: WEB PORTAL 2 — CAMDS 平台 (AI Browser Assembly)
             ========================================================= */}
          <g transform="translate(754, 264)">
            <rect id="comp-camds-glow" x="-4" y="-4" width="394" height="226" rx="23" fill="none" stroke="#059669" strokeWidth="2.8" />
            <rect x="0" y="0" width="386" height="218" rx="19" fill="#FFFFFF" />

            <text x="22" y="33" fontFamily="Inter, Noto Sans SC, sans-serif" fontSize="14.5" fontWeight="800" fill="#0F172A">
              CAMDS 平台
            </text>
            <rect x="274" y="15" width="90" height="25" rx="12.5" fill={camdsSent ? '#E6F7F0' : '#EEF2F7'} />
            <text
              x="319"
              y="31"
              textAnchor="middle"
              fontFamily="Inter, Noto Sans SC, sans-serif"
              fontSize="10.2"
              fontWeight="700"
              fill={camdsSent ? '#059669' : '#64748B'}
            >
              {camdsSent ? '已发客户 ✓' : '待台账全绿'}
            </text>

            {/* Clean Browser Assembly Tree Panel */}
            <rect x="20" y="54" width="346" height="144" rx="15" fill="#F8FAFC" />

            {/* Calm Base Tree Elbows */}
            <path d="M 39 84 V 107 H 50" stroke="#CBD5E1" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M 59 115 V 138 H 70" stroke="#CBD5E1" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M 79 146 V 169 H 90" stroke="#CBD5E1" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />

            {/* Animated Active Tree Branches */}
            <path id="camds-branch-1" d="M 39 84 V 107 H 50" stroke="#2563EB" strokeWidth="2.4" strokeDasharray="80" strokeLinecap="round" strokeLinejoin="round" />
            <path id="camds-branch-2" d="M 59 115 V 138 H 70" stroke="#2563EB" strokeWidth="2.4" strokeDasharray="80" strokeLinecap="round" strokeLinejoin="round" />
            <path id="camds-branch-3" d="M 79 146 V 169 H 90" stroke="#059669" strokeWidth="2.6" strokeDasharray="80" strokeLinecap="round" strokeLinejoin="round" />

            {/* Root Assembly Node */}
            <g transform="translate(30, 68)">
              <MiniFolder fill="#60A5FA" tabFill="#2563EB" />
              <rect x="24" y="0" width="108" height="18" rx="9" fill="#DBEAFE" />
              <text x="33" y="12.5" fontFamily="Inter, Noto Sans SC, sans-serif" fontSize="9.5" fontWeight="700" fill="#1D4ED8">
                {sample.assembly}
              </text>
            </g>

            {/* Child Node 1 (Outer g owns static translate, inner g owns GSAP x/opacity!) */}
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

            {/* Child Node 2 */}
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

            {/* Child Node 3 */}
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

            {/* AI Submit Pill Button */}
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

          {/* =========================================================
              TOP-LAYER GLOWING PULSES (Never Clipped)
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
          <g id="comp-orb-reject">
            <circle cx="0" cy="0" r="11" fill="#D97706" fillOpacity="0.24" />
            <circle cx="0" cy="0" r="5.5" fill="#D97706" />
          </g>
          <g id="comp-orb-confirm">
            <circle cx="0" cy="0" r="11" fill="#059669" fillOpacity="0.24" />
            <circle cx="0" cy="0" r="5.5" fill="#059669" />
          </g>
          <g id="comp-orb-unlock">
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
