import { describe, expect, it } from 'vitest'
import { seededRng } from '../lib/random'
import { angleOf, placeAt, pointed, project, viewFor } from './blockpaint'
import {
  BARE,
  blocksIn,
  build,
  cellAt,
  cellOf,
  cellText,
  housesIn,
  IDEAS,
  INKS,
  keptOf,
  LARGE,
  MOST,
  newTown,
  PEOPLE,
  PLACES,
  planOf,
  pondsIn,
  settle,
  SMALL,
  spread,
  stands,
  TOOLS,
  townOf,
  wander,
  work,
  type Town,
  type Walker,
} from './blocks'

const empty = (side = SMALL): Town => newTown('meadow', side)
/** Puts a plan on an empty board. */
const withPlan = (text: string, atX: number, atY: number, side = SMALL): Town => {
  const { wide, cells } = planOf(text)
  const town = empty(side)
  const all = [...town.cells]
  cells.forEach((cell, i) => (all[(atY + Math.floor(i / wide)) * side + atX + (i % wide)] = cell))
  return { ...town, cells: all }
}

describe('a stack', () => {
  it('is written and read the same', () => {
    for (const text of ['-', '~', '=', 'r', 'r.y.b', 'w.W.|n.^r', '=.@', '~.w.!', 'p.#p', 'g.*y', '%'])
      expect(cellText(cellOf(text)!)).toBe(text)
  })

  it('that makes no sense is none', () => {
    for (const text of ['x', '^', '^r.b', 'r.~', 'r.r.r.r.r.r', '', '|', 'rr', '@.b'])
      expect(cellOf(text), text).toBeNull()
  })

  it('grows under its roof, and comes down from above', () => {
    let cell = BARE
    cell = work(cell, 'block', 'white')[0]
    cell = work(cell, 'roof', 'red')[0]
    expect(cellText(cell)).toBe('w.^r')
    const [higher, done] = work(cell, 'window', 'blue')
    expect([cellText(higher), done]).toEqual(['w.B.^r', 'grown'])
    const down = ['w.B', 'w', '-']
    let left = higher
    for (const text of down) {
      left = work(left, 'hammer', 'red')[0]
      expect(cellText(left)).toBe(text)
    }
    expect(work(left, 'hammer', 'red')).toEqual([left, null])
  })

  it('is not higher than it may be', () => {
    let cell = BARE
    for (let i = 0; i < MOST; i++) cell = work(cell, 'block', 'red')[0]
    expect(work(cell, 'block', 'red')).toEqual([cell, 'full'])
    expect(work(cell, 'roof', 'red')[1]).toBe('placed')
  })

  it('has a path or water under nothing but air', () => {
    expect(cellText(work(BARE, 'water', 'red')[0])).toBe('~')
    const built = work(BARE, 'block', 'red')[0]
    expect(work(built, 'water', 'red')).toEqual([built, null])
    // A tree does not grow in the water.
    expect(cellText(work(work(BARE, 'water', 'red')[0], 'tree', 'red')[0])).toBe('@')
  })

  it('stays as it is when the same is done again', () => {
    for (const tool of ['roof', 'tree', 'path', 'water'] as const) {
      const once = work(BARE, tool, 'red')[0]
      expect(work(once, tool, 'red')).toEqual([once, null])
    }
  })
})

