/**
 * The window: the view, the misted glass in front of it, and on the glass the pale letter to write over, the green dot
 * where the next line begins, and the hand that shows the way.
 */
import { useEffect, useImperativeHandle, useRef, type PointerEvent, type ReactNode, type Ref } from 'react'
import { calm } from '../../lib/hooks'
import { pathData, type Pt } from '../../tracing/geometry'
import { Hand } from '../Hand'
import { makeGlass, type Glass } from './glass'
import { holdOn } from '../../lib/hold'

/** The mist comes and goes within this time. */
const MIST_MS = 620
const CLEAR_MS = 1100
/** How fast the hand writes, in hundredths of the box a second, and how long it takes to get to the next line. */
const HAND_SPEED = 58
const HAND_LIFT_MS = 320

/** What the game can have the window do. */
export type PaneControls = {
  mist: () => void
  clear: (from: Pt) => void
  drip: (from: Pt) => void
  /** The hand goes along these lines, and writes if it is to. True when nothing has come in between. */
  show: (strokes: readonly (readonly Pt[])[], writing: boolean) => Promise<boolean>
  /** The hand goes away. */
  away: () => void
}

type Props = {
  ref: Ref<PaneControls>
  /** The pale letter, and the line of it that comes next. */
  pale: readonly (readonly Pt[])[] | null
  next: number
  label: string
  onStart: () => boolean
  onPoint: (p: Pt) => void
  onEnd: () => void
  children: ReactNode
}

export function Pane({ ref, pale, next, label, onStart, onPoint, onEnd, children }: Props) {
  const canvas = useRef<HTMLCanvasElement>(null)
  const pane = useRef<HTMLDivElement>(null)
  const hand = useRef<HTMLDivElement>(null)
  const glass = useRef<Glass | null>(null)
  const now = useRef<{ finger: number | null; last: Pt; shows: number; frame: number }>({
    finger: null,
    last: { x: 0, y: 0 },
    shows: 0,
    frame: 0,
  })

  useEffect(() => {
    const el = pane.current
    if (!el || !canvas.current) return
    const mine = makeGlass(canvas.current)
    glass.current = mine
    mine.fit(el.clientWidth, el.clientHeight)
    mine.mist(calm() ? 0 : MIST_MS)
    const watching = new ResizeObserver(() => mine.fit(el.clientWidth, el.clientHeight))
    watching.observe(el)
    const s = now.current
    return () => {
      watching.disconnect()
      mine.stop()
      s.shows++
      cancelAnimationFrame(s.frame)
    }
  }, [])

  const away = () => {
    now.current.shows++
    cancelAnimationFrame(now.current.frame)
    hand.current?.classList.remove('on')
  }

  const show = (strokes: readonly (readonly Pt[])[], writing: boolean) => {
    away()
    const s = now.current
    const mine = s.shows
    const el = hand.current
    /** Every point, with the time the hand gets there. */
    const way: { p: Pt; at: number; lifted: boolean }[] = []
    let at = 260
    for (const stroke of strokes) {
      stroke.forEach((p, i) => {
        const before = stroke[i - 1]
        if (before) at += (Math.hypot(p.x - before.x, p.y - before.y) / HAND_SPEED) * 1000
        way.push({ p, at, lifted: i === 0 })
      })
      at += HAND_LIFT_MS
    }
    return new Promise<boolean>((resolve) => {
      const began = performance.now()
      let reached = 0
      const step = () => {
        if (s.shows !== mine || !glass.current || !el) {
          resolve(false)
          return
        }
        const gone = performance.now() - began
        while (reached < way.length && way[reached].at <= gone) {
          const { p, lifted } = way[reached]
          if (writing) glass.current.wipe(lifted ? p : way[reached - 1].p, p)
          reached++
        }
        const to = way[Math.min(reached, way.length - 1)]
        const from = way[Math.max(0, reached - 1)]
        const t = to === from ? 1 : Math.max(0, Math.min(1, (gone - from.at) / (to.at - from.at)))
        const { box } = glass.current
        const x = box.x + ((from.p.x + (to.p.x - from.p.x) * t) / 100) * box.size
        const y = box.y + ((from.p.y + (to.p.y - from.p.y) * t) / 100) * box.size
        el.style.transform = `translate(${x}px, ${y}px)`
        el.classList.add('on')
        if (reached < way.length) s.frame = requestAnimationFrame(step)
        else {
          el.classList.remove('on')
          resolve(true)
        }
      }
      s.frame = requestAnimationFrame(step)
    })
  }

  useImperativeHandle(ref, () => ({
    mist: () => glass.current?.mist(calm() ? 0 : MIST_MS),
    clear: (from) => glass.current?.clear(from, calm() ? 0 : CLEAR_MS),
    drip: (from) => calm() || glass.current?.drip(from),
    show,
    away,
  }))

  const spotOf = ({ clientX, clientY }: { clientX: number; clientY: number }): Pt => {
    const { left, top } = pane.current!.getBoundingClientRect()
    const { box } = glass.current!
    return { x: ((clientX - left - box.x) / box.size) * 100, y: ((clientY - top - box.y) / box.size) * 100 }
  }

  const begin = (event: PointerEvent) => {
    const s = now.current
    // One finger writes. The hand that rests on the glass does not.
    if (s.finger !== null || !glass.current || (event.pointerType === 'mouse' && event.button !== 0)) return
    if (!onStart()) return
    s.finger = event.pointerId
    holdOn(pane.current, event.pointerId)
    s.last = spotOf(event)
    glass.current.wipe(s.last, s.last)
    onPoint(s.last)
  }
  const go = (event: PointerEvent) => {
    const s = now.current
    if (s.finger !== event.pointerId || !glass.current) return
    const all = event.nativeEvent.getCoalescedEvents?.() ?? []
    for (const one of all.length > 0 ? all : [event]) {
      const p = spotOf(one)
      if (Math.hypot(p.x - s.last.x, p.y - s.last.y) < 0.7) continue
      glass.current.wipe(s.last, p)
      s.last = p
      onPoint(p)
    }
  }
  const end = (event: PointerEvent) => {
    if (now.current.finger !== event.pointerId) return
    now.current.finger = null
    onEnd()
  }

  const start = pale?.[next]?.[0]
  return (
    <div className="fog-window">
      <div
        ref={pane}
        className="fog-pane"
        role="img"
        aria-label={label}
        data-draw
        onPointerDown={begin}
        onPointerMove={go}
        onPointerUp={end}
        onPointerCancel={end}
      >
        {children}
        <canvas ref={canvas} className="fog-mist" />
        {pale && (
          <svg className="fog-pale" viewBox="0 0 100 100" aria-hidden="true">
            <g>
              {pale.map((stroke, i) => (
                <path key={i} d={pathData([...stroke])} />
              ))}
            </g>
            {start && <circle className="fog-start" cx={start.x} cy={start.y} r={4.4} />}
          </svg>
        )}
        <div ref={hand} className="fog-hand">
          <Hand />
        </div>
      </div>
      <i className="fog-sill" />
    </div>
  )
}
