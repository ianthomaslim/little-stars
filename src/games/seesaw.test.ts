import { describe, expect, it } from 'vitest'
import { EMOJI_IDS } from '../data/emoji'
import { GAMES } from '../data/games'
import { evenly } from '../lib/adapt'
import { seededRng } from '../lib/random'
import {
  GENERAL,
  GROUND,
  LEVELS,
  SLIDE,
  castOf,
  hasSettled,
  heftOf,
  isLevel,
  leanFor,
  makesRoom,
  makeSeesawRound,
  notThatPresent,
  presentHeft,
  showSay,
  slideOn,
  swingOn,
  weighedSay,
  whySay,
  wordsOf,
  type Balance,
  type Duel,
  type Moving,
  type SeesawTask,
  type Three,
  type Weighing,
} from './seesaw'

const SEEDS = Array.from({ length: 60 }, (_, i) => i + 1)
const roundsOf = (level: number) => SEEDS.map((seed) => makeSeesawRound(level, seededRng(seed), evenly))
const tasksOf = (level: number) => roundsOf(level).flat()
const levels = Array.from({ length: LEVELS }, (_, i) => i + 1)
const sum = (numbers: number[]) => numbers.reduce((a, b) => a + b, 0)
const missing = (task: Balance) => sum(task.right.map((at) => heftOf(task.shelf[at])))

describe('how the plank swings', () => {
  it('is level when both sides are the same, and tips further for more', () => {
    expect(leanFor(5, 5)).toBe(0)
    const leans = [1, 2, 3, 4, 5, 6, 7, 8].map((more) => leanFor(3, 3 + more))
    // One block has to be seen: a good 4 degrees.
    expect(leans[0]).toBeGreaterThan(4)
    for (let i = 1; i < leans.length; i++) expect(leans[i]).toBeGreaterThan(leans[i - 1])
    expect(leans[6]).toBeLessThan(GROUND)
    expect(leans[7]).toBeGreaterThan(GROUND)
    expect(leanFor(9, 2)).toBe(-leanFor(2, 9))
  })

  const run = (goal: number, from: Moving = { at: 0, speed: 0 }) => {
    const plank = { ...from }
    const track: number[] = []
    let hits = 0
    while (track.length < 1200 && !(track.length > 5 && hasSettled(plank, goal))) {
      if (swingOn(plank, goal, 1 / 120) > 5) hits++
      track.push(plank.at)
    }
    return { plank, track, hits, seconds: track.length / 120 }
  }

  it('overshoots a little, swings back and settles within some seconds', () => {
    for (const goal of [leanFor(4, 5), leanFor(4, 7), leanFor(9, 4)]) {
      const { plank, track, seconds } = run(goal)
      expect(plank.at).toBeCloseTo(goal, 0)
      expect(seconds).toBeLessThan(3)
      expect(seconds).toBeGreaterThan(0.8)
      const furthest = Math.max(...track.map((at) => at * Math.sign(goal)))
      expect(furthest).toBeGreaterThan(Math.abs(goal) * 1.15)
      expect(furthest).toBeLessThan(Math.abs(goal) * 1.6)
    }
  })

  it('comes down on the ground, bounces and stays there', () => {
    const { plank, track, hits, seconds } = run(leanFor(1, 30))
    expect(plank.at).toBeCloseTo(GROUND, 0)
    expect(hits).toBeGreaterThanOrEqual(2)
    expect(hits).toBeLessThan(8)
    expect(seconds).toBeLessThan(3)
    expect(Math.max(...track)).toBeLessThanOrEqual(GROUND)
  })

  it('lets the chick slide to the lower side, and back to the middle when it is level', () => {
    const chick = { at: 0, speed: 0 }
    const slide = (lean: number, seconds: number) => {
      for (let t = 0; t < seconds; t += 1 / 120) slideOn(chick, lean, 1 / 120)
    }
    slide(8, 2)
    expect(chick.at).toBeGreaterThan(SLIDE * 0.8)
    expect(chick.at).toBeLessThanOrEqual(SLIDE)
    slide(-12, 3)
    expect(chick.at).toBeLessThan(-SLIDE * 0.8)
    slide(0, 3)
    expect(Math.abs(chick.at)).toBeLessThan(0.5)
  })
})

