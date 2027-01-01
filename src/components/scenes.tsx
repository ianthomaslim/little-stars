/**
 * Lays out the pictures that can be counted: loose things, ten frames, a
 * number bond, a number sentence or a line of animals. Board.tsx draws them.
 */
import type { ReactNode } from 'react'
import { emojiUrl, type EmojiId } from '../data/emoji'
import { COLORS } from '../data/shapes'
import type { Counters, Part, Stimulus } from '../games/types'
import { barScene, lineScene } from './measureScenes'
import {
  blocksScene,
  counterThings,
  familyScene,
  hundredScene,
  sentenceScene,
  spelledScene,
  tensThings,
  wordScene,
} from './sentenceScenes'

export type Thing = {
  x: number
  y: number
  size: number
  /** A picture, or a round counter of this colour, or an empty place waiting for a counter. */
  emoji?: EmojiId
  dot?: string
  empty?: boolean
  /** Crossed out: it has gone away, so it is not counted. */
  gone?: boolean
  /** Its width and height when it is not square. */
  w?: number
  h?: number
  /** Two counters, one above the other: as tall as two of them. */
  pair?: [string, string]
  /** A cube of this colour, or a stick of ten of them. */
  block?: string
  /** A piece of a picture made of shapes. */
  part?: Part
  /** It is in the picture but is not one of the things to count. `faded` when it steps back for those that are. */
  still?: boolean
  faded?: boolean
  /** A square of the hundred square, with this written in it. */
  cell?: string
  /** How many it counts for, when that is more than one. */
  worth?: number
  /** What is said when it is counted, when that is not how many there are so far: "forty" in the hundred square. */
  says?: string
}

export type Scene = {
  width: number
  height: number
  things: Thing[]
  /** Frames, signs and numbers drawn behind the things. */
  back?: ReactNode
  /** The number pinned on a thing is its place in the line, not the order it was counted in. */
  places?: boolean
}

/** Where the door of the bus is in a line of animals, in the measures of that picture. */
export const BUS_DOOR = 66
/** When the animal in this place sets off for the bus, in milliseconds after the right answer. */
export const boardsAt = (place: number): number => 650 + place * 230
/** When the bus leaves with this many on board, and when it is gone. */
export const busLeavesAt = (animals: number): number => boardsAt(animals) + 250
export const busGoneAt = (animals: number): number => busLeavesAt(animals) + 850

const RED = COLORS.red
const BLUE = COLORS.blue

/** How far she has counted when these things are counted, in this order: a stick of ten counts for ten. */
export function countOf(scene: Scene | null, counted: readonly number[]): string {
  const last = scene?.things[counted[counted.length - 1]]
  return last?.says ?? String(counted.reduce((sum, i) => sum + (scene?.things[i]?.worth ?? 1), 0))
}

/** Up to three in a row; four or more go in two rows. */
function groupCols(n: number): number {
  return n <= 3 ? n : Math.ceil(n / 2)
}

/** One group of pictures, or two groups with a plus sign between them. The last `gone` are crossed out. */
function pictures(item: EmojiId, groups: number[], gone = 0): Scene {
  const things: Thing[] = []
  const plusAt: number[] = []
  const single = groups.length === 1
  let left = 0
  groups.forEach((n, g) => {
    // A single group may spread to five across; groups being added stay compact.
    const cols = single ? (n <= 5 ? n : Math.ceil(n / 2)) : groupCols(n)
    const rows = Math.ceil(n / cols)
    if (g > 0) {
      plusAt.push(left + 50)
      left += 100
    }
    for (let i = 0; i < n; i++) {
      // A single row sits in the middle of the two-row board.
      things.push({
        x: left + (i % cols) * 100,
        y: Math.floor(i / cols) * 100 + (rows === 1 ? 50 : 0),
        size: 100,
        emoji: item,
      })
    }
    left += cols * 100
  })
  // Never let one or two things swell to fill the whole board.
  const width = Math.max(left, 300)
  const shift = (width - left) / 2
  return {
    width,
    height: 200,
    things: things.map((t, i) => ({ ...t, x: t.x + shift, gone: i >= things.length - gone })),
    back: plusAt.map((x) => (
      <text key={x} className="board-plus" x={x + shift} y={100} textAnchor="middle" dominantBaseline="central">
        +
      </text>
    )),
  }
}

