import { describe, expect, it } from 'vitest'
import { screens } from '../said/screens'
import { pick, randInt, seededRng } from '../lib/random'
import { cellsOf, KINDS, MOST_PARTS, Run, SHAPES, type Happening } from './marbles'
import {
  ABOVE,
  BELOW,
  cleanKept,
  fitted,
  hasRoom,
  inward,
  moved,
  noteAt,
  partAt,
  partIn,
  placeNear,
  SIDE,
  sizeFor,
  startOf,
  stepOf,
  TUNNELS,
  turned,
  WALL_IDS,
  wallOf,
  withPart,
  without,
  type Wall,
} from './marblewall'
import { MARBLE_SAYS, PART_NAMES } from './words'

const empty = (cols = 6, rows = 9): Wall => ({ cols, rows, parts: [] })
const fresh = cleanKept(null)

/** A wall with this many parts, each with room of its own. */
function built(seed: number, cols: number, rows: number, many: number): Wall {
  const rng = seededRng(seed)
  let wall = empty(cols, rows)
  for (let i = 0; i < 300 && wall.parts.length < many; i++)
    wall =
      withPart(wall, pick(rng, KINDS), rng() < 0.5 ? 0 : 1, randInt(rng, 0, cols - 1), randInt(rng, 0, rows - 1)) ??
      wall
  return wall
}

/** Every part is on the wall with all of it, no two share a cell, and every tunnel has two ends. */
function sound(wall: Wall, name = '') {
  const taken = new Set<string>()
  for (const { kind, x, y, turn, pair } of wall.parts) {
    for (const [dx, dy] of cellsOf(kind, turn)) {
      const [cx, cy] = [x + dx, y + dy]
      expect(cx >= 0 && cx < wall.cols && cy >= 0 && cy < wall.rows, `${name} ${kind} at ${cx} ${cy}`).toBe(true)
      expect(taken.has(`${cx} ${cy}`), `${name} two at ${cx} ${cy}`).toBe(false)
      taken.add(`${cx} ${cy}`)
    }
    expect(pair !== undefined).toBe(kind === 'tunnel')
    if (pair !== undefined) expect(wall.parts.filter((other) => other.pair === pair)).toHaveLength(2)
  }
  expect(new Set(wall.parts.map(({ id }) => id)).size).toBe(wall.parts.length)
  expect(wall.parts.length).toBeLessThanOrEqual(MOST_PARTS)
}

describe('the size of the wall', () => {
  it('goes by the screen, with cells for small fingers', () => {
    // What is left for the wall on a small phone, a phone, a phone held sideways, and tablets.
    for (const [w, h, cols, rows] of [
      [302, 331, 6, 6],
      [372, 590, 6, 9],
      [714, 308, 16, 6],
      [732, 720, 10, 9],
      [840, 530, 12, 6],
      [960, 670, 12, 7],
    ]) {
      expect(sizeFor(w, h)).toEqual({ cols, rows })
      expect(Math.min(w / (cols + 2 * SIDE), h / (rows + ABOVE + BELOW))).toBeGreaterThan(40)
    }
  })
})

