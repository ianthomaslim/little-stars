import { describe, expect, it } from 'vitest'
import { seededRng } from '../lib/random'
import {
  allAsleep,
  cleanHouse,
  CLOTHES,
  FLOOR,
  FOODS,
  freeSeat,
  FRIENDS,
  landing,
  makeWish,
  middleOf,
  MOST,
  newHouse,
  nextClothes,
  onFloor,
  PIECE_IDS,
  PIECES,
  poseAt,
  ROOMS,
  WIDE,
  type House,
  type Living,
  type Spot,
} from './house'
import { boxOf } from '../books/people'

/** How narrow and how wide a room gets, in units: see house.css. */
const widths = (id: (typeof ROOMS)[number]) => (id === 'garden' ? [165, 200, 246] : [120, 140, 175])

describe('the furniture', () => {
  it('fits into its room on the narrowest screen', () => {
    for (const id of PIECE_IDS) {
      const { room, x, w } = PIECES[id]
      const wide = widths(room)[0]
      expect((x / 100) * wide - w / 2, id).toBeGreaterThanOrEqual(-1)
      expect((x / 100) * wide + w / 2, id).toBeLessThanOrEqual(wide + 1)
    }
  })

  it('has room for everybody who is in it', () => {
    for (const id of PIECE_IDS) {
      const { room, seats, where } = PIECES[id]
      if (seats.length > 0) expect(where, id).toBeTruthy()
      for (const seat of seats) {
        const half = seat.pose === 'sleep' ? (boxOf('sleep')[0] * WIDE) / 200 : WIDE / 2
        for (const wide of widths(room)) {
          const { x } = middleOf(id, seat, wide)
          expect(x - half, `${id} ${wide}`).toBeGreaterThanOrEqual(-2)
          expect(x + half, `${id} ${wide}`).toBeLessThanOrEqual(wide + 2)
        }
      }
    }
  })
})

describe('letting go of somebody', () => {
  it('puts them into the seat they are over', () => {
    for (const id of PIECE_IDS)
      PIECES[id].seats.forEach((seat, i) => {
        for (const wide of widths(PIECES[id].room)) {
          const { x, y } = middleOf(id, seat, wide)
          for (const [dx, dy] of [
            [0, 0],
            [5, -6],
            [-5, 6],
          ])
            expect(landing([], 'cat', PIECES[id].room, x + dx, y + dy, wide), `${id} ${i}`).toEqual({
              room: PIECES[id].room,
              at: id,
              seat: i,
            })
        }
      })
  })

  it('never puts two into one seat', () => {
    const living: Living[] = [{ who: 'bear', spot: { room: 'lounge', at: 'sofa', seat: 0 } }]
    const { x, y } = middleOf('sofa', PIECES.sofa.seats[0], 120)
    const found = landing(living, 'cat', 'lounge', x, y, 120) as Spot
    expect(found).toEqual({ room: 'lounge', at: 'sofa', seat: 1 })
    // Whoever is there already may stay there.
    expect(landing(living, 'bear', 'lounge', x, y, 120)).toEqual({ room: 'lounge', at: 'sofa', seat: 0 })
    living.push({ who: 'pig', spot: found })
    expect((landing(living, 'cat', 'lounge', x, y, 120) as Spot).at).toBeUndefined()
  })

  it('finds the wardrobe, the sink and the slide', () => {
    const over = (id: 'wardrobe' | 'sink' | 'slide', up: number) => {
      const { room, x, y, h } = PIECES[id]
      const wide = widths(room)[1]
      return landing([], 'cat', room, (x / 100) * wide, y + h * up, wide)
    }
    expect(over('wardrobe', 0.5)).toEqual({ room: 'bedroom', use: 'wardrobe' })
    expect(over('sink', 0.5)).toEqual({ room: 'bathroom', use: 'sink' })
    expect(over('slide', 0.8)).toEqual({ room: 'garden', use: 'slide' })
    expect(over('slide', 0.2)).not.toHaveProperty('use')
  })

  it('leaves them on the floor anywhere else', () => {
    for (const room of ROOMS)
      for (const x of [-50, 0, 60, 400]) {
        const spot = onFloor(room, x, 90)
        expect(spot.x).toBeGreaterThan(5)
        expect(spot.x).toBeLessThan(95)
        expect(spot.y).toBeLessThanOrEqual(FLOOR.back)
        expect(poseAt(spot)).toBe('stand')
      }
    expect(landing([], 'cat', 'garden', 120, 20, 246)).toBeDefined()
  })
})

