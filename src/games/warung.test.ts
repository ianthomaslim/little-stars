import { describe, expect, it } from 'vitest'
import { ID_CLIPS } from '../data/bahasa'
import {
  aboutGood,
  clipOf,
  countSay,
  COUNTED,
  GOOD_IDS,
  goodClip,
  GROWN,
  inBahasa,
  inEnglish,
  isCoin,
  MONEY,
  NOTES,
  WARUNG_CLIPS,
  written,
  type Money,
} from '../data/warung'
import { itemLabel } from '../lib/practice'
import { seededRng } from '../lib/random'
import {
  countable,
  fewestNotes,
  HELPS,
  KINDS,
  LEVELS,
  makeWarungRound,
  nextMove,
  payCheck,
  payments,
  PAYS,
  saidOf,
  spokenIn,
  WARUNG_SAYS,
  whyNot,
  worth,
  type WarungTask,
} from './warung'

const rounds = (level: number, many = 60): WarungTask[][] =>
  Array.from({ length: many }, (_, seed) => makeWarungRound(level, seededRng(seed * 31 + level)))
const all = (level: number) => rounds(level).flat()
const every = Array.from({ length: LEVELS }, (_, i) => i + 1)
const levelOf = (kind: (typeof KINDS)[number]) => KINDS.indexOf(kind) + 1
const priceOf = (task: WarungTask) => task.wares[0].price

describe('the money', () => {
  it('is written and said the Indonesian way', () => {
    expect([500, 1000, 2500, 20000].map(written)).toEqual(['500', '1.000', '2.500', '20.000'])
    expect([500, 1000, 1500, 4000, 11000, 12000, 20000].map(inBahasa)).toEqual([
      'lima ratus',
      'seribu',
      'seribu lima ratus',
      'empat ribu',
      'sebelas ribu',
      'dua belas ribu',
      'dua puluh ribu',
    ])
    expect([500, 1000, 3500, 12000].map(inEnglish)).toEqual([
      'five hundred',
      'one thousand',
      'three thousand five hundred',
      'twelve thousand',
    ])
  })

  it('is given out in as few notes as can be', () => {
    expect(fewestNotes(8000)).toEqual(['n5000', 'n2000', 'n1000'])
    expect(fewestNotes(4000)).toEqual(['n2000', 'n2000'])
  })

  it('can be counted for every way to pay', () => {
    const purse: Money[] = ['n5000', 'n2000', 'n2000', 'n1000']
    expect(payments(purse, 7000)).toEqual([['n5000', 'n2000']])
    expect(payments(purse, 5000).map((one) => one.join())).toEqual(['n5000', 'n2000,n2000,n1000'])
  })
})