describe('the worlds', () => {
  it('fill the board, on a phone and on a tablet', () => {
    for (const side of [SMALL, LARGE])
      for (const place of PLACES) {
        const { cells } = newTown(place, side)
        expect(cells).toHaveLength(side * side)
        expect(cells.every((cell) => cellOf(cellText(cell)))).toBe(true)
      }
  })

  it('are kept and found again, and nothing else is', () => {
    for (const place of PLACES) {
      const town = newTown(place, SMALL)
      const kept = JSON.parse(JSON.stringify(keptOf(town, true, 3, 5)))
      expect(townOf(kept, SMALL)).toEqual({ town, night: true, turn: 3, idea: 5 })
      // On a bigger board it stands in the middle.
      expect(townOf(kept, LARGE)!.town.cells).toEqual(spread(town.cells, SMALL, LARGE))
    }
    const good = keptOf(empty(), false, 0, 0)
    for (const bad of [
      null,
      {},
      'x',
      { ...good, side: 7 },
      { ...good, place: 'moon' },
      { ...good, cells: '- -' },
      { ...good, cells: good.cells.replace('-', 'q') },
      { ...good, cells: 4 },
    ])
      expect(townOf(bad, SMALL)).toBeNull()
    expect(townOf({ ...good, turn: 9, idea: -1, night: 'yes' }, SMALL)).toMatchObject({
      turn: 0,
      idea: 0,
      night: false,
    })
  })
})

describe('an idea', () => {
  const plans = IDEAS.map(planOf)

  it('fits on the smallest board, and does not stand there by itself', () => {
    for (const plan of plans) {
      expect(Math.max(plan.wide, plan.deep)).toBeLessThanOrEqual(4)
      expect(plan.cells).toHaveLength(plan.wide * plan.deep)
      expect(stands(empty(), plan)).toBeNull()
    }
    expect(new Set(IDEAS).size).toBe(IDEAS.length)
    expect(blocksIn(planOf('y y y / y y.y y / y y y'))).toBe(10)
  })

  it('is found wherever it is built', () => {
    for (const text of IDEAS) {
      const plan = planOf(text)
      for (const [x, y] of [
        [0, 0],
        [SMALL - plan.wide, SMALL - plan.deep],
      ]) {
        const where = stands(withPlan(text, x, y), plan)
        expect(where, text).not.toBeNull()
        expect(where!.every((spot) => spot.x >= x && spot.y >= y)).toBe(true)
      }
    }
  })

  it('is found from every side', () => {
    const steps = planOf('b b.b b.b.b')
    expect(stands(withPlan('b.b.b / b.b / b', 2, 1), steps)).toHaveLength(3)
    expect(stands(withPlan('b.b.b b.b b', 2, 1), steps)).toHaveLength(3)
    expect(stands(withPlan('b.b b b.b.b', 2, 1), steps)).toBeNull()
  })

  it('has to be just so: as high, and in its colours', () => {
    const tower = planOf('r.y.b')
    expect(stands(withPlan('r.y.b.b', 1, 1), tower)).toBeNull()
    expect(stands(withPlan('r.b.y', 1, 1), tower)).toBeNull()
    expect(stands(withPlan('r.y.b.^r', 1, 1), tower)).toBeNull()
    // What it stands on does not matter.
    expect(stands(withPlan('=.r.y.b', 1, 1), tower)).not.toBeNull()
  })

  it('can be built with the pieces there are', () => {
    for (const text of IDEAS) {
      const plan = planOf(text)
      let town = empty()
      plan.cells.forEach(({ ground, stack, cap }, i) => {
        const [x, y] = [1 + (i % plan.wide), 1 + Math.floor(i / plan.wide)]
        if (ground !== 'grass') [town] = build(town, x, y, ground, 'red')
        for (const { kind, ink } of stack) [town] = build(town, x, y, kind, ink)
        if (cap) [town] = build(town, x, y, cap.kind, cap.ink)
      })
      expect(stands(town, plan), text).not.toBeNull()
    }
  })
})

