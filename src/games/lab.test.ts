import { describe, expect, it } from 'vitest'
import { emojiUrl } from '../data/emoji'
import { about, ALIKE, MIXES, NO_GOOD_IDS, SHADOW_IDS, THING_IDS, type ThingId } from '../data/lab'
import { DRAWN } from '../lab/drawings'
import { seededRng } from '../lib/random'
import { labSays } from '../said/play'
import {
  keyOf,
  labLevel,
  makeLabRound,
  mixed,
  mixFact,
  PLACES,
  saidOf,
  TASKS,
  type GlassesTask,
  type Task,
  type Thing,
  type TryTask,
} from './lab'

const levels = Array.from({ length: 10 }, (_, i) => i + 1)
const SEEDS = Array.from({ length: 80 }, (_, i) => i + 1)
const rounds = (level: number) => SEEDS.map((seed) => makeLabRound(level, seededRng(seed * 17 + level)))
const everyTask = levels.flatMap((level) => rounds(level).flat())
const ofKind = <K extends Task['kind']>(kind: K) =>
  everyTask.filter((task): task is Extract<Task, { kind: K }> => task.kind === kind)

const wordsOf = (task: Task): string[] => [task.text, ...saidOf(task)]

/** What a thing looks like and is made of, written down here once more, apart from the game. */
const COLOUR: Partial<Record<ThingId, string>> = { brick: 'red', stone: 'grey', spoon: 'grey', key: 'gold' }
const colourOf = ({ id, coat }: Thing) => coat ?? COLOUR[id]
const OF_METAL: ThingId[] = ['silverball', 'can', 'key', 'spoon', 'horseshoe']
const FOOD: ThingId[] = ['icecream', 'icelolly', 'chocolate', 'butter', 'apple', 'bread', 'banana', 'orange']
const isBig = (id: ThingId) => (about(id).size ?? 1) > 1.2
const isSmall = (id: ThingId) => (about(id).size ?? 1) < 1

/** Answers a question with nothing but the data: which of the things is it true for? */
function answersOf(task: TryTask): number[] {
  const { text, things } = task
  const does = (test: 'float' | 'iron' | 'roll' | 'melt' | 'freeze' | 'loud', { id }: Thing) => about(id)[test]![0]
  const colour = text.match(/ (red|yellow|blue|green)\?$/)?.[1]
  const true_ = (thing: Thing): boolean => {
    if (/^Which one floats, and is /.test(text)) return does('float', thing) && colourOf(thing) === colour
    if (/^Which one floats, but is not /.test(text)) return does('float', thing) && colourOf(thing) !== colour
    switch (text) {
      case 'Which one will float?':
        return does('float', thing)
      case 'Which one will sink?':
        return !does('float', thing)
      case 'Which one will the magnet pick up?':
        return does('iron', thing)
      case 'Which one will the magnet not pick up?':
        return !does('iron', thing)
      case 'Which one will roll down?':
        return does('roll', thing)
      case 'Which one will not roll?':
        return !does('roll', thing)
      case 'Which one will melt?':
        return does('melt', thing)
      case 'Which one will not melt?':
        return !does('melt', thing)
      case 'Which one will turn into ice?':
        return does('freeze', thing)
      case 'Which one makes a loud bang?':
        return does('loud', thing)
      case 'Which one will not wake the mouse?':
        return !does('loud', thing)
      case 'Which one is big, and floats?':
        return does('float', thing) && isBig(thing.id)
      case 'Which one is small, and sinks?':
        return !does('float', thing) && isSmall(thing.id)
      case 'Which one rolls, and is made of metal?':
        return does('roll', thing) && OF_METAL.includes(thing.id)
      case 'Which one melts, and is food?':
        return does('melt', thing) && FOOD.includes(thing.id)
      default:
        throw new Error(`a question this test does not know: ${text}`)
    }
  }
  return things.flatMap((thing, i) => (true_(thing) ? [i] : []))
}

