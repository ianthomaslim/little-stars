import { describe, expect, it } from 'vitest'
import { seededRng } from '../lib/random'
import {
  cleanPet,
  Fetch,
  FIRST_LOOKS,
  FOODS,
  HOME,
  likes,
  MUD_AT,
  nextWish,
  showOf,
  Wash,
  WISHES,
  WISH_PLACES,
  type FetchEvent,
} from './pet'
import { PETS, SPOTS } from './petlook'

/** Until it waits again, and what has happened on the way. */
function bringBack(game: Fetch): { events: FetchEvent[]; seconds: number } {
  const events: FetchEvent[] = []
  let seconds = 0
  while (game.phase !== 'waits' && seconds < 20) {
    events.push(...game.step(0.03))
    seconds += 0.03
  }
  return { events, seconds }
}

describe('the ball', () => {
  it('is brought back from everywhere, in a few seconds', () => {
    for (const x of [-1, 0.1, 0.3, 0.5, 0.7, 0.9, 2])
      for (const y of [-1, 0.1, 0.5, 0.9, 2]) {
        const game = new Fetch()
        expect(game.throwTo(x, y)).toBe(true)
        const { events, seconds } = bringBack(game)
        expect(events.at(-1), `${x} ${y}`).toBe('back')
        expect(events.filter((one) => one === 'caught')).toHaveLength(1)
        expect(seconds).toBeGreaterThan(0.6)
        expect(seconds).toBeLessThan(5)
        expect(game.pet).toEqual(HOME)
        expect(game.ball.z).toBe(0)
      }
  })

  it('is thrown one at a time: not while it is running after the last one', () => {
    const game = new Fetch()
    game.throwTo(0.9, 0.9)
    game.step(0.1)
    expect(game.throwTo(0.1, 0.1)).toBe(false)
    bringBack(game)
    expect(game.throwTo(0.1, 0.1)).toBe(true)
  })

  it('makes it muddy when it falls into the puddle, and only then', () => {
    const wet = new Fetch()
    wet.throwTo(MUD_AT.x, MUD_AT.y)
    const { events } = bringBack(wet)
    expect(events).toContain('splash')
    expect(events.filter((one) => one === 'muddy')).toHaveLength(1)
    const dry = new Fetch()
    dry.throwTo(0.2, 0.7)
    expect(bringBack(dry).events).not.toContain('muddy')
  })
})

describe('the bath', () => {
  const rng = seededRng(4)
  const all = (wash: Wash, care: 'soap' | 'shower' | 'towel') => {
    const did = []
    for (let y = 20; y < 200; y += 12) for (let x = 40; x <= 160; x += 12) did.push(wash.rub(care, x, y, rng))
    return did
  }
  it('gets it clean with soap, water and the towel, and then it is fluffy', () => {
    const wash = new Wash()
    wash.dirty(rng)
    expect(wash.muddy).toBe(true)
    expect(wash.needs).toBe('soap')
    for (let i = 0; i < 3; i++) all(wash, 'soap')
    expect(wash.muddy).toBe(false)
    expect(wash.foam.length).toBeGreaterThan(20)
    expect(wash.needs).toBe('shower')
    expect(all(wash, 'towel')).toContain('foamy first')
    all(wash, 'shower')
    expect(wash.foam).toHaveLength(0)
    expect(wash.needs).toBe('towel')
    expect(all(wash, 'towel').filter((did) => did === 'fluffy')).toHaveLength(1)
    expect(wash.needs).toBe(null)
  })

  it('has no foam beside the pet, and every spot of mud can be reached', () => {
    const wash = new Wash(SPOTS.map(() => 1))
    expect(wash.rub('soap', 4, 4, rng)).toBe(null)
    for (const [i, [x, y]] of SPOTS.entries()) {
      for (let n = 0; n < 5; n++) wash.rub('soap', x, y, rng)
      expect(wash.mud[i]).toBe(0)
    }
  })
})

describe('what it eats', () => {
  it('has enough for every pet, and nothing that is bad for it', () => {
    for (const pet of PETS) {
      expect(FOODS.filter((food) => likes(pet, food)).length, pet).toBeGreaterThanOrEqual(3)
      expect(likes(pet, 'chocolate')).toBe(false)
      expect(likes(pet, 'water')).toBe(true)
    }
    expect(likes('bunny', 'fish')).toBe(false)
    expect(likes('kitten', 'leaves')).toBe(false)
  })
})

describe('the show', () => {
  it('has the tricks she asked for last, each once, and never fewer than three', () => {
    expect(showOf(['sit', 'roll', 'roll', 'paw', 'sit', 'down'])).toEqual(['roll', 'paw', 'sit', 'down'])
    expect(showOf([])).toHaveLength(3)
    expect(new Set(showOf(['up']))).toHaveLength(3)
  })
})

describe('ideas', () => {
  it('are another one each time, and a bath only when it is muddy', () => {
    const rng = seededRng(9)
    let last = null
    for (let i = 0; i < 80; i++) {
      const next = nextWish(rng, last, false)
      expect(next).not.toBe(last)
      expect(next).not.toBe('bath')
      last = next
    }
    expect(nextWish(rng, 'mud', true)).toBe('bath')
    for (const wish of WISHES) expect(WISH_PLACES[wish].length).toBeGreaterThan(0)
  })
})

describe('what is kept', () => {
  it('comes back as it was, and nothing strange gets in', () => {
    const kept = {
      pet: 'bunny',
      looks: { ...FIRST_LOOKS, bunny: { coat: 'pink', name: 'Luna', extra: 'crown' } },
      tongue: 'zh',
    }
    expect(cleanPet(JSON.parse(JSON.stringify(kept)))).toEqual(kept)
    expect(cleanPet(null)).toBe(null)
    expect(cleanPet({ pet: 'cow' })).toBe(null)
    expect(cleanPet({ pet: 'puppy', looks: { puppy: { coat: 'x', name: 3 } }, tongue: 'fr' })).toEqual({
      pet: 'puppy',
      looks: FIRST_LOOKS,
      tongue: 'en',
    })
  })
})