describe.each(levels)('level %i', (level) => {
  it('has five jobs, no two of them alike', () => {
    for (const round of roundsOf(level)) {
      expect(round).toHaveLength(5)
      const alike = round.map((task) => {
        if (task.kind === 'duel') return task.pair.map((one) => one.id).join()
        if (task.kind === 'blocks') return task.who.id
        if (task.kind === 'three') return Object.values(task.inside).join()
        return JSON.stringify(task.on)
      })
      expect(new Set(alike).size).toBe(5)
    }
  })

  it('says it all in short and whole sentences', () => {
    for (const words of tasksOf(level).flatMap((task) => [...wordsOf(task), task.text])) {
      expect(words).not.toMatch(/undefined|null|NaN|\s\s|\b1 blocks\b|\b1 more blocks\b|\b(\d\d|[02-9]) block\b/)
      expect(words).toMatch(/^[A-Z0-9]/)
      for (const sentence of words.split(/(?:[.!?]) /)) expect(sentence.split(' ').length).toBeLessThanOrEqual(12)
    }
  })
})

describe('heavier and lighter', () => {
  const duels = (level: number) => tasksOf(level) as Duel[]

  it('has the right one down when it asks for the heavier, and up for the lighter', () => {
    for (const task of [1, 2, 3].flatMap(duels)) {
      const asked = /lighter/.test(task.question) ? 'lighter' : 'heavier'
      const [me, other] = task.right === 0 ? task.pair : [task.pair[1], task.pair[0]]
      if (asked === 'heavier') expect(me.heft).toBeGreaterThan(other.heft)
      else expect(me.heft).toBeLessThan(other.heft)
      expect(EMOJI_IDS).toContain(me.id)
      expect(task.key).toContain(task.guess ? 'guess' : task.key === 'mass:size' ? 'size' : asked)
    }
  })

  it('asks only for the heavier at first, with one that weighs at least twice as much', () => {
    for (const task of duels(1)) {
      expect(task.question).toBe('Who is heavier?')
      const [less, more] = task.pair.map((one) => one.heft).sort((a, b) => a - b)
      expect(more).toBeGreaterThanOrEqual(less * 2)
    }
  })

  it('has every animal once in a round', () => {
    for (const round of [...roundsOf(1), ...roundsOf(2)]) {
      const animals = (round as Duel[]).filter((task) => task.key !== 'mass:size').flatMap((task) => task.pair)
      expect(new Set(animals.map((one) => one.id)).size).toBe(animals.length)
    }
  })

  it('changes the word, the side, and has big things that are light', () => {
    for (const round of roundsOf(2) as Duel[][]) {
      expect(new Set(round.map((task) => task.key))).toEqual(new Set(['mass:heavier', 'mass:lighter', 'mass:size']))
      for (const task of round.filter((one) => one.key === 'mass:size')) {
        const [small, big] = [...task.pair].sort((a, b) => a.size - b.size)
        expect(big.size).toBeGreaterThan(small.size * 1.5)
        expect(small.heft).toBeGreaterThan(big.heft)
      }
    }
    for (const level of [1, 2, 3]) {
      const left = duels(level).filter((task) => task.right === 0).length / duels(level).length
      expect(left).toBeGreaterThan(0.35)
      expect(left).toBeLessThan(0.65)
    }
  })

  it('does not tell by the size of the pictures when she has to guess', () => {
    for (const task of duels(3)) {
      expect(task.guess).toBe(true)
      expect(task.pair[0].size).toBe(task.pair[1].size)
      expect(task.say).toContain('or the')
    }
    // Half of the time the heavier one is named last.
    const last = duels(3).filter((task) => task.pair[1].heft > task.pair[0].heft).length / duels(3).length
    expect(last).toBeGreaterThan(0.35)
    expect(last).toBeLessThan(0.65)
  })
})

