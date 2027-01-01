import { describe, expect, it } from 'vitest'
import { seededRng } from '../lib/random'
import {
  after,
  cleanDressing,
  COLOUR_IDS,
  dyed,
  fits,
  FRIENDS,
  getsWet,
  hangs,
  isChild,
  isOn,
  isThing,
  paintsOf,
  PATTERNS,
  PLACES,
  plainly,
  putOn,
  shivers,
  surprise,
  TABS,
  takenOff,
  thing,
  THING_IDS,
  WEATHERS,
  type Look,
  type ThingId,
} from './dressup'
import { COLOUR_NAMES, DRESSUP_CLIPS, DRESSUP_ENGLISH, spoken, THING_NAMES, WEATHER_SAYS } from './dresswords'

const BARE: Look = { ...cleanDressing(null).looks.bear, worn: [] }
const wearing = (...ids: ThingId[]) => ids.reduce((look, id) => putOn(look, plainly(id)), BARE)
const ids = (look: Look) => look.worn.map(({ id }) => id)
/** Nothing is worn in the same place twice, and there are only two hands. */
const makesSense = (look: Look) => {
  const slots = look.worn.flatMap(({ id }) => thing(id).slots)
  const worn = slots.filter((slot) => slot !== 'held')
  expect(new Set(worn).size).toBe(worn.length)
  const sides = look.worn.filter(({ id }) => thing(id).slots.includes('held')).map(({ side }) => side)
  expect(sides.length).toBeLessThanOrEqual(2)
  expect(new Set(sides).size).toBe(sides.length)
  for (const side of sides) expect([1, -1]).toContain(side)
}

describe('the wardrobe', () => {
  it('has enough in every part for everybody', () => {
    expect(THING_IDS.length).toBeGreaterThanOrEqual(45)
    for (const who of FRIENDS) for (const tab of TABS) expect(hangs(tab, who).length).toBeGreaterThanOrEqual(7)
    expect(hangs('head', 'girl')).toContain('hijab')
    expect(hangs('head', 'boy')).toContain('peci')
    for (const who of FRIENDS.filter((one) => !isChild(one)))
      expect(hangs('head', who).filter((id) => id === 'hijab' || id === 'peci')).toEqual([])
  })

  it('has something for every weather', () => {
    for (const weather of WEATHERS)
      expect(THING_IDS.filter((id) => fits(id, weather)).length, weather).toBeGreaterThanOrEqual(2)
  })
})

describe('putting on', () => {
  it('takes off what was there before, and nothing else', () => {
    expect(ids(wearing('crown', 'tshirt', 'sunhat'))).toEqual(['tshirt', 'sunhat'])
    expect(ids(wearing('tshirt', 'trousers', 'dress'))).toEqual(['dress'])
    expect(ids(wearing('dress', 'skirt'))).toEqual(['skirt'])
    expect(ids(wearing('dress', 'raincoat', 'tutu'))).toEqual(['dress', 'raincoat', 'tutu'])
    expect(ids(wearing('boots', 'boots'))).toEqual(['boots'])
  })

  it('has two hands to carry things, and the older one goes', () => {
    const both = wearing('balloon', 'teddy')
    expect(both.worn.map(({ id, side }) => [id, side])).toEqual([
      ['balloon', 1],
      ['teddy', -1],
    ])
    const next = putOn(both, plainly('wand'))
    expect(next.worn.map(({ id, side }) => [id, side])).toEqual([
      ['teddy', -1],
      ['wand', 1],
    ])
    makesSense(putOn(next, plainly('umbrella')))
  })

  it('takes off again, and leaves everything as it was', () => {
    const look = wearing('crown', 'dress')
    expect(takenOff(putOn(look, plainly('boots')), 'boots')).toEqual(look)
    expect(isOn(look, 'crown')).toBe(true)
    expect(isOn(takenOff(look, 'crown'), 'crown')).toBe(false)
  })
})

describe('the brush', () => {
  it('paints one part, and keeps the pattern under a new colour', () => {
    const look = dyed(wearing('dress', 'boots'), 'dress', 'a', { colour: 'green' })
    expect(look.worn[0]).toMatchObject({ a: { colour: 'green', pattern: 'hearts' }, b: { colour: 'white' } })
    expect(look.worn[1]).toEqual(wearing('boots').worn[0])
    expect(dyed(look, 'dress', 'b', { pattern: 'dots' }).worn[0].b).toEqual({ colour: 'white', pattern: 'dots' })
  })
  it('is remembered in the wardrobe', () => {
    const green = { a: { colour: 'green', pattern: 'plain' }, b: { colour: 'red', pattern: 'dots' } } as const
    expect(paintsOf({ dress: green }, 'dress')).toBe(green)
    expect(paintsOf({}, 'boots')).toEqual({ a: plainly('boots').a, b: plainly('boots').b })
  })
})

