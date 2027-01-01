/**
 * The ramp: what is round rolls down to the right, drops on the second ramp,
 * rolls back to the left and knocks the skittles over. What is flat sits
 * where it was put.
 */
import type { CSSProperties } from 'react'
import { emojiUrl } from '../data/emoji'
import type { ThingId } from '../data/lab'
import type { Thing } from '../games/lab'
import { CAN_END } from './drawings'
import { noises } from './noises'
import { Poke } from './Poke'
import { lying, sizeOf } from './poses'
import { ThingArt } from './Things'

const SIZE = 92
/** How the two ramps lie: where each one begins and ends, on the set of 460 by 440. */
const UPPER = { x0: 26, y0: 118, x1: 318, y1: 204 }
const LOWER = { x0: 452, y0: 288, x1: 112, y1: 392 }
const FLOOR = 406
/** It is put down here, lands on the lower ramp there, and goes out to the left. */
const START_X = 84
const LAND_X = 402
const OUT_X = -90
/** Where the skittles stand, and how each one falls. */
const SKITTLES: [x: number, fall: number, hop: number][] = [
  [66, 80, -20],
  [44, -84, -52],
  [22, -96, -16],
]
/** Those that have a shine on them. It stays where the light is while the ball turns. */
const SHINY: ThingId[] = ['ball', 'marble', 'silverball', 'beachball', 'basketball', 'orange', 'watermelon']

/** The middle of something with this radius, when it touches the ramp above this spot. */
function touching({ x0, y0, x1, y1 }: typeof UPPER, x: number, radius: number): [x: number, y: number] {
  const long = Math.hypot(x1 - x0, y1 - y0)
  const [dx, dy] = [(x1 - x0) / long, (y1 - y0) / long]
  const y = y0 + ((x - x0) * dy) / dx
  // Straight up from the ramp, whichever way it runs down.
  return [x + dy * Math.sign(dx) * radius, y - Math.abs(dx) * radius]
}

/** The way of a ball from the top to where it is out of the picture, and how far it turns on each part of it. */
function wayOf(radius: number) {
  const points = [
    touching(UPPER, START_X, radius),
    touching(UPPER, UPPER.x1, radius),
    touching(LOWER, LAND_X, radius),
    touching(LOWER, LOWER.x1, radius),
    [OUT_X, FLOOR - radius] as [number, number],
  ]
  const turns = [0, 1, 1, -1, -1].map((way, i) => {
    if (i === 0) return 0
    const [[x0, y0], [x1, y1]] = [points[i - 1], points[i]]
    return way * ((Math.hypot(x1 - x0, y1 - y0) / radius) * 57.3)
  })
  let angle = 0
  const [[x, y]] = points
  return {
    x,
    y,
    ...Object.fromEntries(
      points.slice(1).flatMap(([px, py], i) => {
        angle += turns[i + 1]
        return [
          [`--x${i + 1}`, Math.round(px - x)],
          [`--y${i + 1}`, Math.round(py - y)],
          [`--a${i + 1}`, `${Math.round(angle)}deg`],
        ]
      }),
    ),
  }
}

/** When it has come true, a few marbles roll down after it. */
const PARADE = ['#ff6b78', '#ffc93c', '#4aa8f0', '#5ecb6b']
const MARBLE = 46

type Props = {
  things: Thing[]
  rolls: boolean[]
  /** The one on the ramp, and how many there have been: the skittles are set up afresh for each. */
  now: number | null
  turn: number
  glad: boolean
}

