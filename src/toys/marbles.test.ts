import { describe, expect, it } from 'vitest'
import { pick, randInt, seededRng } from '../lib/random'
import {
  BATH,
  BOARD,
  cellsOf,
  CLOUD_Y,
  CURVE,
  KINDS,
  MOST_MARBLES,
  MOST_PARTS,
  RADIUS,
  Run,
  SEESAW,
  SHAPES,
  STEP,
  type Happening,
  type Kind,
  type Part,
} from './marbles'
import { hasRoom, SIDE, withPart, type Wall } from './marblewall'

const part = (id: number, kind: Kind, x: number, y: number, turn: 0 | 1 = 0, pair?: number): Part => ({
  id,
  kind,
  x,
  y,
  turn,
  ...(pair === undefined ? {} : { pair }),
})
type Told = { at: number; is: Happening; marble: number; part: number }

/** Lets it run for so long, and writes down what happens. */
function watch(run: Run, seconds: number, each: (at: number) => void = () => {}): Told[] {
  const told: Told[] = []
  for (let frame = 0; frame < seconds * 60; frame++) {
    run.advance(1 / 60)
    for (let i = 0; i < run.happened; i++) {
      const { is, marble, part: id } = run.events[i]
      told.push({ at: frame / 60, is, marble, part: id })
    }
    each(frame / 60)
  }
  return told
}
const wall = (parts: Part[], cols = 8, rows = 8, many?: number) => new Run(cols, rows, SIDE, parts, seededRng(1), many)

/** As many parts as there is room for, just anywhere. */
function anyWall(seed: number, cols: number, rows: number, many = MOST_PARTS): Wall {
  const rng = seededRng(seed)
  let made: Wall = { cols, rows, parts: [] }
  for (let i = 0; i < 400 && made.parts.length < many; i++) {
    const kind = pick(rng, KINDS)
    const next = withPart(made, kind, rng() < 0.5 ? 0 : 1, randInt(rng, 0, cols - 1), randInt(rng, 0, rows - 1))
    if (next) made = next
  }
  return made
}

describe('the parts', () => {
  it('stay within their cells, for a marble looks nowhere else for them', () => {
    for (const kind of KINDS) {
      const { w, h, lines } = SHAPES[kind]
      const cells = cellsOf(kind, 0)
      const covered = (x: number, y: number) => cells.some(([cx, cy]) => cx === Math.floor(x) && cy === Math.floor(y))
      for (const [x1, y1, x2, y2] of lines)
        for (let s = 0; s <= 1; s += 0.05) {
          const [x, y] = [x1 + (x2 - x1) * s, y1 + (y2 - y1) * s]
          expect(x - BOARD >= 0 && x + BOARD <= w && y - BOARD >= 0 && y + BOARD <= h, `${kind} ${x} ${y}`).toBe(true)
        }
      if (kind !== 'curve') continue
      for (let a = 0; a <= Math.PI / 2; a += 0.05)
        for (const r of [CURVE.r - BOARD, CURVE.r + BOARD])
          expect(covered(CURVE.x - r * Math.cos(a), CURVE.y + r * Math.sin(a)), `curve at ${a}`).toBe(true)
    }
    expect(SEESAW.y + SEESAW.arm * Math.sin(SEESAW.tip)).toBeLessThan(1)
    expect(SEESAW.y - SEESAW.post).toBeGreaterThan(0)
  })

  it('leave a gap for a marble where one is meant to go through', () => {
    const [[, , left], [, , right]] = SHAPES.funnel.lines
    expect(right - left - 2 * BOARD).toBeGreaterThan(2 * RADIUS + 0.05)
    // Between the end of a ramp at the edge of the wall, and the frame.
    expect(SIDE + 3 - SHAPES.long.lines[0][2] - BOARD).toBeGreaterThan(2 * RADIUS)
  })
})

