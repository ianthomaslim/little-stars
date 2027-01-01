/** Drawings put together out of plain shapes: things to measure, and numbers shown in different ways. */
import { emojiName, type EmojiId } from '../data/emoji'
import type { ColorId } from '../data/shapes'
import type { Part, Visual } from './types'

export type Drawing = Extract<Visual, { kind: 'drawing' }>

export const drawing = (name: string, width: number, height: number, parts: Part[]): Drawing => ({
  kind: 'drawing',
  name,
  width,
  height,
  parts,
})

/** The most a long or a tall thing can measure, with room at both ends. */
export const LONG = 320
export const TALL = 250

/** Things that can be long or short. They lie down: `at` is where they begin. */
export const LONG_THINGS = {
  pencil: (at: number, length: number, colour: ColorId): Part[] => [
    { shape: 'bar', x: at, y: 12, w: 14, h: 26, fill: 'pink' },
    { shape: 'bar', x: at + 14, y: 12, w: length - 40, h: 26, fill: colour },
    { shape: 'triangle', x: at + length - 26, y: 12, w: 26, h: 26, fill: '#f3d2a2', turn: 90 },
    { shape: 'triangle', x: at + length - 9, y: 20.5, w: 9, h: 9, fill: 'black', turn: 90 },
  ],
  ribbon: (at: number, length: number, colour: ColorId): Part[] => [
    { shape: 'bar', x: at, y: 13, w: length, h: 24, fill: colour },
    { shape: 'bar', x: at, y: 21, w: length, h: 8, fill: '#ffffff' },
  ],
}

/** Things that can be tall or short. They stand up: `foot` is where they stand, measured from the top. */
export const TALL_THINGS = {
  flower: (foot: number, height: number, colour: ColorId): Part[] => {
    const top = foot - height
    const petal = (dx: number, dy: number): Part => ({
      shape: 'circle',
      x: 50 + dx - 11,
      y: top + 22 + dy - 11,
      w: 22,
      h: 22,
      fill: colour,
    })
    return [
      { shape: 'bar', x: 47, y: top + 22, w: 6, h: height - 22, fill: 'green' },
      { shape: 'circle', x: 53, y: foot - 32, w: 24, h: 13, fill: 'green', turn: -25 },
      { shape: 'circle', x: 23, y: foot - 32, w: 24, h: 13, fill: 'green', turn: 25 },
      petal(0, -11),
      petal(11, -3),
      petal(7, 10),
      petal(-7, 10),
      petal(-11, -3),
      { shape: 'circle', x: 41, y: top + 13, w: 18, h: 18, fill: 'yellow' },
    ]
  },
  candle: (foot: number, height: number, colour: ColorId): Part[] => {
    const top = foot - height
    return [
      { shape: 'bar', x: 34, y: top + 30, w: 32, h: height - 30, fill: colour },
      { shape: 'bar', x: 48.5, y: top + 20, w: 3, h: 11, fill: 'black' },
      { shape: 'circle', x: 42, y: top, w: 16, h: 24, fill: 'orange' },
      { shape: 'circle', x: 46, y: top + 9, w: 8, h: 13, fill: 'yellow' },
    ]
  },
}

export type LongThing = keyof typeof LONG_THINGS
export type TallThing = keyof typeof TALL_THINGS

/** A long thing by itself. Lined up, it begins at a line that is the same for all of them. */
export function lying(thing: LongThing, at: number, length: number, colour: ColorId, lined: boolean): Drawing {
  const line: Part[] = lined ? [{ shape: 'bar', x: 6, y: 0, w: 4, h: 50, fill: 'black' }] : []
  return drawing(`${colour} ${thing}`, LONG, 50, [...line, ...LONG_THINGS[thing](at, length, colour)])
}

/** A tall thing standing on a box of its own height, or on the ground. */
export function standing(thing: TallThing, box: number, height: number, colour: ColorId): Drawing {
  const foot = TALL - 8 - box
  const ground: Part[] = [{ shape: 'bar', x: 0, y: TALL - 8, w: 100, h: 8, fill: 'brown' }]
  if (box > 0) ground.push({ shape: 'bar', x: 14, y: foot, w: 72, h: box, fill: '#d9c4a3' })
  return drawing(`${colour} ${thing}`, 100, TALL, [...ground, ...TALL_THINGS[thing](foot, height, colour)])
}

/** A row of blocks, all of one size. */
export function blockRow(n: number, colour: ColorId = 'red'): Drawing {
  const parts = Array.from({ length: n }, (_, i): Part => ({
    shape: 'bar',
    x: i * 40,
    y: 2,
    w: 40,
    h: 40,
    fill: colour,
  }))
  return drawing(n === 1 ? '1 block' : `${n} blocks`, 400, 44, parts)
}

