// A copy of the progress, there and back again.
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { STICKERS } from '../data/stickers'

const stored = new Map<string, string>()
vi.stubGlobal('localStorage', {
  getItem: (key: string) => stored.get(key) ?? null,
  setItem: (key: string, value: string) => void stored.set(key, value),
  removeItem: (key: string) => void stored.delete(key),
})
const { asides, bringBack, changeBack, fileNameFor, inWords, readCopy, setAside, writeCopy } = await import('./backup')
const {
  COPY_AFTER,
  FIRST_COPY_AFTER,
  copyDue,
  defaultSave,
  finishRound,
  getState,
  normalise,
  recordItem,
  resetProgress,
  roundsAtRisk,
  roundsPlayed,
  setSetting,
  setState,
} = await import('./store')

const NOON = new Date(2026, 11, 28, 12, 0).getTime()
const good = { asked: 6, firstTry: 6, stars: 6, outcome: 'up' } as const
const play = (rounds: number) => {
  for (let i = 0; i < rounds; i++) finishRound('numbers', good, () => 0)
}
const read = (text: string, app?: string) => {
  const copy = readCopy(text, app)
  if (typeof copy === 'string') throw new Error(copy)
  return copy
}

beforeEach(() => {
  stored.clear()
  setState(defaultSave)
})

describe('a copy of the progress', () => {
  it('brings back everything that was in it', () => {
    play(5)
    recordItem('n:7', true)
    setSetting('breakMins', 15)
    setState((s) => ({
      ...s,
      profile: { name: 'Mia', birthday: '03-09' },
      guides: { count: 2 },
      tracing: { ...s.tracing, upper: 6, traced: { A: 3 } },
      scenes: { farm: [{ id: s.stickers[0], x: 0.4, y: 0.75, size: 3, flip: true }] },
    }))
    const was = getState()
    const text = writeCopy(was, NOON)
    setState(defaultSave)
    bringBack(read(text), NOON + 1000)
    expect(getState()).toEqual({ ...was, copied: { at: NOON, rounds: 5 } })
    // And it is there after the app has been closed.
    expect(normalise(JSON.parse(stored.get('little-stars/v1')!))).toEqual(getState())
  })

  it('says what it is to whoever opens the file', () => {
    play(1)
    const [first, second] = writeCopy(getState(), NOON).split('\n')
    expect(first).toBe('Little Stars: progress on 28 December 2026 (1 round, 6 stars, 1 sticker).')
    expect(second).toContain('bring the progress back')
    expect(fileNameFor(NOON)).toBe('little-stars-2026-12-28.txt')
    expect(fileNameFor(new Date(2027, 0, 3).getTime())).toBe('little-stars-2027-01-03.txt')
  })

  it('still reads one whose line ends were changed on the way', () => {
    play(3)
    const text = '\uFEFF' + writeCopy(getState(), NOON).replaceAll('\n', '\r\n') + '\r\n'
    expect(read(text).save.stars).toBe(18)
  })

  it('leaves the voice of this device as it is, and the name and birthday if the copy has none', () => {
    play(2)
    setSetting('voiceName', 'Kate')
    const text = writeCopy(getState(), NOON)
    setState(() => ({ ...defaultSave(), profile: { name: 'Mia', birthday: '03-09' } }))
    setSetting('voiceName', 'Daniel')
    setSetting('voice', false)
    bringBack(read(text), NOON)
    expect(getState().settings.voiceName).toBe('Daniel')
    expect(getState().settings.voice).toBe(false)
    expect(getState().profile).toEqual({ name: 'Mia', birthday: '03-09' })
  })

  it('knows a file that is not a copy, one that is damaged and one from a later version', () => {
    play(2)
    const text = writeCopy(getState(), NOON)
    expect(readCopy('')).toBe('other')
    expect(readCopy('{"some":"thing else"}')).toBe('other')
    expect(readCopy(text.slice(0, text.length - 40))).toBe('damaged')
    expect(readCopy('little-stars-progress')).toBe('damaged')
    expect(readCopy('{"little-stars-progress":1,"app":"1.0.0","at":5,"save":null}')).toBe('damaged')
    expect(readCopy(text, '1.9.1')).toBe('newer')
    expect(readCopy(text, '0.99.0')).toBe('newer')
    expect(typeof readCopy(text, '1.100.0')).toBe('object')
    expect(typeof readCopy(text, '2.0.0')).toBe('object')
  })

  it('takes from a file only what makes sense', () => {
    const save = {
      v: 2,
      profile: { name: 5, birthday: '31-02' },
      settings: { breakMins: 'often', lang: 'en-AU', allOpen: 'yes' },
      games: { numbers: { level: 99, rounds: '7', wins: null, asked: 6, firstTry: -1 } },
      guides: { count: 1, pop: 'x' },
      stickers: ['dog', 'dragonfruit', 'dog', 7],
      stars: 'many',
      tracing: { upper: {}, traced: { A: 'x', B: 2 } },
    }
    const read = readCopy(JSON.stringify({ 'little-stars-progress': 1, app: '1.0.0', at: NOON, save }))
    if (typeof read === 'string') throw new Error(read)
    const start = defaultSave()
    expect(read.save.profile).toEqual({ name: '', birthday: '' })
    expect(read.save.settings).toEqual({ ...start.settings, lang: 'en-AU' })
    expect(read.save.games.numbers).toMatchObject({ rounds: 0, wins: 0, asked: 6, firstTry: 0 })
    expect(read.save.guides).toEqual({ count: 1 })
    expect(read.save.stickers).toEqual(['dog'])
    expect(read.save.stars).toBe(0)
    expect(read.save.tracing).toEqual({ ...start.tracing, traced: { B: 2 } })
  })
})

