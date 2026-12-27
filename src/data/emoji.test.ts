import { describe, expect, it } from 'vitest'
import { makeRound } from '../games'
import { evenly } from '../lib/adapt'
import { seededRng } from '../lib/random'
import { EMOJI_IDS, emojiName, emojiPlural, isOrAre, oneOf, thisIs, withArticle } from './emoji'
import { MAX_LEVEL, QUIZ_GAME_IDS } from './games'

describe('how pictures are spoken of', () => {
  it('uses "a" and "an" by sound', () => {
    expect(withArticle('dog')).toBe('a dog')
    expect(withArticle('elephant')).toBe('an elephant')
    expect(withArticle('umbrella')).toBe('an umbrella')
    expect(withArticle('unicorn')).toBe('a unicorn')
    expect(withArticle('orange heart')).toBe('an orange heart')
  })

  it('leaves the article out for things in the plural and for stuff', () => {
    expect(oneOf('sock')).toBe('socks')
    expect(thisIs('sock')).toBe('These are socks')
    expect(thisIs('milk')).toBe('This is milk')
    expect(thisIs('sheep')).toBe('This is a sheep')
    expect(isOrAre('grapes')).toBe('are')
    expect(isOrAre('bus')).toBe('is')
  })

  it('knows every name that is already a plural', () => {
    // These end in s, or are the same in the plural, and are still one thing.
    const single = [
      'bus',
      'octopus',
      'cactus',
      'dress',
      'princess',
      'sheep',
      'deer',
      'fish',
      'jellyfish',
      'dice',
      'magnifier',
    ]
    for (const id of EMOJI_IDS) {
      const plural = emojiName(id).endsWith('s') || emojiName(id) === emojiPlural(id)
      if (plural && !single.includes(id)) expect(oneOf(id), id).toBe(emojiName(id))
    }
  })

  it('never says "a socks", "an unicorn" or "a orange" in a question', () => {
    // Not "ice", which would also catch "an ice cream".
    const plurals = EMOJI_IDS.filter((id) => id !== 'ice' && oneOf(id) === emojiName(id)).map(emojiName)
    const wrong = new RegExp(
      `\\b(an? (${plurals.join('|')})|an uni\\w+|a 8\\b|a (?!is\\b|and\\b)[aeio]\\w+|an [b-df-hj-np-tv-z]\\w*|the (${EMOJI_IDS.filter(
        (id) => isOrAre(id) === 'are',
      )
        .map(emojiName)
        .join('|')}) is)\\b`,
      'i',
    )
    expect('This one is a socks.').toMatch(wrong)
    expect('That is a orange heart.').toMatch(wrong)
    const lines = new Set<string | undefined>()
    for (const game of QUIZ_GAME_IDS) {
      for (let level = 1; level <= MAX_LEVEL[game]; level++) {
        for (let seed = 1; seed <= 40; seed++) {
          for (const q of makeRound(game, level, { rng: seededRng(seed), voice: true, weight: evenly })) {
            for (const line of [q.text, q.say, q.hint, q.coach?.reveal, q.correctSay]) lines.add(line)
            for (const choice of q.choices) lines.add(choice.wrongSay)
          }
        }
      }
    }
    expect(lines.size).toBeGreaterThan(3000)
    expect([...lines].filter((line) => line && wrong.test(line))).toEqual([])
  })
})
