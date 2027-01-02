import { describe, expect, it } from 'vitest'
import { seededRng } from '../lib/random'
import {
  ANATOMY,
  BODIES,
  cleanFish,
  freeName,
  MOST_FISH,
  NAMES,
  nextName,
  PAINTS,
  type Paint,
  surpriseFish,
  type Fish,
} from './fish'
import { cleanStrokes, finished, isFullOf, MOST_POINTS, pathOf, spot, TIPS } from './fishpaint'
import { cleanTank, FIRST_PLACE, longOf, newTank, Shoal, THINGS } from './tank'

const make = (many: number, seed = 1): Fish[] => {
  const rng = seededRng(seed)
  const out: Fish[] = []
  for (let id = 1; id <= many; id++)
    out.push(
      surpriseFish(
        rng,
        id,
        out.map(({ name }) => name),
      ),
    )
  return out
}

describe('a fish', () => {
  it('is a surprise every time, with two colours and a name of its own', () => {
    const fish = make(MOST_FISH, 7)
    expect(new Set(fish.map(({ name }) => name)).size).toBe(MOST_FISH)
    for (const { colour, second } of fish) expect(colour).not.toBe(second)
    expect(new Set(fish.map(({ body, colour }) => body + colour)).size).toBeGreaterThan(MOST_FISH / 2)
  })

  it('is stored and read again', () => {
    for (const one of make(40, 3)) expect(cleanFish(JSON.parse(JSON.stringify(one)))).toEqual(one)
  })

  it('is refused when it is none, and mended when only a little is wrong', () => {
    const [one] = make(1)
    for (const raw of [null, 5, 'fish', {}, { ...one, body: 'constructor' }, { ...one, id: -1 }, { ...one, colour: 7 }])
      expect(cleanFish(raw)).toBeNull()
    expect(cleanFish({ ...one, eyes: 'x', extra: 'y', name: 'z' })).toMatchObject({ eyes: 'round', extra: 'none' })
    expect(NAMES).toContain(cleanFish({ ...one, name: 'z' })!.name)
  })

  it('gets the next free name, round and round', () => {
    const taken = [NAMES[1], NAMES[2]]
    expect(nextName(NAMES[0], taken)).toBe(NAMES[3])
    expect(nextName(NAMES[NAMES.length - 1], [])).toBe(NAMES[0])
    expect(nextName(NAMES[4], [...NAMES])).toBe(NAMES[4])
    expect(taken).not.toContain(freeName(seededRng(2), taken))
  })

  it('has its parts inside its picture, whatever its shape', () => {
    for (const body of BODIES) {
      const { eye, mouth, top, joint, side } = ANATOMY[body]
      for (const [x, y] of [eye, mouth, top, joint, side]) {
        expect(x).toBeGreaterThan(15)
        expect(x).toBeLessThan(115)
        expect(y).toBeGreaterThan(5)
        expect(y).toBeLessThan(95)
      }
      expect(joint[0]).toBeLessThan(eye[0])
    }
    expect(PAINTS).toContain('rainbow')
  })
})