describe('Little Lab', () => {
  it.each(levels)('level %i: six experiments, all of them different', (level) => {
    for (const round of rounds(level)) {
      expect(round).toHaveLength(TASKS)
      expect(new Set(round.map((task) => JSON.stringify(task))).size).toBe(TASKS)
      const keys = labLevel(level).map(keyOf)
      for (const task of round) expect(keys).toContain(task.key)
      // It opens with the simplest idea of the level, and the same idea never comes twice running.
      expect(round[0].key).toBe(keys[0])
      round.forEach((task, i) => i > 0 && expect(task.key).not.toBe(round[i - 1].key))
    }
  })

  it('has one right answer to every question, and it is the right one', () => {
    for (const task of ofKind('try')) {
      expect(answersOf(task), `${task.text} ${JSON.stringify(task.things)}`).toEqual([task.right])
      expect(new Set(task.things.map(({ id }) => id)).size).toBe(task.things.length)
      expect(new Set(task.facts).size).toBe(task.facts.length)
    }
  })

  it('shows what really happens to each thing', () => {
    const tested = { tank: 'float', magnet: 'iron', ramp: 'roll', sun: 'melt', snow: 'freeze', mouse: 'loud' } as const
    for (const { set, things, does, facts } of ofKind('try'))
      things.forEach(({ id }, i) => {
        expect(does[i], `${id} ${set}`).toBe(about(id)[tested[set]]![0])
        expect(facts[i].toLowerCase()).toContain(about(id).name)
      })
  })

  it('does not use the same answer twice in a round', () => {
    for (const level of [1, 2, 3, 4, 6, 9])
      for (const round of rounds(level)) {
        const answers = round.flatMap((task) =>
          task.kind === 'try' ? [task.things[task.right].id] : task.kind === 'guess' ? [task.thing.id] : [],
        )
        expect(new Set(answers).size).toBe(answers.length)
      }
  })

  it('leaves half of a double question for each of the wrong ones', () => {
    for (const round of rounds(10))
      for (const task of round) {
        if (task.kind !== 'try') throw new Error('level 10 is all about trying')
        expect(task.things).toHaveLength(4)
        // Two do what is asked for in the first half, and two do not: that alone is no answer.
        expect(task.does.filter(Boolean)).toHaveLength(2)
      }
  })

  it('has nothing in the tank or at the magnet that anybody could argue about', () => {
    for (const id of ['paperclip', 'pencil', 'crayon', 'scarf', 'bucket', 'balloon'] as const)
      expect(about(id).float, id).toBeUndefined()
    for (const id of ['coin', 'key', 'ring', 'spoon', 'can', 'stone', 'rock', 'pan', 'silverball', 'anchor'] as const)
      expect(about(id).iron, id).toBeUndefined()
  })

  it('has a picture of everything, and uses everything it knows', () => {
    for (const id of THING_IDS) {
      const { picture } = about(id)
      if (picture) expect(emojiUrl(picture), id).not.toBe('')
      else expect(DRAWN[id], id).toBeDefined()
    }
    const used = new Set(ofKind('try').flatMap(({ things }) => things.map(({ id }) => id)))
    ofKind('guess').forEach(({ thing }) => used.add(thing.id))
    expect(THING_IDS.filter((id) => !used.has(id))).toEqual([])
    const shadows = new Set(ofKind('shadow').flatMap(({ animals }) => animals))
    expect(SHADOW_IDS.filter((id) => !shadows.has(id))).toEqual([])
    const gifts = new Set(ofKind('need').flatMap((task) => task.gifts))
    expect(NO_GOOD_IDS.filter((id) => !gifts.has(id))).toEqual([])
  })

  it('knows whether one thing by itself floats', () => {
    for (const { thing, floats, say } of ofKind('guess')) {
      expect(floats).toBe(about(thing.id).float![0])
      expect(floats ? isBig(thing.id) : isSmall(thing.id)).toBe(true)
      expect(say).toMatch(/Here is an? \w/)
    }
  })

  it('lets the car from the higher ramp, or without a carpet, go farther', () => {
    for (const { lanes, right } of ofKind('race')) {
      const [winner, loser] = [lanes[right], lanes[1 - right]]
      expect(winner.goes).toBeGreaterThan(loser.goes + 1)
      expect(winner.ramp > loser.ramp || (winner.ramp === loser.ramp && loser.carpet)).toBe(true)
      expect(winner.carpet).toBe(false)
      expect(new Set([winner.car, loser.car]).size).toBe(2)
      expect([winner.car, loser.car].sort()).not.toEqual(['green', 'red'])
      for (const { goes } of lanes) expect(goes).toBeGreaterThanOrEqual(2)
      for (const { goes } of lanes) expect(goes).toBeLessThanOrEqual(9)
    }
  })

  it('mixes paints as paints do', () => {
    expect(mixed('yellow', 'red')).toBe('orange')
    expect(mixed('yellow', 'blue')).toBe('green')
    expect(mixed('blue', 'red')).toBe('purple')
    expect(mixed('red', 'black')).toBeNull()
    for (const [a, b] of MIXES) expect(mixFact(b, a)).toBe(mixFact(a, b))
    for (const { pour, choices, right } of ofKind('mix')) {
      expect(mixed(...pour)).toBe(choices[right])
      expect(new Set(choices).size).toBe(3)
    }
  })

  it('has one pair of glasses for the colour that is wanted, and a name for what any other pair makes', () => {
    for (const { glasses, wanted } of ofKind('make')) {
      const pairs = glasses.flatMap((a, i) => glasses.slice(i + 1).map((b) => mixed(a, b)))
      expect(pairs).not.toContain(null)
      expect(pairs.filter((made) => made === wanted)).toHaveLength(1)
    }
  })

  it('has one animal that makes the shadow, and later on others that come close', () => {
    for (const round of rounds(7))
      round.forEach((task, at) => {
        if (task.kind !== 'shadow') return
        expect(new Set(task.animals).size).toBe(3)
        expect(task.facts.filter((fact) => / fits\. /.test(fact))).toHaveLength(1)
        expect(task.facts[task.right]).toContain(' fits.')
        const answer = task.animals[task.right]
        const near = task.animals.filter((id) => ALIKE.some((all) => all.includes(id) && all.includes(answer)))
        if (at < 3) expect(near.filter((id) => id !== answer)).toEqual([])
        else if (ALIKE.some((all) => all.includes(answer))) expect(near).toHaveLength(3)
      })
  })

  it('asks once which way the shadow goes, and leaves more room for looking and for trying it herself', () => {
    const each = (kind: Task['kind']) =>
      rounds(7)
        .flat()
        .filter((task) => task.kind === kind).length / SEEDS.length
    expect(each('torch')).toBeLessThan(2.4)
    expect(each('shadow')).toBeGreaterThan(1.7)
    expect(each('fit')).toBeGreaterThan(1.7)
  })

  it('has somewhere to move the torch to', () => {
    for (const { from, to, hint } of ofKind('fit')) {
      expect(from).not.toBe(to)
      expect(Math.max(from, to)).toBeLessThan(PLACES)
      expect(Math.min(from, to)).toBeGreaterThanOrEqual(0)
      expect(hint).toContain(to > from ? 'bigger' : 'smaller')
    }
    for (const { closer, fact } of ofKind('torch')) expect(fact).toContain(closer ? 'bigger' : 'smaller')
  })

  it('gives one plant all it needs, and asks for just what is missing', () => {
    for (const { pots, right } of ofKind('pots'))
      expect(pots.flatMap(({ water, light }, i) => (water && light ? [i] : []))).toEqual([right])
    for (const { lacks, gifts, right, facts } of ofKind('need')) {
      expect(gifts[right]).toBe(lacks)
      expect(new Set(gifts).size).toBe(3)
      expect(new Set(facts).size).toBe(3)
    }
  })

  it('rings highest with the least water, and lowest with the most', () => {
    for (const { water, want, right } of ofKind('glasses')) {
      expect(new Set(water).size).toBe(water.length)
      expect(water[right]).toBe(want === 'highest' ? Math.min(...water) : Math.max(...water))
    }
  })

  it('gets harder on the way through a level', () => {
    const at = <K extends Task['kind']>(level: number, kind: K, places: number[]) =>
      rounds(level).flatMap((round) =>
        places.map((i) => round[i]).filter((task): task is Extract<Task, { kind: K }> => task.kind === kind),
      )
    expect(new Set(at(3, 'try', [0, 1, 2]).map(({ things }) => things.length))).toEqual(new Set([3]))
    expect(new Set(at(3, 'try', [3, 4, 5]).map(({ things }) => things.length))).toEqual(new Set([4]))
    expect(new Set(at(8, 'pots', [0, 1, 2]).map(({ pots }) => pots.length))).toEqual(new Set([2]))
    expect(new Set(at(8, 'pots', [3, 4, 5]).map(({ pots }) => pots.length))).toEqual(new Set([3]))
    const glasses = (places: number[]): GlassesTask[] => at(9, 'glasses', places)
    expect(glasses([0, 1, 2]).every(({ water, listen }) => water.length === 3 && listen)).toBe(true)
    expect(glasses([3, 4, 5]).every(({ water, listen }) => water.length === 4 && !listen)).toBe(true)
    expect(at(5, 'make', [0, 1, 2])).toEqual([])
    expect(at(5, 'make', [3, 4, 5]).length).toBeGreaterThan(0)
  })

  it('has all it can say on the list for the voice, whatever the round', () => {
    for (const level of levels) {
      const known = new Set(labSays(level))
      for (const text of rounds(level).flat().flatMap(saidOf)) expect(known.has(text), text).toBe(true)
    }
    expect(new Set(levels.flatMap(labSays)).size).toBe(539)
  })

  it('speaks in short, whole sentences', () => {
    for (const text of new Set(everyTask.flatMap(wordsOf))) {
      expect(text).toMatch(/^[A-Z].*[.!?]$/)
      expect(text).not.toMatch(/undefined|null|NaN| {2}|\ba [aeiou]|\ban [^aeiou]/)
      // Many of one thing: "The scissors sink", and nothing else in the lab is a plural.
      expect(text).not.toMatch(/(scissors|socks) (sinks|floats|rolls|melts|lands|makes|does|is)\b/)
      for (const sentence of text.split(/(?<=[.!?]) /)) expect(sentence.split(' ').length, sentence).toBeLessThan(13)
    }
  })
})
