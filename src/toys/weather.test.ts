import { describe, expect, it } from 'vitest'
import { seededRng } from '../lib/random'
import {
  cleanWeather,
  isSo,
  isStorm,
  MOST_CLOUDS,
  nextWish,
  Weather,
  WISHES,
  type WeatherEvent,
  type Wish,
} from './weather'

const make = () => new Weather(seededRng(3))
/** So many seconds later, and what has happened on the way. */
function after(now: Weather, seconds: number): WeatherEvent[] {
  const events: WeatherEvent[] = []
  for (let t = 0; t < seconds; t += 0.05) events.push(...now.step(0.05))
  return events
}
const rainy = (now = make()) => {
  const cloud = now.newCloud()!
  now.tap(cloud.id)
  return now
}

describe('the weather', () => {
  it('rains from a cloud that is tapped, and stops at another tap', () => {
    const now = make()
    expect(now.kind).toBe('sun')
    const cloud = now.newCloud()!
    expect(now.tap(cloud.id)).toBe('falls')
    after(now, 1)
    expect(now.raining).toBe(true)
    expect(now.puddle).toBeGreaterThan(0.03)
    expect(now.tap(cloud.id)).toBe('stops')
    expect(now.raining).toBe(false)
  })

  it('has rained out some time, and the cloud is gone', () => {
    const now = rainy()
    after(now, 12)
    expect(now.clouds).toHaveLength(0)
  })

  it('snows when it is cold, and a snowman can be built; the sun melts it all to puddles', () => {
    const now = make()
    now.heat = 'cold'
    for (let i = 0; i < 3; i++) now.tap(now.newCloud()!.id)
    expect(now.kind).toBe('snow')
    const events = after(now, 9)
    expect(events).toContain('snowman')
    expect(events).toContain('frozen')
    expect(now.puddle).toBe(0)
    now.clouds = []
    now.heat = 'hot'
    after(now, 1)
    expect(now.puddle).toBeGreaterThan(0)
    after(now, 8)
    expect(now.snow).toBe(0)
    expect(now.hasSnowman).toBe(false)
  })

  it('makes a rainbow of sun and rain, and not at night or with a cloud before the sun', () => {
    const now = rainy()
    after(now, 2)
    expect(now.kind).toBe('rainbow')
    const dark = rainy()
    dark.night = true
    after(dark, 2)
    expect(dark.rainbow).toBe(0)
    const shaded = rainy()
    shaded.drag(shaded.clouds[0].id, shaded.orb.x, shaded.orb.y)
    after(shaded, 2)
    expect(shaded.rainbow).toBe(0)
  })

  it('dries the puddles up in the sun, and a new cloud comes of it', () => {
    const now = make()
    now.puddle = 1
    now.heat = 'hot'
    expect(after(now, 9)).toContain('grown')
    expect(now.puddle).toBeLessThan(0.2)
    expect(now.clouds.length).toBeGreaterThan(0)
  })

  it('never fills the sky by itself', () => {
    const now = make()
    now.heat = 'hot'
    after(now, 240)
    expect(now.clouds.length).toBeLessThanOrEqual(3)
  })

  it('leaves two clouds alone that only float close to each other', () => {
    const now = make()
    const [one, two] = [now.newCloud()!, now.newCloud()!]
    now.drag(one.id, two.x + 0.02, two.y)
    now.release(one.id)
    now.tap(one.id)
    expect(now.clouds).toHaveLength(2)
    expect(now.clouds.every(({ held }) => !held)).toBe(true)
  })

  it('has two clouds become a storm, with the thunder after the flash', () => {
    const now = make()
    const [one, two] = [now.newCloud()!, now.newCloud()!]
    now.drag(one.id, two.x + 0.02, two.y)
    expect(now.drop(one.id)).toBe('joined')
    expect(now.clouds).toHaveLength(1)
    expect(isStorm(now.clouds[0])).toBe(true)
    expect(now.tap(now.clouds[0].id)).toBe('lightning')
    expect(after(now, 0.9)).not.toContain('thunder')
    expect(now.kind).toBe('storm')
    expect(after(now, 0.5)).toEqual(['thunder'])
  })

  it('has the moon come up when the sun is pulled down, and the sun when the moon is', () => {
    const now = make()
    now.pull(0.8, 1.1)
    expect(after(now, 3)).toEqual(['night'])
    expect(now.light).toBe(0)
    expect(now.orb.x).toBeLessThan(0.5)
    expect(now.orb.y).toBeLessThan(0.6)
    now.pull(0.2, 1.1)
    expect(after(now, 3)).toEqual(['morning'])
    expect(now.light).toBe(1)
    now.sink()
    expect(after(now, 4)).toEqual(['night'])
  })

  it('lets the wind blow the clouds away, and then it is still again', () => {
    const now = make()
    now.newCloud()
    now.blow(1)
    expect(now.kind).toBe('wind')
    for (let i = 0; i < 4; i++) {
      after(now, 2)
      now.blow(1)
    }
    expect(now.clouds).toHaveLength(0)
    after(now, 7)
    expect(now.wind).toBe(0)
  })

  it('has room for so many clouds and no more, and each of them can be tapped', () => {
    for (let seed = 1; seed < 30; seed++) {
      const now = new Weather(seededRng(seed))
      while (now.clouds.length < MOST_CLOUDS) expect(now.newCloud()).not.toBeNull()
      expect(now.newCloud()).toBeNull()
      for (const [i, one] of now.clouds.entries())
        for (const other of now.clouds.slice(i + 1))
          expect(Math.hypot(one.x - other.x, one.y - other.y)).toBeGreaterThan(0.12)
    }
  })

  it('has the flowers open after rain, and wait under the snow', () => {
    const now = rainy()
    expect(after(now, 10)).toContain('bloomed')
    now.heat = 'cold'
    now.snow = 1
    after(now, 5)
    expect(now.bloom).toBeLessThan(0.2)
  })

  it('has an idea that is not so already, and each of them can come true', () => {
    const now = make()
    const seen = new Set<Wish>()
    const rng = seededRng(5)
    let last: Wish | null = null
    for (let i = 0; i < 60; i++) {
      const wish = nextWish(rng, now, last)
      expect(wish).not.toBe(last)
      expect(isSo(now, wish)).toBe(false)
      seen.add(wish)
      last = wish
    }
    // The sky is clear at the start.
    expect(seen.size).toBe(WISHES.length - 1)
  })

  it('is as it was the last time, as far as that makes sense', () => {
    const now = rainy()
    now.heat = 'cold'
    now.snow = 0.5
    const kept = cleanWeather(JSON.parse(JSON.stringify(now.keep('id'))))!
    const again = new Weather(seededRng(1), kept)
    expect(again.keep('id')).toEqual(now.keep('id'))
    expect(again.clouds[0].falls).toBe(false)
    expect(cleanWeather(null)).toBeUndefined()
    expect(cleanWeather({ heat: 'boiling', clouds: [null, { x: 'a' }, { x: 3, y: 0.3, water: 90 }], snow: 7 })).toEqual(
      {
        heat: 'warm',
        night: false,
        snow: 1,
        puddle: 0,
        bloom: 0.45,
        clouds: [{ x: 1, y: 0.3, water: 1.6 }],
        tongue: 'en',
      },
    )
  })
})