export function Ramp({ things, rolls, now, turn, glad }: Props) {
  const styleOf = (at: number) => {
    const { id } = things[at]
    const size = Math.round(SIZE * sizeOf(id, 1.12))
    const { turn: lay, gap } = lying(id)
    const { x, y, ...way } = wayOf(size * (0.5 - gap))
    return { '--size': size, '--x': x, '--y': y, '--lay': `${lay}deg`, ...way } as CSSProperties
  }
  const strike = now !== null && rolls[now]

  return (
    <div className="lab-stage lab-ramp-set">
      <svg className="lab-art" viewBox="0 0 460 440" aria-hidden="true" focusable="false">
        <g fill="#cbdfe2">
          <circle cx="60" cy="152" r="7" />
          <circle cx="292" cy="222" r="7" />
          <circle cx="424" cy="322" r="7" />
          <circle cx="160" cy="402" r="7" />
        </g>
        <path d="M438 176q20 58 5 112" fill="none" stroke="#4c98cf" strokeWidth="11" strokeLinecap="round" />
        <path d="M435 182q17 52 4 101" fill="none" stroke="#a9dcff" strokeWidth="4" strokeLinecap="round" />
        <g strokeLinecap="round" fill="none">
          <path d="M20 126L318 214" stroke="#4c98cf" strokeWidth="20" />
          <path d="M20 122L318 210" stroke="#6fb7e8" strokeWidth="12" />
          <path d="M22 118L318 205.5" stroke="#d3eeff" strokeWidth="4" />
          <path d="M452 298L112 402" stroke="#e2952a" strokeWidth="20" />
          <path d="M452 294L112 398" stroke="#ffb74a" strokeWidth="12" />
          <path d="M450 290L112 393.5" stroke="#ffe3ac" strokeWidth="4" />
        </g>
        <path d="M12 72v52" stroke="#4c98cf" strokeWidth="11" strokeLinecap="round" />
        <path d="M12 74v46" stroke="#a9dcff" strokeWidth="4" strokeLinecap="round" />
        <ellipse cx="230" cy="412" rx="220" ry="7" fill="#7a5130" opacity="0.16" />
      </svg>
      <div className="lab-pins">
        <Poke label="Skittles" sound={noises.tock}>
          {SKITTLES.map(([x, fall, hop], n) => (
            <span
              key={`${turn}-${n}`}
              className={`lab-skittle ${strike ? 'hit' : ''}`}
              style={{ '--x': x, '--fall': `${fall}deg`, '--hop': hop, '--n': n } as CSSProperties}
            >
              <svg viewBox="0 0 30 76" aria-hidden="true" focusable="false">
                <path
                  d="M15 2q8 0 8 9q0 6 -3 10q-1 5 3 12q5 9 5 19q0 13 -5 22H7q-5 -9 -5 -22q0 -10 5 -19q4 -7 3 -12q-3 -4 -3 -10q0 -9 8 -9z"
                  fill="#fff"
                  stroke="#c5cfdf"
                  strokeWidth="1.6"
                />
                <path d="M9.5 19h11l.8 4.5h-12.6zM9 27h12l1.7 4H7.3z" fill="#ef5a63" />
                <path d="M22 40q4 10 0 30" fill="none" stroke="#dbe2ee" strokeWidth="4" strokeLinecap="round" />
              </svg>
            </span>
          ))}
        </Poke>
      </div>
      {things.map((_, i) => (
        <i key={i} className="lab-drop" data-drop={i} style={styleOf(i)} />
      ))}
      {now !== null && (
        <span key={turn} className={`lab-roller ${rolls[now] ? 'rolls' : 'stays'}`} style={styleOf(now)}>
          <span className={`lab-roller-turn ${things[now].id === 'can' ? '' : 'round'}`}>
            <ThingArt thing={things[now]} />
            {things[now].id === 'can' && (
              <svg className="lab-can-end" viewBox="0 0 64 64" aria-hidden="true" focusable="false">
                {CAN_END}
              </svg>
            )}
          </span>
          {SHINY.includes(things[now].id) && <i className="lab-shine" />}
          {glad && !rolls[now] && (
            <span className="lab-visitor">
              <img src={emojiUrl('butterfly')} alt="" draggable={false} />
            </span>
          )}
        </span>
      )}
      {glad &&
        strike &&
        PARADE.map((colour, n) => {
          const { x, y, ...way } = wayOf(MARBLE / 2)
          const style = { '--size': MARBLE, '--x': x, '--y': y, '--late': `${n * 0.34}s`, '--paint': colour, ...way }
          return (
            <span key={colour} className="lab-roller rolls follows" style={style as CSSProperties}>
              <i />
            </span>
          )
        })}
    </div>
  )
}