describe('who lives there', () => {
  it('moves into a house as soon as it has a roof, and out when it is gone', () => {
    const rng = seededRng(3)
    const walkers: Walker[] = []
    let town = empty()
    ;[town] = build(town, 2, 2, 'block', 'red')
    expect(settle(town, walkers, rng)).toEqual([])
    ;[town] = build(town, 2, 2, 'roof', 'red')
    expect(settle(town, walkers, rng)).toEqual([PEOPLE[0]])
    expect(settle(town, walkers, rng)).toEqual([])
    ;[town] = build(town, 2, 2, 'hammer', 'red')
    settle(town, walkers, rng)
    expect(walkers).toEqual([])
  })

  it('counts a big house as one', () => {
    expect(housesIn(withPlan('w.^r w.^r / w w.^r', 1, 1))).toHaveLength(1)
    expect(housesIn(withPlan('w.^r - w.^r / - - - / w.#w - w', 0, 0))).toHaveLength(3)
    expect(pondsIn(withPlan('~ ~ - ~', 0, 0))).toHaveLength(1)
  })

  it('never walks off the board, into the water or through a wall', () => {
    for (const place of PLACES) {
      const rng = seededRng(7)
      const town = newTown(place, SMALL)
      const walkers: Walker[] = []
      settle(town, walkers, rng)
      for (let i = 0; i < 4000; i++) {
        wander(town, walkers, 50, rng)
        for (const { who, x, y, toX, toY } of walkers) {
          const [from, to] = [cellAt(town, x, y), cellAt(town, toX, toY)]
          if (!from || !to) throw new Error(`${who} walks off the board`)
          if (who === 'duck') expect(to.ground).toBe('water')
          else {
            expect(to.ground === 'water' && !to.stack.length).toBe(false)
            expect(to.stack.length - from.stack.length).toBeLessThanOrEqual(1)
          }
          expect(to.cap === null || to.cap.kind === 'flowers').toBe(true)
        }
      }
    }
  })

  it('is not lost when something is built where somebody stands', () => {
    const rng = seededRng(5)
    let town = newTown('village', SMALL)
    const walkers: Walker[] = []
    settle(town, walkers, rng)
    const many = walkers.length
    expect(many).toBeGreaterThan(2)
    for (const walker of [...walkers])
      for (const tool of TOOLS) [town] = build(town, walker.toX, walker.toY, tool, 'red')
    settle(town, walkers, rng)
    for (let i = 0; i < 500; i++) wander(town, walkers, 50, rng)
    for (const { x, y } of walkers) expect(cellAt(town, x, y)).toBeDefined()
  })
})

describe('a finger', () => {
  it('points at the square it touches, from every side', () => {
    for (const [width, height] of [
      [366, 560],
      [560, 300],
      [300, 290],
    ])
      for (let turn = 0; turn < 4; turn++) {
        const view = viewFor(width, height, SMALL, angleOf(turn))
        const town = empty()
        for (let y = 0; y < SMALL; y++)
          for (let x = 0; x < SMALL; x++) {
            const [px, py] = project(view, x + 0.5, y + 0.5, 0)
            expect(px > 0 && px < width && py > 0 && py < height).toBe(true)
            expect(pointed(view, town, px, py)).toEqual({ x, y })
            const [bx, by] = placeAt(view, px, py, 0)
            expect([Math.floor(bx), Math.floor(by)]).toEqual([x, y])
          }
        expect(pointed(view, town, 2, 2)).toBeNull()
      }
  })

  it('points at a stack, not at what is behind it', () => {
    const view = viewFor(366, 560, SMALL, angleOf(0))
    const town = withPlan('r.r.r.r', 3, 3)
    expect(pointed(view, town, ...project(view, 3.5, 3.5, 4))).toEqual({ x: 3, y: 3 })
    expect(pointed(view, town, ...project(view, 4, 4, 1.5))).toEqual({ x: 3, y: 3 })
    const roofed = withPlan('r.^r', 3, 3)
    expect(pointed(view, roofed, ...project(view, 3.5, 3.5, 1.5))).toEqual({ x: 3, y: 3 })
  })

  it('finds squares wide enough on a phone', () => {
    const view = viewFor(366, 560, SMALL, angleOf(0))
    const [ax] = project(view, 0, 1, 0)
    const [bx] = project(view, 1, 0, 0)
    expect(Math.abs(bx - ax)).toBeGreaterThan(54)
  })
})

it('has a tool for every piece and eight colours', () => {
  expect(TOOLS).toHaveLength(12)
  expect(INKS).toHaveLength(8)
})