describe('the warung', () => {
  it('has five jobs at every level, for five different guests, and no two alike', () => {
    for (const level of every)
      for (const round of rounds(level)) {
        expect(round).toHaveLength(5)
        expect(new Set(round.map(({ guest }) => guest)).size).toBe(5)
        expect(new Set(round.map(({ kind }) => kind))).toEqual(new Set([KINDS[level - 1]]))
        const same = round.map(({ kind, due, wares, choices, answer }) =>
          JSON.stringify([kind, due, wares, choices, answer]),
        )
        expect(new Set(same).size).toBe(5)
      }
  })

  it('lets her help in the shop in some of the rounds, and buy in the others', () => {
    expect(HELPS.length).toBeGreaterThanOrEqual(4)
    expect(KINDS.length - HELPS.length).toBeGreaterThanOrEqual(5)
  })

  it('sells things at a price they can have, and coffee only to the big ones', () => {
    for (const level of every)
      for (const { wares, guest, kind } of all(level)) {
        expect(new Set(wares.map(({ good }) => good)).size).toBe(wares.length)
        for (const { good, price } of wares) {
          expect(aboutGood(good).prices).toContain(price)
          if (kind !== 'list' && aboutGood(good).grown) expect(GROWN).toContain(guest)
        }
      }
  })

  it('has one right answer where there is something to choose', () => {
    for (const { choices, answer, asks } of all(levelOf('find'))) {
      expect(new Set(choices).size).toBe(3)
      expect(asks[0].text).toBe(`Mana yang ${inBahasa(choices[answer])}?`)
    }
    for (const { wares, answer, say } of all(levelOf('compare'))) {
      const prices = wares.map(({ price }) => price)
      const sorted = [...prices].sort((a, b) => a - b)
      expect(new Set(prices).size).toBe(prices.length)
      expect(prices[answer]).toBe(/more|most/.test(say) ? sorted.at(-1) : sorted[0])
      expect(prices).toHaveLength(/est|most/.test(say) ? 3 : 2)
    }
    for (const { wares, choices, answer } of all(levelOf('both'))) {
      const sum = wares[0].price + wares[1].price
      expect(choices).toHaveLength(3)
      expect(new Set(choices).size).toBe(3)
      expect(choices[answer]).toBe(sum)
      expect(sum).toBeLessThanOrEqual(10000)
    }
    for (const task of all(levelOf('enough'))) {
      expect(task.answer).toBe(task.paid >= priceOf(task) ? 0 : 1)
      expect(worth(task.purse)).toBe(task.paid)
      expect(task.right.endsWith(task.answer === 0 ? 'That is enough.' : 'That is not enough.')).toBe(true)
    }
  })

  it('says yes about as often as no', () => {
    const yes = all(levelOf('enough')).filter(({ answer }) => answer === 0).length
    expect(yes / all(levelOf('enough')).length).toBeCloseTo(0.5, 1)
  })

  it('can always be paid from the purse, and never with all of it', () => {
    for (const kind of PAYS)
      for (const { due, purse } of all(levelOf(kind))) {
        const found = payments(purse, due)
        expect(found.length, `${due} of ${purse}`).toBeGreaterThan(0)
        expect(Math.min(...found.map((one) => one.length))).toBeLessThanOrEqual(4)
        expect(worth(purse)).toBeGreaterThan(due)
        expect(purse.length).toBeLessThanOrEqual(7)
        expect([...purse].sort((a, b) => MONEY[b] - MONEY[a])).toEqual(purse)
      }
  })

  it('pays with one note, then with two, then in more than one way, then with coins', () => {
    for (const { due, purse } of all(levelOf('one'))) expect(purse.filter((one) => MONEY[one] === due)).toHaveLength(1)
    for (const { due, purse } of all(levelOf('two'))) {
      expect(payments(purse, due)).toHaveLength(1)
      expect(payments(purse, due)[0]).toHaveLength(2)
    }
    for (const { due, purse } of all(levelOf('purse'))) {
      expect(payments(purse, due).length).toBeGreaterThan(1)
      expect(purse.some((one) => MONEY[one] === due)).toBe(false)
      expect(due).toBeLessThanOrEqual(10000)
    }
    for (const { due, purse } of all(levelOf('coins'))) {
      expect(payments(purse, due).every((one) => one.some(isCoin))).toBe(true)
      expect(purse.some((one) => MONEY[one] === due)).toBe(false)
    }
  })

  it('gives back what is left of the money that was paid', () => {
    for (const task of all(levelOf('change'))) {
      expect([5000, 10000]).toContain(task.paid)
      expect(priceOf(task) + task.due).toBe(task.paid)
    }
  })

  it('has a list whose things are on the stall, and a price for all of it', () => {
    for (const { list, wares, due } of all(levelOf('list'))) {
      expect([2, 3]).toContain(list.length)
      expect(wares).toHaveLength(6)
      const listed = wares.filter(({ good }) => list.includes(good))
      expect(listed).toHaveLength(list.length)
      expect(listed.reduce((sum, { price }) => sum + price, 0)).toBe(due)
      expect(due).toBeLessThanOrEqual(12000)
    }
  })
})