describe('a surprise', () => {
  it('always works, is another one each time, and is made of three colours', () => {
    const rng = seededRng(7)
    const seen = new Set<ThingId>()
    for (const who of FRIENDS) {
      let look = { ...BARE }
      for (let i = 0; i < 60; i++) {
        const next = surprise(look, who, rng)
        makesSense(next)
        expect(ids(next)).not.toEqual(ids(look))
        expect(next.worn.length).toBeGreaterThanOrEqual(3)
        const slots = next.worn.flatMap(({ id }) => thing(id).slots as readonly string[])
        expect(slots).toContain('top')
        expect(slots).toContain('bottom')
        for (const { id } of next.worn) {
          expect(hangs(thing(id).tab, who)).toContain(id)
          seen.add(id)
        }
        expect(new Set(next.worn.flatMap(({ a, b }) => [a.colour, b.colour])).size).toBeLessThanOrEqual(3)
        look = next
      }
    }
    expect(seen.size).toBe(THING_IDS.length)
  })
})

describe('the weather', () => {
  it('makes those shiver who have little on, and only in the snow', () => {
    expect(shivers(wearing('sandals', 'tshirt'), 'snow')).toBe(true)
    expect(shivers(wearing('sandals', 'tshirt'), 'sun')).toBe(false)
    expect(shivers(wearing('woolly', 'jumper'), 'snow')).toBe(false)
  })
  it('wets those without an umbrella or a raincoat', () => {
    expect(getsWet(BARE, 'rain')).toBe(true)
    expect(getsWet(wearing('umbrella'), 'rain')).toBe(false)
    expect(getsWet(wearing('raincoat'), 'rain')).toBe(false)
    expect(getsWet(BARE, 'snow')).toBe(false)
  })
  it('goes round, like the places', () => {
    expect(WEATHERS.reduce((one) => after(WEATHERS, one), WEATHERS[0])).toBe(WEATHERS[0])
    expect(after(PLACES, PLACES[PLACES.length - 1])).toBe(PLACES[0])
  })
})

describe('what is kept', () => {
  it('comes back as it was', () => {
    const first = cleanDressing(null)
    const mine = {
      ...first,
      who: 'frog',
      weather: 'snow',
      place: 'moon',
      tongue: 'zh',
      looks: { ...first.looks, frog: dyed(wearing('wings', 'wand', 'teddy'), 'wings', 'a', { pattern: 'batik' }) },
      dyes: { wings: { a: { colour: 'orange', pattern: 'batik' }, b: { colour: 'pink', pattern: 'plain' } } },
    }
    expect(cleanDressing(JSON.parse(JSON.stringify(mine)))).toEqual(mine)
  })

  it('remembers that somebody has nothing on', () => {
    const first = cleanDressing(null)
    expect(first.looks.girl.worn.length).toBeGreaterThan(0)
    const bare = { ...first, looks: { ...first.looks, girl: { ...first.looks.girl, worn: [] } } }
    expect(cleanDressing(bare).looks.girl.worn).toEqual([])
  })

  it('leaves out what is damaged', () => {
    const first = cleanDressing(null)
    for (const odd of [null, 7, 'x', [], { who: 'dragon', looks: 3, dyes: [1], weather: {}, place: 'toString' }])
      expect(cleanDressing(odd)).toEqual(first)
    const look = {
      skin: 99,
      hair: 'constructor',
      hairColour: null,
      worn: [
        { id: 'crown', a: { colour: 'gold', pattern: 'dots' }, side: 5 },
        { id: 'sunhat' },
        { id: 'hijab' },
        { id: 'toString' },
        null,
        'boots',
        { id: 'umbrella', side: 'left' },
      ],
    }
    const { bear } = cleanDressing({ looks: { bear: look }, dyes: { toString: 1, boots: null } }).looks
    expect(bear.skin).toBe(first.looks.bear.skin)
    expect(bear.hair).toBe(first.looks.bear.hair)
    expect(bear.worn).toEqual([plainly('sunhat'), { ...plainly('umbrella'), side: 1 }])
    makesSense(bear)
    expect(isThing('toString')).toBe(false)
  })
})

describe('the words', () => {
  it('are there for everything, in three languages', () => {
    expect(Object.keys(THING_NAMES).sort()).toEqual([...THING_IDS].sort())
    expect(Object.keys(COLOUR_NAMES)).toEqual(COLOUR_IDS)
    expect(Object.keys(WEATHER_SAYS)).toEqual([...WEATHERS])
    expect(PATTERNS[0]).toBe('plain')
    for (const words of [...Object.values(THING_NAMES), ...Object.values(WEATHER_SAYS)])
      expect(words.en.length, words.en).toBeLessThan(24)
  })

  it('have a recording of their own each', () => {
    const names = DRESSUP_CLIPS.map(({ clip }) => clip)
    expect(new Set(names).size).toBe(names.length)
    expect(names.every((name) => /^(d-[a-z]+|z-([a-z]+[1-5])+)$/.test(name))).toBe(true)
    for (const tongue of ['id', 'zh'] as const)
      expect(DRESSUP_CLIPS.filter((clip) => clip.tongue === tongue).length).toBeLessThanOrEqual(62)
    expect(new Set(DRESSUP_ENGLISH).size).toBe(DRESSUP_ENGLISH.length)
    expect(spoken(COLOUR_NAMES.red, 'id')).toEqual(['i-merah'])
    expect(spoken(COLOUR_NAMES.red, 'zh')).toEqual(['z-hong2se4'])
    expect(spoken(COLOUR_NAMES.pink, 'id')).toEqual(['d-merahmuda'])
  })
})
