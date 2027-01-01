import { describe, expect, it } from 'vitest'
import { GAMES } from '../data/games'
import { TIPS } from '../data/tips'
import { NEW_WEIGHT, type Weigh } from '../lib/adapt'
import { itemLabel } from '../lib/practice'
import { seededRng } from '../lib/random'
import {
  addSay,
  atOnce,
  CUSTOMERS,
  isReady,
  LISTED,
  makeMarketRound,
  MARKET_CLIPS,
  MARKET_LEVELS,
  MARKET_SENTENCES,
  MOST_IN_BASKET,
  nextStep,
  worthOf,
  type MarketTask,
} from './market'

const LEVELS = Array.from({ length: MARKET_LEVELS }, (_, i) => i + 1)
const SEEDS = Array.from({ length: 80 }, (_, i) => i + 1)
const allNew: Weigh = () => NEW_WEIGHT
const rounds = (level: number, weigh?: Weigh) => SEEDS.map((seed) => makeMarketRound(level, seededRng(seed), weigh))
const tasks = (level: number, weigh?: Weigh) => rounds(level, weigh).flat()

/** Follows the pointing hand from any basket until it says "give". */
function coached(task: MarketTask, basket: string[]): string[] {
  let now = basket
  for (let i = 0; i < 40; i++) {
    const step = nextStep(task, now)
    if (step === 'give') return now
    now = 'take' in step ? now.filter((_, at) => at !== step.take) : [...now, step.add]
  }
  throw Error('it never ends')
}