describe('paint on a fish', () => {
  const isPaint = (one: unknown): one is Paint => (PAINTS as readonly unknown[]).includes(one)

  it('is kept with the fish, and read again', () => {
    const [one] = make(1)
    const drawn = [{ c: 'rainbow' as const, w: TIPS.thick, p: [10, 20, 30.5, 40, 50, 20] }]
    expect(cleanFish(JSON.parse(JSON.stringify({ ...one, drawn })))).toEqual({ ...one, drawn })
    // A fish from before there was paint.
    const { drawn: _, ...old } = one
    expect(cleanFish(old)).toEqual(one)
  })

  it('leaves out what is no line', () => {
    const good = { c: 'red', w: 4, p: [1, 2] }
    const bad = [null, 3, {}, { ...good, c: 'grey' }, { ...good, w: 0 }, { ...good, w: 900 }]
    const points = [
      { ...good, p: [] },
      { ...good, p: [1, 2, 3] },
      { ...good, p: [1, null] },
      { ...good, p: 'x' },
    ]
    expect(cleanStrokes([...bad, good, ...points], isPaint)).toEqual([good])
    expect(cleanStrokes('x', isPaint)).toEqual([])
  })

  it('needs few points for a straight line, and keeps a bend', () => {
    const along = Array.from({ length: 40 }, (_, i) => spot(i * 2, 50)).flat()
    expect(finished({ c: 'red', w: 4, p: along }).p).toEqual([0, 50, 78, 50])
    const bend = [0, 0, 20, 0, 40, 0, 40, 20, 40, 40]
    expect(finished({ c: 'red', w: 4, p: bend }).p).toEqual([0, 0, 40, 0, 40, 40])
    expect(spot(-500, 1000)).toEqual([-30, 128])
  })

  it('can be drawn, a dot too', () => {
    expect(pathOf([5, 6])).toBe('M5 6h.01')
    expect(pathOf([0, 0, 10, 0])).toBe('M0 0L10 0')
    expect(pathOf([0, 0, 10, 0, 10, 10])).toBe('M0 0Q10 0 10 5L10 10')
  })

  it('comes to an end, and twelve full fish have room in the storage', () => {
    const line = { c: 'rainbow' as const, w: 7.5, p: Array.from({ length: 60 }, (_, i) => 100.5 - (i % 7)) }
    expect(isFullOf([])).toBe(false)
    const many = Array.from({ length: MOST_POINTS / 30 }, () => line)
    expect(isFullOf(many)).toBe(true)
    const fish = make(MOST_FISH).map((one) => ({ ...one, drawn: many }))
    expect(JSON.stringify({ ...newTank(), fish }).length).toBeLessThan(200_000)
  })
})

describe('the tank', () => {
  it('begins with plants and a chest, and no fish', () => {
    expect(cleanTank(null)).toEqual(newTank())
    expect(newTank().fish).toEqual([])
  })

  it('is stored and read again', () => {
    const tank = {
      fish: make(5),
      things: THINGS.map((id) => ({ id, ...FIRST_PLACE[id] })),
      night: true,
      next: 6,
      draft: make(6)[5],
    }
    expect(cleanTank(JSON.parse(JSON.stringify(tank)))).toEqual(tank)
  })

  it('leaves out what makes no sense, and never gives two fish the same number', () => {
    const [one, two] = make(2)
    const clean = cleanTank({
      fish: [one, { ...two, id: one.id }, 'cat', two, ...make(MOST_FISH + 6)],
      things: [
        { id: 'chest', x: 0.5, y: 0.5 },
        { id: 'chest', x: 0.1, y: 0.1 },
        { id: 'weed', x: 7, y: 0 },
        null,
        { id: 'tv' },
      ],
      night: 'yes',
      next: 1,
    })
    expect(clean.fish).toHaveLength(MOST_FISH)
    expect(new Set(clean.fish.map(({ id }) => id)).size).toBe(MOST_FISH)
    expect(clean.things).toEqual([{ id: 'chest', x: 0.5, y: 0.5 }])
    expect(clean.night).toBe(false)
    expect(clean.next).toBe(MOST_FISH + 1)
  })

  it('may be quite empty', () => {
    expect(cleanTank({ fish: [], things: [] }).things).toEqual([])
  })
})

