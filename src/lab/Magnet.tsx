/**
 * The magnet: a big red one on a chain. It comes down over a thing on the
 * bench, and iron leaps up to it. What is not of iron lies there and does not
 * care, and is put aside.
 */
import type { CSSProperties } from 'react'
import type { Thing } from '../games/lab'
import { noises } from './noises'
import { Poke } from './Poke'
import { hanging, lying, sizeOf } from './poses'
import { ThingArt } from './Things'

/** Where a thing is tried, by how many hang on the magnet already: under the pole that is free. */
const PLACES = [-57, 57, 0]
/** Where the others are put afterwards, so that they are out of the way. */
const ASIDE = [-178, 178, -178]
const SIZE = 104
/** From the poles, when the magnet is up, down to the bench. */
const DEEP = 247
/** Iron leaps this far. */
const LEAP = 26

/** Bits of iron from all over the room: they come flying when it has come true. */
const BITS: [id: 'nail' | 'paperclip', fromX: number, fromY: number, toX: number, toY: number][] = [
  ['paperclip', -270, 210, -88, -6],
  ['nail', 290, 130, 88, -8],
  ['paperclip', 40, 330, -27, -8],
  ['nail', 260, 280, 40, -1],
  ['nail', -290, 60, -94, -42],
  ['paperclip', -120, 340, 95, -42],
]

type Props = {
  things: Thing[]
  iron: boolean[]
  /** Those that have been put under the magnet, in that order. */
  inside: readonly number[]
  /** The one that is being tried out. */
  now: number | null
  glad: boolean
}

export function Magnet({ things, iron, inside, now, glad }: Props) {
  const up = inside.filter((at) => iron[at])
  const left = inside.filter((at) => !iron[at])
  /** The place that the next one goes to. */
  const next = PLACES[Math.min(up.filter((at) => at !== now).length, PLACES.length - 1)]
  const styleOf = (at: number) => {
    const size = Math.round(SIZE * sizeOf(things[at].id, 1.1))
    const { turn, gap } = lying(things[at].id)
    const top = hanging(things[at].id)
    return {
      '--size': size,
      '--lay': `${turn}deg`,
      '--gap': gap,
      '--hang': `${top.turn}deg`,
      '--head': top.gap,
      // From where it hangs down to the bench, with the magnet up.
      '--low': DEEP - size * (1 - gap - top.gap),
    } as CSSProperties
  }
  /** How far the magnet comes down: to just above it, or until it touches. */
  const down = () => {
    if (now === null) return 0
    const { id } = things[now]
    const { turn, gap } = lying(id)
    // What lies down is only as high as it is thick.
    const high = SIZE * sizeOf(id, 1.1) * (turn === 0 ? 1 - gap - 0.08 : 1 - 2 * gap)
    return DEEP - high - (iron[now] ? LEAP : 1)
  }

  return (
    <div className="lab-stage lab-magnet-set">
      <svg className="lab-art" viewBox="0 0 460 440" aria-hidden="true" focusable="false">
        <ellipse cx="230" cy="412" rx="170" ry="9" fill="#7a5130" opacity="0.2" />
      </svg>
      {things.map((_, i) => (
        <i
          key={i}
          className="lab-drop"
          data-drop={i}
          style={
            { ...styleOf(i), '--x': 230 + next, '--y': 408 - (SIZE * sizeOf(things[i].id, 1.1)) / 2 } as CSSProperties
          }
        />
      ))}

      {left.map((at, nth) => {
        const here = now === at || (glad && at === inside.at(-1))
        return (
          <span
            key={at}
            className={`lab-lying ${now === at ? 'now' : ''}`}
            style={{ ...styleOf(at), '--x': 230 + (here ? next : ASIDE[nth]), '--s': here ? 1 : 0.82 } as CSSProperties}
          >
            <span className="lab-rests">
              <ThingArt thing={things[at]} />
            </span>
          </span>
        )
      })}

      <div
        className={`lab-magnet ${now === null ? '' : iron[now] ? 'pulls' : 'tries'} ${glad ? 'glad' : ''}`}
        style={{ '--down': down() } as CSSProperties}
      >
        <i className="lab-chain" />
        {up.map((at, nth) => (
          <span
            key={at}
            className={`lab-hanging ${now === at ? 'now' : ''}`}
            style={{ ...styleOf(at), '--x': PLACES[nth] } as CSSProperties}
          >
            <span>
              <ThingArt thing={things[at]} />
            </span>
          </span>
        ))}
        {glad &&
          BITS.map(([id, x0, y0, x1, y1], n) => (
            <span
              key={n}
              className="lab-bit"
              style={{ '--x0': x0, '--y0': y0, '--x': x1, '--y': y1, '--n': n } as CSSProperties}
            >
              <ThingArt thing={{ id }} />
            </span>
          ))}
        <Poke label="Magnet" sound={() => noises.clink(0.06)}>
          <svg className="lab-horseshoe" viewBox="0 0 240 200" aria-hidden="true" focusable="false">
            <circle cx="120" cy="14" r="11" fill="none" stroke="#6a738d" strokeWidth="7" />
            <path d="M20 196V118a100 98 0 0 1 200 0v78h-56v-78a44 42 0 0 0 -88 0v78z" fill="#e8404a" />
            <path d="M164 118a44 42 0 0 0 -88 0v78h-12v-78a56 54 0 0 1 112 0v78h-12z" fill="#b92a3a" opacity="0.75" />
            <path d="M20 160h56v36H20zM164 160h56v36h-56z" fill="#dbe3ee" />
            <path d="M64 160h12v36H64zM164 160h12v36h-12z" fill="#aab6c8" />
            <path d="M35 120a85 82 0 0 1 46 -72" fill="none" stroke="#ff9a94" strokeWidth="11" strokeLinecap="round" />
            <path d="M34 168v20" stroke="#fff" strokeWidth="7" strokeLinecap="round" />
          </svg>
        </Poke>
        <svg className="lab-pull" viewBox="0 0 240 60" aria-hidden="true" focusable="false">
          <path
            d="M30 8q18 12 36 0M24 26q24 14 48 0M174 8q18 12 36 0M168 26q24 14 48 0"
            fill="none"
            stroke="#ffb400"
            strokeWidth="7"
            strokeLinecap="round"
          />
        </svg>
      </div>
    </div>
  )
}