/** A two-digit number with its tens and ones under it. */
export function numberInBlocks(n: number): Drawing {
  const tens = Math.floor(n / 10)
  const ones = n % 10
  const step = 15
  const width = tens * step + (ones > 0 ? 6 + Math.ceil(ones / 5) * step : 0)
  const left = 80 - width / 2
  const stick = (i: number): Part[] => [
    { shape: 'bar', x: left + i * step + 2, y: 72, w: 10, h: 80, fill: 'red' },
    ...Array.from({ length: 9 }, (_, k): Part => {
      return { shape: 'bar', x: left + i * step + 2, y: 72 + (k + 1) * 8 - 0.5, w: 10, h: 1, fill: '#ffffff' }
    }),
  ]
  const cube = (i: number): Part => ({
    shape: 'bar',
    x: left + tens * step + 6 + Math.floor(i / 5) * step + 2,
    y: 72 + (i % 5) * 17,
    w: 11,
    h: 11,
    fill: 'blue',
  })
  return drawing(`${n} in blocks`, 160, 160, [
    { shape: 'text', x: 0, y: 2, w: 160, h: 66, fill: '#2b2350', text: String(n) },
    ...Array.from({ length: tens }, (_, i) => stick(i)).flat(),
    ...Array.from({ length: ones }, (_, i) => cube(i)),
  ])
}

/** About how wide a word is, for letters that are one high. */
const wide = (word: string) =>
  [...word].reduce((sum, l) => sum + (/[mw]/.test(l) ? 1 : /[fijlrt ]/.test(l) ? 0.42 : 0.64), 0)

/** A picture with its name under it. The letters from `mark[0]` up to `mark[1]` are lit up. */
export function named(picture: EmojiId, mark?: [number, number]): Drawing {
  const name = emojiName(picture)
  return drawing(name, 100, 100, [
    { shape: 'picture', x: 19, y: 0, w: 62, h: 62, fill: '#ffffff', picture },
    { shape: 'text', x: 0, y: 66, w: 100, h: Math.min(30, 96 / wide(name)), fill: '#2b2350', text: name, mark },
  ])
}

// ------------------------------------------------- a small number in many ways

/** Room for a number shown in dots, and the room under it for the same number in a frame. */
const WIDE = 120
const HIGH = 72

const RED: ColorId = 'red'
const BLUE: ColorId = 'blue'

/** Frames of five: one for a number up to 5, two for more. */
function frame(n: number, top: number, high: number): Part[] {
  const rows = n > 5 ? 2 : 1
  const cell = 22
  const left = (WIDE - cell * 5) / 2
  const y = top + (high - cell * rows) / 2
  return Array.from({ length: rows * 5 }, (_, i): Part[] => {
    const at = { x: left + (i % 5) * cell, y: y + Math.floor(i / 5) * cell }
    const box: Part = { shape: 'bar', ...at, w: cell, h: cell, fill: '#ffffff' }
    return i < n ? [box, { shape: 'circle', x: at.x + 3, y: at.y + 3, w: 16, h: 16, fill: 'green' }] : [box]
  }).flat()
}

/** Where the dots sit on a dice, on a three by three grid. */
const PIPS: Record<number, number[]> = { 1: [4], 2: [2, 6], 3: [2, 4, 6], 4: [0, 2, 6, 8], 5: [0, 2, 4, 6, 8] }
const SIX = [0, 2, 3, 5, 6, 8]

function dice(n: number): Part[] {
  const each = n > 6 ? [5, n - 5] : [n]
  const size = n > 6 ? 54 : 60
  const left = (WIDE - each.length * size - (each.length - 1) * 8) / 2
  return each.flatMap((dots, d): Part[] => {
    const x = left + d * (size + 8)
    const y = (HIGH - size) / 2
    const step = size / 3.6
    const pip = (at: number): Part => ({
      shape: 'circle',
      x: x + size / 2 + ((at % 3) - 1) * step - 5.5,
      y: y + size / 2 + (Math.floor(at / 3) - 1) * step - 5.5,
      w: 11,
      h: 11,
      fill: '#ffffff',
    })
    return [{ shape: 'tile', x, y, w: size, h: size, fill: 'purple' }, ...(dots === 6 ? SIX : PIPS[dots]).map(pip)]
  })
}

/** Red blocks and blue blocks, each in a row of their own. */
function blocks(a: number, b: number): Part[] {
  const size = 20
  const left = (WIDE - Math.max(a, b) * size) / 2
  const row = (count: number, y: number, fill: ColorId) =>
    Array.from({ length: count }, (_, i): Part => ({ shape: 'bar', x: left + i * size, y, w: size, h: size, fill }))
  return [...row(a, 14, RED), ...row(b, 38, BLUE)]
}

/** The ways a number can be shown: dots in a frame, on dice, two rows of blocks, a sum, or the fingers of a hand. */
export type Way = 'frame' | 'dice' | 'blocks' | 'sum' | 'hand'

/** A number shown one way. With `framed`, the same number is laid out in a frame under it, to compare. */
export function numberAs(way: Way, n: number, a: number, framed = false): Drawing {
  const parts = {
    frame: () => frame(n, 0, HIGH),
    dice: () => dice(n),
    blocks: () => blocks(a, n - a),
    sum: (): Part[] => [{ shape: 'text', x: 0, y: 16, w: WIDE, h: 40, fill: '#2b2350', text: `${a} + ${n - a}` }],
    hand: (): Part[] => [{ shape: 'picture', x: 26, y: 2, w: 68, h: 68, fill: '#ffffff', picture: 'hand' }],
  }[way]()
  const name = way === 'sum' ? `${a} + ${n - a}` : way === 'hand' ? 'a hand' : `${n} on ${way}`
  if (!framed || way === 'frame') return drawing(name, WIDE, HIGH, parts)
  return drawing(name, WIDE, HIGH + 50, [...parts, ...frame(n, HIGH, 50)])
}
