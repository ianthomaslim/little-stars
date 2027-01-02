/**
 * The sky where the tunes are seen: high is high and low is low, and time goes from left to right. Birds fly through it
 * and leave a line behind, and where she draws, a white bird follows her finger and whistles as high as it is.
 *
 * Everything is measured in a box of 100 by 50.
 */
import { useEffect, useRef, type PointerEvent, type RefObject } from 'react'
import { heightAt, type Tone } from '../../data/tones'
import { calm } from '../../lib/hooks'
import { unlockAudio, whistling } from '../../lib/sfx'
import type { Pt } from '../../tracing/geometry'
import { Hand } from '../Hand'
import { BirdArt } from './Bird'
import { brightOf, colourOf } from './paint'
import { holdOn } from '../../lib/hold'

/** A bird on its way: `lane` is which part of the sky is its own, when several fly one after the other. */
export type Flight = { id: number; tone: Tone; lane: number; pale?: boolean }
export const FLY_MS = 950

const HIGH = 6
const LOW = 45
/** Above letters there is less room. */
const LOW_OVER_LETTERS = 25
const BIRD = 15

export type Letter = { text: string; state: 'done' | 'next' | 'waits' }

const spot = (tone: Tone, t: number, lane: number, lanes: number, low: number): Pt => {
  const wide = 92 / lanes
  const inset = lanes === 1 ? 8 : 3.5
  return { x: 4 + lane * wide + inset + t * (wide - 2 * inset), y: low - (low - HIGH) * heightAt(tone, t) }
}
const STEPS = 28
const pathOf = (points: readonly Pt[]): string =>
  points.map(({ x, y }, i) => `${i ? 'L' : 'M'}${x.toFixed(2)} ${y.toFixed(2)}`).join('')
const tunePath = (tone: Tone, lane: number, lanes: number, low: number) =>
  pathOf(Array.from({ length: STEPS + 1 }, (_, i) => spot(tone, i / STEPS, lane, lanes, low)))

type Place = { lanes: number; low: number }

/** One bird flies its tune once. Its line stays. */
function Flying({ tone, lane, pale, lanes, low }: Flight & Place) {
  const bird = useRef<SVGGElement>(null)
  const line = useRef<SVGPathElement>(null)
  useEffect(() => {
    const start = performance.now()
    let frame = 0
    const draw = (now: number) => {
      const t = calm() ? 1 : Math.min(1, (now - start) / FLY_MS)
      const at = spot(tone, t, lane, lanes, low)
      const before = spot(tone, Math.max(0, t - 0.06), lane, lanes, low)
      const after = spot(tone, Math.min(1, t + 0.06), lane, lanes, low)
      const turn = (Math.atan2(after.y - before.y, after.x - before.x) * 180) / Math.PI
      bird.current?.setAttribute('transform', `translate(${at.x} ${at.y}) rotate(${turn * 0.7})`)
      line.current?.setAttribute('stroke-dashoffset', String(1 - t))
      if (t < 1) frame = requestAnimationFrame(draw)
    }
    draw(start)
    return () => cancelAnimationFrame(frame)
  }, [tone, lane, lanes, low])
  const size = lanes > 2 ? BIRD * 0.8 : BIRD
  return (
    <g opacity={pale ? 0.55 : 1}>
      <path
        ref={line}
        d={tunePath(tone, lane, lanes, low)}
        pathLength={1}
        strokeDasharray={1}
        strokeDashoffset={1}
        fill="none"
        stroke={brightOf(tone)}
        strokeWidth={2.6}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <g ref={bird}>
        <svg x={-size * 0.55} y={-size * 0.62} width={size} height={size} viewBox="0 0 100 100" overflow="visible">
          <BirdArt tone={tone} open flies />
        </svg>
      </g>
    </g>
  )
}

/** The hand goes along the line, again and again. */
function Leading({ tone, lane, lanes, low }: { tone: Tone; lane: number } & Place) {
  const hand = useRef<SVGGElement>(null)
  useEffect(() => {
    const start = performance.now()
    let frame = 0
    const draw = (now: number) => {
      const t = calm() ? 0 : Math.min(1, (((now - start) / 1700) % 1) * 1.35)
      const at = spot(tone, t, lane, lanes, low)
      hand.current?.setAttribute('transform', `translate(${at.x} ${at.y})`)
      frame = requestAnimationFrame(draw)
    }
    draw(start)
    return () => cancelAnimationFrame(frame)
  }, [tone, lane, lanes, low])
  return (
    <g ref={hand}>
      <svg x={-3.6} y={-1} width={12} height={12} viewBox="0 0 64 64">
        <Hand />
      </svg>
    </g>
  )
}

type Props = {
  lanes: number
  flights: readonly Flight[]
  letters?: readonly Letter[]
  /** The line that is to be flown along. */
  along?: { tone: Tone; lane: number } | null
  leading?: boolean
  /** She may draw: what she drew is handed over when she lifts her finger. */
  onLine?: (points: Pt[]) => void
  asleep?: boolean
  shaken?: number
}

