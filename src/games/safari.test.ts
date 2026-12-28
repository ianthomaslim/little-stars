import { describe, expect, it } from 'vitest'
import { EMOJI_IDS } from '../data/emoji'
import { GAMES } from '../data/games'
import { CLUES, TURNED, clueLabel } from '../data/nature'
import { seededRng } from '../lib/random'
import { PHOTOS, makeSafari, safariLevel } from './safari'

const levels = GAMES.safari.levels.map((_, i) => i + 1)
const every = Object.values(CLUES).flat()

describe('the clues', () => {
  it('have names of their own, and say who they are true for and who not', () => {
    expect(new Set(every.map((clue) => clue.id)).size).toBe(every.length)
    for (const clue of every) {
      const no = clue.no.flatMap(([ids]) => ids)
      expect(clue.yes.length, clue.id).toBeGreaterThan(0)
      expect(new Set([...clue.yes, ...no]).size, `${clue.id}: an animal is in there twice`).toBe(
        clue.yes.length + no.length,
      )
      for (const id of [...clue.yes, ...no]) expect(EMOJI_IDS).toContain(id)
      if (clue.two) expect(clue.yes.length, clue.id).toBeGreaterThan(1)
      expect(clueLabel(clue.id), clue.id).toMatch(/^(Animals|Reading a riddle): .+/)
    }
    for (const clue of TURNED) expect(clue.yes.length, clue.id).toBeGreaterThanOrEqual(4)
  })

  it('with two halves come with animals that fit just one half', () => {
    for (const clue of CLUES.both) expect(clue.no.length, clue.id).toBeGreaterThanOrEqual(2)
  })
})

describe('Animal Safari', () => {
  it.each(levels)('level %i: some animals to find among others that are not the ones', (level) => {
    const { animals, find } = safariLevel(level)
    for (let seed = 1; seed <= 150; seed++) {
      const round = makeSafari(level, seededRng(seed * 17 + level))
      expect(round).toHaveLength(PHOTOS)
      for (const sight of round) {
        expect(sight.animals, sight.key).toHaveLength(animals)
        expect(new Set(sight.animals).size, sight.key).toBe(animals)
        expect(sight.right.length).toBeGreaterThan(0)
        expect(sight.right.length).toBeLessThanOrEqual(find)
        for (const fact of sight.facts) expect(fact).toMatch(/^An? [a-z].*[^.]\.$/)
        for (const at of sight.right) expect(sight.hint).toContain(sight.facts[at])
        // Nobody looks out of a pond where that would be the answer.
        if (['home', 'group', 'not', 'both', 'read'].includes(sight.kind)) expect(sight.ponds).not.toContain(true)
      }
    }
  })

  it('does not read out a riddle that is hers to read, until she asks', () => {
    for (let seed = 1; seed <= 40; seed++) {
      for (const sight of makeSafari(10, seededRng(seed))) {
        expect(sight.say).toBe('Read the riddle. Who is it?')
        expect(sight.riddle).toHaveLength(2)
        expect(sight.hint).toContain(sight.riddle!.join(' '))
      }
    }
  })

  it('asks about five different things where there are five', () => {
    for (const level of [1, 2, 3, 4, 5, 6, 8, 9, 10]) {
      for (let seed = 1; seed <= 40; seed++) {
        const round = makeSafari(level, seededRng(seed))
        expect(new Set(round.map((sight) => sight.key)).size).toBe(PHOTOS)
      }
    }
  })

  it('brings back what is shaky', () => {
    const weigh = (key: string) => (key === 'nature:trunk' ? 4 : 1)
    for (let seed = 1; seed <= 40; seed++) {
      expect(makeSafari(2, seededRng(seed), weigh).map((sight) => sight.key)).toContain('nature:trunk')
    }
  })
})