describe('how they swim', () => {
  const shoalOf = (many: number, wide = 1, high = 1.6, seed = 4) => {
    const shoal = new Shoal(wide, high, seededRng(seed))
    shoal.keep(make(many, seed))
    return shoal
  }
  const run = (shoal: Shoal, seconds: number) => {
    const events = []
    for (let t = 0; t < seconds; t += 1 / 60) events.push(...shoal.step(1 / 60))
    return events
  }

  it.each([
    [1, 1.6],
    [2.4, 1],
    [1.33, 1],
  ])('stays in the water and never stops for good (%f by %f)', (wide, high) => {
    const shoal = shoalOf(MOST_FISH, wide, high)
    const seen = shoal.swimmers.map(() => ({ from: 9, to: -9 }))
    for (let t = 0; t < 60; t += 1 / 30) {
      shoal.step(1 / 30)
      shoal.swimmers.forEach((one, i) => {
        expect(one.x).toBeGreaterThan(0)
        expect(one.x).toBeLessThan(wide)
        expect(one.y).toBeGreaterThan(0)
        expect(one.y).toBeLessThan(high * 0.86)
        expect(Math.abs(one.turn)).toBeLessThanOrEqual(1.001)
        seen[i].from = Math.min(seen[i].from, one.x)
        seen[i].to = Math.max(seen[i].to, one.x)
      })
    }
    for (const { from, to } of seen) expect(to - from).toBeGreaterThan(0.25)
  })

  it('eats every flake it is given, unless one gets away to the floor', () => {
    const shoal = shoalOf(4)
    run(shoal, 2)
    const flakes = shoal.feed(0.5, 0.3)
    expect(flakes).toHaveLength(3)
    const eaten = run(shoal, 12).filter((event) => event.is === 'eaten')
    expect(eaten).toHaveLength(3)
    expect(shoal.flakes).toEqual([])
  })

  it('does not fill up with food, however often she taps', () => {
    const shoal = new Shoal(1, 1, seededRng(1))
    for (let i = 0; i < 50; i++) shoal.feed(0.5, 0.1)
    expect(shoal.flakes.length).toBeLessThanOrEqual(18)
    run(shoal, 30)
    expect(shoal.flakes).toEqual([])
  })

  it('comes to a finger, but not all to the same spot', () => {
    const shoal = shoalOf(5)
    shoal.finger = { x: 0.5, y: 0.8 }
    run(shoal, 6)
    for (const one of shoal.swimmers) expect(Math.hypot(one.x - 0.5, one.y - 0.8)).toBeLessThan(0.55)
    const [first, second] = shoal.swimmers
    expect(Math.hypot(first.x - second.x, first.y - second.y)).toBeGreaterThan(0.08)
  })

  it('comes to the middle when it is held, and swims off when it is let go', () => {
    const shoal = shoalOf(6)
    shoal.hold(3)
    run(shoal, 5)
    const one = shoal.swimmers.find(({ id }) => id === 3)!
    expect(Math.hypot(one.x - 0.5, one.y - 1.6 * 0.42)).toBeLessThan(0.08)
    shoal.hold(null)
    run(shoal, 14)
    expect(shoal.swimmers.some(({ held }) => held)).toBe(false)
  })

  it('finds the fish under a finger, and none where there is only water', () => {
    const shoal = shoalOf(1)
    const [one] = shoal.swimmers
    expect(shoal.at(one.x, one.y)).toBe(one.id)
    expect(shoal.at(one.x, one.y + 0.6)).toBeNull()
  })

  it('swims out to the sea and is gone, while the others stay', () => {
    const shoal = shoalOf(3)
    shoal.leave(2)
    shoal.keep(make(3, 4).filter(({ id }) => id !== 2))
    expect(shoal.swimmers).toHaveLength(3)
    expect(shoal.at(shoal.swimmers.find(({ id }) => id === 2)!.x, 0.5)).not.toBe(2)
    const events = run(shoal, 12)
    expect(events.filter((event) => event.is === 'gone')).toEqual([{ is: 'gone', fish: 2 }])
    expect(shoal.swimmers.map(({ id }) => id)).toEqual([1, 3])
  })

  it('lets a new one drop in from above, and it stays in the tank', () => {
    const shoal = shoalOf(2)
    shoal.keep([...make(2, 4), { ...make(1)[0], id: 9 }], true)
    const fresh = shoal.swimmers.find(({ id }) => id === 9)!
    expect(fresh.y).toBeLessThan(0)
    run(shoal, 3)
    expect(fresh.y).toBeGreaterThan(0.1)
  })

  it('does not jump after a pause, and fits a tank that has been turned', () => {
    const shoal = shoalOf(5)
    const before = shoal.swimmers.map(({ x, y }) => ({ x, y }))
    shoal.step(500)
    shoal.swimmers.forEach((one, i) => expect(Math.hypot(one.x - before[i].x, one.y - before[i].y)).toBeLessThan(0.06))
    shoal.resize(1.6, 1)
    run(shoal, 1)
    for (const one of shoal.swimmers) expect(one.x).toBeLessThan(1.6)
  })

  it('makes them smaller when there are many', () => {
    expect(longOf('round', MOST_FISH)).toBeLessThan(longOf('round', 1))
    expect(longOf('whale', 1)).toBeGreaterThan(longOf('slim', 1))
  })
})
