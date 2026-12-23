import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { gsap } from 'gsap'

interface Props {
  paused: boolean
}

interface HumanLanePlan {
  t16h: number
  t48h: number
  midPeak: number
  dip1At: number
  dip1Val: number
  midRecover: number
  dip2At: number
  dip2Val: number
  finishWeekTime: number // Staggered finish during weeks 3–4 (8.3s .. 10.1s)
}

function randRange(min: number, max: number): number {
  return min + Math.random() * (max - min)
}

function buildRandomHumanPlans(): HumanLanePlan[] {
  const finishSlots = [8.35, 8.95, 9.5, 10.05]
  for (let i = finishSlots.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[finishSlots[i], finishSlots[j]] = [finishSlots[j], finishSlots[i]]
  }

  return finishSlots.map((finishTime, idx) => {
    const fastBias = (10.1 - finishTime) * 4.5
    const t16h = randRange(9, 13.5) + (idx % 2) * 0.5
    const t48h = Math.min(32, t16h + randRange(9, 14))
    const midPeak = Math.min(60, t48h + randRange(15, 22) + fastBias * 0.45)
    const dip1Val = Math.max(t48h + 4, midPeak - randRange(3, 5.5))
    const midRecover = Math.min(82, midPeak + randRange(14, 20))
    const dip2Val = Math.max(midRecover - randRange(2.5, 5), dip1Val + 8)
    return {
      t16h,
      t48h,
      midPeak,
      dip1At: randRange(4.8, 5.5),
      dip1Val,
      midRecover,
      dip2At: randRange(6.9, 7.5),
      dip2Val,
      finishWeekTime: finishTime + randRange(-0.12, 0.12),
    }
  })
}

const ACC_SHOTS = [
  { x: 33, y: 121, color: '#C2410C' },
  { x: 127, y: 193, color: '#EA580C' },
  { x: 38, y: 191, color: '#F97316' },
  { x: 120, y: 111, color: '#EA580C' },
  { x: 94, y: 216, color: '#C2410C' },
] as const

type AccCauseKey = 'comm' | 'mood' | 'exec' | 'std' | 'rework' | 'summary'

const ACC_CAUSES: ReadonlyArray<{
  key: AccCauseKey
  label: string
  iconX: number
  textX: number
  fontSize: number
}> = [
  { key: 'comm', label: '沟通信息失真', iconX: 34, textX: 54, fontSize: 12 },
  { key: 'mood', label: '情绪状态波动', iconX: 34, textX: 54, fontSize: 12 },
  { key: 'exec', label: '执行过程出错', iconX: 34, textX: 54, fontSize: 12 },
  { key: 'std', label: '标准理解不一', iconX: 34, textX: 54, fontSize: 12 },
  { key: 'rework', label: '疲劳返工偏差', iconX: 34, textX: 54, fontSize: 12 },
  { key: 'summary', label: '高离散 · 偏离规范', iconX: 20, textX: 39, fontSize: 11.4 },
]

const BURDEN_CARDS: ReadonlyArray<{
  id: number
  lines: ReadonlyArray<string>
  width: number
  height: number
  rx: number
  gradId: string
  topColor: string
  botColor: string
  stroke: string
  fontSize: number
}> = [
  {
    id: 0,
    lines: ['分工', '不均'],
    width: 58,
    height: 48,
    rx: 13,
    gradId: 'harBurdenGrad0',
    topColor: '#475569',
    botColor: '#334155',
    stroke: '#64748B',
    fontSize: 12,
  },
  {
    id: 1,
    lines: ['信息不对齐'],
    width: 90,
    height: 32,
    rx: 10,
    gradId: 'harBurdenGrad1',
    topColor: '#C81E1E',
    botColor: '#991B1B',
    stroke: '#DC2626',
    fontSize: 11.8,
  },
  {
    id: 2,
    lines: ['低价值工作'],
    width: 90,
    height: 32,
    rx: 10,
    gradId: 'harBurdenGrad2',
    topColor: '#334155',
    botColor: '#1E293B',
    stroke: '#475569',
    fontSize: 11.8,
  },
  {
    id: 3,
    lines: ['无成长'],
    width: 58,
    height: 48,
    rx: 13,
    gradId: 'harBurdenGrad3',
    topColor: '#2546A8',
    botColor: '#1E3A8A',
    stroke: '#3B63D6',
    fontSize: 12.2,
  },
  {
    id: 4,
    lines: ['客户端反复投诉'],
    width: 100,
    height: 32,
    rx: 10,
    gradId: 'harBurdenGrad4',
    topColor: '#B91C1C',
    botColor: '#7F1D1D',
    stroke: '#DC2626',
    fontSize: 11.2,
  },
  {
    id: 5,
    lines: ['耗费时间精力'],
    width: 96,
    height: 32,
    rx: 10,
    gradId: 'harBurdenGrad5',
    topColor: '#6D28D9',
    botColor: '#4C1D95',
    stroke: '#7C3AED',
    fontSize: 11.5,
  },
]

const DEPT_CENTERS = [55, 160, 265] as const

interface BurdenDropPlan {
  cardIdx: number
  dept: 0 | 1 | 2
  stackIndex: 0 | 1 | 2
  landX: number
  tilt: number
}

function buildRandomBurdenPlan(): BurdenDropPlan[] {
  // Always distribute 6 blocks unevenly as [3, 2, 1] across 研发(0), 质量(1), Bex(2)
  const depts: Array<0 | 1 | 2> = [0, 1, 2]
  for (let i = depts.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[depts[i], depts[j]] = [depts[j], depts[i]]
  }
  const slots: Array<0 | 1 | 2> = [depts[0], depts[0], depts[0], depts[1], depts[1], depts[2]]

  // Shuffle drop order of the 6 enlarged semantic burden blocks
  const cardOrder = [0, 1, 2, 3, 4, 5]
  for (let i = cardOrder.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[cardOrder[i], cardOrder[j]] = [cardOrder[j], cardOrder[i]]
  }
  for (let i = slots.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[slots[i], slots[j]] = [slots[j], slots[i]]
  }

  const stackCounts: [number, number, number] = [0, 0, 0]
  const prevTilt: [number, number, number] = [0, 0, 0]

  return cardOrder.map((cardIdx, dropIdx) => {
    const dept = slots[dropIdx]
    const stackIndex = stackCounts[dept] as 0 | 1 | 2
    stackCounts[dept] += 1

    const tilt =
      stackIndex === 0
        ? randRange(-5.2, 5.2)
        : prevTilt[dept] > 0
          ? randRange(-6.2, -2.4)
          : randRange(2.4, 6.2)

    prevTilt[dept] = tilt

    const w = BURDEN_CARDS[cardIdx].width
    const jitter = w >= 96 ? randRange(-1.5, 1.5) : w > 70 ? randRange(-2.5, 2.5) : randRange(-5, 5)
    const minX = w >= 96 ? 55 : w > 70 ? 52 : 42
    const maxX = w >= 96 ? 265 : w > 70 ? 268 : 278
    const landX = Math.min(maxX, Math.max(minX, DEPT_CENTERS[dept] + jitter))
    return { cardIdx, dept, stackIndex, landX, tilt }
  })
}