describe('what was there before', () => {
  it('can be had back after a copy was used, and the copy after that', () => {
    play(4)
    const text = writeCopy(getState(), NOON)
    play(3)
    bringBack(read(text), NOON + 1)
    expect(roundsPlayed(getState())).toBe(4)
    expect(asides().map((one) => roundsPlayed(one.save))).toEqual([7])
    changeBack(asides()[0], NOON + 2)
    expect(roundsPlayed(getState())).toBe(7)
    changeBack(asides()[0], NOON + 3)
    expect(roundsPlayed(getState())).toBe(4)
  })

  it('is not lost when the wrong copy is chosen twice', () => {
    const wrong = [1, 2].map((rounds) => {
      setState(defaultSave)
      play(rounds)
      return writeCopy(getState(), NOON)
    })
    setState(defaultSave)
    play(9)
    wrong.forEach((text, i) => bringBack(read(text), NOON + i))
    const mine = asides().find((one) => roundsPlayed(one.save) === 9)!
    changeBack(mine, NOON + 5)
    expect(roundsPlayed(getState())).toBe(9)
  })

  it('can be had back after the progress was cleared', () => {
    play(3)
    setAside(NOON)
    resetProgress()
    expect(getState().stars).toBe(0)
    changeBack(asides()[0], NOON + 1)
    expect(getState().stars).toBe(18)
    // Nothing had been played in between, so there is nothing to keep of that.
    expect(asides()).toEqual([])
  })

  it('holds three at most, and nothing without progress', () => {
    setAside(NOON)
    expect(asides()).toEqual([])
    for (let i = 1; i <= 5; i++) {
      play(1)
      setAside(NOON + i)
    }
    expect(asides().map((one) => roundsPlayed(one.save))).toEqual([5, 4, 3])
    stored.set('little-stars/before', '{"at":')
    expect(asides()).toEqual([])
  })
})

describe('when to save the next copy', () => {
  it('is after some play the first time, and then after a good deal more', () => {
    expect(copyDue(getState())).toBe(false)
    play(FIRST_COPY_AFTER - 1)
    expect(copyDue(getState())).toBe(false)
    play(1)
    expect(copyDue(getState())).toBe(true)
    setState((s) => ({ ...s, copied: { at: NOON, rounds: roundsPlayed(s) } }))
    expect(copyDue(getState())).toBe(false)
    play(COPY_AFTER)
    expect(roundsAtRisk(getState())).toBe(COPY_AFTER)
    expect(copyDue(getState())).toBe(true)
  })

  it('does not ask at once after a copy was brought back', () => {
    play(FIRST_COPY_AFTER + 10)
    const text = writeCopy(getState(), NOON)
    setState(defaultSave)
    bringBack(read(text), NOON)
    expect(roundsAtRisk(getState())).toBe(0)
    expect(copyDue(getState())).toBe(false)
  })

  it('counts in words that read well', () => {
    expect(inWords(defaultSave())).toBe('0 rounds, 0 stars, 0 stickers')
    expect(inWords({ ...defaultSave(), stars: 1, stickers: [STICKERS[0]] })).toBe('0 rounds, 1 star, 1 sticker')
  })
})
