import { describe, expect, it } from 'vitest'
import ANIMALS from '../data/mixups.json'
import { seededRng } from '../lib/random'
import {
  ALL_MIXES,
  BEASTS,
  beatsOf,
  isReal,
  moveIn,
  nameOf,
  nameSay,
  ROOM_IN_ZOO,
  sameMix,
  shuffled,
  STRIPS,
  turned,
  wished,
  zooFrom,
  type Mix,
} from './mixups'
import { MIX_LINES } from './mixwords'

describe('the Mix-Up Book', () => {
  it('cuts the real names in three without losing a letter', () => {
    expect(ANIMALS.map(({ id }) => id)).toEqual([...BEASTS])
    for (const beast of BEASTS) expect(nameOf([beast, beast, beast])).toBe(beast)
  })

  it('gives every animal a name of its own, which can be read out beat by beat', () => {
    const names = ALL_MIXES.map(nameOf)
    expect(names).toHaveLength(512)
    expect(new Set(names).size).toBe(512)
    // No beat is a lump of vowels: each middle starts with a consonant and ends in one sound.
    for (const beast of BEASTS) expect(beatsOf([beast, beast, beast])[1]).toMatch(/^[bcdfglnt]([aeioy]|er)$/)
    expect(nameSay(['crocodile', 'crocodile', 'butterfly'])).toBe('Crocofly!')
  })

  it('has every name among what is recorded', () => {
    const lines = new Set(MIX_LINES)
    for (const mix of ALL_MIXES) expect(lines.has(nameSay(mix))).toBe(true)
  })

  it('turns one strip at a time, on and back again, round and round', () => {
    const start: Mix = ['crocodile', 'octopus', 'ladybird']
    for (const strip of STRIPS) {
      let mix = start
      for (let n = 0; n < BEASTS.length; n++) {
        const next = turned(mix, strip, 1)
        for (const other of STRIPS) if (other !== strip) expect(next[other]).toBe(mix[other])
        expect(sameMix(turned(next, strip, -1), mix)).toBe(true)
        mix = next
      }
      expect(mix).toEqual(start)
    }
  })

  it('mixes all three, and never the same as before', () => {
    const rng = seededRng(5)
    let mix: Mix = ['unicorn', 'unicorn', 'unicorn']
    for (let n = 0; n < 500; n++) {
      const next = shuffled(rng, mix)
      for (const strip of STRIPS) expect(next[strip]).not.toBe(mix[strip])
      expect(new Set(next).size).toBe(3)
      mix = next
    }
  })

  it('wishes for something else than lies there, real ones now and then', () => {
    const rng = seededRng(6)
    const here: Mix = ['kangaroo', 'dinosaur', 'octopus']
    let real = 0
    for (let n = 0; n < 600; n++) {
      const wish = wished(rng, here)
      for (const strip of STRIPS) expect(wish[strip]).not.toBe(here[strip])
      if (isReal(wish)) real++
    }
    expect(real).toBeGreaterThan(90)
    expect(real).toBeLessThan(220)
  })

  it('has room for eight in the zoo; nobody lives there twice', () => {
    let zoo: Mix[] = []
    for (const mix of ALL_MIXES.slice(0, 20)) zoo = moveIn(zoo, mix)
    expect(zoo).toEqual(ALL_MIXES.slice(20 - ROOM_IN_ZOO, 20))
    zoo = moveIn(zoo, zoo[2])
    expect(zoo).toHaveLength(ROOM_IN_ZOO)
    expect(new Set(zoo.map(nameOf)).size).toBe(ROOM_IN_ZOO)
  })

  it('reads what was kept, and lets go what makes no sense', () => {
    const mix: Mix = ['elephant', 'butterfly', 'dinosaur']
    expect(zooFrom(JSON.parse(JSON.stringify([mix])))).toEqual([mix])
    expect(zooFrom([mix, ['cat', 'dog', 'cow'], null, 3, ['elephant']])).toEqual([mix])
    for (const odd of [null, 'zoo', { a: 1 }, 7]) expect(zooFrom(odd)).toEqual([])
  })
})