/** Eleven to twenty things: ten in a box, the rest below it, so a teen number is seen as ten and some more. */
function teens(item: EmojiId, count: number): Scene {
  const margin = 12
  const rows = Math.ceil(count / 5)
  return {
    width: 500 + margin * 2,
    height: rows * 100 + margin * 2 + 16,
    things: Array.from({ length: count }, (_, i) => ({
      x: margin + (i % 5) * 100,
      y: margin + Math.floor(i / 5) * 100 + (i >= 10 ? 16 : 0),
      size: 100,
      emoji: item,
    })),
    back: <rect className="board-ten" x={4} y={4} width={516} height={216} rx={26} />,
  }
}

/** The outline of a ten frame (two rows of five boxes) or a five frame (one row). */
function frame(key: string, x: number, y: number, cell: number, rows: number): ReactNode {
  return (
    <g key={key} className="board-frame">
      <rect x={x} y={y} width={cell * 5} height={cell * rows} rx={cell * 0.18} />
      {[1, 2, 3, 4].map((i) => (
        <line key={i} x1={x + i * cell} x2={x + i * cell} y1={y} y2={y + cell * rows} />
      ))}
      {rows === 2 && <line x1={x} x2={x + cell * 5} y1={y + cell} y2={y + cell} />}
    </g>
  )
}

function bond(s: Extract<Stimulus, { kind: 'bond' }>, solved: boolean): Scene {
  const whole = s.a + s.b
  const withCounters = s.counters !== 'none'
  const things: Thing[] = []
  const back: ReactNode[] = []
  let top = 0
  if (s.counters === 'tens') {
    const known = s.missing === 'a' ? s.b : s.a
    things.push(...tensThings(known, whole - known, 4, 92))
    top = 108
  } else if (withCounters && whole > 10) {
    const [a, b]: Counters[] = [
      { count: s.a, look: 'red' },
      { count: s.b, look: 'blue' },
    ]
    const groups =
      s.counters === 'both'
        ? [a, b]
        : s.missing === 'a'
          ? [b, { ...a, look: 'empty' as const }]
          : [a, { ...b, look: 'empty' as const }]
    const drawn = counterThings(groups, s.counters === 'both', 44)
    things.push(...drawn.things)
    back.push(drawn.back)
    top = 98
  } else if (withCounters) {
    const cell = 46
    const rows = whole > 5 ? 2 : 1
    const x0 = 200 - cell * 2.5
    const y0 = 6 + (rows === 1 ? cell / 2 : 0)
    back.push(frame('frame', x0, y0, cell, rows))
    for (let i = 0; i < whole; i++) {
      const first = i < s.a
      things.push({
        x: x0 + (i % 5) * cell,
        y: y0 + Math.floor(i / 5) * cell,
        size: cell,
        ...(s.counters === 'first' && !first ? { empty: true } : { dot: first ? RED : BLUE }),
      })
    }
    top = cell * 2 + 16
  }
  const r = withCounters ? 40 : 46
  const wholeY = top + r + 4
  const partY = wholeY + r * 2 + 32
  const circles = [
    { id: 'whole', cx: 200, cy: wholeY, value: whole },
    { id: 'a', cx: 96, cy: partY, value: s.a },
    { id: 'b', cx: 304, cy: partY, value: s.b },
  ]
  back.push(
    <g key="bond" className="bond">
      <line x1={200} y1={wholeY} x2={96} y2={partY} />
      <line x1={200} y1={wholeY} x2={304} y2={partY} />
      {circles.map((c) => {
        const missing = c.id === s.missing
        return (
          <g key={c.id} className={`bond-${c.id} ${missing ? (solved ? 'solved' : 'missing') : ''}`}>
            <circle cx={c.cx} cy={c.cy} r={r} />
            <text x={c.cx} y={c.cy} textAnchor="middle" dominantBaseline="central">
              {missing && !solved ? '?' : c.value}
            </text>
          </g>
        )
      })}
    </g>,
  )
  return { width: 400, height: partY + r + 6, things, back }
}

