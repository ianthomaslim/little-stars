import { describe, expect, it } from 'vitest'
import contents from '../assets/speech/contents.json'
import { said } from '../said/rounds'
import { clausesOf, piecesFor } from './pieces'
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

// Until the first recordings are there, the device's own voice says it all.
describe.skipIf(packs.length === 0)('the recordings', () => {
  it('have everything the games can say', () => {
    const missing = [...said(2, 900).keys()].filter((text) => !piecesFor(text, (id) => pieces.has(id)))
    expect(missing).toEqual([])
  })

  it('do not have the name of the child in their list', () => {
    expect(JSON.stringify(contents)).not.toContain(PLAYER_NAME)
  })
})
