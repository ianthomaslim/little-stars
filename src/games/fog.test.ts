import { describe, expect, it } from 'vitest'
import { emojiName } from '../data/emoji'
import { clipNames } from '../lib/clips'
import { soundClip } from '../data/sounds'
import { NEW_WEIGHT } from '../lib/adapt'
import { seededRng } from '../lib/random'
import { GLYPHS } from '../tracing/glyphs'
import { FOG_SAYS, HOW, LEVELS, TAUGHT, makeFogRound, visitors, whySay, writeKey } from './fog'

const rounds = (level: number, voice = true, weigh = () => 1) =>
  Array.from({ length: 60 }, (_, seed) => makeFogRound(level, seededRng(seed + 1), voice, weigh))

describe('foggy window', () => {
  it.each(Array.from({ length: LEVELS }, (_, i) => i + 1))('level %i asks for what can be written', (level) => {
    for (const round of rounds(level)) {
      expect(round).toHaveLength(level === LEVELS ? 3 : 5)
      expect(new Set(round.map(({ key }) => key)).size).toBeGreaterThanOrEqual(3)
      for (const task of round) {
        for (const id of task.write) {
          expect(GLYPHS[id], id).toBeDefined()
          expect(HOW[id], id).toBeDefined()
        }
        expect(task.many).toBeGreaterThanOrEqual(0)
        expect(task.many).toBeLessThanOrEqual(9)
        expect(task.say).not.toMatch(/undefined/)
        expect(task.right).not.toMatch(/undefined/)
      }
    }
  })

  it('shows a letter before it asks for it', () => {
    for (let level = 1; level <= 6; level++)
      for (const round of rounds(level, true, () => NEW_WEIGHT)) {
        const met = new Set<string>()
        for (const { kind, write } of round) {
          if (kind === 'meet') met.add(write[0])
          else expect(met.has(write[0])).toBe(true)
        }
      }
  })

  it('teaches every small letter and every number', () => {
    expect([...TAUGHT].sort().join('')).toBe('0123456789abcdefghijklmnopqrstuvwxyz')
  })

  it('goes by pictures when nothing can be heard', () => {
    expect(rounds(7, false).every((round) => round.every(({ kind }) => kind === 'first'))).toBe(true)
    const names = new Set(clipNames())
    for (const round of rounds(7)) for (const { write } of round) expect(names.has(soundClip(write[0]))).toBe(true)
  })

  it('does not give the letter away where she has to find it', () => {
    for (const level of [7, 8, 11])
      for (const round of rounds(level))
        for (const { text, say, write, kind } of round) {
          expect(`${text} ${say}`).not.toMatch(new RegExp(`\\b${write[0].toUpperCase()}\\b(?!\\.)`))
          expect(whySay({ kind }, write[0], { is: 'unclear' })).not.toContain(HOW[write[0]])
        }
  })

  it('asks for the letter the word begins with', () => {
    for (const round of rounds(8))
      for (const { card, write } of round) if (card.is === 'picture') expect(emojiName(card.picture)[0]).toBe(write[0])
  })

  it('says what hers looks like, with words that are on the list', () => {
    for (const id of TAUGHT) {
      for (const verdict of [{ is: 'other', id }, { is: 'turned' }, { is: 'nodot' }, { is: 'unclear' }] as const) {
        const text = whySay({ kind: 'hear' }, id === 'c' ? 'v' : 'c', verdict)
        expect(FOG_SAYS, text).toContain(text)
      }
    }
    expect(whySay({ kind: 'see' }, 'b', { is: 'other', id: 'B' })).toMatch(/big letter/)
    expect(whySay({ kind: 'capital' }, 'B', { is: 'other', id: 'b' })).toMatch(/small letter/)
  })

  it('has somebody at the window in the end, each of them once', () => {
    for (let level = 1; level <= LEVELS; level++)
      for (const round of rounds(level)) {
        const friends = visitors(round, seededRng(2))
        expect(friends.length).toBe(5)
        expect(new Set(friends).size).toBe(5)
      }
  })

  it('has a key for each that comes back', () => {
    expect(writeKey('b')).toBe('write:b')
    expect(makeFogRound(LEVELS, seededRng(1))[0].key).toMatch(/^write:[a-z]{3}$/)
  })
})