describe('doing it together', () => {
  /** Follows the hand from a counter with this on it, and returns how many steps it took. */
  function follow(purse: readonly Money[], due: number, from: number[]): number {
    let placed = from
    for (let step = 0; step < 20; step++) {
      const move = nextMove(purse, placed, due)
      if (move === 'ring') {
        expect(worth(placed.map((i) => purse[i]))).toBe(due)
        return step
      }
      if ('put' in move) {
        expect(placed).not.toContain(move.put)
        placed = [...placed, move.put]
      } else {
        expect(placed).toContain(move.take)
        placed = placed.filter((i) => i !== move.take)
      }
    }
    throw new Error('it never ends')
  }

  it('leads to the right money from whatever lies there, and keeps what can stay', () => {
    for (const kind of PAYS)
      for (const [i, { due, purse }] of all(levelOf(kind)).entries()) {
        const rng = seededRng(i)
        expect(follow(purse, due, [])).toBeLessThanOrEqual(4)
        follow(
          purse,
          due,
          purse.map((_, at) => at).filter(() => rng() < 0.5),
        )
      }
    expect(nextMove(['n5000', 'n2000', 'n2000', 'n1000'], [1], 5000)).toEqual({ put: 2 })
  })

  it('says how much is missing, or too much', () => {
    expect(payCheck(3000, 3000).ok).toBe(true)
    expect(payCheck(3000, 2000)).toMatchObject({ says: { text: 'Masih kurang seribu.' }, tells: 'One thousand more.' })
    expect(payCheck(3000, 5000).says.text).toBe('Wah, kelebihan dua ribu.')
    expect(payCheck(20000, 1000)).toMatchObject({ says: { text: 'Masih kurang.' }, tells: 'It is not enough yet.' })
  })
})

describe('what is said', () => {
  const english = new Set([...WARUNG_SAYS, ...every.flatMap((level) => rounds(level, 200).flat().flatMap(saidOf))])
  const clips = new Set([...ID_CLIPS, ...WARUNG_CLIPS.map(({ clip }) => clip)])

  it('is not too much to record', () => {
    expect(english.size).toBeLessThanOrEqual(250)
    expect(WARUNG_CLIPS.length).toBeLessThanOrEqual(160)
    expect(new Set(WARUNG_CLIPS.map(({ clip }) => clip)).size).toBe(WARUNG_CLIPS.length)
  })

  it('is short, and written in words', () => {
    for (const text of english) {
      expect(text).toMatch(/^[A-Z][A-Za-z ,.!?']*[.!?]$/)
      for (const part of text.split(/(?<=[.!?]) /)) expect(part.split(' ').length, text).toBeLessThanOrEqual(12)
    }
    for (const { text } of WARUNG_CLIPS) expect(text).toMatch(/^[A-Za-z ,.!?]+$/)
  })

  it('has a recording in Bahasa for everything that can happen', () => {
    for (const level of every)
      for (const task of all(level))
        for (const { text } of spokenIn(task)) expect(clips.has(clipOf(text)), text).toBe(true)
    for (const good of GOOD_IDS) expect(clips.has(goodClip(good))).toBe(true)
    for (const amount of COUNTED) expect(clips.has(clipOf(countSay(amount).text))).toBe(true)
  })

  it('counts aloud whatever is laid on the counter on the way to the price', () => {
    for (const kind of PAYS)
      for (const { due, purse } of all(levelOf(kind)))
        for (const way of payments(purse, due))
          way.forEach((_, i) => expect(countable(worth(way.slice(0, i + 1)))).toBe(true))
  })

  it('never gives the answer away when something else was chosen', () => {
    for (const kind of ['find', 'compare', 'both'] as const)
      for (const task of all(levelOf(kind))) {
        const many = Math.max(task.choices.length, kind === 'compare' ? task.wares.length : 0)
        for (let at = 0; at < many; at++) if (at !== task.answer) expect(whyNot(task, at).tells).not.toBe(task.right)
      }
  })

  it('knows all the notes by name', () => {
    expect(NOTES.map((n) => inBahasa(n))).toEqual(['seribu', 'dua ribu', 'lima ribu', 'sepuluh ribu', 'dua puluh ribu'])
  })

  it('compares two things before it compares three', () => {
    for (const round of rounds(levelOf('compare'))) {
      const many = round.map(({ wares }) => wares.length)
      expect(many).toEqual([...many].sort())
      expect(new Set(many)).toEqual(new Set([2, 3]))
    }
  })

  it('has words for a parent for every kind of task', () => {
    expect(itemLabel('warung:change-10-7')).toBe('Rupiah: change from 10.000 for 7.000')
    for (const level of every)
      for (const { key } of all(level)) expect(itemLabel(key)).toMatch(/^(Rupiah|Shopping list)(?!.*(undefined|NaN))/)
  })
})