describe('hanging parts up', () => {
  it('finds the nearest place with room', () => {
    const wall = withPart(empty(), 'long', 0, 0, 3)!
    expect(placeNear(wall, 'bell', 0, 1.1, 3.2)).toEqual({ x: 1, y: 4 })
    expect(placeNear(wall, 'bell', 0, 4.2, 2.9)).toEqual({ x: 4, y: 3 })
    expect(placeNear(wall, 'long', 0, 9, 3)).toBeNull()
    // A part may be put back where it was, or a little beside it.
    expect(placeNear(wall, 'long', 0, 0.8, 3, 1)).toEqual({ x: 1, y: 3 })
  })

  it('takes what is under a finger, or right beside it', () => {
    const wall = withPart(withPart(empty(), 'bell', 0, 2, 2)!, 'curve', 0, 3, 4)!
    expect(partAt(wall, 2.5, 2.5)?.kind).toBe('bell')
    expect(partAt(wall, 3.2, 2.5)?.kind).toBe('bell')
    expect(partAt(wall, 3.5, 2.5)).toBeUndefined()
    // The inner corner of a curve is free, for a bell for example.
    expect(partIn(wall, 4, 4)).toBeUndefined()
    expect(hasRoom(wall, 'bell', 0, 4, 4)).toBe(true)
  })

  it('leads inwards from either side', () => {
    expect(inward(empty(), 'long', 0)).toBe(0)
    expect(inward(empty(), 'long', 3)).toBe(1)
    expect(inward(empty(), 'bell', 5)).toBe(0)
  })

  it('turns what can be turned, and only where there is room', () => {
    const wall = withPart(empty(), 'curve', 0, 1, 1)!
    const [curve] = wall.parts
    expect(turned(wall, curve)!.parts[0].turn).toBe(1)
    expect(turned(withPart(wall, 'bell', 0, 2, 1)!, curve)).toBeNull()
    const bell = withPart(empty(), 'bell', 0, 1, 1)!
    expect(turned(bell, bell.parts[0])).toBeNull()
  })

  it('hangs up both ends of a tunnel, and takes both away', () => {
    let wall = empty()
    for (let n = 1; n <= TUNNELS; n++) {
      wall = withPart(wall, 'tunnel', 0, n - 1, 0)!
      expect(wall.parts).toHaveLength(2 * n)
      sound(wall)
    }
    expect(withPart(wall, 'tunnel', 0, 5, 5)).toBeNull()
    const less = without(wall, wall.parts[3].id)
    expect(less.parts).toHaveLength(2 * TUNNELS - 2)
    sound(less)
    // Its colour is free again.
    sound(withPart(less, 'tunnel', 0, 5, 5)!)
  })

  it('stays sound whatever she does', () => {
    for (let seed = 1; seed <= 60; seed++) {
      const rng = seededRng(seed)
      let wall = built(seed, randInt(rng, 6, 16), randInt(rng, 6, 14), 60)
      sound(wall)
      for (let i = 0; i < 25 && wall.parts.length > 0; i++) {
        const part = pick(rng, wall.parts)
        const spot = placeNear(wall, part.kind, part.turn, rng() * wall.cols, rng() * wall.rows, part.id)
        if (rng() < 0.2) wall = without(wall, part.id)
        else if (rng() < 0.4) wall = turned(wall, part) ?? wall
        else if (spot) wall = moved(wall, part.id, spot)
        sound(wall)
      }
    }
  })
})

describe('a wall on another screen', () => {
  it('keeps every part, and where each is to the others', () => {
    for (let seed = 1; seed <= 60; seed++) {
      const rng = seededRng(seed)
      const wall = built(seed, randInt(rng, 6, 16), randInt(rng, 6, 14), randInt(rng, 1, 30))
      const size = { cols: randInt(rng, 6, 16), rows: randInt(rng, 6, 14) }
      const other = fitted(wall, size)
      sound(other)
      expect(other.parts).toHaveLength(wall.parts.length)
      expect(other.cols).toBeGreaterThanOrEqual(size.cols)
      expect(other.rows).toBeGreaterThanOrEqual(size.rows)
      const [dx, dy] = [other.parts[0].x - wall.parts[0].x, other.parts[0].y - wall.parts[0].y]
      other.parts.forEach((part, i) => {
        const was = wall.parts[i]
        expect(part).toEqual({ ...was, x: was.x + dx, y: was.y + dy })
      })
    }
  })

  it('is as it was when the tablet is turned back', () => {
    const wall = built(3, 10, 9, 20)
    const kept = { at: 'mine' as const, walls: { mine: wall } }
    wallOf(kept, 'mine', { cols: 12, rows: 6 })
    expect(wallOf(kept, 'mine', { cols: 10, rows: 9 })).toEqual(wall)
  })
})

