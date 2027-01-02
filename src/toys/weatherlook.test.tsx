import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { DRAWERS, TOYS } from '../data/toys'
import { KINDS, WISHES } from './weather'
import { FACTS, KIND_SAYS, MORNING, WEATHER_ENGLISH, WISH_SAYS } from './weatherwords'
import { ToyIcon } from '../components/ToyIcon'

describe('what is said about the weather', () => {
  it('has three languages for every kind of weather, and no two kinds are called the same', () => {
    for (const { en, id, zh, sound } of [...Object.values(KIND_SAYS), MORNING]) {
      expect(en && id && zh && sound, en).toBeTruthy()
    }
    const all = Object.values(KIND_SAYS)
    for (const tongue of ['en', 'id', 'zh'] as const) {
      expect(new Set(all.map((said) => said[tongue])).size, tongue).toBe(all.length)
    }
    expect(Object.keys(KIND_SAYS).sort()).toEqual([...KINDS].sort())
  })

  it('tells how every wish is done, and says nothing twice', () => {
    for (const wish of WISHES) expect(WISH_SAYS[wish], wish).toMatch(/[.!?] |\?$/)
    expect(new Set(WEATHER_ENGLISH).size).toBe(WEATHER_ENGLISH.length)
    for (const fact of Object.values(FACTS)) expect(fact.length, fact).toBeLessThan(62)
  })

  it('has a place in the toy box, and a picture on the lid', () => {
    expect(DRAWERS.flatMap(({ toys }) => [...toys])).toContain('weather')
    expect(TOYS.weather.title).toBe('Weather Maker')
    expect(renderToStaticMarkup(<ToyIcon toy="weather" />)).toContain('<svg')
  })
})
