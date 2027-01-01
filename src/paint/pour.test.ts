import { describe, expect, it } from 'vitest'
import { pour, type Spans } from './pour'

const W = 200
const H = 160
type Ink = [number, number, number, number]
const BLACK: Ink = [43, 42, 76, 255]

/** A sheet with nothing on it, and a pen that draws thick dots along a line. */
function sheet() {
  const pixels = new Uint8ClampedArray(W * H * 4)
  const dot = (x: number, y: number, r: number, ink: Ink) => {
    for (let j = Math.floor(y - r); j <= y + r; j++)
      for (let i = Math.floor(x - r); i <= x + r; i++)
        if (i >= 0 && j >= 0 && i < W && j < H && Math.hypot(i - x, j - y) <= r) pixels.set(ink, (j * W + i) * 4)
  }
  const line = (x1: number, y1: number, x2: number, y2: number, r = 2.5, ink = BLACK) => {
    const n = Math.ceil(Math.hypot(x2 - x1, y2 - y1))
    for (let i = 0; i <= n; i++) dot(x1 + ((x2 - x1) * i) / n, y1 + ((y2 - y1) * i) / n, r, ink)
  }
  const box = (x1: number, y1: number, x2: number, y2: number) => {
    line(x1, y1, x2, y1)
    line(x2, y1, x2, y2)
    line(x2, y2, x1, y2)
    line(x1, y2, x1, y1)
  }
  return { pixels, line, box }
}

const has = (spans: Spans, x: number, y: number) => {
  for (let i = 0; i < spans.length; i += 3) if (spans[i] === y && x >= spans[i + 1] && x < spans[i + 2]) return true
  return false
}
const sizeOf = (spans: Spans) => {
  let sum = 0
  for (let i = 0; i < spans.length; i += 3) sum += spans[i + 2] - spans[i + 1]
  return sum
}
const GAP = 4

