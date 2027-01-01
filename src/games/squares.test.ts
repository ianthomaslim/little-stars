import { describe, expect, it } from 'vitest'
import { GAMES } from '../data/games'
import { seededRng, shuffle } from '../lib/random'
import { squaresSays } from '../said/play'
import {
  couldLive,
  easiest,
  guessSay,
  helloSay,
  homeSay,
  lookFor,
  lookSay,
  makeSquaresRound,
  missingSay,
  mustSay,
  nameSay,
  solve,
  startOf,
  tellingLines,
  twinOf,
  twinSay,
  waiting,
  whereSay,
  wholeSay,
  windowSay,
  type Guest,
  type House,
  type Lives,
} from './squares'

const SEEDS = Array.from({ length: 60 }, (_, i) => i * 7919 + 3)
const LEVELS = Array.from({ length: 10 }, (_, i) => i + 1)
const ROUNDS = new Map(LEVELS.map((level) => [level, SEEDS.map((seed) => makeSquaresRound(level, seededRng(seed)))]))
const housesOf = (level: number): House[] => ROUNDS.get(level)!.flat()

// The rules once more, worked out in another way than in the game itself.
const alike = (a: Guest, b: Guest): boolean =>
  a.number !== undefined
    ? a.number === b.number
    : a.friend === b.friend || (a.hat !== undefined && b.hat !== undefined && a.hat === b.hat)
const meet = ({ cols, blocks }: House, v: number, w: number): boolean => {
  const [r1, c1, r2, c2] = [Math.floor(v / cols), v % cols, Math.floor(w / cols), w % cols]
  return r1 === r2 || c1 === c2 || (blocks && r1 >> 1 === r2 >> 1 && c1 >> 1 === c2 >> 1)
}
const fits = (house: House, lives: Lives, window: number, guest: number): boolean =>
  lives.every(
    (there, w) =>
      there === null || w === window || !meet(house, window, w) || !alike(house.guests[guest], house.guests[there]),
  )

/** In how many ways the house can be filled, up to two. */
function ways(house: House, lives: (number | null)[]): number {
  const window = lives.indexOf(null)
  if (window < 0) return 1
  let found = 0
  for (let guest = 0; guest < house.guests.length && found < 2; guest++) {
    if (house.guests[guest].hat && lives.includes(guest)) continue
    if (!fits(house, lives, window, guest)) continue
    found += ways(
      house,
      lives.map((there, w) => (w === window ? guest : there)),
    )
  }
  return found
}

describe('the houses', () => {
  it.each(LEVELS)('level %i: nobody lives twice in a line, and there is exactly one way to fill it', (level) => {
    for (const house of housesOf(level)) {
      expect(house.home).toHaveLength(house.cols * house.rows)
      const wrong = house.home.filter((guest, window) => !fits(house, house.home, window, guest))
      expect(wrong).toEqual([])
      expect(ways(house, [...startOf(house)])).toBe(1)
    }
  })

  it.each(LEVELS)('level %i: whatever she does first, there is always a window that can be told', (level) => {
    for (const [i, house] of housesOf(level).entries()) {
      const rng = seededRng(i)
      const lives = [...startOf(house)]
      let guesses = 0
      while (lives.includes(null)) {
        // Any window of those that can be told by now, and not the easiest.
        const open = shuffle(
          rng,
          house.free.filter((w) => lives[w] === null),
        )
        const window = open.find((w) => lookFor(house, lives, w))
        expect(window).toBeDefined()
        expect(easiest(house, lives)).not.toBeNull()
        expect(couldLive(house, lives, window!)).toEqual([house.home[window!]])
        for (const w of open) {
          expect(couldLive(house, lives, w)).toContain(house.home[w])
          for (const guest of waiting(house, lives)) {
            // Whoever does not belong there has a twin to say so, or else it cannot be known yet.
            if (guest === house.home[w] || twinOf(house, lives, w, guest)) continue
            guesses++
            expect(couldLive(house, lives, w).length).toBeGreaterThan(1)
          }
        }
        lives[window!] = house.home[window!]
      }
      expect(lives).toEqual(house.home)
      if (level <= 2 || level === 4 || level === 10) expect(guesses).toBe(0)
    }
  })

  it.each(LEVELS)('level %i: no two houses of a street are alike', (level) => {
    for (const street of ROUNDS.get(level)!) {
      const friends = street.map((house) =>
        house.guests
          .map((g) => g.friend)
          .sort()
          .join(),
      )
      if (level !== 7) expect(new Set(friends).size).toBe(street.length)
      const empty = street.map((house) => house.free.join())
      if (level > 1) expect(new Set(empty).size).toBe(street.length)
      else for (let i = 1; i < empty.length; i++) expect(empty[i]).not.toBe(empty[i - 1])
    }
  })
})

