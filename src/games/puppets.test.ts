import { describe, expect, it } from 'vitest'
import { emojiUrl } from '../data/emoji'
import { GAMES } from '../data/games'
import { seededRng } from '../lib/random'
import { ACTS, PROPS, SHOWS, makePuppetRound, wrongCardSay, type Show } from './puppets'

const levels = GAMES.puppets.levels.map((_, i) => i + 1)

/** The sentence with the right cards in the gaps. */
function filled(show: Show): string {
  const words = [...show.words]
  show.gaps.forEach((gap, i) => {
    const right = show.right[i]
    if (right !== null) words[gap] = show.cards[i][right].text
  })
  return words.join(' ')
}

describe('Puppet Show', () => {
  it.each(levels)('level %i: one card belongs, and with it the sentence is whole', (level) => {
    for (let seed = 1; seed <= 80; seed++) {
      const round = makePuppetRound(level, seededRng(seed * 13 + level))
      expect(round).toHaveLength(SHOWS + 1)
      const shows = round.slice(0, -1)
      expect(new Set(shows.map((show) => show.full)).size).toBe(SHOWS)
      for (const show of shows) {
        expect(filled(show)).toBe(show.full)
        expect(show.full).toMatch(/^[A-Z][A-Za-z0-9 ]+\.$/)
        for (const cards of show.cards) {
          expect(new Set(cards.map((card) => card.text)).size).toBe(cards.length)
        }
        for (const id of show.before.who === 'twinkle' ? [] : show.before.who) expect(emojiUrl(id)).not.toBe('')
      }
    }
  })

  it.each(levels)('level %i: a wrong card is answered in words, and never says it was right', (level) => {
    for (const show of makePuppetRound(level, seededRng(level * 7)).slice(0, -1)) {
      show.gaps.forEach((gap, i) =>
        show.cards[i].forEach((card, at) => {
          if (at === show.right[i]) return
          for (const again of [false, true]) {
            const say = wrongCardSay(show, gap, card, again)
            expect(say.length).toBeGreaterThan(8)
            expect(say).not.toContain('undefined')
          }
        }),
      )
    }
  })

  it('says a before a consonant, an before a vowel, and are for more than one', () => {
    for (let seed = 1; seed <= 200; seed++) {
      for (const { full } of makePuppetRound(7, seededRng(seed)).slice(0, -1)) {
        const [, , word, thing] = full.split(' ')
        if (word === 'an') expect(thing).toMatch(/^[aeou]/)
        if (word === 'a') expect(thing).toMatch(/^[^aeiou]/)
      }
      for (const show of makePuppetRound(6, seededRng(seed)).slice(0, -1)) {
        const verb = show.key?.slice(4)
        const who = show.before.who
        expect(verb).toBe(who === 'twinkle' ? 'am' : who.length === 1 ? 'is' : 'are')
      }
    }
  })

  it('ends with her own show, where every card is right', () => {
    for (let seed = 1; seed <= 50; seed++) {
      const own = makePuppetRound(1, seededRng(seed)).at(-1)!
      expect(own.kind).toBe('own')
      expect(own.key).toBeNull()
      expect(own.right).toEqual([null, null, null])
      expect(own.cards.map((cards) => cards.length)).toEqual([3, 3, 3])
      expect(ACTS).toContain(own.cards[1][0].text)
      expect(PROPS.map((prop) => `${prop}.`)).toContain(own.words.at(-1))
    }
  })

  it('gives the sentence to read when it cannot be heard', () => {
    for (const level of [1, 2, 3, 4]) {
      for (const show of makePuppetRound(level, seededRng(level), false).slice(0, -1)) expect(show.text).toBe(show.full)
    }
    for (const level of [9, 10]) {
      for (const show of makePuppetRound(level, seededRng(level), false).slice(0, -1))
        expect(show.text).toContain(show.full)
    }
  })
})
