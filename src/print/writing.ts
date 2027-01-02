/** Letters, numbers and words on writing lines: where every stroke goes on the paper. */
import { GLYPHS } from '../tracing/glyphs'
import type { Pt } from '../tracing/geometry'
import type { PatternId } from './sheets'

/** The writing lines: where tall letters begin, the top of the small ones, what they stand on, and where tails end. */
export const RULES = { top: 10, mid: 42, base: 74, low: 97 }
/** Capitals and numbers were drawn a little higher than the tall small letters. On paper they are as high. */
const CAPITAL = { top: 14, size: (RULES.base - RULES.top) / (86 - 14) }
/** Between two letters of a word, from edge to edge. */
const GAP = 13
/** And between two words, on top of that. */
const SPACE = 20

export type Written = { strokes: Pt[][]; width: number }

/** A word, or one letter, or a number of two digits, as strokes that begin at x = 0. */
export function write(text: string): Written {
  const strokes: Pt[][] = []
  let at = 0
  for (const sign of text) {
    if (sign === ' ') at += SPACE
    const glyph = GLYPHS[sign]
    if (!glyph) continue
    const fits = ({ x, y }: Pt): Pt =>
      glyph.rules === 'capital' ? { x: x * CAPITAL.size, y: RULES.top + (y - CAPITAL.top) * CAPITAL.size } : { x, y }
    const drawn = glyph.strokes.map((stroke) => stroke.map(fits))
    const points = drawn.flat()
    // Inside a word the tail of a j goes under the letter before it.
    const left = Math.min(...points.filter(({ y }) => strokes.length === 0 || y <= RULES.base).map(({ x }) => x))
    const right = Math.max(...points.map(({ x }) => x))
    strokes.push(...drawn.map((stroke) => stroke.map(({ x, y }) => ({ x: x - left + at, y }))))
    at += right - left + GAP
  }
  return { strokes, width: Math.max(0, at - GAP) }
}

/** A name as it is written: a capital first, then small letters. Without a letter that can be shown it is empty. */
export const asName = (name: string): string =>
  name
    .split(/[^A-Za-z]+/)
    .filter(Boolean)
    .map((part) => part[0].toUpperCase() + part.slice(1).toLowerCase())
    .join(' ')
    .slice(0, 16)
    .trim()

/**
 * What stands in a row of this width, from left to right: the word to look at, some to go over with a pencil, a green
 * dot to begin at, and at the end room to write alone.
 */
export type Turn = 'look' | 'trace' | 'dot' | 'alone'
export function turnsIn(places: number, looks = true): Turn[] {
  if (places <= 1) return ['trace']
  // A long word: to write it alone matters more than to see it twice.
  if (places === 2) return ['trace', 'alone']
  const rest = places - (looks ? 1 : 0)
  const traces = Math.max(1, Math.round(rest * 0.45))
  const dots = rest - traces >= 3 ? 1 : 0
  return [
    ...(looks ? ['look' as const] : []),
    ...Array<Turn>(traces).fill('trace'),
    ...Array<Turn>(dots).fill('dot'),
    ...Array<Turn>(rest - traces - dots).fill('alone'),
  ]
}

const n = (value: number) => Math.round(value * 100) / 100

/** A road for the pencil in a box so wide and so high. */
export function patternPath(pattern: PatternId, wide: number, high: number): string {
  const mid = high / 2
  const times = (many: number, piece: (x: number, step: number, i: number) => string) =>
    Array.from({ length: many }, (_, i) => piece((wide / many) * i, wide / many, i)).join('')
  switch (pattern) {
    case 'straight':
      return `M0 ${n(mid)}H${n(wide)}`
    case 'wave':
      return `M0 ${n(mid)}${times(5, (x, step, i) => `Q${n(x + step / 2)} ${i % 2 ? n(high * 1.15) : n(-high * 0.15)} ${n(x + step)} ${n(mid)}`)}`
    case 'zigzag':
      return `M0 ${n(high)}${times(8, (x, step, i) => `L${n(x + step)} ${i % 2 ? n(high) : 0}`)}`
    case 'hills':
      return `M0 ${n(high)}${times(6, (x, step) => `A${n(step / 2)} ${n(high)} 0 0 1 ${n(x + step)} ${n(high)}`)}`
    case 'towers':
      return `M0 ${n(high)}${times(5, (x, step) => `H${n(x + step * 0.25)}V0H${n(x + step * 0.75)}V${n(high)}H${n(x + step)}`)}`
    case 'loops': {
      // A wheel rolls along, and a point beyond its rim draws the line.
      const [many, steps] = [6, 30]
      const ahead = wide / (many * 2 * Math.PI)
      const points = Array.from({ length: many * steps + 1 }, (_, i) => {
        const turn = (i / steps) * 2 * Math.PI
        return `${n(ahead * turn + ahead * 2.1 * Math.sin(turn))} ${n((high / 2) * (1 + Math.cos(turn)))}`
      })
      return `M${points.join('L')}`
    }
  }
}