describe('weighing with blocks', () => {
  it('has up to nine blocks, more from one to the next, and one right number out of three', () => {
    for (const round of roundsOf(4) as Weighing[][]) {
      const hefts = round.map((task) => task.who.heft)
      expect(hefts).toEqual([...hefts].sort((a, b) => a - b))
      for (const task of round) {
        expect(task.who.heft).toBeGreaterThanOrEqual(2)
        expect(task.who.heft).toBeLessThanOrEqual(9)
        expect(new Set(task.choices).size).toBe(3)
        expect(task.choices.filter((n) => n === task.who.heft)).toHaveLength(1)
        expect(Math.min(...task.choices)).toBeGreaterThanOrEqual(1)
      }
    }
  })
})

describe('both sides the same', () => {
  const balances = [5, 6, 7, 9, 10].flatMap((level) => (tasksOf(level) as Balance[]).map((task) => ({ level, task })))

  it('has one way to make it level, on a shelf of four that are all different', () => {
    for (const { task } of balances) {
      expect(new Set(task.shelf.map(heftOf)).size).toBe(4)
      const places = task.shelf.map((_, at) => at)
      const tries =
        task.right.length === 1
          ? places.map((a) => [a])
          : places.flatMap((a) => places.filter((b) => b > a).map((b) => [a, b]))
      expect(tries.filter((chosen) => isLevel(task, chosen))).toEqual([task.right])
      // One alone never does it when two are asked for.
      if (task.right.length === 2) expect(places.some((at) => isLevel(task, [at]))).toBe(false)
    }
  })

  it('starts with the right side too light, by what is missing', () => {
    for (const { task } of balances) {
      const [left, right] = task.on.map((side) => sum(side.map(heftOf)))
      expect(left - right).toBe(missing(task))
    }
  })

  it('stays in small numbers', () => {
    for (const { level, task } of balances) {
      const left = sum(task.on[0].map(heftOf))
      expect(left).toBeLessThanOrEqual(10)
      expect(left).toBeGreaterThanOrEqual(level === 9 ? 3 : 4)
      if (level === 5) expect(Math.max(...task.shelf.map(heftOf))).toBeLessThanOrEqual(5)
      if (level === 9) expect(missing(task)).toBeLessThanOrEqual(5)
    }
  })

  it('writes the same on the board as lies on the seesaw', () => {
    for (const { task } of balances) {
      if (!task.sum) continue
      const filled = [...task.sum]
      for (const at of task.right) filled[filled.indexOf(null)] = heftOf(task.shelf[at])
      const [left, right] = filled
        .join('')
        .split('=')
        .map((part) => sum(part.split('+').map(Number)))
      expect(left).toBe(right)
      expect(left).toBe(sum(task.on[0].map(heftOf)))
    }
  })

  it('has other numbers on the right than on the left at the end', () => {
    for (const task of tasksOf(10) as Balance[]) {
      const left = task.on[0].map(heftOf)
      expect(left).toHaveLength(2)
      expect(left).not.toContain(heftOf(task.on[1][0]))
      expect(left).not.toContain(missing(task))
    }
  })

  it('says too heavy or too light, as the seesaw does', () => {
    const six = (tasksOf(6) as Balance[]).find(
      (task) => missing(task) === 3 && task.shelf.some((one) => heftOf(one) > 3),
    )!
    const heavy = six.shelf.findIndex((one) => heftOf(one) > 3)
    expect(whySay(six, [heavy])).toMatch(/^\d and \d make \d+\. Too heavy!$/)
    for (const { task } of balances) {
      if (task.right.length > 1) continue
      for (const at of task.shelf.keys()) {
        if (task.right.includes(at)) continue
        const more = heftOf(task.shelf[at]) > missing(task)
        expect(whySay(task, [at])).toMatch(more ? /Too heavy!$|^Too many/ : /Too light!$|^Not enough/)
      }
    }
  })
})