describe('the levels', () => {
  const needed = (house: House) => solve(house)!.map(({ look }) => look.length)
  const first = (house: House) => house.free.map((w) => tellingLines(house, startOf(house), w).map((line) => line.way))

  it('are as many as the list of games says', () => {
    expect(GAMES.squares.levels).toHaveLength(LEVELS.length)
  })

  it('begin with one row, then three by three, four by four and six by six', () => {
    const sizes = LEVELS.map((level) => [...new Set(housesOf(level).map(({ cols, rows }) => `${cols}x${rows}`))].join())
    expect(sizes).toEqual(['3x1,4x1', '3x3', '3x3', '4x4', '4x4', '4x4', '4x4', '3x3', '4x4', '6x6'])
  })

  it('leave more and more windows empty', () => {
    const counts = LEVELS.map((level) => [...new Set(housesOf(level).map((house) => house.free.length))].sort().join())
    expect(counts).toEqual(['1', '2', '4,5', '4', '6', '5,6', '5,6,7', '3,4,5', '6,7,8', '4,5,6'])
    for (const level of LEVELS)
      for (const street of ROUNDS.get(level)!) {
        const free = street.filter((house) => level !== 3 || house.key !== 'squares:column').map((h) => h.free.length)
        expect([...free].sort((a, b) => a - b)).toEqual(free)
      }
  })

  it('ask for one look at a time, until two are needed together', () => {
    for (const level of LEVELS)
      for (const house of housesOf(level)) {
        const two = needed(house).filter((lines) => lines > 1).length
        if (level === 9) expect(two).toBeGreaterThanOrEqual(2)
        else expect(two).toBe(0)
      }
  })

  it('let her see all of it at once at first, and later one thing after another', () => {
    for (const level of [1, 2, 4, 10])
      for (const house of housesOf(level)) expect(first(house).every((lines) => lines.length > 0)).toBe(true)
    for (const house of housesOf(5)) expect(first(house).some((lines) => lines.length === 0)).toBe(true)
  })

  it('make her look up and down as well as along', () => {
    for (const level of [2, 3, 4, 5])
      for (const street of ROUNDS.get(level)!) {
        const columns = street.filter((house) => house.key === 'squares:column')
        expect(columns.length).toBeGreaterThanOrEqual(2)
        for (const house of columns) expect(first(house).flat()).not.toContain('row')
      }
  })

  it('need the third rule where there are colours', () => {
    for (const level of [6, 7])
      for (const house of housesOf(level))
        expect(first(house).filter((lines) => lines.join() === 'block').length).toBeGreaterThanOrEqual(2)
  })
})

describe('the words', () => {
  const sentences = (text: string) => text.match(/[^.!?]+[.!?]/g) ?? []

  it.each(LEVELS)('level %i: all that comes up is there for the voice', (level) => {
    const there = new Set(squaresSays(level))
    const missed = new Set<string>()
    const hear = (text: string) => there.has(text) || missed.add(text)
    for (const house of housesOf(level)) {
      const lives = [...startOf(house)]
      hear(wholeSay(house))
      hear(house.say)
      hear(windowSay(house))
      for (const { say } of house.rules) hear(say)
      for (const guest of house.guests) for (const say of [whereSay, nameSay, helloSay, mustSay]) hear(say(guest))
      hear(homeSay(house, house.guests[house.home[0]]))
      for (const step of solve(house)!) {
        for (const w of house.free.filter((one) => lives[one] === null)) {
          const could = couldLive(house, lives, w)
          for (const guest of waiting(house, lives)) {
            if (guest === house.home[w]) continue
            const twin = twinOf(house, lives, w, guest)
            hear(twin ? twinSay(house.guests[guest], twin) : guessSay(could.map((one) => house.guests[one])))
          }
          const look = lookFor(house, lives, w)
          if (look) hear(lookSay(house.guests[house.home[w]], look))
          if (look) hear(missingSay(house.guests[house.home[w]], look))
        }
        lives[step.window] = house.home[step.window]
      }
    }
    expect([...missed]).toEqual([])
  })

  it('are short sentences, and not too many of them', () => {
    const all = new Set(LEVELS.flatMap(squaresSays))
    const long = [...all].flatMap(sentences).filter((one) => one.trim().split(' ').length > 12)
    expect(long).toEqual([])
    expect([...all].filter((text) => /undefined|NaN|  |\ba [aeio]/.test(text))).toEqual([])
    expect(new Set([...all].flatMap(sentences).map((one) => one.trim())).size).toBeLessThan(450)
  })
})