function AccCauseIcon({ kind, x, y }: { kind: AccCauseKey; x: number; y: number }) {
  return (
    <g transform={`translate(${x}, ${y})`} stroke="#C2410C" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" fill="none">
      {kind === 'comm' && (
        <>
          <path d="M2 3.5h7a1.5 1.5 0 0 1 1.5 1.5v3.5A1.5 1.5 0 0 1 9 10H5.5L3 12v-2H2A1.5 1.5 0 0 1 .5 8.5V5A1.5 1.5 0 0 1 2 3.5Z" />
          <path d="M12.5 2L1.5 12" strokeWidth="1.4" />
        </>
      )}
      {kind === 'mood' && <path d="M1 7h2.5l1.6-4.2L7.4 11l1.8-5.2L10.6 7H13" />}
      {kind === 'exec' && (
        <>
          <circle cx="7" cy="7" r="5.6" />
          <path d="M7 4.2v3.3" />
          <circle cx="7" cy="9.9" r="0.6" fill="#C2410C" stroke="none" />
        </>
      )}
      {kind === 'std' && (
        <>
          <path d="M2 4.5h10M2 9.5h10" />
          <circle cx="5" cy="4.5" r="1.4" fill="#FFF7ED" />
          <circle cx="9.5" cy="9.5" r="1.4" fill="#FFF7ED" />
        </>
      )}
      {kind === 'rework' && (
        <>
          <path d="M11.6 6.2A4.8 4.8 0 1 0 10.8 10" />
          <path d="M12 3.2v3.1H8.9" />
        </>
      )}
      {kind === 'summary' && (
        <>
          <circle cx="3.2" cy="4" r="1.4" fill="#C2410C" stroke="none" />
          <circle cx="10.6" cy="3.2" r="1.4" fill="#EA580C" stroke="none" />
          <circle cx="11.2" cy="10.2" r="1.4" fill="#C2410C" stroke="none" />
          <circle cx="4.2" cy="10.6" r="1.4" fill="#F97316" stroke="none" />
          <path d="M3.2 4l7.4-.8.6 7-7 .4Z" strokeWidth="1" strokeDasharray="2 1.6" strokeOpacity="0.65" />
        </>
      )}
    </g>
  )
}