function equation(s: Extract<Stimulus, { kind: 'equation' }>, solved: boolean): Scene {
  const result = s.op === '+' ? s.a + s.b : s.a - s.b
  const tokens = [String(s.a), s.op === '+' ? '+' : '−', String(s.b), '=']
  const things: Thing[] = []
  const back: ReactNode[] = [
    <g key="sum" className="board-sum">
      {tokens.map((token, i) => (
        <text key={i} x={44 + i * 78} y={58} textAnchor="middle" dominantBaseline="central">
          {token}
        </text>
      ))}
      <g className={`board-answer ${solved ? 'solved' : ''}`}>
        <rect x={316} y={12} width={80} height={92} rx={18} />
        <text x={356} y={58} textAnchor="middle" dominantBaseline="central">
          {solved ? result : '?'}
        </text>
      </g>
    </g>,
  ]
  if (!s.counters) return { width: 400, height: 116, things, back }

  // Adding shows both numbers in two colours; taking away shows the first number with some crossed out.
  const total = s.op === '+' ? s.a + s.b : s.a
  const two = total > 10
  const cell = two ? 37 : 46
  const starts = two ? [8, 207] : [200 - cell * 2.5]
  const y0 = two ? 128 : 120
  starts.forEach((x0, f) => back.push(frame(`frame-${f}`, x0, y0, cell, 2)))
  for (let i = 0; i < total; i++) {
    const within = i % 10
    things.push({
      x: starts[Math.floor(i / 10)] + (within % 5) * cell,
      y: y0 + Math.floor(within / 5) * cell,
      size: cell,
      dot: s.op === '+' && i >= s.a ? BLUE : RED,
      gone: s.op === '-' && i >= result,
    })
  }
  return { width: 400, height: 222, things, back }
}

/** Animals lining up for the bus: the first is the one nearest the bus. */
function queue(items: EmojiId[]): Scene {
  const width = 134 + items.length * 100 + 6
  return {
    width,
    height: 134,
    places: true,
    things: items.map((id, i) => ({ x: 134 + i * 100, y: 18, size: 100, emoji: id })),
    back: (
      <>
        <line className="board-ground" x1={6} x2={width - 6} y1={122} y2={122} />
        <image className="board-bus" href={emojiUrl('bus')} x={4} y={2} width={124} height={124} />
      </>
    ),
  }
}

/** A picture made of shapes, in the order they lie on top of each other. */
function picture(s: Extract<Stimulus, { kind: 'picture' }>): Scene {
  return {
    width: s.width,
    height: s.height,
    things: s.parts.map((part, i) => {
      const still = !s.count.includes(i)
      return {
        x: part.x,
        y: part.y,
        w: part.w,
        h: part.h,
        size: Math.min(part.w, part.h),
        part,
        still,
        faded: still && s.lit,
      }
    }),
  }
}

/** The scene for a stimulus, or null when it is not something to count. */
export function sceneFor(stimulus: Stimulus, solved: boolean): Scene | null {
  switch (stimulus.kind) {
    case 'count':
      return stimulus.count > 10 ? teens(stimulus.item, stimulus.count) : pictures(stimulus.item, [stimulus.count])
    case 'sum':
      return pictures(stimulus.item, [stimulus.a, stimulus.b])
    case 'takeaway':
      return pictures(stimulus.item, [stimulus.total], stimulus.gone)
    case 'bond':
      return bond(stimulus, solved)
    case 'equation':
      return equation(stimulus, solved)
    case 'queue':
      return queue(stimulus.items)
    case 'blocks':
      return blocksScene(stimulus)
    case 'sentence':
      return sentenceScene(stimulus, solved)
    case 'family':
      return familyScene(stimulus, solved)
    case 'hundred':
      return hundredScene(stimulus, solved)
    case 'spelled':
      return spelledScene(stimulus, solved)
    case 'word':
      return wordScene(stimulus)
    case 'picture':
      return picture(stimulus)
    case 'line':
      return lineScene(stimulus, solved)
    case 'bar':
      return barScene(stimulus)
    default:
      return null
  }
}
