/** Rolling the three balls of a snowman. The ball goes with her finger, and grows with every turn. */
import { useEffect, useRef, useState, type PointerEvent } from 'react'
import { Hand } from '../components/Hand'
import { calm, useLater } from '../lib/hooks'
import { hiss, sfx, unlockAudio } from '../lib/sfx'
import { BALLS, FAR, grown } from './snow'
import { Ball } from './SnowArt'
import { holdOn } from '../lib/hold'

/** In the picture of the snowman: where its balls are. See SnowmanArt. */
const AT = [
  [100, 204, 60],
  [100, 134, 46],
  [100, 68, 41],
] as const
const HOP_MS = 620

type Props = { guided: boolean; onBall: (ready: number) => void; onDone: () => void }

export function SnowRoll({ guided, onBall, onDone }: Props) {
  const [ready, setReady] = useState(0)
  /** How far this ball was rolled, where it is from 0 to 1, and how far it has turned. */
  const [roll, setRoll] = useState({ far: 0, at: 0.28, turn: 0 })
  const [low, setLow] = useState(0.28)
  const [high, setHigh] = useState(0.28)
  const [hopping, setHopping] = useState(false)
  const field = useRef<HTMLDivElement>(null)
  const ball = useRef<HTMLDivElement>(null)
  const stack = useRef<SVGSVGElement>(null)
  const later = useLater()
  const finger = useRef<{ id: number; x: number; felt: number } | null>(null)
  const now = useRef({ roll, ready, hopping })
  useEffect(() => {
    now.current = { roll, ready, hopping }
  })

  const done = () => {
    const { ready: before } = now.current
    now.current.hopping = true
    finger.current = null
    setHopping(true)
    sfx.boing()
    const [from, to] = [ball.current?.getBoundingClientRect(), stack.current?.getBoundingClientRect()]
    if (from && to && !calm() && ball.current?.animate) {
      const scale = to.height / 300
      const [cx, cy, r] = AT[before]
      const [x, y] = [to.left + (cx + 4) * scale, to.top + (cy + 24) * scale]
      const [dx, dy] = [x - (from.left + from.width / 2), y - (from.top + from.height / 2)]
      const by = (2 * r * scale) / from.width
      ball.current.animate(
        [
          { transform: 'none', easing: 'ease-out' },
          { transform: `translate(${dx * 0.6}px, ${dy - 70}px) scale(${(1 + by) / 2})`, easing: 'ease-in' },
          { transform: `translate(${dx}px, ${dy}px) scale(${by})` },
        ],
        { duration: HOP_MS, fill: 'forwards' },
      )
    }
    later(
      () => {
        sfx.thump(0.6)
        const next = before + 1
        now.current = { roll: { far: 0, at: 0.28, turn: 0 }, ready: next, hopping: false }
        setReady(next)
        if (next === BALLS.length) {
          later(onDone, 500)
          return
        }
        setRoll(now.current.roll)
        setLow(0.28)
        setHigh(0.28)
        setHopping(false)
        onBall(next)
      },
      calm() ? 150 : HOP_MS,
    )
  }

  const go = (to: number, more = 0) => {
    const { roll: was } = now.current
    const at = Math.max(0.12, Math.min(0.88, to))
    const size = BALLS[now.current.ready] * grown(was.far)
    const next = {
      far: was.far + Math.abs(at - was.at) + more,
      at,
      turn: was.turn + ((at - was.at) * 320) / Math.max(0.2, size),
    }
    now.current.roll = next
    setRoll(next)
    setLow((n) => Math.min(n, at))
    setHigh((n) => Math.max(n, at))
    if (next.far >= FAR) done()
  }

  const place = (event: PointerEvent) => {
    const box = field.current!.getBoundingClientRect()
    return (event.clientX - box.left) / box.width
  }
  const down = (event: PointerEvent<HTMLDivElement>) => {
    if (now.current.hopping || finger.current || (event.pointerType === 'mouse' && event.button !== 0)) return
    unlockAudio()
    holdOn(event.currentTarget, event.pointerId)
    finger.current = { id: event.pointerId, x: place(event), felt: 0 }
    // A tap pushes it a little, too.
    go(now.current.roll.at + (now.current.roll.at > 0.5 ? -0.05 : 0.05), 0.1)
  }
  const move = (event: PointerEvent<HTMLDivElement>) => {
    const own = finger.current
    if (own?.id !== event.pointerId || now.current.hopping) return
    const x = place(event)
    if (Math.abs(x - own.x) < 0.004) return
    go(now.current.roll.at + (x - own.x))
    own.x = x
    if (event.timeStamp - own.felt > 150) {
      own.felt = event.timeStamp
      hiss([{ freq: 700, to: 420, dur: 0.14, gain: 0.05, tight: 0.5 }])
    }
  }
  const up = (event: PointerEvent<HTMLDivElement>) => {
    if (finger.current?.id === event.pointerId) finger.current = null
  }

  const size = BALLS[Math.min(ready, 2)] * grown(roll.far)
  return (
    <div
      ref={field}
      className="snow-field"
      onPointerDown={down}
      onPointerMove={move}
      onPointerUp={up}
      onPointerCancel={up}
      role="img"
      aria-label="Snow to roll into a ball"
    >
      <svg ref={stack} className="snow-stack" viewBox="-4 -24 208 300" aria-hidden="true">
        {ready > 0 && <ellipse cx={100} cy={262} rx={82} ry={11} fill="#a9c4e4" opacity={0.6} />}
        {AT.slice(0, ready).map(([x, y, r]) => (
          <Ball key={y} x={x} y={y} r={r} />
        ))}
      </svg>
      {ready < BALLS.length && (
        <>
          <i className="snow-trail" style={{ left: `${low * 100}%`, width: `${(high - low) * 100}%` }} />
          <div
            ref={ball}
            key={ready}
            className={`snow-ball ${hopping ? 'is-hopping' : ''}`}
            style={{ left: `${roll.at * 100}%`, ['--big' as string]: size }}
          >
            <svg viewBox="0 0 100 100" aria-hidden="true">
              <Ball x={50} y={50} r={49} />
              <g
                transform={`rotate(${roll.turn} 50 50)`}
                fill="none"
                stroke="#b9d0ec"
                strokeWidth={3.4}
                strokeLinecap="round"
              >
                <path d="M28 30q8-9 18-8M70 62q-2 12-12 16M22 58q1 9 7 14M66 26q7 4 9 12" />
              </g>
            </svg>
          </div>
          {guided && roll.far < 0.5 && <Hand className="snow-hand" />}
        </>
      )}
    </div>
  )
}