describe('the paint pot on her own drawing', () => {
  it('fills the whole page when there is nothing on it', () => {
    const { pixels } = sheet()
    expect(sizeOf(pour(pixels, W, H, 50, 50, GAP)!.fill)).toBe(W * H)
  })

  it('fills a box up to its lines, corners and all', () => {
    const { pixels, box } = sheet()
    box(40, 40, 120, 110)
    const { fill, rim } = pour(pixels, W, H, 80, 75, GAP)!
    expect(has(fill, 44, 44)).toBe(true)
    expect(has(fill, 116, 106)).toBe(true)
    expect(has(fill, 20, 20)).toBe(false)
    expect(has(fill, 40, 75)).toBe(false)
    // Under the soft edge of the line, so that no white shows.
    expect(has(rim, 42, 75)).toBe(true)
    expect(has(rim, 38, 75)).toBe(false)
  })

  it('does not run out through a small gap, only a little way into it', () => {
    const { pixels, line } = sheet()
    line(40, 40, 120, 40)
    line(120, 40, 120, 110)
    line(120, 110, 40, 110)
    // Between 70 and 82 there is nothing: seven pixels once the round ends of the lines are there.
    line(40, 110, 40, 82)
    line(40, 70, 40, 40)
    const { fill } = pour(pixels, W, H, 80, 75, GAP)!
    expect(has(fill, 60, 60)).toBe(true)
    expect(has(fill, 10, 76)).toBe(false)
    expect(has(fill, 150, 20)).toBe(false)
    expect(sizeOf(fill)).toBeLessThan(85 * 75)
  })

  it('goes past a narrow place to the rest of the same thing, and not to the big room next door', () => {
    const { pixels, box, line } = sheet()
    box(30, 30, 150, 130)
    // A cheek behind a mouth: nine pixels are left between them.
    line(30, 60, 52, 60)
    line(67, 30, 67, 51)
    line(67, 51, 62, 60)
    const { fill } = pour(pixels, W, H, 110, 100, GAP)!
    expect(has(fill, 45, 45)).toBe(true)
    expect(has(fill, 10, 10)).toBe(false)
    const rooms = sheet()
    rooms.box(20, 20, 180, 140)
    rooms.line(100, 20, 100, 74)
    rooms.line(100, 87, 100, 140)
    expect(has(pour(rooms.pixels, W, H, 50, 80, GAP)!.fill, 150, 80)).toBe(false)
  })

  it('runs out through a wide one: she can see why', () => {
    const { pixels, line } = sheet()
    line(40, 40, 120, 40)
    line(120, 40, 120, 110)
    line(120, 110, 40, 110)
    const { fill } = pour(pixels, W, H, 80, 75, GAP)!
    expect(has(fill, 10, 75)).toBe(true)
  })

  it('fills what is beside a line when she taps on the line', () => {
    const { pixels, box } = sheet()
    box(40, 40, 120, 110)
    const { fill } = pour(pixels, W, H, 119, 75, GAP)!
    expect(has(fill, 119, 75)).toBe(false)
    expect(has(fill, 80, 75) !== has(fill, 180, 75)).toBe(true)
  })

  it('never colours the lines themselves, not even between two that are close together', () => {
    const { pixels, line } = sheet()
    line(60, 20, 60, 140)
    line(72, 20, 72, 140)
    line(60, 20, 72, 20)
    line(60, 140, 72, 140)
    for (const x of [59, 60, 61, 71, 73]) {
      const { fill } = pour(pixels, W, H, x, 80, GAP)!
      expect([x, has(fill, 60, 80), has(fill, 72, 80)]).toEqual([x, false, false])
    }
    // Between them there is only room for the paint once it goes there by itself.
    const { fill } = pour(pixels, W, H, 66, 80, GAP)!
    expect([has(fill, 66, 80), has(fill, 30, 80)]).toEqual([true, false])
  })

  it('fills something small all by itself, and the corner of something big with the rest of it', () => {
    const { pixels, box } = sheet()
    box(40, 40, 52, 52)
    const small = pour(pixels, W, H, 46, 46, GAP)!.fill
    expect(has(small, 46, 46)).toBe(true)
    expect(sizeOf(small)).toBeLessThan(13 * 13)
    const big = sheet()
    big.box(30, 30, 150, 130)
    const fill = pour(big.pixels, W, H, 34, 34, GAP)!.fill
    expect(has(fill, 90, 90)).toBe(true)
    expect(has(fill, 10, 10)).toBe(false)
  })

  it('pours another colour over one that is there, and leaves its neighbours alone', () => {
    const { pixels, box } = sheet()
    box(40, 40, 120, 110)
    const first = pour(pixels, W, H, 80, 75, GAP)!.fill
    for (let i = 0; i < first.length; i += 3)
      for (let x = first[i + 1]; x < first[i + 2]; x++) pixels.set([253, 216, 53, 255], (first[i] * W + x) * 4)
    const second = pour(pixels, W, H, 70, 60, GAP)!.fill
    expect(Math.abs(sizeOf(second) - sizeOf(first))).toBeLessThan(40)
    expect(has(second, 20, 20)).toBe(false)
    const outside = pour(pixels, W, H, 10, 10, GAP)!.fill
    expect(has(outside, 80, 75)).toBe(false)
  })

  it('works on a big sheet too, and is quick enough there', () => {
    const w = 1500
    const h = 1800
    const pixels = new Uint8ClampedArray(w * h * 4)
    for (let a = 0; a < 6000; a++) {
      const x = Math.round(750 + 500 * Math.cos((a * Math.PI) / 3000))
      const y = Math.round(900 + 500 * Math.sin((a * Math.PI) / 3000))
      for (let j = -12; j <= 12; j++) for (let i = -12; i <= 12; i++) pixels.set(BLACK, ((y + j) * w + x + i) * 4)
    }
    const { fill } = pour(pixels, w, h, 750, 900, 21)!
    const disc = Math.PI * 488 ** 2
    expect(Math.abs(sizeOf(fill) - disc) / disc).toBeLessThan(0.03)
  })
})