describe('a marble', () => {
  it('falls faster and faster, and straight down', () => {
    const run = wall([])
    const marble = run.drop(4.5)!
    const heights: number[] = []
    watch(run, 0.6, () => marble.is === 'free' && heights.push(marble.y))
    const steps = heights.slice(1).map((y, i) => y - heights[i])
    for (let i = 1; i < steps.length; i++) expect(steps[i]).toBeGreaterThan(steps[i - 1])
    expect(marble.x).toBeCloseTo(4.5, 5)
  })

  it('is the same however often the screen is drawn', () => {
    const end = [1 / 30, 1 / 60, 1 / 120].map((frame) => {
      const run = wall([part(1, 'long', 1, 1), part(2, 'drum', 4, 3)])
      const marble = run.drop(1.6)!
      for (let t = 0; t < 2 - 1e-9; t += frame) run.advance(frame)
      return [marble.x, marble.y]
    })
    for (const [x, y] of end) {
      expect(Math.abs(x - end[0][0])).toBeLessThan(0.15)
      expect(Math.abs(y - end[0][1])).toBeLessThan(0.15)
    }
  })

  it('rolls down a ramp without sliding, either way', () => {
    for (const turn of [0, 1] as const) {
      const run = wall([part(1, 'long', 2, 1, turn)])
      const marble = run.drop(turn ? 4.5 : 2.5)!
      let rolled = 0
      watch(run, 2.5, () => {
        // On the board, and some time after it has landed there.
        const along = turn ? 5 - marble.x : marble.x - 2
        if (marble.is !== 'free' || marble.y < 0.8 || along < 1.6 || along > 2.8) return
        rolled++
        expect(Math.sign(marble.vx)).toBe(turn ? -1 : 1)
        expect(Math.abs(marble.spin * RADIUS - Math.sign(marble.vx) * Math.hypot(marble.vx, marble.vy))).toBeLessThan(
          0.3,
        )
      })
      expect(rolled).toBeGreaterThan(20)
    }
  })

  it('lies still without trembling, and then gets help', () => {
    // Two ramps that make a valley.
    const run = wall([part(1, 'long', 1, 4), part(2, 'long', 4, 4, 1)])
    const marble = run.drop(4)!
    const places: [number, number][] = []
    const told = watch(run, 40, () => marble.is === 'free' && !marble.nudged && places.push([marble.x, marble.y]))
    const last = places.slice(-30).map(([x]) => x)
    const steps = last.slice(1).map((x, i) => x - last[i])
    for (const step of steps) expect(Math.abs(step)).toBeLessThan(0.03)
    // It rolls out slowly: to and fro in a picture or two would be a tremble.
    expect(steps.filter((step, i) => i > 0 && step * steps[i - 1] < 0).length).toBeLessThan(2)
    expect(told.map(({ is }) => is).filter((is) => is !== 'knock')).toEqual(['nudge', 'bubble', 'home'])
    expect(told.at(-1)!.at).toBeLessThan(25)
    expect(marble.is).toBe('wait')
  })

  it('never gets through a board, from wherever it falls', () => {
    const wide = 9
    const parts = [0, 3, 6].map((x, i) => part(i + 1, 'long', x, 7, (i % 2) as 0 | 1))
    for (let x = 0.2; x < wide - 0.2; x += 0.11) {
      const run = new Run(wide, 9, SIDE, parts, seededRng(3))
      const marble = run.drop(x)!
      let off = false
      watch(run, 3, () => {
        // At the end of the last one it may fall down.
        off ||= marble.x > wide - 0.1
        if (marble.is !== 'free' || off) return
        for (const { x: left, y, turn } of parts) {
          const across = marble.x - left
          if (across < 0.1 || across > 2.9) continue
          const board = y + 0.13 + ((turn ? 3 - across : across) - 0.1) * (0.75 / 2.8)
          // It lies on the board, or is under it altogether: never in between.
          if (Math.abs(marble.y - board) < RADIUS) expect.unreachable(`in the board at ${marble.x} ${marble.y}`)
          expect(marble.y).toBeLessThan(board)
        }
      })
    }
  })

  it('comes back to its own place on the cloud', () => {
    const run = wall([])
    const marble = run.drop(5)!
    const from = run.homeOf(marble.id)
    const told = watch(run, 8)
    expect(told.map(({ is }) => is)).toEqual(['plop', 'bubble', 'home'])
    expect([marble.is, marble.x, marble.y]).toEqual(['wait', from, CLOUD_Y])
  })

  it('falls out of a bubble that is burst', () => {
    const run = wall([])
    const marble = run.drop(5)!
    while (marble.is !== 'bubble' || marble.y > 5) run.advance(1 / 60)
    expect(run.burst(marble.id)).toBe(true)
    expect(run.burst(marble.id)).toBe(false)
    const from = marble.y
    watch(run, 0.3)
    expect(marble.is).toBe('free')
    expect(marble.y).toBeGreaterThan(from + 0.3)
  })
})