describe('showing the way', () => {
  it('names the one that the hand is on, also when it is the second of two', () => {
    for (const level of [5, 6, 7, 9, 10]) {
      for (const task of tasksOf(level) as Balance[]) {
        for (const at of task.right) {
          expect(showSay(task, at)).toMatch(new RegExp(`Tap (the bag with )?${heftOf(task.shelf[at])}\\.$`))
          expect(wordsOf(task)).toContain(showSay(task, at))
        }
      }
    }
  })
})

describe('putting another weight on when there is no more room', () => {
  const task = tasksOf(7)[0] as Balance
  const [a, b] = task.right
  const [c, d] = task.shelf.map((_, at) => at).filter((at) => !task.right.includes(at))

  it('gives back the one that does not belong, whenever it was put on', () => {
    expect(makesRoom(task, [c, a])).toBe(c)
    expect(makesRoom(task, [a, c])).toBe(c)
    expect(makesRoom(task, [c, d])).toBe(d)
  })

  it('gives back the last one when all of them belong', () => {
    expect(makesRoom(task, [a, b])).toBe(b)
    const one = tasksOf(6)[0] as Balance
    expect(makesRoom(one, one.right)).toBe(one.right[0])
  })
})

describe('three presents', () => {
  const threes = tasksOf(8) as Three[]

  it('shows enough to know the order', () => {
    for (const task of threes) {
      const [heavy, middle, light] = task.order
      const pairs = task.weighings.map((pair) => [...pair].sort().join())
      expect(pairs.sort()).toEqual([[heavy, middle].sort().join(), [middle, light].sort().join()].sort())
      expect(presentHeft(task, heavy)).toBeGreaterThan(presentHeft(task, middle))
      expect(presentHeft(task, middle)).toBeGreaterThan(presentHeft(task, light))
      expect(task.right).toBe({ 'mass:heaviest': heavy, 'mass:middle': middle, 'mass:lightest': light }[task.key])
      expect([...task.row].sort()).toEqual([...task.order].sort())
    }
  })

  it('explains a wrong one with the picture that shows it', () => {
    for (const task of threes) {
      for (const wrap of task.order.filter((one) => one !== task.right)) {
        const { weighing, why } = notThatPresent(task, wrap)
        expect(task.weighings[weighing]).toContain(wrap)
        expect(why).toContain(wrap)
        if (task.key === 'mass:middle') expect(why).toMatch(/is the (heaviest|lightest)\.$/)
        else expect(why).toBe(weighedSay(task, ...task.weighings[weighing]))
      }
    }
  })

  it('has somebody heavier in the heavier present', () => {
    const riders = [1, 2].flatMap((level) => tasksOf(level) as Duel[]).flatMap((task) => task.pair)
    for (const task of threes) {
      const hefts = task.order.map((wrap) => riders.find((one) => one.id === task.inside[wrap])!.heft)
      expect(hefts).toEqual([...hefts].sort((a, b) => b - a))
    }
  })
})

describe('the whole game', () => {
  it('has as many levels as it says', () => {
    expect(GAMES.seesaw.levels).toHaveLength(LEVELS)
  })

  it('ends with six different animals on the seesaw', () => {
    for (const level of levels) {
      for (const seed of SEEDS) {
        const rng = seededRng(seed)
        const cast = castOf(makeSeesawRound(level, rng, evenly), rng)
        expect(new Set(cast.map((one) => one.id)).size).toBe(6)
      }
    }
  })

  it('gets by with few enough sentences to record them all', () => {
    const all = new Set<string>(GENERAL)
    const add = (tasks: SeesawTask[]) => tasks.flatMap(wordsOf).forEach((words) => all.add(words))
    for (const level of levels)
      for (let seed = 1; seed <= 200; seed++) add(makeSeesawRound(level, seededRng(seed), evenly))
    const sentences = new Set([...all].flatMap((words) => words.match(/[^.!?]+[.!?]?/g)!.map((one) => one.trim())))
    expect(sentences.size).toBeLessThanOrEqual(700)
  })
})
