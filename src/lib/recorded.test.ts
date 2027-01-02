import { describe, expect, it } from 'vitest'
import contents from '../assets/speech/contents.json'
import { said } from '../said/rounds'
import { clausesOf, piecesFor } from './pieces'
import { evenedBy, latest, letGo, withoutName } from './recorded'
import { PLAYER_NAME } from './store'

const packs = contents.packs as { file: string; pieces: [string, number][] }[]
const pieces = new Set(packs.flatMap((pack) => pack.pieces.map(([id]) => id.replaceAll('{name}', PLAYER_NAME))))

describe('finding a sentence among the recordings', () => {
  it('takes a sentence apart at its commas and full stops', () => {
    expect(clausesOf('Yes! Three red apples, please.').map(({ words, end }) => [words.join(' '), end])).toEqual([
      ['Yes', 'f'],
      ['Three red apples', 'c'],
      ['please', 'f'],
    ])
  })

  it('says a time as it is read out', () => {
    const words = (text: string) => clausesOf(text).map((clause) => clause.words.join(' '))
    expect(words('Music is at 8:25. Set the clock to 8:05.')).toEqual(['Music is at 8 25', 'Set the clock to 8 oh 5'])
    expect(words("That says 12:00. Let's see: 3, 4.")).toEqual(["That says 12 o'clock", "Let's see", '3', '4'])
  })

  it('says it whole if it can, and otherwise in as few pieces as there are', () => {
    const have = (...ids: string[]) => {
      const all = new Set(ids)
      return (id: string) => all.has(id)
    }
    const ids = (text: string, has: (id: string) => boolean) => piecesFor(text, has)?.map((step) => step.id)
    const all = ['The cookie|o', 'costs|o', 'The cookie costs|o', '8|f', 'The cookie costs 8|f']
    expect(ids('The cookie costs eight.', have(...all))).toEqual(['The cookie costs 8|f'])
    expect(ids('The cookie costs eight.', have(...all.slice(0, 4)))).toEqual(['The cookie costs|o', '8|f'])
    expect(ids('The cookie costs nine.', have(...all))).toBeUndefined()
  })
})

describe('a name that was not recorded', () => {
  it('is left out, with the comma before it', () => {
    expect(withoutName('Hello, Mia! Well done, Mia.', 'Mia')).toBe('Hello! Well done.')
    expect(withoutName('Hello Mia!', 'Mia')).toBe('Hello!')
    expect(withoutName('Hello J. (Jo)!', 'J. (Jo)')).toBe('Hello!')
  })

  it('is not cut out of the middle of another word', () => {
    expect(withoutName('See you on Sunday, Sun!', 'Sun')).toBe('See you on Sunday!')
    expect(withoutName('An Anna', 'An')).toBe('An Anna')
    expect(withoutName('It is Bée, Bé.', 'Bé')).toBe('It is Bée.')
  })
})

describe('what is kept ready', () => {
  it('is what was used last', () => {
    const kept = new Map([1, 2, 3, 4].map((n) => [n, `${n}`]))
    expect(latest(kept, 1)).toBe('1')
    expect(latest(kept, 9)).toBeUndefined()
    letGo(kept, 2)
    expect([...kept.keys()]).toEqual([4, 1])
  })
})

describe('a word that is said on its own', () => {
  /** A tone of a fifth of a second, with quiet around it. */
  const word = (peak: number) =>
    Float32Array.from({ length: 24000 }, (_, i) => (i > 6000 && i < 18000 ? peak * Math.sin(i / 20) : 0))

  it('is made as loud as a sentence', () => {
    const [soft, usual] = [0.09, 0.2].map((peak) => peak * evenedBy(word(peak)))
    expect(evenedBy(word(0.09))).toBeGreaterThan(2)
    expect(usual).toBeCloseTo(0.2, 1)
    expect(soft / usual).toBeGreaterThan(0.85)
  })

  it('never cracks, and nothing is made of silence', () => {
    const click = word(0.05)
    click[12000] = 0.9
    expect(evenedBy(click) * 0.9).toBeLessThan(0.951)
    expect(evenedBy(new Float32Array(4800))).toBe(1)
    expect(evenedBy(new Float32Array(10))).toBe(1)
  })
})

// Until the first recordings are there, the device's own voice says it all.
describe.skipIf(packs.length === 0)('the recordings', () => {
  it('have everything the games can say', () => {
    const missing = [...said(2, 900).keys()].filter((text) => !piecesFor(text, (id) => pieces.has(id)))
    expect(missing).toEqual([])
    // Two rounds of every level of every game: that takes a while on a slow computer.
  }, 120_000)

  it('do not have the name of the child in their list', () => {
    expect(JSON.stringify(contents)).not.toContain(PLAYER_NAME)
  })
})