export function Sky({ lanes, flights, letters, along, leading, onLine, asleep, shaken = 0 }: Props) {
  const low = letters ? LOW_OVER_LETTERS : LOW
  const box = useRef<HTMLDivElement>(null)
  const ink = useRef<SVGPathElement>(null)
  const white = useRef<SVGGElement>(null)
  const drawing = useDrawing(box, ink, white, onLine, asleep)
  return (
    <div
      ref={box}
      className={`tone-sky ${onLine ? 'is-drawn' : ''} shake-${shaken % 2} ${shaken ? 'shaken' : ''}`}
      {...(onLine && drawing)}
    >
      <svg viewBox="0 0 100 50" aria-hidden="true">
        <g className="tone-clouds" fill="#fff" opacity={0.75}>
          <path d="M12 10a4 4 0 0 1 1-7.800a5.500 5.500 0 0 1 10 1a3.500 3.500 0 0 1 0 6.800Z" />
          <path d="M70 15a3 3 0 0 1 .8-5.800a4.200 4.200 0 0 1 7.800.8a2.600 2.600 0 0 1 0 5Z" />
        </g>
        {!letters && <path d="M0 50V46Q16 41 34 45.500T68 45T100 43V50Z" fill="#9BD97F" />}
        <g stroke="#ffffff" strokeWidth={0.45} strokeDasharray="0.2 1.900" strokeLinecap="round" opacity={0.9}>
          {[HIGH, HIGH + (low - HIGH) / 2, low].map((y) => (
            <path key={y} d={`M3 ${y}H97`} />
          ))}
        </g>
        {letters?.map(({ text, state }, i) => (
          <g key={i}>
            {state === 'next' && (
              <rect
                x={5.5 + (i * 92) / lanes}
                y={2.5}
                width={92 / lanes - 3}
                height={24.5}
                rx={4}
                className="tone-place"
              />
            )}
            <text
              className={`tone-letter kai is-${state}`}
              x={4 + ((i + 0.5) * 92) / lanes}
              y={44.5}
              textAnchor="middle"
              fontSize={lanes > 1 ? 19 : 22}
            >
              {text}
            </text>
          </g>
        ))}
        {along && (
          <path
            className="tone-along"
            d={tunePath(along.tone, along.lane, lanes, low)}
            fill="none"
            stroke="#ffffff"
            strokeWidth={6.5}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        )}
        {along && (
          <path
            d={tunePath(along.tone, along.lane, lanes, low)}
            fill="none"
            stroke={colourOf(along.tone)}
            strokeWidth={1}
            strokeDasharray="0.1 2.600"
            strokeLinecap="round"
          />
        )}
        {flights.map((flight) => (
          <Flying key={flight.id} {...flight} lanes={lanes} low={low} />
        ))}
        <path ref={ink} className="tone-ink" fill="none" stroke="#fff" strokeWidth={2.4} strokeLinecap="round" />
        <g ref={white} style={{ display: 'none' }}>
          <svg x={-BIRD * 0.55} y={-BIRD * 0.62} width={BIRD} height={BIRD} viewBox="0 0 100 100" overflow="visible">
            <BirdArt tone={0} open flies />
          </svg>
        </g>
        {along && leading && <Leading {...along} lanes={lanes} low={low} />}
      </svg>
    </div>
  )
}

/** One finger draws one line. Nothing is drawn again by React while it moves. */
function useDrawing(
  boxRef: RefObject<HTMLDivElement | null>,
  inkRef: RefObject<SVGPathElement | null>,
  whiteRef: RefObject<SVGGElement | null>,
  onLine: Props['onLine'],
  asleep = false,
) {
  const now = useRef({ finger: -1, points: [] as Pt[], voice: null as ReturnType<typeof whistling> | null, turn: 0 })
  const at = (event: PointerEvent): Pt => {
    const { left, top, width, height } = boxRef.current!.getBoundingClientRect()
    const inside = (n: number, most: number) => Math.min(Math.max(n, 0), most)
    return {
      x: inside(((event.clientX - left) / width) * 100, 100),
      y: inside(((event.clientY - top) / height) * 50, 50),
    }
  }
  const show = (point: Pt) => {
    const s = now.current
    inkRef.current?.setAttribute('d', pathOf(s.points))
    whiteRef.current?.setAttribute('transform', `translate(${point.x} ${point.y}) rotate(${s.turn})`)
    if (whiteRef.current) whiteRef.current.style.display = ''
  }
  const clear = () => {
    const s = now.current
    s.finger = -1
    s.points = []
    s.turn = 0
    s.voice?.end()
    s.voice = null
    inkRef.current?.setAttribute('d', '')
    if (whiteRef.current) whiteRef.current.style.display = 'none'
  }
  useEffect(() => {
    const s = now.current
    return () => s.voice?.end()
  }, [])
  // A question that has begun takes the pen away.
  useEffect(() => {
    if (asleep) clear()
  })
  const highness = ({ y }: Pt) => (LOW - y) / (LOW - HIGH)
  return {
    onPointerDown: (event: PointerEvent) => {
      const s = now.current
      if (s.finger >= 0 || asleep) return
      unlockAudio()
      holdOn(event.currentTarget, event.pointerId)
      s.finger = event.pointerId
      const point = at(event)
      s.points = [point]
      s.voice = whistling(highness(point))
      show(point)
    },
    onPointerMove: (event: PointerEvent) => {
      const s = now.current
      if (event.pointerId !== s.finger) return
      const point = at(event)
      const last = s.points[s.points.length - 1]
      if (Math.hypot(point.x - last.x, point.y - last.y) < 0.8) return
      const turn = (Math.atan2(point.y - last.y, Math.abs(point.x - last.x)) * 180) / Math.PI
      s.turn += (turn * 0.7 - s.turn) * 0.35
      s.points.push(point)
      s.voice?.to(highness(point))
      show(point)
    },
    onPointerUp: (event: PointerEvent) => {
      const s = now.current
      if (event.pointerId !== s.finger) return
      const { points } = s
      clear()
      onLine?.(points)
    },
    onPointerCancel: clear,
  }
}