describe('what the parts do', () => {
  const happenings = (parts: Part[], x: number, seconds = 6) => {
    const run = wall(parts)
    run.drop(x)
    return watch(run, seconds).map(({ is }) => is)
  }

  it('rings a bell once, each time one goes by', () => {
    const pile = [2, 3, 4, 5].map((y) => part(y, 'bell', 3, y))
    const run = wall(pile)
    run.drop(3.5)
    const rung = watch(run, 3).filter(({ is }) => is === 'ring')
    expect(rung.map((one) => one.part)).toEqual([2, 3, 4, 5])
    // In good time, like a tune: not faster and faster.
    const gaps = rung.slice(1).map(({ at }, i) => at - rung[i].at)
    expect(Math.max(...gaps) - Math.min(...gaps)).toBeLessThan(0.09)
  })

  it('never lets anything lie on a bell, also at the end of a ramp', () => {
    expect(happenings([part(1, 'long', 1, 4), part(2, 'bell', 4, 4)], 1.5)).toContain('plop')
  })

  it('throws it up from a trampoline, to the side it leans to', () => {
    for (const turn of [0, 1] as const) {
      const run = wall([part(1, 'trampoline', 3, 6, turn)])
      const marble = run.drop(4)!
      let top = 9
      const told = watch(run, 2.2, (at) => at > 1 && marble.is === 'free' && (top = Math.min(top, marble.y)))
      expect(told.map(({ is }) => is)).toContain('boing')
      expect(top).toBeLessThan(4.6)
      expect(Math.sign(marble.x - 4)).toBe(turn ? -1 : 1)
    }
  })

  it('turns a windmill by its weight', () => {
    for (const [x, way] of [
      [3.45, -1],
      [4.55, 1],
    ]) {
      const run = wall([part(1, 'windmill', 3, 4)])
      run.drop(x)
      const told = watch(run, 1.4)
      expect(told.map(({ is }) => is)).toContain('whirl')
      expect(Math.sign(run.bodies[0].spin)).toBe(way)
    }
  })

  it('sends one marble left at the seesaw, and the next one right', () => {
    const run = wall([part(1, 'funnel', 2, 1), part(2, 'seesaw', 2, 2)])
    const sides: number[] = []
    for (let i = 0; i < 8; i++) {
      const marble = run.drop(3.4 + (i % 3) * 0.1)!
      while (marble.y < 5) run.advance(1 / 60)
      sides.push(Math.sign(marble.x - 3.5))
    }
    for (let i = 1; i < sides.length; i++) expect(sides[i]).toBe(-sides[i - 1])
  })

  it('goes into one end of a tunnel and comes out of the other, both ways', () => {
    const ends = [part(1, 'tunnel', 1, 5, 0, 0), part(2, 'tunnel', 6, 2, 0, 0)]
    for (const [x, from, to] of [
      [1.5, 1, 2],
      [6.5, 2, 1],
    ]) {
      const run = wall(ends)
      const marble = run.drop(x)!
      let out = [0, 0]
      const told = watch(run, 4, () => marble.is === 'tunnel' && (out = [marble.toX, marble.toY]))
      expect(told.filter(({ is }) => is === 'in' || is === 'out').map((one) => [one.is, one.part])).toEqual([
        ['in', from],
        ['out', to],
      ])
      const end = ends[to - 1]
      expect(out).toEqual([end.x + 0.5, end.y + 0.5])
    }
  })

  it('does not go round through a tunnel for ever', () => {
    const run = wall([part(1, 'long', 0, 6), part(2, 'tunnel', 3, 6, 0, 0), part(3, 'tunnel', 3, 2, 0, 0)])
    const marble = run.drop(0.5)!
    const told = watch(run, 60)
    expect(told.filter(({ is }) => is === 'in').length).toBeGreaterThan(8)
    expect(marble.is).toBe('wait')
  })

  it('gathers them in a basket, until the bubbles come', () => {
    const run = wall([part(1, 'basket', 3, 7)])
    for (const x of [3.7, 4, 4.3]) run.drop(x)
    const told = watch(run, 9).map(({ is }) => is)
    expect(told.filter((is) => is === 'basket')).toHaveLength(3)
    expect(told).not.toContain('plop')
    expect(told.filter((is) => is === 'home')).toHaveLength(3)
  })

  it('wakes the cat and makes the drum sound', () => {
    expect(happenings([part(1, 'cat', 3, 6)], 4)).toContain('cat')
    expect(happenings([part(1, 'drum', 3, 6)], 3.5)).toContain('drum')
  })

  it('leads a falling marble round the curve', () => {
    for (const turn of [0, 1] as const) {
      const run = wall([part(1, 'curve', 3, 4, turn)])
      const marble = run.drop(turn ? 4.5 : 3.5)!
      while (marble.y < 5.5) run.advance(1 / 60)
      watch(run, 0.25)
      expect(marble.vx * (turn ? -1 : 1)).toBeGreaterThan(3)
    }
  })

  it('answers a finger', () => {
    const run = wall([part(1, 'windmill', 0, 0), part(2, 'seesaw', 3, 0)])
    run.touch(1)
    run.touch(2)
    watch(run, 0.5)
    expect(Math.abs(run.bodies[0].spin)).toBeGreaterThan(3)
    expect(run.bodies[1].angle).toBeCloseTo(-SEESAW.tip, 5)
  })
})