describe('what is kept', () => {
  it('comes back as it was', () => {
    const wall = built(5, 6, 9, 15)
    const back = cleanKept(JSON.parse(JSON.stringify({ at: 'more', walls: { more: wall } })))
    expect(back.at).toBe('more')
    const bare = ({ parts }: Wall) => parts.map(({ kind, x, y, turn, pair }) => [kind, x, y, turn, pair])
    expect(bare(back.walls.more!)).toEqual(bare(wall))
  })

  it('survives whatever is found in the storage', () => {
    const wall = (parts: unknown, cols: unknown = 6, rows: unknown = 9) => ({
      at: 'mine',
      walls: { mine: { cols, rows, parts } },
    })
    for (const odd of [
      null,
      3,
      'wall',
      [],
      {},
      { at: 'constructor' },
      { walls: 7 },
      { walls: [1] },
      wall(4),
      wall([], 1e9),
      wall([], -1),
      wall([], 6, 'x'),
    ]) {
      const { at, walls } = cleanKept(odd)
      expect(WALL_IDS).toContain(at)
      expect(Object.values(walls).every(({ parts }) => parts.length === 0)).toBe(true)
      for (const id of WALL_IDS) sound(wallOf({ at, walls }, id, { cols: 6, rows: 9 }))
    }
    const bell = { kind: 'bell', x: 1, y: 1, turn: 0 }
    const { parts } = cleanKept(
      wall([
        null,
        5,
        { ...bell, kind: 'toString' },
        { ...bell, x: -1 },
        { ...bell, x: 1.5 },
        { ...bell, y: '2' },
        { kind: 'long', x: 5, y: 1, turn: 0 },
        bell,
        bell,
        { ...bell, y: 2, turn: 1, more: 'x' },
        { kind: 'tunnel', x: 3, y: 3, turn: 0, pair: 0 },
        { kind: 'tunnel', x: 3, y: 4, turn: 0, pair: 1 },
        { kind: 'tunnel', x: 4, y: 4, turn: 0, pair: 1 },
        { kind: 'tunnel', x: 5, y: 4, turn: 0, pair: 1 },
        { kind: 'tunnel', x: 5, y: 5, turn: 0, pair: 9 },
      ]),
    ).walls.mine!
    expect(parts.map(({ kind, x, y, turn }) => [kind, x, y, turn])).toEqual([
      ['bell', 1, 1, 0],
      ['bell', 1, 2, 0],
      ['tunnel', 3, 4, 0],
      ['tunnel', 4, 4, 0],
    ])
    sound({ cols: 6, rows: 9, parts })
  })

  it('has no more parts than it may', () => {
    const many = Array.from({ length: 200 }, (_, i) => ({ kind: 'bell', x: i % 16, y: Math.floor(i / 16), turn: 0 }))
    expect(cleanKept({ walls: { mine: { cols: 16, rows: 14, parts: many } } }).walls.mine!.parts).toHaveLength(
      MOST_PARTS,
    )
  })

  it('gives a wall that is ready again when she has emptied it, but not her own', () => {
    const size = { cols: 6, rows: 9 }
    const kept = { at: 'bells' as const, walls: { bells: empty(), mine: empty() } }
    expect(wallOf(kept, 'bells', size)).toEqual(wallOf(fresh, 'bells', size))
    expect(wallOf(kept, 'mine', size).parts).toEqual([])
  })
})

describe('the notes', () => {
  it('go up to the right and down with the marble, without a jump', () => {
    for (let x = 0; x < 16; x++)
      for (let y = 0; y < 14; y++) {
        expect(Math.abs(noteAt(x + 1, y) - noteAt(x, y))).toBe(1)
        expect(Math.abs(noteAt(x, y + 1) - noteAt(x, y))).toBe(1)
        expect(noteAt(x, y)).toBeGreaterThanOrEqual(0)
        expect(noteAt(x, y)).toBeLessThanOrEqual(10)
      }
    // Only five notes, in two octaves: nothing she builds can sound wrong.
    for (let n = 0; n <= 10; n++) expect([1, 2, 3, 5, 6]).toContain(((stepOf(n) - 1) % 7) + 1)
  })
})

