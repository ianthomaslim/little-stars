/**
 * Her finger is a pencil: what it draws on the sheet, in the measure of the screen, and the hand that shows how it is
 * done. Where the things on the sheet are is asked of the page itself, so the sheet can be laid out as it likes.
 */
import { useEffect, useRef, useState, type PointerEvent } from 'react'
import { calm, useMount } from '../../lib/hooks'
import { unlockAudio } from '../../lib/sfx'
import { resample, type Pt } from '../../tracing/geometry'
import type { Rect } from '../../tracing/marks'
import { holdOn } from '../../lib/hold'

/** One line, and how it looks: as she draws, when it is right, or fading away. */
export type Ink = { id: number; points: Pt[]; look: 'wet' | 'right' | 'gone' }
/** How fast the hand goes, in sizes of the sheet a second. */
const HAND_SPEED = 0.9
const HAND_LIFT_MS = 260
/** Drawn as a path: no finger draws a straight line from corner to corner. */
export const inkPath = (points: readonly Pt[]): string =>
  points.length === 1
    ? `M${points[0].x} ${points[0].y}h0.1`
    : points.map(({ x, y }, i) => `${i ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)}`).join('')

type Props = {
  /** She begins to draw: false when nothing may be drawn now. */
  onStart: (at: Pt) => boolean
  onPoint?: (at: Pt) => void
  /** The finger is lifted. */
  onLine: (points: Pt[], id: number) => void
  /** The sheet has another shape now: what is right on it, drawn again where it belongs. */
  onTurn: () => readonly (readonly Pt[])[]
}

export function usePencil({ onStart, onPoint, onLine, onTurn }: Props) {
  const sheet = useRef<HTMLDivElement>(null)
  const live = useRef<SVGPathElement>(null)
  const hand = useRef<HTMLDivElement>(null)
  const trail = useRef<SVGPathElement>(null)
  const [inks, setInks] = useState<Ink[]>([])
  const now = useRef({ finger: null as number | null, points: [] as Pt[], id: 0, shows: 0, frame: 0 })

  /** Where something is on the sheet: what carries this name. */
  const rectOf = (name: string): Rect => {
    const from = sheet.current!.getBoundingClientRect()
    const el = sheet.current!.querySelector(`[data-at="${name}"]`)
    const { left, top, width, height } = (el ?? sheet.current!).getBoundingClientRect()
    return { x: left - from.left, y: top - from.top, w: width, h: height }
  }
  const spotOf = ({ clientX, clientY }: { clientX: number; clientY: number }): Pt => {
    const { left, top } = sheet.current!.getBoundingClientRect()
    return { x: clientX - left, y: clientY - top }
  }
  const draw = () => live.current?.setAttribute('d', now.current.points.length ? inkPath(now.current.points) : '')

  const away = () => {
    now.current.shows++
    cancelAnimationFrame(now.current.frame)
    hand.current?.classList.remove('on')
    trail.current?.setAttribute('d', '')
  }
  useMount(() => {
    const s = now.current
    return () => {
      s.shows++
      cancelAnimationFrame(s.frame)
    }
  })

  const turned = useRef(onTurn)
  useEffect(() => {
    turned.current = onTurn
  })
  /** Turned to its side, or made wider: what was drawn is no longer where it belongs. */
  useEffect(() => {
    const el = sheet.current!
    let wide = el.clientWidth
    const watching = new ResizeObserver(() => {
      if (!sheet.current || !el.clientWidth || Math.abs(el.clientWidth - wide) < 4) return
      wide = el.clientWidth
      const { current: s } = turned
      setInks(s().map((points) => ({ id: ++now.current.id, points: [...points], look: 'right' })))
    })
    watching.observe(el)
    return () => watching.disconnect()
  }, [])

  /** The hand draws it. Resolves with true when it got to the end. */
  const show = (strokes: readonly (readonly Pt[])[]): Promise<boolean> => {
    away()
    const s = now.current
    const mine = s.shows
    const speed = HAND_SPEED * Math.max(220, Math.min(sheet.current!.clientWidth, sheet.current!.clientHeight))
    const way: { p: Pt; at: number; lifted: boolean }[] = []
    let at = 320
    for (const stroke of strokes) {
      resample([...stroke], 4).forEach((p, i) => {
        if (i) at += 4000 / speed
        way.push({ p, at, lifted: i === 0 })
      })
      at += HAND_LIFT_MS
    }
    const upTo = (n: number) =>
      way
        .slice(0, n)
        .map(({ p, lifted }) => `${lifted ? 'M' : 'L'}${p.x.toFixed(1)} ${p.y.toFixed(1)}`)
        .join('')
    return new Promise<boolean>((resolve) => {
      const began = performance.now()
      const step = () => {
        const el = hand.current
        if (s.shows !== mine || !el) return resolve(false)
        const gone = calm() ? at : performance.now() - began
        let n = way.findIndex((one) => one.at > gone)
        if (n < 0) n = way.length
        const { p } = way[Math.max(0, n - 1)]
        el.style.transform = `translate(${p.x}px, ${p.y}px)`
        el.classList.add('on')
        trail.current?.setAttribute('d', upTo(n))
        if (gone < at) s.frame = requestAnimationFrame(step)
        else resolve(true)
      }
      s.frame = requestAnimationFrame(step)
    })
  }

  const onPointerDown = (e: PointerEvent<HTMLDivElement>) => {
    const s = now.current
    if (s.finger !== null || (e.pointerType === 'mouse' && e.button !== 0)) return
    unlockAudio()
    const at = spotOf(e)
    if (!onStart(at)) return
    away()
    s.finger = e.pointerId
    holdOn(e.currentTarget, e.pointerId)
    s.points = [at]
    draw()
    onPoint?.(at)
  }
  const onPointerMove = (e: PointerEvent<HTMLDivElement>) => {
    const s = now.current
    if (s.finger !== e.pointerId) return
    const all = e.nativeEvent.getCoalescedEvents?.() ?? []
    for (const one of all.length ? all : [e]) {
      const p = spotOf(one)
      const last = s.points[s.points.length - 1]
      if (Math.hypot(p.x - last.x, p.y - last.y) < 2) continue
      s.points.push(p)
      onPoint?.(p)
    }
    draw()
  }
  const letGo = (e: PointerEvent<HTMLDivElement>) => {
    const s = now.current
    if (s.finger !== e.pointerId) return
    s.finger = null
    const { points } = s
    const id = ++s.id
    s.points = []
    setInks((was) => [...was.filter(({ look }) => look !== 'gone'), { id, points, look: 'wet' }])
    draw()
    onLine(points, id)
  }

  return {
    sheet,
    live,
    hand,
    trail,
    inks,
    rectOf,
    show,
    away,
    drawing: () => now.current.finger !== null,
    /** These lines are right, and stay; `neat`: drawn as they were meant. */
    keep: (ids: readonly number[], neat?: Pt[]) =>
      setInks((was) =>
        was.map((ink) => (ids.includes(ink.id) ? { ...ink, points: neat ?? ink.points, look: 'right' } : ink)),
      ),
    /** These are not: they fade. */
    drop: (ids?: readonly number[]) =>
      setInks((was) => was.map((ink) => (!ids || ids.includes(ink.id) ? { ...ink, look: 'gone' } : ink))),
    handlers: { 'data-draw': true, onPointerDown, onPointerMove, onPointerUp: letGo, onPointerCancel: letGo },
  }
}
export type Pencil = ReturnType<typeof usePencil>