export function ThreeGainsStage({ paused }: Props) {
  const rootRef = useRef<HTMLDivElement>(null)
  const tlRef = useRef<gsap.core.Timeline | null>(null)
  const pausedRef = useRef(paused)
  pausedRef.current = paused

  // Direct DOM refs for Card 1 timer -> ZERO React re-renders during the 13.8s animation loop!
  const clockNumRef = useRef<HTMLSpanElement>(null)
  const clockUnitRef = useRef<HTMLSpanElement>(null)
  const clockDotRef = useRef<HTMLSpanElement>(null)

  const [cycle, setCycle] = useState(0)

  useEffect(() => {
    if (!tlRef.current) return
    if (paused) tlRef.current.pause()
    else tlRef.current.play()
  }, [paused])

  useLayoutEffect(() => {
    const root = rootRef.current
    if (!root) return

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches

    const setClockDom = (val: string, unit: '小时' | '天' | '周', settled: boolean, animateUnit: boolean) => {
      if (clockNumRef.current && clockNumRef.current.textContent !== val) {
        clockNumRef.current.textContent = val
      }
      if (clockUnitRef.current && clockUnitRef.current.textContent !== unit) {
        clockUnitRef.current.textContent = unit
        if (animateUnit && !reduced) {
          clockUnitRef.current.style.animation = 'none'
          void clockUnitRef.current.offsetWidth
          clockUnitRef.current.style.animation = ''
        }
      }
      if (clockDotRef.current) {
        clockDotRef.current.classList.toggle('is-settled', settled)
      }
    }

    const ctx = gsap.context(() => {
      if (reduced) {
        setClockDom('4', '周', true, false)

        gsap.set('#eff-bar-ai', { attr: { y: 56, height: 214 } })
        gsap.set('#eff-ai-badge', { opacity: 1, y: 0, scale: 1 })
        gsap.set(['#eff-bar-h1', '#eff-bar-h2', '#eff-bar-h3', '#eff-bar-h4'], { attr: { y: 56, height: 214 } })
        gsap.set('#eff-human-done-badge', { opacity: 1, y: 0, scale: 1 })

        gsap.set('.acc-eng-hit', { scale: 1, opacity: 1, transformOrigin: 'center center' })
        gsap.set(['.acc-eng-ripple', '.acc-eng-focus', '.acc-ai-ripple', '#acc-pill-sheen', '#har-ai-shimmer'], { opacity: 0 })
        gsap.set('#acc-eng-hull', { opacity: 1, scale: 1 })
        gsap.set('#acc-ai-core-hit', { scale: 1, opacity: 1, svgOrigin: '240 158' })
        gsap.set('#acc-eng-pill, #acc-ai-pill', { opacity: 1, y: 0, scale: 1 })
        gsap.set('#acc-eng-pill-bg', { fill: '#FFEDD5', stroke: '#FDBA74' })
        gsap.set(['#acc-cause-slot-0', '#acc-cause-slot-1', '#acc-cause-slot-2', '#acc-cause-slot-3', '#acc-cause-slot-4'], { opacity: 0, y: -16 })
        gsap.set('#acc-cause-slot-5', { opacity: 1, y: 0 })

        gsap.set(['#har-card-1', '#har-card-2', '#har-card-3'], { y: 0, x: 0, rotate: 0, opacity: 1 })
        gsap.set('.har-card-plate, .har-card-mint', { attr: { y: 82, height: 208 } })
        gsap.set('.har-card-inner', { y: -34 })
        gsap.set('.har-card-mint', { opacity: 1 })
        gsap.set('.har-card-medallion', { fill: '#FFFFFF', fillOpacity: 0.85 })
        gsap.set('.har-card-name', { fill: '#065F46' })
        gsap.set('.har-card-icon', { stroke: '#059669' })
        gsap.set('#har-status-card', { opacity: 1, y: 0, x: 0 })
        gsap.set('#har-status-bg', { attr: { x: 78, width: 164 }, fill: '#DCFCE7', stroke: '#86EFAC' })
        gsap.set('#har-status-clip-rect', { attr: { x: 79, width: 162 } })
        gsap.set('#har-status-slot-task', { opacity: 0, y: -15 })
        gsap.set('#har-status-slot-ai', { opacity: 1, y: 0 })
        gsap.set(['.har-burden-card', '#har-suction-glow'], { opacity: 0 })
        return
      }

      const humanPlans = buildRandomHumanPlans()

      // Shared 13.8s Continuous Master Timeline (ZERO React re-renders during playback -> silky 60/120fps!)
      const tl = gsap.timeline({
        paused: pausedRef.current,
        onComplete: () => {
          setCycle((c) => c + 1)
        },
      })

      // =============================================================
      // CARD 1: 效率提升 (Direct-DOM Kinetic Timer · Slim AI Pillar · Icon Cards)
      // =============================================================
      const FULL_BAR_H = 204
      const BASE_Y = 260

      const setBar = (selector: string, pct: number, time: number, dur: number, ease = 'power1.inOut') => {
        const h = Math.max(0, (pct / 100) * FULL_BAR_H)
        tl.to(selector, { attr: { y: BASE_Y - h, height: h > 0 ? h + 10 : 0 }, duration: dur, ease }, time)
      }

      const timeObj = { hrs: 0 }
      let lastKey = '0|小时|0'
      const updateClock = () => {
        const h = timeObj.hrs
        let val: string
        let unit: '小时' | '天' | '周'
        let settled = false
        if (h <= 48.01) {
          val = String(Math.round(h))
          unit = '小时'
        } else if (h < 336) {
          val = String(Math.min(13, Math.max(3, Math.floor(h / 24) + 1)))
          unit = '天'
        } else {
          const wk = h < 480 ? 2 : h < 610 ? 3 : 4
          val = String(wk)
          unit = '周'
          settled = h >= 668
        }
        const key = `${val}|${unit}|${settled ? 1 : 0}`
        if (key !== lastKey) {
          lastKey = key
          setClockDom(val, unit, settled, true)
        }
      }

      tl.set(['#eff-bar-ai', '#eff-bar-h1', '#eff-bar-h2', '#eff-bar-h3', '#eff-bar-h4'], {
        attr: { y: BASE_Y, height: 0 },
      }, 0)
        .set('#eff-ai-badge', { opacity: 0, y: 6, scale: 0.96, svgOrigin: '231 28' }, 0)
        .set('#eff-human-done-badge', { opacity: 0, y: 6, scale: 0.96, svgOrigin: '80 157' }, 0)
        .set(timeObj, { hrs: 0 }, 0)
        .call(() => {
          lastKey = '0|小时|0'
          setClockDom('0', '小时', false, false)
        }, [], 0)

      // Continuous uninterrupted flow: 0-16h -> 16-48h -> 3-13天 -> 2-4周
      tl.to(timeObj, { hrs: 16, duration: 1.7, ease: 'none', onUpdate: updateClock }, 0.2)
        .to(timeObj, { hrs: 48, duration: 1.5, ease: 'none', onUpdate: updateClock }, 1.9)
        .to(timeObj, { hrs: 335, duration: 3.0, ease: 'none', onUpdate: updateClock }, 3.4)
        .to(timeObj, { hrs: 672, duration: 3.7, ease: 'none', onUpdate: updateClock }, 6.4)

      setBar('#eff-bar-ai', 100, 0.2, 1.7, 'power2.out')
      tl.to('#eff-ai-badge', { opacity: 1, y: 0, scale: 1, duration: 0.38, ease: 'back.out(1.8)' }, 1.9)

      humanPlans.forEach((plan, idx) => {
        const sel = `#eff-bar-h${idx + 1}`
        setBar(sel, plan.t16h, 0.2, 1.7, 'sine.inOut')
        setBar(sel, plan.t48h, 1.9, 1.5, 'sine.inOut')
        const durToPeak = Math.max(0.75, plan.dip1At - 3.4)
        setBar(sel, plan.midPeak, 3.4, durToPeak, 'sine.inOut')
        setBar(sel, plan.dip1Val, plan.dip1At, 0.85, 'sine.inOut')
        const recoverStart = plan.dip1At + 0.88
        const recoverDur = Math.max(0.75, plan.dip2At - recoverStart)
        setBar(sel, plan.midRecover, recoverStart, recoverDur, 'sine.inOut')
        setBar(sel, plan.dip2Val, plan.dip2At, 0.8, 'sine.inOut')
        const finalStart = plan.dip2At + 0.82
        const finalDur = Math.max(0.9, plan.finishWeekTime - finalStart)
        setBar(sel, 100, finalStart, finalDur, 'power1.out')
      })

      // 2.8s Conclusion Hold
      tl.to('#eff-human-done-badge', { opacity: 1, y: 0, scale: 1, duration: 0.38, ease: 'back.out(1.6)' }, 10.12)

      // Silky Reset
      tl.to(['#eff-ai-badge', '#eff-human-done-badge'], { opacity: 0, duration: 0.38 }, 12.9)
        .to(['#eff-bar-ai', '#eff-bar-h1', '#eff-bar-h2', '#eff-bar-h3', '#eff-bar-h4'], {
          attr: { y: BASE_Y, height: 0 },
          duration: 0.62,
          ease: 'power2.inOut',
        }, 13.0)

      // =============================================================
      // CARD 2: 准确性提升 (Butter-Smooth Zero-Re-Render Clipped Roll + 100% 精准执行!)
      // =============================================================
      const allCauseSlots = ACC_CAUSES.map((_, i) => `#acc-cause-slot-${i}`)

      tl.set('.acc-eng-hit', { scale: 0, opacity: 0, transformOrigin: 'center center' }, 0)
        .set('.acc-eng-ripple', { attr: { r: 6 }, opacity: 0 }, 0)
        .set('.acc-eng-focus', { attr: { r: 10 }, opacity: 0 }, 0)
        .set('#acc-eng-hull', { opacity: 0, scale: 0.92, svgOrigin: '80 158' }, 0)
        .set('#acc-ai-core-hit', { scale: 0, opacity: 0, svgOrigin: '240 158' }, 0)
        .set('.acc-ai-ripple', { attr: { r: 12 }, opacity: 0 }, 0)
        .set('#acc-eng-pill', { opacity: 0, y: 5 }, 0)
        .set('#acc-eng-pill-bg', { fill: '#FFF7ED', stroke: '#FED7AA' }, 0)
        .set('#acc-pill-sheen', { x: -56, opacity: 0 }, 0)
        .set(allCauseSlots, { y: 16, opacity: 0 }, 0)
        .set('.acc-slot-icon', { scale: 1 }, 0)
        .set('#acc-ai-pill', { opacity: 0, y: 5, scale: 0.97, svgOrigin: '240 28' }, 0)

      // Zero-collision, rock-steady clipped roll (NO parent scale jitter -> 120fps fluid glyph glide!)
      const rollCauseSlot = (fromIdx: number | null, toIdx: number, at: number, isSummary = false) => {
        const toCause = ACC_CAUSES[toIdx]
        const iconOrigin = `${toCause.iconX + 7} 28`

        if (fromIdx === null) {
          tl.to('#acc-eng-pill', { opacity: 1, y: 0, duration: 0.42, ease: 'power3.out' }, at)
            .fromTo(
              `#acc-cause-slot-${toIdx}`,
              { y: 14, opacity: 0 },
              { y: 0, opacity: 1, duration: 0.44, ease: 'power3.out' },
              at + 0.04,
            )
            .fromTo(
              `#acc-cause-slot-${toIdx} .acc-slot-icon`,
              { scale: 0.86, svgOrigin: iconOrigin },
              { scale: 1, duration: 0.44, ease: 'power3.out' },
              at + 0.04,
            )
        } else {
          // Clean swift upward exit (0.24s) followed by seamless unified rise-in (at + 0.14s) -> zero double-exposure collision!
          tl.to(
            `#acc-cause-slot-${fromIdx}`,
            { y: -15, opacity: 0, duration: 0.24, ease: 'power2.out' },
            at,
          )
            .fromTo(
              `#acc-cause-slot-${toIdx}`,
              { y: 15, opacity: 0 },
              { y: 0, opacity: 1, duration: isSummary ? 0.48 : 0.44, ease: 'power3.out' },
              at + 0.14,
            )
            .fromTo(
              `#acc-cause-slot-${toIdx} .acc-slot-icon`,
              { scale: 0.88, svgOrigin: iconOrigin },
              { scale: 1, duration: isSummary ? 0.48 : 0.44, ease: 'power3.out' },
              at + 0.14,
            )
        }

        // Whisper-soft border illumination + silk highlight sweep (no jittery container scaling)
        if (isSummary) {
          tl.to('#acc-eng-pill-bg', { fill: '#FFEDD5', stroke: '#FDBA74', duration: 0.46, ease: 'power2.out' }, at + 0.08)
        } else {
          tl.to('#acc-eng-pill-bg', { stroke: '#FB923C', duration: 0.18, ease: 'power2.out' }, at + 0.06)
            .to('#acc-eng-pill-bg', { stroke: '#FED7AA', duration: 0.48, ease: 'power2.out' }, at + 0.24)
        }

        tl.fromTo(
          '#acc-pill-sheen',
          { x: -56, opacity: 0.55 },
          { x: 174, opacity: 0, duration: 0.58, ease: 'power2.inOut' },
          at + 0.08,
        )
      }

      // 5 synchronized precision shots (1.45s apart so every cause breathes smoothly)
      const shotTimes = [0.9, 2.35, 3.8, 5.25, 6.7]

      shotTimes.forEach((t, idx) => {
        rollCauseSlot(idx === 0 ? null : idx - 1, idx, t, false)

        // Left Engineer scattered off-center hit + exact-center radius ripple + active shot focus ring
        tl.to(`#acc-eng-hit-${idx + 1}`, { scale: 1, opacity: 1, duration: 0.34, ease: 'back.out(2.2)' }, t)
          .fromTo(
            `#acc-eng-rip-${idx + 1}`,
            { attr: { r: 6 }, opacity: 0.85 },
            { attr: { r: 22 }, opacity: 0, duration: 0.95, ease: 'power2.out' },
            t,
          )
          .fromTo(
            `#acc-eng-focus-${idx + 1}`,
            { attr: { r: 9.5 }, opacity: 0.95 },
            { attr: { r: 12.5 }, opacity: 0.95, duration: 0.28, ease: 'power2.out' },
            t,
          )
          .to(`#acc-eng-focus-${idx + 1}`, { opacity: 0, duration: 0.25, ease: 'power1.in' }, t + 1.15)
          // Right AI Agent dead-center bullseye pulse + mathematically concentric blue radius ripple
          .to('#acc-ai-core-hit', { scale: 1, opacity: 1, duration: 0.28, ease: 'back.out(2.2)' }, t)
          .fromTo(
            `#acc-ai-rip-${idx + 1}`,
            { attr: { r: 12 }, opacity: 0.72 },
            { attr: { r: 72 }, opacity: 0, duration: 1.15, ease: 'power2.out' },
            t,
          )

        if (idx === 0) {
          tl.to('#acc-ai-pill', { opacity: 1, y: 0, scale: 1, duration: 0.4, ease: 'power3.out' }, t + 0.06)
        } else {
          tl.to('#acc-ai-pill-bg', { stroke: '#60A5FA', duration: 0.16, ease: 'power2.out' }, t)
            .to('#acc-ai-pill-bg', { stroke: '#BFDBFE', duration: 0.42, ease: 'power2.out' }, t + 0.16)
        }
      })

      // After shot 5 finishes its spotlight: draw scatter hull & glide cleanly into summary conclusion
      tl.to('#acc-eng-hull', { opacity: 1, scale: 1, duration: 0.55, ease: 'power2.out' }, 7.25)
      rollCauseSlot(4, 5, 8.15, true)

      // Silky Reset (12.9s -> 13.65s)
      tl.to(['.acc-eng-hit', '.acc-eng-focus', '#acc-eng-hull', '#acc-ai-core-hit', '#acc-eng-pill', '#acc-ai-pill'], {
        opacity: 0,
        duration: 0.42,
        ease: 'power2.inOut',
      }, 12.9)

      // =============================================================
      // CARD 3: 团队和谐度提升 (Auto-Fit Black「客户端Task」-> Enlarged Deep Blocks -> Auto-Fit「AI取代重复性工作」!)
      // =============================================================
      const burdenPlan = buildRandomBurdenPlan()
      const CARD_BOT = 290
      const REST_TOP = 142
      const REST_H = CARD_BOT - REST_TOP // 148
      const LIB_TOP = 82
      const LIB_H = CARD_BOT - LIB_TOP // 208

      // Dynamic snug pill widths (centered at x = 160)
      const TASK_PILL = { x: 95, width: 130 }
      const AI_PILL = { x: 78, width: 164 }

      // Initial clean slate state
      tl.set(['#har-card-1', '#har-card-2', '#har-card-3'], { x: 0, y: 0, opacity: 1, rotate: 0, transformOrigin: 'center bottom' }, 0)
        .set('.har-card-plate, .har-card-mint', { attr: { y: REST_TOP, height: REST_H } }, 0)
        .set('.har-card-plate', { fill: '#F1F5F9' }, 0)
        .set('.har-card-mint', { opacity: 0 }, 0)
        .set('.har-card-inner', { y: 0 }, 0)
        .set('.har-card-medallion', { fill: '#E2E8F0', fillOpacity: 0.9 }, 0)
        .set('.har-card-name', { fill: '#0F172A' }, 0)
        .set('.har-card-icon', { stroke: '#334155' }, 0)
        .set('#har-status-card', { opacity: 0, y: -6, x: 0 }, 0)
        .set('#har-status-bg', { attr: { x: TASK_PILL.x, width: TASK_PILL.width }, fill: '#0F172A', stroke: '#0F172A' }, 0)
        .set('#har-status-clip-rect', { attr: { x: TASK_PILL.x + 1, width: TASK_PILL.width - 2 } }, 0)
        .set('#har-status-slot-task', { y: 14, opacity: 0 }, 0)
        .set('#har-status-slot-ai', { y: 15, opacity: 0 }, 0)
        .set('#har-ai-shimmer', { x: 40, opacity: 0 }, 0)
        .set('#har-suction-glow', { opacity: 0, scale: 0.85, svgOrigin: '160 48' }, 0)
        .set('#har-replace-spin', { rotation: 0, svgOrigin: '105 27' }, 0)
        .set('#har-replace-spark', { scale: 1, svgOrigin: '105 27' }, 0)
        .set('.har-burden-card', { x: 160, y: 42, scale: 0.35, rotation: 0, opacity: 0 }, 0)

      // Act 1 (0.2s): Auto-fit obsidian-black「客户端Task」pill arrives cleanly at top
      tl.to('#har-status-card', { opacity: 1, y: 0, duration: 0.42, ease: 'power3.out' }, 0.2)
        .to('#har-status-slot-task', { y: 0, opacity: 1, duration: 0.42, ease: 'power3.out' }, 0.24)

      // Act 2 (0.65s .. 3.8s):「客户端Task」throws 6 enlarged deep blocks ([3, 2, 1]) onto 研发 / 质量 / Bex!
      // Refined 3-step light-to-mid greyscale evenly interpolated between #F1F5F9 and #CBD5E1:
      // Rest #F1F5F9 -> 1 burden #E5EBF2 -> 2 burdens #D8E0EB -> 3 burdens #CBD5E1
      const STRESS_THEMES = [
        { top: 156, innerY: 10, plate: '#E5EBF2', medallion: '#D5DEE9', medallionOp: 0.9, icon: '#334155', name: '#0F172A' },
        { top: 168, innerY: 18, plate: '#D8E0EB', medallion: '#C4CFE0', medallionOp: 0.9, icon: '#1E293B', name: '#0F172A' },
        { top: 180, innerY: 25, plate: '#CBD5E1', medallion: '#B6C3D5', medallionOp: 0.9, icon: '#0F172A', name: '#0F172A' },
      ] as const

      const dropTimes = [0.65, 1.18, 1.72, 2.26, 2.8, 3.34]
      const deptStacks: [BurdenDropPlan[], BurdenDropPlan[], BurdenDropPlan[]] = [[], [], []]

      burdenPlan.forEach((item, stepIdx) => {
        const tDrop = dropTimes[stepIdx]
        const tHit = tDrop + 0.42
        const theme = STRESS_THEMES[item.stackIndex]
        const newTop = theme.top
        const newH = CARD_BOT - newTop
        const cardSel = `#har-burden-${item.cardIdx}`
        const deptSel = `#har-card-${item.dept + 1}`
        const plateSel = `${deptSel} .har-card-plate, ${deptSel} .har-card-mint`
        const innerSel = `${deptSel} .har-card-inner`
        const deptTilt = item.dept === 0 ? -1.4 : item.dept === 2 ? 1.4 : item.tilt > 0 ? 1.1 : -1.1

        // Recompute exact stacked center Y for all blocks on this department after head squishes to newTop
        const stack = deptStacks[item.dept]
        stack.push(item)
        const stackedYs: number[] = []
        let cursorY = newTop + 3
        stack.forEach((sItem, idxInStack) => {
          const hh = BURDEN_CARDS[sItem.cardIdx].height / 2
          const cy = idxInStack === 0 ? cursorY - hh : cursorY - hh + 5
          stackedYs.push(cy)
          cursorY = cy - hh
        })

        // Move already-landed blocks on this department downward as the department tile squishes further
        for (let k = 0; k < stack.length - 1; k++) {
          tl.to(`#har-burden-${stack[k].cardIdx}`, { y: stackedYs[k], duration: 0.26, ease: 'power2.out' }, tHit)
        }

        const landY = stackedYs[stackedYs.length - 1]

        // Subtle downward ejection pulse on black「客户端Task」pill
        tl.to('#har-status-card', { y: 2.2, duration: 0.09, ease: 'power2.out' }, tDrop)
          .to('#har-status-card', { y: 0, duration: 0.2, ease: 'power2.out' }, tDrop + 0.09)

        // Enlarged block launches from beneath「客户端Task」and drops with gravity onto department head
        tl.fromTo(
          cardSel,
          { x: 160, y: 42, scale: 0.35, rotation: randRange(-14, 14), opacity: 0 },
          { x: item.landX, y: landY, scale: 1, rotation: item.tilt, opacity: 1, duration: 0.42, ease: 'power2.in' },
          tDrop,
        )
          .to(cardSel, { y: landY + 3.5, duration: 0.08, ease: 'power1.out' }, tHit)
          .to(cardSel, { y: landY, duration: 0.18, ease: 'power2.out' }, tHit + 0.08)

        // Department tile compresses + shifts clearly in stress color (peach -> orange -> crimson-rose!)
        tl.to(plateSel, { attr: { y: newTop, height: newH }, duration: 0.3, ease: 'power2.out' }, tHit)
          .to(`${deptSel} .har-card-plate`, { fill: theme.plate, duration: 0.32, ease: 'power2.out' }, tHit)
          .to(`${deptSel} .har-card-medallion`, { fill: theme.medallion, fillOpacity: theme.medallionOp, duration: 0.32 }, tHit)
          .to(`${deptSel} .har-card-icon`, { stroke: theme.icon, duration: 0.32 }, tHit)
          .to(`${deptSel} .har-card-name`, { fill: theme.name, duration: 0.32 }, tHit)
          .to(innerSel, { y: theme.innerY, duration: 0.3, ease: 'power2.out' }, tHit)
          .to(deptSel, { rotate: deptTilt * (item.stackIndex + 1) * 0.68, duration: 0.26, ease: 'power2.out' }, tHit)
      })

      // Subtle stressed micro-sway while burdens pile heavily (4.25s .. 5.6s)
      tl.to('.har-burden-card', { y: '+=2', duration: 0.65, yoyo: true, repeat: 1, ease: 'sine.inOut' }, 4.25)

      // Act 3 (5.85s): Dynamic-Island Auto-Width Morph from black「客户端Task」(130px) -> emerald「AI取代重复性工作」(164px)!
      tl.to('#har-status-slot-task', { y: -15, opacity: 0, duration: 0.24, ease: 'power2.out' }, 5.85)
        .fromTo('#har-status-slot-ai', { y: 15, opacity: 0 }, { y: 0, opacity: 1, duration: 0.44, ease: 'power3.out' }, 5.99)
        .to(
          '#har-status-bg',
          { attr: { x: AI_PILL.x, width: AI_PILL.width }, fill: '#DCFCE7', stroke: '#86EFAC', duration: 0.44, ease: 'power3.out' },
          5.9,
        )
        .to('#har-status-clip-rect', { attr: { x: AI_PILL.x + 1, width: AI_PILL.width - 2 }, duration: 0.44, ease: 'power3.out' }, 5.9)
        .fromTo('#har-ai-shimmer', { x: 40, opacity: 0.65 }, { x: 260, opacity: 0, duration: 0.72, ease: 'power2.inOut' }, 6.0)
        .to('#har-replace-spin', { rotation: 360, duration: 2.5, ease: 'power1.inOut' }, 6.05)
        .to('#har-replace-spark', { scale: 1.24, duration: 0.52, yoyo: true, repeat: 3, ease: 'sine.inOut' }, 6.1)
        // Soft emerald magnetic aura blooms under the AI pill during suction
        .to('#har-suction-glow', { opacity: 0.78, scale: 1.06, duration: 0.45, ease: 'power2.out' }, 6.05)
        .to('#har-suction-glow', { opacity: 0, scale: 0.9, duration: 0.55, ease: 'power2.in' }, 7.45)

      // Phase 3A (6.16s): Zero-gravity lift + Phase 3B: Magnetic vortex suction straight into top AI pill!
      burdenPlan.forEach((item, idx) => {
        const cardSel = `#har-burden-${item.cardIdx}`
        const tLift = 6.16 + idx * 0.04
        const tSuck = 6.45 + idx * 0.085

        tl.to(cardSel, { y: '-=10', rotation: item.tilt + (item.tilt > 0 ? 4 : -4), duration: 0.26, ease: 'power2.out' }, tLift)
          .to(
            cardSel,
            {
              x: 160,
              y: 27,
              scale: 0.12,
              rotation: item.landX < 160 ? 32 : -32,
              opacity: 0,
              duration: 0.56,
              ease: 'power3.in',
            },
            tSuck,
          )
          .to('#har-status-bg', { stroke: '#34D399', duration: 0.12, ease: 'power2.out' }, tSuck + 0.44)
          .to('#har-status-bg', { stroke: '#86EFAC', duration: 0.28, ease: 'power2.out' }, tSuck + 0.56)
      })

      // Act 4 (7.1s .. 12.9s): Elastic Spring-Back Liberation -> 3 tall mint tiles aligned in calm harmony!
      tl.to('.har-card-plate, .har-card-mint', { attr: { y: LIB_TOP, height: LIB_H }, duration: 0.82, ease: 'back.out(1.35)' }, 7.1)
        .to('.har-card-inner', { y: -34, duration: 0.82, ease: 'back.out(1.35)' }, 7.1)
        .to(['#har-card-1', '#har-card-2', '#har-card-3'], { rotate: 0, x: 0, y: 0, duration: 0.72, ease: 'power3.out' }, 7.05)
        .to('.har-card-mint', { opacity: 1, duration: 0.62, ease: 'power2.out' }, 7.2)
        .to('.har-card-medallion', { fill: '#FFFFFF', fillOpacity: 0.85, duration: 0.55 }, 7.2)
        .to('.har-card-name', { fill: '#065F46', duration: 0.5 }, 7.2)
        .to('.har-card-icon', { stroke: '#059669', duration: 0.5 }, 7.2)
        .fromTo('#har-ai-shimmer', { x: 40, opacity: 0.55 }, { x: 260, opacity: 0, duration: 0.75, ease: 'power2.inOut' }, 7.45)
        .to(['#har-card-1', '#har-card-2', '#har-card-3'], {
          y: -5,
          duration: 1.0,
          yoyo: true,
          repeat: 1,
          ease: 'sine.inOut',
        }, 8.85)

      // Silky Synchronized Reset (12.9s -> 13.7s)
      tl.to('#har-status-card', { opacity: 0, duration: 0.4 }, 12.9)
        .to('.har-card-plate, .har-card-mint', { attr: { y: REST_TOP, height: REST_H }, duration: 0.58, ease: 'power2.inOut' }, 13.0)
        .to('.har-card-inner', { y: 0, duration: 0.58, ease: 'power2.inOut' }, 13.0)
        .to('.har-card-plate', { fill: '#F1F5F9', duration: 0.55 }, 13.0)
        .to('.har-card-mint', { opacity: 0, duration: 0.55 }, 13.0)
        .to('.har-card-medallion', { fill: '#E2E8F0', fillOpacity: 0.9, duration: 0.55 }, 13.0)
        .to('.har-card-name', { fill: '#0F172A', duration: 0.55 }, 13.0)
        .to('.har-card-icon', { stroke: '#334155', duration: 0.55 }, 13.0)
        .to({}, { duration: 0.12 }, 13.68)

      tlRef.current = tl
    }, root)

    return () => {
      tlRef.current?.kill()
      ctx.revert()
    }
  }, [cycle])

  return (
    <div ref={rootRef}>
      <div className="gains-grid">
        {/* =========================================================
            CARD 1: 效率提升 (Direct-DOM Kinetic Timer · Slim AI Pillar · Icon Cards)
           ========================================================= */}
        <article className="gain-card gain-card--blue">
          <header className="gain-card__head">
            <h3 className="gain-card__title">效率提升</h3>
            <div className="gain-card__clock-inline" aria-live="off">
              <span ref={clockDotRef} className="gain-card__clock-dot" aria-hidden="true" />
              <span ref={clockNumRef} className="gain-card__clock-num">0</span>
              <span className="gain-card__clock-unit-slot">
                <span ref={clockUnitRef} className="gain-card__clock-unit">
                  小时
                </span>
              </span>
            </div>
          </header>

          <div className="gain-card__chart">
            <svg
              className="gain-svg"
              viewBox="0 0 320 316"
              fill="none"
              role="img"
              aria-label="效率提升柱状对比：时间从0到48小时、3到13天、2到4周连续滚动，右侧蓝色AI Agent单柱16小时即达100%领先20天以上，左侧四根饱满橘色工程师柱含返工起伏在3至4周陆续完工"
            >
              <defs>
                <clipPath id="effBarClip">
                  <rect x="10" y="50" width="300" height="210" />
                </clipPath>
                <linearGradient id="effHumanGrad1" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#D45218" />
                  <stop offset="48%" stopColor="#C2410C" />
                  <stop offset="100%" stopColor="#A6360A" />
                </linearGradient>
                <linearGradient id="effHumanGrad2" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#F46A1A" />
                  <stop offset="48%" stopColor="#EA580C" />
                  <stop offset="100%" stopColor="#CC4809" />
                </linearGradient>
                <linearGradient id="effHumanGrad3" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#FB862C" />
                  <stop offset="48%" stopColor="#F97316" />
                  <stop offset="100%" stopColor="#DC5F0E" />
                </linearGradient>
                <linearGradient id="effHumanGrad4" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#FDA858" />
                  <stop offset="48%" stopColor="#FB923C" />
                  <stop offset="100%" stopColor="#E87A24" />
                </linearGradient>
                <linearGradient id="effAiBarGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#3B82F6" />
                  <stop offset="45%" stopColor="#2563EB" />
                  <stop offset="100%" stopColor="#1D4ED8" />
                </linearGradient>
                <filter id="effBadgeShadow" x="-15%" y="-25%" width="130%" height="165%">
                  <feDropShadow dx="0" dy="3" stdDeviation="4" floodColor="#0F172A" floodOpacity="0.12" />
                </filter>
              </defs>

              {/* Clean 100% finish line + bold 100% label */}
              <line x1="10" y1="56" x2="310" y2="56" stroke="#CBD5E1" strokeWidth="1.2" strokeDasharray="4 4" />
              <text x="10" y="45" fontFamily="JetBrains Mono, monospace" fontSize="12.5" fontWeight="800" fill="#64748B">
                100%
              </text>

              {/* Flat-bottom clipped vertical columns (4×26=104 subtle top-lit gradients matching sleek 56px AI pillar) */}
              <g clipPath="url(#effBarClip)">
                <rect id="eff-bar-h1" x="28" y="260" width="26" height="0" rx="5" fill="url(#effHumanGrad1)" stroke="#FFFFFF" strokeWidth="0.9" />
                <rect id="eff-bar-h2" x="54" y="260" width="26" height="0" rx="5" fill="url(#effHumanGrad2)" stroke="#FFFFFF" strokeWidth="0.9" />
                <rect id="eff-bar-h3" x="80" y="260" width="26" height="0" rx="5" fill="url(#effHumanGrad3)" stroke="#FFFFFF" strokeWidth="0.9" />
                <rect id="eff-bar-h4" x="106" y="260" width="26" height="0" rx="5" fill="url(#effHumanGrad4)" stroke="#FFFFFF" strokeWidth="0.9" />

                <rect id="eff-bar-ai" x="212" y="260" width="56" height="0" rx="11" fill="url(#effAiBarGrad)" />
              </g>

              <line x1="10" y1="260" x2="310" y2="260" stroke="#CBD5E1" strokeWidth="1.4" />

              {/* Clean Floating Completion Icon Card over full-color orange bars */}
              <g id="eff-human-done-badge" filter="url(#effBadgeShadow)">
                <rect x="8" y="142" width="144" height="30" rx="15" fill="#FFFFFF" stroke="#FED7AA" strokeWidth="1.2" />
                <g transform="translate(20, 151)" stroke="#EA580C" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" fill="none">
                  <path d="M10.2 5.2A4.4 4.4 0 1 0 9.4 8.8" />
                  <path d="M10.6 2.4v2.9H7.7" />
                </g>
                <text x="36" y="160.5" fontFamily="Inter, Noto Sans SC, sans-serif" fontSize="10" fontWeight="800" fill="#C2410C">
                  耗时 3–4 周（含返工）
                </text>
              </g>

              {/* Prominent AI Agent Completion Icon Card (enlarged unified 34px top row y=10..44) */}
              <g id="eff-ai-badge">
                <rect x="140" y="10" width="174" height="34" rx="17" fill="#EAF1FE" stroke="#BFDBFE" strokeWidth="1.2" />
                <path
                  d="M159.5 20L153.5 28.2h4.6l-1 6L163.2 26h-4.6l.9-6Z"
                  fill="#2563EB"
                />
                <text x="169" y="31.5" textRendering="geometricPrecision" fontFamily="Inter, Noto Sans SC, sans-serif" fontSize="11.4" fontWeight="800" fill="#1D4ED8">
                  16小时完工 · 领先20+天
                </text>
              </g>

              {/* Unified Bottom Icon-Card Row (y = 276..308 across all 3 cards) */}
              <g>
                <rect x="16" y="276" width="128" height="32" rx="16" fill="#FFF7ED" />
                <g transform="translate(36, 285)" stroke="#C2410C" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" fill="none">
                  <circle cx="4.8" cy="4.2" r="2.1" />
                  <path d="M1.2 11.4c.5-2 2-3.1 3.6-3.1s3.1 1.1 3.6 3.1" />
                  <circle cx="9.8" cy="4.8" r="1.7" />
                  <path d="M9.6 8.6c1.3.2 2.4 1.1 2.8 2.8" />
                </g>
                <text x="54" y="296.5" fontFamily="Inter, Noto Sans SC, sans-serif" fontSize="12.5" fontWeight="800" fill="#C2410C">
                  工程师 × 4
                </text>
              </g>

              <g>
                <rect x="176" y="276" width="128" height="32" rx="16" fill="#EFF6FF" />
                <path
                  d="M207 284.8l1.4 3.8 3.8 1.4-3.8 1.4-1.4 3.8-1.4-3.8-3.8-1.4 3.8-1.4 1.4-3.8Z"
                  fill="#2563EB"
                />
                <text x="219" y="296.5" fontFamily="Inter, sans-serif" fontSize="12.5" fontWeight="800" fill="#0F172A">
                  AI Agent
                </text>
              </g>
            </svg>
          </div>
        </article>

        {/* =========================================================
            CARD 2: 准确性提升 (Butter-Smooth Zero-Re-Render Clipped Roll + 100% 精准执行!)
           ========================================================= */}
        <article className="gain-card gain-card--orange">
          <header className="gain-card__head">
            <h3 className="gain-card__title">准确性提升</h3>
          </header>

          <div className="gain-card__chart">
            <svg
              className="gain-svg"
              viewBox="0 0 320 316"
              fill="none"
              role="img"
              aria-label="交付物规范双靶心对比：左侧橘色工程师靶盘5发落点分别对应沟通信息失真、情绪状态波动、执行过程出错、标准理解不一、疲劳返工偏差并呈现高离散偏离规范，右侧蓝色AI Agent靶盘每次100%精准执行命中唯一圆心"
            >
              <defs>
                <clipPath id="accPillClip">
                  <rect x="5" y="11" width="149" height="32" rx="16" />
                </clipPath>
                <linearGradient id="accSheenGrad" x1="0" y1="0" x2="1" y2="0">
                  <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0" />
                  <stop offset="50%" stopColor="#FFFFFF" stopOpacity="0.82" />
                  <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
                </linearGradient>
              </defs>

              {/* Top-left live 1-shot-1-cause butter-smooth clipped vertical roll (enlarged 34px top row y=10..44) */}
              <g id="acc-eng-pill">
                <rect id="acc-eng-pill-bg" x="4" y="10" width="151" height="34" rx="17" fill="#FFF7ED" stroke="#FED7AA" strokeWidth="1.2" />
                <g clipPath="url(#accPillClip)">
                  <polygon
                    id="acc-pill-sheen"
                    points="0,10 44,10 32,44 -12,44"
                    fill="url(#accSheenGrad)"
                  />
                  {ACC_CAUSES.map((cause, idx) => (
                    <g key={cause.key} id={`acc-cause-slot-${idx}`}>
                      <g className="acc-slot-icon">
                        <AccCauseIcon kind={cause.key} x={cause.iconX} y={20} />
                      </g>
                      <text
                        x={cause.textX}
                        y="31.5"
                        textRendering="geometricPrecision"
                        fontFamily="Inter, Noto Sans SC, sans-serif"
                        fontSize={cause.fontSize}
                        fontWeight="800"
                        fill="#C2410C"
                      >
                        {cause.label}
                      </text>
                    </g>
                  ))}
                </g>
              </g>

              {/* Top-right AI Agent 100% 精准执行 icon card (enlarged 34px top row y=10..44) */}
              <g id="acc-ai-pill">
                <rect id="acc-ai-pill-bg" x="165" y="10" width="151" height="34" rx="17" fill="#EAF1FE" stroke="#BFDBFE" strokeWidth="1.2" />
                <g transform="translate(188, 20)" stroke="#1D4ED8" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round" fill="none">
                  <circle cx="7" cy="7" r="5.8" />
                  <path d="M4.5 7.1l1.8 1.8 3.3-3.5" />
                </g>
                <text x="208" y="31.5" textRendering="geometricPrecision" fontFamily="Inter, Noto Sans SC, sans-serif" fontSize="12" fontWeight="800" fill="#1D4ED8">
                  100% 精准执行
                </text>
              </g>

              {/* -------- LEFT BULLSEYE: 工程师 (Enlarged r=74 · cx=80, cy=158) -------- */}
              <g>
                <circle cx="80" cy="158" r="74" fill="#FFEDD5" />
                <circle cx="80" cy="158" r="50" fill="#FED7AA" />
                <circle cx="80" cy="158" r="25" fill="#FDBA74" />
                <line x1="6" y1="158" x2="154" y2="158" stroke="#FB923C" strokeWidth="1" strokeOpacity="0.45" />
                <line x1="80" y1="84" x2="80" y2="232" stroke="#FB923C" strokeWidth="1" strokeOpacity="0.45" />

                {/* Translucent dispersion hull connecting the 5 scattered hits */}
                <polygon
                  id="acc-eng-hull"
                  points="33,121 120,111 127,193 94,216 38,191"
                  fill="#EA580C"
                  fillOpacity="0.14"
                  stroke="#EA580C"
                  strokeWidth="1.4"
                  strokeOpacity="0.52"
                  strokeDasharray="4 3"
                />

                {/* 5 Scattered Off-Center Orange Hits + Ripples + Active Cause Focus Ring */}
                {ACC_SHOTS.map((pt, i) => (
                  <g key={i}>
                    <circle
                      id={`acc-eng-focus-${i + 1}`}
                      className="acc-eng-focus"
                      cx={pt.x}
                      cy={pt.y}
                      r="10"
                      opacity="0"
                      fill="none"
                      stroke="#EA580C"
                      strokeWidth="1.8"
                      strokeDasharray="3 2"
                    />
                    <circle
                      id={`acc-eng-rip-${i + 1}`}
                      className="acc-eng-ripple"
                      cx={pt.x}
                      cy={pt.y}
                      r="6"
                      opacity="0"
                      fill="none"
                      stroke={pt.color}
                      strokeWidth="2"
                    />
                    <circle
                      id={`acc-eng-hit-${i + 1}`}
                      className="acc-eng-hit"
                      cx={pt.x}
                      cy={pt.y}
                      r="6.6"
                      fill={pt.color}
                      stroke="#FFFFFF"
                      strokeWidth="2.2"
                    />
                  </g>
                ))}
              </g>

              {/* -------- RIGHT BULLSEYE: AI Agent (Enlarged r=74 · cx=240, cy=158) -------- */}
              <g>
                <circle cx="240" cy="158" r="74" fill="#DBEAFE" />
                <circle cx="240" cy="158" r="50" fill="#BFDBFE" />
                <circle cx="240" cy="158" r="25" fill="#93C5FD" />
                <line x1="166" y1="158" x2="314" y2="158" stroke="#60A5FA" strokeWidth="1" strokeOpacity="0.52" />
                <line x1="240" y1="84" x2="240" y2="232" stroke="#60A5FA" strokeWidth="1" strokeOpacity="0.52" />

                {/* 5 Mathematically Concentric Blue Ripples from Dead Center */}
                {[1, 2, 3, 4, 5].map((n) => (
                  <circle
                    key={n}
                    id={`acc-ai-rip-${n}`}
                    className="acc-ai-ripple"
                    cx="240"
                    cy="158"
                    r="12"
                    opacity="0"
                    fill="none"
                    stroke="#2563EB"
                    strokeWidth="2.2"
                  />
                ))}

                {/* Single Razor-Sharp Dead-Center Bullseye Core */}
                <g id="acc-ai-core-hit">
                  <circle cx="240" cy="158" r="14" fill="#2563EB" fillOpacity="0.24" />
                  <circle cx="240" cy="158" r="8.6" fill="#2563EB" stroke="#FFFFFF" strokeWidth="2.4" />
                </g>
              </g>

              {/* Unified Bottom Icon-Card Row (exact match with Card 1 & Card 3) */}
              <g>
                <rect x="16" y="276" width="128" height="32" rx="16" fill="#FFF7ED" />
                <g transform="translate(50, 285)" stroke="#C2410C" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" fill="none">
                  <circle cx="6" cy="4.2" r="2.2" />
                  <path d="M2 11.4c.6-2.1 2.2-3.2 4-3.2s3.4 1.1 4 3.2" />
                </g>
                <text x="68" y="296.5" fontFamily="Inter, Noto Sans SC, sans-serif" fontSize="12.5" fontWeight="800" fill="#C2410C">
                  工程师
                </text>
              </g>

              <g>
                <rect x="176" y="276" width="128" height="32" rx="16" fill="#EFF6FF" />
                <path
                  d="M207 284.8l1.4 3.8 3.8 1.4-3.8 1.4-1.4 3.8-1.4-3.8-3.8-1.4 3.8-1.4 1.4-3.8Z"
                  fill="#2563EB"
                />
                <text x="219" y="296.5" fontFamily="Inter, sans-serif" fontSize="12.5" fontWeight="800" fill="#0F172A">
                  AI Agent
                </text>
              </g>
            </svg>
          </div>
        </article>

        {/* =========================================================
            CARD 3: 团队和谐度提升 (Black「客户端Task」-> Random Stacking Burdens -> AI Suction -> Elastic Liberation!)
           ========================================================= */}
        <article className="gain-card gain-card--emerald">
          <header className="gain-card__head">
            <h3 className="gain-card__title">团队和谐度提升</h3>
          </header>

          <div className="gain-card__chart">
            <svg
              className="gain-svg"
              viewBox="0 0 320 316"
              fill="none"
              role="img"
              aria-label="团队和谐度提升动态演绎：顶部黑底白字客户端Task卡片向下随机抛出分工不均、信息不对齐、低价值工作、无成长、客户端反复投诉、耗费时间精力六张深色负载块砸堆在研发、质量、Bex三个部门头顶并触发明显受压变色，随后顶部平滑展开切换为AI取代重复性工作并吸走全部负担，三部门弹性回弹齐平焕绿"
            >
              <defs>
                <clipPath id="harStatusClip">
                  <rect id="har-status-clip-rect" x="96" y="11" width="128" height="32" rx="16" />
                </clipPath>
                <linearGradient id="harMintGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#DDFCEB" />
                  <stop offset="55%" stopColor="#CCF8DF" />
                  <stop offset="100%" stopColor="#B8F2D3" />
                </linearGradient>
                <linearGradient id="harShimmerGrad" x1="0" y1="0" x2="1" y2="0">
                  <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0" />
                  <stop offset="50%" stopColor="#FFFFFF" stopOpacity="0.82" />
                  <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
                </linearGradient>
                <radialGradient id="harSuctionGrad" cx="50%" cy="20%" r="65%">
                  <stop offset="0%" stopColor="#34D399" stopOpacity="0.34" />
                  <stop offset="65%" stopColor="#A7F3D0" stopOpacity="0.12" />
                  <stop offset="100%" stopColor="#ECFDF5" stopOpacity="0" />
                </radialGradient>
                {BURDEN_CARDS.map((card) => (
                  <linearGradient key={card.gradId} id={card.gradId} x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor={card.topColor} />
                    <stop offset="100%" stopColor={card.botColor} />
                  </linearGradient>
                ))}
                <filter id="harBurdenShadow" x="-18%" y="-25%" width="136%" height="168%">
                  <feDropShadow dx="0" dy="3.5" stdDeviation="4" floodColor="#0F172A" floodOpacity="0.18" />
                </filter>
              </defs>

              {/* Soft emerald magnetic suction halo directly below top pill during vacuum phase */}
              <ellipse id="har-suction-glow" cx="160" cy="56" rx="82" ry="26" fill="url(#harSuctionGrad)" opacity="0" />

              {/* 3 Sculptural Medallion Department Tiles (compress under heavy blocks -> rebound to 94×208 mint harmony!) */}
              {/* Tile 1: 研发 */}
              <g id="har-card-1">
                <rect className="har-card-plate" x="8" y="142" width="94" height="148" rx="22" fill="#F1F5F9" />
                <rect className="har-card-mint" x="8" y="142" width="94" height="148" rx="22" fill="url(#harMintGrad)" opacity="0" />
                <g className="har-card-inner">
                  <circle className="har-card-medallion" cx="55" cy="192" r="21" fill="#E2E8F0" fillOpacity="0.9" />
                  <g
                    className="har-card-icon"
                    transform="translate(43, 180)"
                    stroke="#334155"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    fill="none"
                  >
                    <path d="M8.5 7L4 12l4.5 5" />
                    <path d="M15.5 7L20 12l-4.5 5" />
                    <path d="M13.5 5.5L10.5 18.5" />
                  </g>
                  <text className="har-card-name" x="55" y="244" textAnchor="middle" fontFamily="Inter, Noto Sans SC, sans-serif" fontSize="17" fontWeight="800" fill="#0F172A">
                    研发
                  </text>
                </g>
              </g>

              {/* Tile 2: 质量 */}
              <g id="har-card-2">
                <rect className="har-card-plate" x="113" y="142" width="94" height="148" rx="22" fill="#F1F5F9" />
                <rect className="har-card-mint" x="113" y="142" width="94" height="148" rx="22" fill="url(#harMintGrad)" opacity="0" />
                <g className="har-card-inner">
                  <circle className="har-card-medallion" cx="160" cy="192" r="21" fill="#E2E8F0" fillOpacity="0.9" />
                  <g
                    className="har-card-icon"
                    transform="translate(148, 180)"
                    stroke="#334155"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    fill="none"
                  >
                    <path d="M12 3.5l7 3v5.2c0 4.3-2.9 7.5-7 8.8-4.1-1.3-7-4.5-7-8.8V6.5l7-3Z" />
                    <path d="M9 12l2.1 2.1L15.2 10" />
                  </g>
                  <text className="har-card-name" x="160" y="244" textAnchor="middle" fontFamily="Inter, Noto Sans SC, sans-serif" fontSize="17" fontWeight="800" fill="#0F172A">
                    质量
                  </text>
                </g>
              </g>

              {/* Tile 3: Bex */}
              <g id="har-card-3">
                <rect className="har-card-plate" x="218" y="142" width="94" height="148" rx="22" fill="#F1F5F9" />
                <rect className="har-card-mint" x="218" y="142" width="94" height="148" rx="22" fill="url(#harMintGrad)" opacity="0" />
                <g className="har-card-inner">
                  <circle className="har-card-medallion" cx="265" cy="192" r="21" fill="#E2E8F0" fillOpacity="0.9" />
                  <g
                    className="har-card-icon"
                    transform="translate(253, 180)"
                    stroke="#334155"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    fill="none"
                  >
                    <circle cx="12" cy="5.8" r="2.3" />
                    <circle cx="6.2" cy="17.2" r="2.3" />
                    <circle cx="17.8" cy="17.2" r="2.3" />
                    <path d="M10.8 7.9L7.4 15M13.2 7.9l3.4 7.1M8.6 17.2h6.8" />
                  </g>
                  <text className="har-card-name" x="265" y="244" textAnchor="middle" fontFamily="Inter, sans-serif" fontSize="17" fontWeight="800" fill="#0F172A">
                    Bex
                  </text>
                </g>
              </g>

              {/* 4 Enlarged Deep Rounded-Square & Rounded-Rectangle Burden Blocks (centered at 0,0!) */}
              {BURDEN_CARDS.map((card) => (
                <g
                  key={card.id}
                  id={`har-burden-${card.id}`}
                  className="har-burden-card"
                  filter="url(#harBurdenShadow)"
                >
                  <rect
                    x={-card.width / 2}
                    y={-card.height / 2}
                    width={card.width}
                    height={card.height}
                    rx={card.rx}
                    fill={`url(#${card.gradId})`}
                    stroke={card.stroke}
                    strokeWidth="1"
                  />
                  {card.lines.length === 1 ? (
                    <text
                      x="0"
                      y="4.2"
                      textAnchor="middle"
                      textRendering="geometricPrecision"
                      fontFamily="Inter, Noto Sans SC, sans-serif"
                      fontSize={card.fontSize}
                      fontWeight="800"
                      fill="#FFFFFF"
                    >
                      {card.lines[0]}
                    </text>
                  ) : (
                    <>
                      <text
                        x="0"
                        y="-3.5"
                        textAnchor="middle"
                        textRendering="geometricPrecision"
                        fontFamily="Inter, Noto Sans SC, sans-serif"
                        fontSize={card.fontSize}
                        fontWeight="800"
                        fill="#FFFFFF"
                      >
                        {card.lines[0]}
                      </text>
                      <text
                        x="0"
                        y="12.5"
                        textAnchor="middle"
                        textRendering="geometricPrecision"
                        fontFamily="Inter, Noto Sans SC, sans-serif"
                        fontSize={card.fontSize}
                        fontWeight="800"
                        fill="#FFFFFF"
                      >
                        {card.lines[1]}
                      </text>
                    </>
                  )}
                </g>
              ))}

              {/* Top Auto-Fit Width 34px Pill (y=10..44, morphs smoothly from 130px black「客户端Task」-> 164px emerald「AI取代重复性工作」!) */}
              <g id="har-status-card">
                <rect
                  id="har-status-bg"
                  x="95"
                  y="10"
                  width="130"
                  height="34"
                  rx="17"
                  fill="#0F172A"
                  stroke="#0F172A"
                  strokeWidth="1.2"
                />
                <g clipPath="url(#harStatusClip)">
                  <polygon
                    id="har-ai-shimmer"
                    points="0,10 46,10 34,44 -12,44"
                    fill="url(#harShimmerGrad)"
                  />
                  {/* Act 1-2 Slot: Snug Auto-Fit Obsidian-Black「客户端Task」 */}
                  <g id="har-status-slot-task">
                    <g transform="translate(112, 20)" stroke="#FFFFFF" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round" fill="none">
                      <rect x="1.8" y="1.8" width="10.4" height="10.4" rx="2.2" />
                      <path d="M4.6 5.4h4.8M4.6 8.4h3.2" />
                    </g>
                    <text
                      x="133"
                      y="31.5"
                      textRendering="geometricPrecision"
                      fontFamily="Inter, Noto Sans SC, sans-serif"
                      fontSize="12.4"
                      fontWeight="800"
                      fill="#FFFFFF"
                    >
                      客户端Task
                    </text>
                  </g>

                  {/* Act 3-4 Slot: Snug Auto-Fit Pastel Emerald「AI取代重复性工作」 */}
                  <g id="har-status-slot-ai">
                    <g id="har-replace-spin" stroke="#059669" strokeWidth="1.55" strokeLinecap="round" strokeLinejoin="round" fill="none">
                      <path d="M111.6 24.4A7.2 7.2 0 0 0 99.4 22.8" />
                      <path d="M112.1 21.4v3.1h-3.1" />
                      <path d="M98.4 29.6A7.2 7.2 0 0 0 110.6 31.2" />
                      <path d="M97.9 32.6v-3.1h3.1" />
                    </g>
                    <path
                      id="har-replace-spark"
                      d="M105 23.3l.98 2.72 2.72.98-2.72.98-.98 2.72-.98-2.72-2.72-.98 2.72-.98.98-2.72Z"
                      fill="#059669"
                    />
                    <text
                      x="120"
                      y="31.5"
                      textRendering="geometricPrecision"
                      fontFamily="Inter, Noto Sans SC, sans-serif"
                      fontSize="12.4"
                      fontWeight="800"
                      fill="#047857"
                    >
                      AI取代重复性工作
                    </text>
                  </g>
                </g>
              </g>
            </svg>
          </div>
        </article>
      </div>
    </div>
  )
}