describe('Panda Market', () => {
  it('has a level, a tip and a round of five for each step', () => {
    expect(GAMES.market.levels).toHaveLength(MARKET_LEVELS)
    expect(TIPS.market).toHaveLength(MARKET_LEVELS)
    for (const level of LEVELS) for (const round of rounds(level)) expect(round).toHaveLength(CUSTOMERS)
  })

  it('has everything that is wanted on the stall, once, and something else beside it', () => {
    for (const level of LEVELS) {
      for (const { stall, wants, kind } of tasks(level)) {
        const ids = stall.map(({ id }) => id)
        expect(new Set(ids).size).toBe(ids.length)
        for (const id of wants) expect(ids).toContain(id)
        if (kind !== 'pay') expect(new Set(wants).size).toBeLessThan(ids.length)
      }
    }
  })

  it('takes one tap only where one thing is asked for', () => {
    for (const level of LEVELS) for (const task of tasks(level)) if (atOnce(task)) expect(task.wants).toHaveLength(1)
  })

  it('is right with what was asked for, in any order, and with nothing else', () => {
    for (const level of LEVELS) {
      for (const task of tasks(level)) {
        if (task.price) continue
        expect(isReady(task, [...task.wants].reverse())).toBe(true)
        expect(isReady(task, task.wants.slice(1))).toBe(false)
        const other = task.stall.find(({ id }) => !task.wants.includes(id))!
        expect(isReady(task, [...task.wants, other.id])).toBe(false)
        expect(isReady(task, [...task.wants.slice(1), other.id])).toBe(false)
      }
    }
  })

  it('takes the price in any coins that make it', () => {
    for (const task of tasks(9)) {
      const ones = Array.from({ length: task.price! }, () => 'coin1')
      expect(isReady(task, ones)).toBe(true)
      expect(ones.length).toBeLessThanOrEqual(MOST_IN_BASKET)
      expect(isReady(task, [...ones, 'coin1'])).toBe(false)
      if (task.price! >= 5) expect(isReady(task, ['coin5', ...ones.slice(5)])).toBe(true)
    }
    const prices = new Set(tasks(9).map(({ price }) => price))
    expect(prices.size).toBe(10)
  })

  it('shows the way from any basket', () => {
    for (const level of LEVELS) {
      for (const task of tasks(level).slice(0, 60)) {
        for (const start of [[], [task.stall[0].id], task.stall.map(({ id }) => id).slice(0, 6)]) {
          const done = coached(task, start)
          expect(isReady(task, done)).toBe(true)
          expect(done.length).toBeLessThanOrEqual(MOST_IN_BASKET)
        }
      }
    }
  })

  it('counts along in Chinese', () => {
    const three = tasks(3).find(({ wants }) => wants.length === 3)!
    const [a] = three.wants
    expect(
      [1, 2, 3].map(
        (n) =>
          addSay(
            three,
            Array.from({ length: n }, () => a),
          )[0],
      ),
    ).toEqual(['z-yi1', 'z-er4', 'z-san1'])
    const pay = tasks(9).find(({ price }) => price === 7)!
    expect(worthOf(pay, ['coin5', 'coin1'])).toBe(6)
    expect(addSay(pay, ['coin5', 'coin1'])).toEqual(['z-liu4'])
  })

  it('makes her listen to both halves: two of the four have the colour, two are the thing', () => {
    for (const level of [6, 7]) {
      for (const { stall, wants } of tasks(level)) {
        const parts = ({ look }: (typeof stall)[number]) => [look.thing ?? look.emoji, look.tint ?? look.size]
        const mine = parts(stall.find(({ id }) => id === wants[0])!)
        expect(stall).toHaveLength(4)
        for (const at of [0, 1]) expect(stall.filter((ware) => parts(ware)[at] === mine[at])).toHaveLength(2)
      }
    }
  })

  it('always lays out what is not wanted, where something is not wanted', () => {
    for (const { hanzi, stall, wants } of tasks(8)) {
      const no = /^我不要(.+)，我要(.+)。$/.exec(hanzi)!
      const names = stall.map(({ gloss }) => gloss.split(' ')[0])
      expect(names).toContain(no[1])
      expect(stall.find(({ id }) => id === wants[0])!.gloss.startsWith(no[2])).toBe(true)
    }
  })

  it('shows a word before it asks for it, and no more than three in a round', () => {
    for (const level of [1, 2]) {
      for (const round of rounds(level, allNew)) {
        const met = new Set<string>()
        for (const { key, meet } of round) {
          if (meet) met.add(key)
          expect(met).toContain(key)
        }
        expect(met.size).toBeLessThanOrEqual(3)
      }
      expect(tasks(level).every(({ meet }) => !meet)).toBe(true)
    }
  })

  it('writes a list of characters she has met, with one new one at most', () => {
    for (const round of rounds(10, allNew)) {
      const met = new Set<string>()
      for (const { list, meet } of round) {
        if (meet) met.add(meet.hanzi)
        expect(list!.length).toBeGreaterThan(0)
        for (const { hanzi } of list!) expect(met).toContain(hanzi)
      }
    }
    for (const { list, wants, stall } of tasks(10)) {
      expect(list).toHaveLength(3)
      expect(list!.every((one) => LISTED.includes(one))).toBe(true)
      expect(wants).toHaveLength(3)
      expect(stall).toHaveLength(6)
    }
  })

  it('has a name for the grown-ups for everything it follows', () => {
    for (const level of LEVELS) for (const { key } of tasks(level)) expect(itemLabel(key)).not.toBe(key)
  })

  it('writes sentences out as they are said', () => {
    for (const { line, hanzi, pinyin } of MARKET_SENTENCES) {
      const syllables = (line[0] as string).match(/[1-5]/g)!
      expect([...hanzi.replace(/[，。]/g, '')], hanzi).toHaveLength(syllables.length)
      expect(pinyin).toMatch(/^[A-ZĀÁǍÀ].*\.$/)
    }
    const find = (hanzi: string) => MARKET_SENTENCES.find((one) => one.hanzi === hanzi)!
    expect(find('我要两个香蕉。').pinyin).toBe('Wǒ yào liǎng ge xiāngjiāo.')
    expect(find('我不要鱼，我要鸡蛋。').pinyin).toBe('Wǒ bú yào yú, wǒ yào jīdàn.')
    expect(find('我要小草莓。').pinyin).toBe('Wǒ yào xiǎo cǎoméi.')
    expect(find('我不要鱼，我要鸡蛋。').means).toBe('I do not want fish. I would like an egg.')
    expect(find('两块钱。').pinyin).toBe('Liǎng kuài qián.')
  })

  it('needs about a hundred and twenty recordings of its own', () => {
    expect(MARKET_CLIPS.length).toBeGreaterThan(100)
    expect(MARKET_CLIPS.length).toBeLessThan(220)
  })
})