describe('the walls that are ready', () => {
  const sizes = Array.from({ length: 11 }, (_, i) =>
    Array.from({ length: 9 }, (__, j) => ({ cols: 6 + i, rows: 6 + j })),
  ).flat()
  /** A marble falls at each of these places, one after the other, and this is what happens. */
  const played = (wall: Wall, drops: number[], seconds: number) => {
    const run = new Run(wall.cols, wall.rows, SIDE, wall.parts, seededRng(2))
    const told: { is: Happening; part: number; marble: number }[] = []
    drops.forEach((x, n) => {
      run.drop(x)
      for (let i = 0; i < (n < drops.length - 1 ? 50 : seconds * 60); i++) {
        run.advance(1 / 60)
        for (let k = 0; k < run.happened; k++) told.push({ ...run.events[k] })
      }
    })
    return told
  }

  it('fit on a wall of every size', () => {
    for (const size of sizes)
      for (const id of WALL_IDS) {
        const wall = wallOf(fresh, id, size)
        sound(wall, `${id} ${size.cols} x ${size.rows}`)
        expect(wall.parts.length > 6).toBe(id !== 'mine' && id !== 'more')
      }
  })

  it('bring the marble all the way down the ramps', () => {
    for (const size of sizes) {
      const wall = wallOf(fresh, 'zigzag', size)
      // On a wide wall there are two beside each other: this is the left one.
      const mine = wall.parts.filter(({ x }) => size.cols < 12 || x < size.cols / 2)
      const told = played(wall, [startOf(wall)!], 40)
      const met = new Set(told.map(({ part }) => part))
      const name = `${size.cols} x ${size.rows}`
      for (const { kind, id, x, y } of mine) expect(met.has(id), `${name}, ${kind} at ${x} ${y}`).toBe(true)
      expect(
        told.some(({ is }) => is === 'cat'),
        name,
      ).toBe(true)
    }
  })

  it('play a scale up the stairs of bells', () => {
    for (const size of sizes) {
      const wall = wallOf(fresh, 'bells', size)
      const notes = played(wall, [0.7], 14)
        .filter(({ is }) => is === 'ring')
        .map(({ part }) => wall.parts.find(({ id }) => id === part)!)
      const steps = Math.min(Math.floor((size.cols - 2) / 2), size.rows - 1)
      const up = notes.slice(0, steps).map(({ x, y }) => x - y)
      expect(up, `${size.cols} x ${size.rows}`).toEqual(Array.from({ length: steps }, (_, i) => i + 2))
      expect(notes.length).toBeGreaterThanOrEqual(Math.min(4, steps))
    }
  })

  it('go through both tunnels', () => {
    for (const size of sizes) {
      const wall = wallOf(fresh, 'tunnels', size)
      const told = played(wall, [startOf(wall)!], 34)
      const name = `${size.cols} x ${size.rows}`
      expect(told.filter(({ is }) => is === 'out').length, name).toBe(2)
      expect(told.filter(({ is }) => is === 'ring').length, name).toBe(2)
      expect(
        told.some(({ is }) => is === 'cat'),
        name,
      ).toBe(true)
    }
  })

  it('send one to the left and one to the right at the fair', () => {
    for (const size of sizes) {
      const wall = wallOf(fresh, 'fair', size)
      const { x } = wall.parts.find(({ kind }) => kind === 'seesaw')!
      const told = played(
        wall,
        [1.4, 1.5, 1.6, 1.5].map((n) => x + n),
        8,
      )
      const name = `${size.cols} x ${size.rows}`
      expect(told.filter(({ is }) => is === 'tip').length, name).toBe(4)
      for (const is of ['whirl', 'boing', 'ring'] as const)
        expect(
          told.some((one) => one.is === is),
          `${name} ${is}`,
        ).toBe(true)
    }
  })
})

it('knows where a marble has the most before it', () => {
  expect(startOf(empty())).toBeNull()
  const wall = withPart(withPart(empty(), 'bell', 0, 1, 4)!, 'long', 1, 3, 2)!
  expect(startOf(wall)).toBeCloseTo(5.2)
  expect(startOf(withPart(wall, 'drum', 0, 2, 0)!)).toBe(2.5)
})

describe('the words', () => {
  it('are few, and all of them are recorded', () => {
    const words = [...Object.values(MARBLE_SAYS), ...Object.values(PART_NAMES)]
    expect(new Set(words).size).toBeLessThanOrEqual(25)
    const all = new Set(screens(1))
    for (const one of words) expect(all.has(one), one).toBe(true)
    expect(Object.keys(PART_NAMES)).toEqual(Object.keys(SHAPES))
  })
})
