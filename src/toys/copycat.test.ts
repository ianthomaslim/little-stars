import { describe, expect, it } from 'vitest'
import {
  cleanCopycat,
  COPYCATS,
  inVoice,
  Listener,
  LONGEST_MS,
  loudness,
  mouthOf,
  onlyWords,
  PAUSE_MS,
  VOICES,
} from './copycat'

const RATE = 16000
const STEP = 50
/** A tone with a beginning, so that it can be told from its mirror image. */
const said = (seconds: number, loud = 0.2) =>
  Float32Array.from({ length: RATE * seconds }, (_, i) => {
    const grows = i / (RATE * seconds)
    return Math.sin((2 * Math.PI * 300 * i) / RATE) * loud * (0.2 + 0.8 * grows)
  })
/** What the listener says to these pieces of sound. */
const hear = (listener: Listener, ...parts: [level: number, ms: number][]) =>
  parts.flatMap(([level, ms]) => Array.from({ length: ms / STEP }, () => listener.hear(level, STEP)))

describe('listening', () => {
  it('knows when she begins and when she is done, also with a pause for thinking', () => {
    const got = hear(new Listener(), [0.003, 1000], [0.1, 600], [0.004, 500], [0.12, 700], [0.004, 1500])
    expect(got.filter((one) => one === 'begins')).toHaveLength(1)
    expect(got.filter((one) => one === 'ends')).toHaveLength(1)
    expect(got.indexOf('begins')).toBe(1000 / STEP)
    expect(got.indexOf('ends')).toBe((1000 + 600 + 500 + 700 + PAUSE_MS) / STEP - 1)
  })

  it('hears a soft voice in a quiet room, and her voice in a loud one', () => {
    expect(hear(new Listener(), [0.002, 800], [0.02, 600], [0.002, 1200])).toContain('ends')
    const fan = new Listener()
    hear(fan, [0.012, 4000])
    expect(hear(fan, [0.012, 2000])).not.toContain('begins')
    expect(hear(fan, [0.09, 800], [0.012, 1500])).toContain('ends')
  })

  it('does not answer a knock, and does not listen for ever', () => {
    expect(hear(new Listener(), [0.002, 500], [0.2, 100], [0.002, 1500])).toContain('nothing')
    const got = hear(new Listener(), [0.002, 500], [0.1, LONGEST_MS + 2000])
    expect(got.indexOf('ends')).toBe((500 + LONGEST_MS) / STEP - 1)
  })
})

describe('saying it back', () => {
  const quiet = new Float32Array(RATE)
  const heard = Float32Array.from([...quiet, ...said(1), ...quiet])

  it('takes only her words, loud enough to be heard', () => {
    const words = onlyWords(heard, RATE)
    expect(words.length / RATE).toBeGreaterThan(0.8)
    expect(words.length / RATE).toBeLessThan(1.3)
    expect(Math.max(...words)).toBeGreaterThan(0.7)
    expect(Math.max(...words)).toBeLessThanOrEqual(0.9)
    expect(onlyWords(quiet, RATE)).toHaveLength(0)
  })

  it('has a voice for everybody: high, low, backwards, with an echo, and never too loud', () => {
    const words = onlyWords(heard, RATE)
    const spoken = Object.fromEntries(COPYCATS.map((who) => [who, inVoice(words, RATE, VOICES[who])]))
    expect(spoken.mouse.length).toBeLessThan(spoken.parrot.length)
    expect(spoken.parrot.length).toBeLessThan(words.length)
    expect(spoken.bear.length).toBeGreaterThan(words.length * 1.3)
    expect(spoken.owl.length).toBeGreaterThan(words.length * 1.5)
    for (const all of Object.values(spoken)) {
      expect(all.every(Number.isFinite)).toBe(true)
      expect(Math.max(...all)).toBeLessThanOrEqual(0.86)
      expect(loudness(all)).toBeGreaterThan(0.05)
    }
    // She got louder and louder: backwards it gets softer and softer.
    const half = (all: Float32Array, from: number) => loudness(all.subarray(from, from + (all.length >> 1)))
    expect(half(spoken.parrot, 0)).toBeLessThan(half(spoken.parrot, spoken.parrot.length >> 1))
    expect(half(spoken.bat, 0)).toBeGreaterThan(half(spoken.bat, spoken.bat.length >> 1))
  })

  it('moves the mouth with the words', () => {
    const mouth = mouthOf(onlyWords(heard, RATE), RATE)
    expect(Math.min(...mouth)).toBeGreaterThanOrEqual(0)
    expect(Math.max(...mouth)).toBe(1)
  })
})

it('keeps who it was and the language, and nothing else', () => {
  expect(cleanCopycat({ who: 'bear', tongue: 'zh', said: [1, 2] })).toEqual({ who: 'bear', tongue: 'zh' })
  for (const raw of [null, 7, 'bear', {}, { who: 'lion', tongue: 'fr' }])
    expect(cleanCopycat(raw)).toEqual({ who: 'parrot', tongue: 'en' })
})