describe('a house that was kept', () => {
  it('comes back as it was', () => {
    const house: House = {
      ...newHouse(),
      living: [
        { who: 'frog', spot: { room: 'garden', at: 'pool', seat: 1 }, wears: 'scarf-red' },
        { who: 'pig', spot: { room: 'bedroom', x: 50, y: 6 } },
      ],
      night: true,
      food: ['soup', 'apple'],
    }
    expect(cleanHouse(JSON.parse(JSON.stringify(house)))).toEqual(house)
  })

  it('is put in order when it makes no sense', () => {
    expect(cleanHouse(null)).toEqual(newHouse())
    expect(cleanHouse('house')).toEqual(newHouse())
    expect(cleanHouse({ living: 3 })).toEqual(newHouse())
    const odd = cleanHouse({
      living: [
        null,
        { who: 'dragon', spot: { room: 'garden', x: 3, y: 3 } },
        { who: 'cat', spot: { room: 'cellar', x: 3, y: 3 } },
        { who: 'cat', spot: { room: 'bedroom', at: 'sofa', seat: 0 }, wears: 'armour' },
        { who: 'cat', spot: { room: 'bedroom', x: 50, y: 3 } },
        { who: 'dog', spot: { room: 'lounge', at: 'sofa', seat: 0 } },
        { who: 'pig', spot: { room: 'lounge', at: 'sofa', seat: 0 } },
        { who: 'cow', spot: { room: 'lounge', at: 'sofa', seat: 7 } },
      ],
      walls: { bedroom: 99, kitchen: 4 },
      lamps: 'on',
      food: ['stone', 'apple', 'apple', 'soup', 'soup'],
    })
    expect(odd.living.map(({ who }) => who)).toEqual(['cat', 'dog', 'pig', 'cow'])
    expect(odd.living[0].spot.at).toBeUndefined()
    expect(odd.living[0].wears).toBeUndefined()
    expect(odd.living[2].spot.at).toBeUndefined()
    expect(odd.walls).toEqual({ ...newHouse().walls, kitchen: 4 })
    expect(odd.lamps).toEqual(newHouse().lamps)
    expect(odd.food).toEqual(['apple', 'apple', 'soup'])
  })

  it('never has more friends in it than there is room for', () => {
    const all = FRIENDS.map((who, i) => ({ who, spot: { room: 'garden', x: (i * 7) % 90, y: 5 } }))
    expect(cleanHouse({ living: all }).living).toHaveLength(MOST)
  })
})

describe('clothes', () => {
  it('goes through all of them and comes back to none', () => {
    const seen = new Set<string>()
    let now = nextClothes(undefined)
    while (now && seen.size < 50) {
      seen.add(now)
      now = nextClothes(now)
    }
    expect(seen.size).toBe(CLOTHES.length)
    expect(now).toBeUndefined()
  })
})

describe('wishes', () => {
  it('are for something that is free, and that they do not have yet', () => {
    const rng = seededRng(5)
    const house = newHouse()
    const wished = new Set<string>()
    for (let i = 0; i < 400; i++) {
      const made = makeWish(house, rng, 'rabbit')!
      wished.add(made.wish)
      expect(made.who).not.toBe('rabbit')
      const { spot } = house.living.find(({ who }) => who === made.who)!
      expect(spot.at).not.toBe(made.wish)
      expect(made.wish).not.toBe('bunk')
      if (PIECES[made.wish].seats.length > 0) expect(freeSeat(house.living, made.wish, made.who)).not.toBeNull()
    }
    // The cat is on the swing already, and there is only one.
    expect([...wished].sort()).toEqual(['pool', 'radio', 'slide', 'table', 'tub', 'wardrobe'])
  })

  it('are only for bed at night, and nobody in bed wishes for anything', () => {
    const house = { ...newHouse(), night: true }
    for (let i = 0; i < 50; i++) expect(makeWish(house, seededRng(i))?.wish).toBe('bunk')
    house.living = [
      { who: 'cat', spot: { room: 'bedroom', at: 'bunk', seat: 0 } },
      { who: 'dog', spot: { room: 'bedroom', at: 'bunk', seat: 1 } },
    ]
    expect(makeWish(house, seededRng(1))).toBeNull()
    house.living.push({ who: 'pig', spot: { room: 'bedroom', x: 50, y: 5 } })
    // Both beds are taken.
    for (let i = 0; i < 20; i++) expect(makeWish(house, seededRng(i))).toBeNull()
    expect(makeWish({ ...house, living: [] }, seededRng(1))).toBeNull()
  })
})

describe('the end of the day', () => {
  it('comes when everybody is in bed, or where the lamp is out', () => {
    const house = { ...newHouse(), night: true }
    expect(allAsleep(house)).toBe(false)
    house.lamps = { ...house.lamps, lounge: false, kitchen: false }
    expect(allAsleep(house)).toBe(false)
    house.living = house.living.map((one) =>
      one.who === 'cat' ? { ...one, spot: { room: 'bedroom', at: 'bunk', seat: 0 } } : one,
    )
    expect(allAsleep(house)).toBe(true)
    expect(allAsleep({ ...house, night: false })).toBe(false)
    expect(allAsleep({ ...house, living: [] })).toBe(false)
  })
})

describe('food', () => {
  it('is all different', () => {
    expect(new Set(FOODS).size).toBe(FOODS.length)
  })
})