describe('the whole wall', () => {
  it('lets no marble out and none be stuck, whatever hangs on it', () => {
    for (let seed = 1; seed <= 40; seed++) {
      const rng = seededRng(seed * 7)
      const [cols, rows] = pick(rng, [
        [6, 6],
        [6, 9],
        [10, 9],
        [12, 7],
        [15, 6],
      ])
      const { parts } = anyWall(seed, cols, rows, randInt(rng, 4, MOST_PARTS))
      const run = new Run(cols, rows, SIDE, parts, rng)
      let dropped = 0
      let lost = 0
      const told = watch(run, 15, () => {
        if (rng() < 0.05 && run.drop(rng() * cols)) dropped++
        for (const { is, x, y } of run.marbles)
          if (!(x > -SIDE && x < cols + SIDE && y < rows + BATH + 0.8 && (is !== 'free' || y > -3))) lost++
      })
      told.push(...watch(run, 50))
      expect(lost).toBe(0)
      expect(run.marbles.every(({ is }) => is === 'wait')).toBe(true)
      expect(told.filter(({ is }) => is === 'home')).toHaveLength(dropped)
    }
  })

  it('has no more than twelve under way, and says so', () => {
    const run = wall([])
    for (let i = 0; i < MOST_MARBLES; i++) expect(run.drop(4)).not.toBeNull()
    expect(run.drop(4)).toBeNull()
  })

  it('can be changed while they roll', () => {
    const parts = [part(1, 'long', 1, 3), part(2, 'windmill', 4, 4), part(3, 'bell', 2, 2)]
    const run = wall(parts)
    const marble = run.drop(1.5)!
    run.touch(2)
    watch(run, 0.8)
    const { spin } = run.bodies[1]
    run.build(parts.slice(1))
    expect(run.bodies[0].spin).toBe(spin)
    watch(run, 1.2)
    // Nothing holds it any more.
    expect(marble.is === 'free' && marble.y < 4).toBe(false)
  })

  it('is quick enough for a slow tablet', () => {
    const { parts } = anyWall(4, 12, 7)
    const run = new Run(12, 7, SIDE, parts, seededRng(4))
    const steps = 24_000
    const from = performance.now()
    for (let i = 0; i < steps / 4; i++) {
      run.drop((i * 7) % 12)
      run.advance(4 * STEP)
    }
    const micros = ((performance.now() - from) * 1000) / steps
    // There are four to a picture, which has 16 000 microseconds.
    expect(micros).toBeLessThan(250)
  })

  it('catches up with a pause only a little', () => {
    const run = wall([])
    const marble = run.drop(4)!
    watch(run, 0.2)
    const { y } = marble
    run.advance(30)
    expect(marble.y - y).toBeLessThan(1)
  })
})

it('has room for a part only where all of it is on the wall', () => {
  const empty: Wall = { cols: 6, rows: 6, parts: [] }
  expect(hasRoom(empty, 'long', 0, 3, 0)).toBe(true)
  expect(hasRoom(empty, 'long', 0, 4, 0)).toBe(false)
  expect(hasRoom(empty, 'curve', 0, 0, 5)).toBe(false)
})
