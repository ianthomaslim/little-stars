/**
 * Number sentences with one number missing, and what helps to work them out:
 * sticks of ten and cubes, a piece of the hundred square, or the word itself
 * for a number that is written as a word.
 */
import type { ReactNode } from 'react'
import { COLORS } from '../data/shapes'
import { blocksOf } from '../games/blocks'
import type { Stimulus, Under } from '../games/types'
import type { Scene, Thing } from './scenes'

const RED = COLORS.red
const BLUE = COLORS.blue

/** The width of everything under a number sentence, and where it begins. */
const WIDTH = 400
const UNDER_TOP = 104
const UNDER_HEIGHT = 186

// ------------------------------------------------------------ the sentence

/** About how wide a piece of the sentence is, in heights of a letter. */
const wide = (token: string) => (/^[0-9]+$/.test(token) ? token.length * 0.62 : 0.62)

/** The numbers and signs in one line, with a box for the missing one. They get smaller when there are many. */
function sentenceLine(tokens: string[], gap: number, solved: boolean, middle: number): ReactNode {
  const box = Math.max(1.35, wide(tokens[gap]) + 0.35)
  const space = 0.3
  const widths = tokens.map((token, i) => (i === gap ? box : wide(token)))
  const total = widths.reduce((sum, w) => sum + w, 0) + space * (tokens.length - 1)
  const size = Math.min(62, (WIDTH - 12) / total)
  let x = (WIDTH - total * size) / 2
  return (
    <g key="sentence" className="board-line">
      {tokens.map((token, i) => {
        const w = widths[i] * size
        const middleX = x + w / 2
        x += w + space * size
        if (i !== gap) {
          return (
            <text key={i} x={middleX} y={middle} fontSize={size} textAnchor="middle" dominantBaseline="central">
              {token}
            </text>
          )
        }
        return (
          <g key={i} className={`board-answer ${solved ? 'solved' : ''}`}>
            <rect x={middleX - w / 2} y={middle - size * 0.74} width={w} height={size * 1.42} rx={size * 0.3} />
            <text x={middleX} y={middle} fontSize={size} textAnchor="middle" dominantBaseline="central">
              {solved ? token : '?'}
            </text>
          </g>
        )
      })}
    </g>
  )
}

// -------------------------------------------------------------- the blocks

/** The side of one cube, and the room each stick and each cube takes. */
const CUBE = 18
const STICK_STEP = 27
const CUBE_STEP_X = 30
const CUBE_STEP_Y = 36

/** Sticks of ten side by side, then the cubes in columns of five. `x` is the middle of it all. */
function blockThings(n: number, change: number, middle: number, y: number): { things: Thing[]; width: number } {
  const blocks = blocksOf(n, change)
  const sticks = blocks.filter((b) => b.worth === 10).length
  const cubes = blocks.length - sticks
  const cubesAt = sticks > 0 ? sticks * STICK_STEP + 12 : 0
  const width = cubesAt + Math.ceil(cubes / 5) * CUBE_STEP_X
  const left = middle - width / 2
  const things = blocks.map((block, i): Thing => {
    const look = { block: block.added ? BLUE : RED, worth: block.worth, gone: block.gone, size: CUBE }
    if (block.worth === 10) {
      return { ...look, x: left + i * STICK_STEP + (STICK_STEP - CUBE) / 2, y, w: CUBE, h: CUBE * 10 }
    }
    const at = i - sticks
    return {
      ...look,
      x: left + cubesAt + Math.floor(at / 5) * CUBE_STEP_X + (CUBE_STEP_X - CUBE) / 2,
      y: y + (at % 5) * CUBE_STEP_Y + (CUBE_STEP_Y - CUBE) / 2,
    }
  })
  return { things, width }
}

/** A number by itself, as big as it can be drawn. */
export function blocksScene({ n }: Extract<Stimulus, { kind: 'blocks' }>): Scene {
  const { width } = blockThings(n, 0, 0, 0)
  const room = Math.max(260, width + 16)
  return { width: room, height: CUBE * 10 + 16, things: blockThings(n, 0, room / 2, 8).things }
}

function underThings(under: Under): Thing[] {
  switch (under.kind) {
    case 'blocks':
      return blockThings(under.n, under.change, WIDTH / 2, UNDER_TOP).things
  }
}

/** The room for what goes under it is kept from the start, so that nothing moves when it comes. */
export function sentenceScene(s: Extract<Stimulus, { kind: 'sentence' }>, solved: boolean): Scene {
  const height = UNDER_TOP + UNDER_HEIGHT
  return {
    width: WIDTH,
    height,
    things: s.under ? underThings(s.under) : [],
    back: sentenceLine(s.tokens, s.gap, solved, s.under ? 48 : height / 2),
  }
}

// ------------------------------------------------------- the hundred square

/** The row to complete, in big boxes; under it the rows of the hundred square it comes from. */
export function hundredScene(s: Extract<Stimulus, { kind: 'hundred' }>, solved: boolean): Scene {
  const box = 92
  const cell = 38
  const from = Math.floor((Math.min(...s.row) - 1) / 10) * 10 + 1
  const rows = Math.max(...s.row) > from + 9 ? 2 : 1
  const height = box + 18 + cell * 2 + 8
  const top = s.square ? 4 : (height - box) / 2
  const left = (WIDTH - cell * 10) / 2
  const down = box + 18 + (rows === 1 ? cell / 2 : 0)
  return {
    width: WIDTH,
    height,
    things: s.square
      ? Array.from({ length: rows * 10 }, (_, i) => ({
          x: left + (i % 10) * cell,
          y: down + Math.floor(i / 10) * cell,
          size: cell,
          cell: from + i === s.missing && !solved ? '?' : String(from + i),
          says: String(from + i),
        }))
      : [],
    back: (
      <g className="board-row">
        {s.row.map((n, i) => {
          const missing = n === s.missing
          return (
            <g key={n} className={missing ? `board-answer ${solved ? 'solved' : ''}` : 'board-box'}>
              <rect x={i * 100 + 4} y={top} width={box} height={box} rx={20} />
              <text x={i * 100 + 50} y={top + box / 2} fontSize={46} textAnchor="middle" dominantBaseline="central">
                {missing && !solved ? '?' : n}
              </text>
            </g>
          )
        })}
      </g>
    ),
  }
}

// -------------------------------------------------------------- a word

/** A word to read, in big letters; some of them can be lit up. */
export function wordScene({ text, mark = [0, 0] }: Extract<Stimulus, { kind: 'word' }>): Scene {
  const size = 72
  const width = Math.max(300, text.length * size * 0.62 + 40)
  const [from, to] = mark
  return {
    width,
    height: 130,
    things: [],
    back: (
      <text className="board-word" x={width / 2} y={68} fontSize={size} textAnchor="middle" dominantBaseline="central">
        {text.slice(0, from)}
        <tspan className="lit">{text.slice(from, to)}</tspan>
        {text.slice(to)}
      </text>
    ),
  }
}
