/**
 * Hungry Bins: the sea has left things on the beach, and each bin eats only one kind of them. What is it made of? That
 * is the question behind all of it: paper, plastic, glass or metal, or something to eat. She feeds the bins, reads what
 * is written on them, finds what gave one of them a tummy ache, and sees what an old jar can still become.
 */
import {
  BIN_IDS,
  BINS,
  inBin,
  MADE,
  MADE_IDS,
  NATURE,
  NATURE_IDS,
  RUBBISH,
  RUBBISH_IDS,
  isRubbish,
  type BinId,
  type MadeId,
  type RubbishId,
  type ThingId,
} from '../data/rubbish'
import { chooseRound, evenly, type Weigh } from '../lib/adapt'
import { pick, sample, shuffle, type Rng } from '../lib/random'

export const BINS_TASKS = 5
export const BINS_LEVELS = 10
export const BINS_KINDS = ['two', 'three', 'hard', 'find', 'leave', 'words', 'ache', 'made', 'riddle', 'all'] as const
export type Kind = (typeof BINS_KINDS)[number]

export type Eater = BinId | 'sack'

export type BinsTask = {
  kind: Kind
  key: string
  guide: string
  text: string
  /** When it is done together. */
  show: string
  done: string
  /** Who stands on the beach and is hungry, from left to right. A sack takes everything. */
  bins: readonly Eater[]
  /** Only the word is on them, without a picture. */
  plain: boolean
  /**
   * The sea brings them one by one, and each has to go into a bin (`brought`), or they all lie there and some of them
   * have to be tapped (`right`).
   */
  things: readonly ThingId[]
  brought: boolean
  right: readonly number[]
  /** What is said when it was the wrong bin, or the wrong thing: one for each thing. */
  why: readonly string[]
  made?: MadeId
}

// ------------------------------------------------------------------ what is said

export const BINS_SAYS = {
  who: 'Who eats this?',
  more: 'There is more!',
  yuck: 'Yuck!',
  tap: 'Tap the bin that eats it.',
  burp: 'Oh! Excuse me.',
} as const
export const BINS_THANKS = 'The beach is clean. Now the little turtles can run to the sea!'

const made = (bin: BinId): string => (bin === 'food' ? 'something to eat' : `made of ${bin}`)
const big = (text: string): string => text[0].toUpperCase() + text.slice(1)
/** "The key is made of metal." Skins and bones are not food any more, but they go there. */
export const whatIs = (id: RubbishId): string => {
  const { bin, the } = RUBBISH[id]
  return bin === 'food' ? `${big(the)} goes in the food bin.` : `${big(the)} is made of ${bin}.`
}
export const nameOf = (id: ThingId): string => (isRubbish(id) ? `${RUBBISH[id].name}.` : NATURE[id])

// ------------------------------------------------------------------ level by level

type Maker = (rng: Rng, weigh: Weigh) => BinsTask[]
const five = <T>(rng: Rng, pool: readonly T[], weigh: Weigh, key: (one: T) => string) =>
  chooseRound(rng, pool, (one) => weigh(key(one)), BINS_TASKS, { again: true })

const FULL = ['Yum, yum! Everything is in the right bin.', 'Nothing is left on the beach. Yum!'] as const

/** So many things come, one after the other, and one of them at least for the bin that the task is about. */
const feed =
  (kind: 'two' | 'three' | 'hard' | 'words' | 'all', bins: readonly BinId[], many: number): Maker =>
  (rng, weigh) => {
    const plain = kind === 'words' || kind === 'all'
    const listed = `${bins.slice(0, -1).join(', ')} or ${bins.at(-1)}`
    return five(rng, bins, weigh, (bin) => `bins:${kind}-${bin}`).map((bin) => {
      const one = pick(rng, inBin(bin))
      const rest = sample(
        rng,
        bins.flatMap(inBin).filter((id) => id !== one),
        many - 1,
      )
      // All for the same bin would be no question at all.
      const others = rest.some((id) => RUBBISH[id].bin !== bin)
        ? rest
        : [
            ...rest.slice(1),
            pick(
              rng,
              inBin(
                pick(
                  rng,
                  bins.filter((other) => other !== bin),
                ),
              ),
            ),
          ]
      const things = shuffle(rng, [one, ...others])
      return {
        kind,
        key: `bins:${kind}-${bin}`,
        guide: `bins-${kind}`,
        text: plain ? 'Read what is on the bins. Who eats this?' : `Who eats this: ${listed}?`,
        show: BINS_SAYS.tap,
        done: pick(rng, FULL),
        bins,
        plain,
        things,
        brought: true,
        right: [],
        why: things.map(whatIs),
      }
    })
  }

const find: Maker = (rng, weigh) =>
  five(rng, BIN_IDS, weigh, (bin) => `bins:find-${bin}`).map((bin) => {
    const mine = sample(rng, inBin(bin), 3)
    const others = sample(
      rng,
      RUBBISH_IDS.filter((id) => RUBBISH[id].bin !== bin),
      4,
    )
    const things = shuffle(rng, [...mine, ...others])
    return {
      kind: 'find',
      key: `bins:find-${bin}`,
      guide: 'bins-find',
      text: bin === 'food' ? 'I am hungry! Find all the food.' : `I am hungry! Find everything made of ${bin}.`,
      show: bin === 'food' ? 'This is food. Tap it.' : `This is made of ${bin}. Tap it.`,
      done: bin === 'food' ? 'I have eaten all the food. Yum!' : `I have eaten all the ${bin}. Yum!`,
      bins: [bin],
      plain: false,
      things,
      brought: false,
      right: things.flatMap((id, i) => (mine.includes(id) ? [i] : [])),
      why: things.map(whatIs),
    }
  })

/** There is no bin for it, for it is no rubbish: each time other things lie there. */
const leave: Maker = (rng, weigh) =>
  five(rng, NATURE_IDS, weigh, (id) => `bins:leave-${id}`).map((id) => {
    const stays = [
      id,
      ...sample(
        rng,
        NATURE_IDS.filter((other) => other !== id),
        2,
      ),
    ]
    const things = shuffle<ThingId>(rng, [...stays, ...sample(rng, RUBBISH_IDS, 4)])
    return {
      kind: 'leave',
      key: `bins:leave-${id}`,
      guide: 'bins-leave',
      text: 'Pick up the rubbish, and leave what belongs on the beach.',
      show: 'This is rubbish. Shells and animals stay here.',
      done: 'The beach is beautiful! And broken glass? A grown-up picks that up.',
      bins: ['sack'],
      plain: false,
      things,
      brought: false,
      right: things.flatMap((one, i) => (isRubbish(one) ? [i] : [])),
      why: things.map(nameOf),
    }
  })

const ache: Maker = (rng, weigh) =>
  five(rng, BIN_IDS, weigh, (bin) => `bins:ache-${bin}`).map((bin) => {
    const wrong = pick(
      rng,
      RUBBISH_IDS.filter((id) => RUBBISH[id].bin !== bin),
    )
    const things = shuffle(rng, [wrong, ...sample(rng, inBin(bin), 3)])
    return {
      kind: 'ache',
      key: `bins:ache-${bin}`,
      guide: 'bins-ache',
      text: `Ouch, my tummy! I only eat ${bin}. What is wrong in here?`,
      show:
        bin === 'food'
          ? 'Look at them one by one. What is not food?'
          : `Look at them one by one. What is not ${made(bin)}?`,
      done: `${whatIs(wrong)} Now my tummy is fine!`,
      bins: [bin],
      plain: false,
      things,
      brought: false,
      right: [things.indexOf(wrong)],
      why: things.map(whatIs),
    }
  })

const before: Maker = (rng, weigh) =>
  five(rng, MADE_IDS, weigh, (id) => `bins:made-${id}`).map((id) => {
    const { from, say, done } = MADE[id]
    const others = sample(
      rng,
      MADE_IDS.filter((other) => other !== id).map((other) => MADE[other].from),
      2,
    )
    const things = shuffle<RubbishId>(rng, [from, ...others])
    return {
      kind: 'made',
      key: `bins:made-${id}`,
      guide: 'bins-made',
      text: `${say} What was it before?`,
      show: 'Look at it closely. What is it made of?',
      done,
      bins: [],
      plain: false,
      things,
      brought: false,
      right: [things.indexOf(from)],
      why: things.map(whatIs),
      made: id,
    }
  })

const CLUES = RUBBISH_IDS.filter((id) => 'clue' in RUBBISH[id])
export const clueOf = (id: RubbishId): string => {
  const one: { bin: BinId; clue?: string } = RUBBISH[id]
  return `It is made of ${one.bin}, and ${one.clue}.`
}
const riddle: Maker = (rng, weigh) =>
  five(rng, CLUES, weigh, (id) => `bins:riddle-${id}`).map((id) => {
    const { bin, the } = RUBBISH[id]
    // Two that are made of the same, so that both halves of the sentence count.
    const same = sample(
      rng,
      inBin(bin).filter((other) => other !== id),
      2,
    )
    const others = sample(
      rng,
      RUBBISH_IDS.filter((other) => RUBBISH[other].bin !== bin),
      2,
    )
    const things = shuffle<RubbishId>(rng, [id, ...same, ...others])
    return {
      kind: 'riddle',
      key: `bins:riddle-${id}`,
      guide: 'bins-riddle',
      text: `${clueOf(id)} What is it?`,
      show: `First look for what is made of ${bin}.`,
      done: `It is ${the}!`,
      bins: [bin],
      plain: true,
      things,
      brought: false,
      right: [things.indexOf(id)],
      why: things.map((one) => (RUBBISH[one].bin === bin ? clueOf(id) : whatIs(one))),
    }
  })

const LEVELS: readonly Maker[] = [
  feed('two', ['paper', 'food'], 3),
  feed('three', ['paper', 'plastic', 'food'], 3),
  feed('hard', ['plastic', 'glass', 'metal'], 3),
  find,
  leave,
  feed('words', ['paper', 'plastic', 'glass', 'metal'], 3),
  ache,
  before,
  riddle,
  feed('all', BIN_IDS, 4),
]
export const makeBinsRound = (level: number, rng: Rng, weigh: Weigh = evenly): BinsTask[] =>
  LEVELS[Math.min(BINS_LEVELS, Math.max(1, level)) - 1](rng, weigh)

/** What can be said in a task, apart from the cheers. */
export const binsWordsOf = ({ text, show, done, why, things, brought }: BinsTask): string[] => [
  text,
  show,
  done,
  ...why,
  ...Object.values(BINS_SAYS),
  ...(brought ? things.map(nameOf) : []),
]

/** For the grown-up's list. */
export function binsLabel(value: string): string | null {
  const at = value.indexOf('-')
  const [what, id] = [value.slice(0, at), value.slice(at + 1)]
  switch (what) {
    case 'two':
    case 'three':
    case 'hard':
      return id in BINS ? `What is it made of: ${id}` : null
    case 'words':
    case 'all':
      return id in BINS ? `Reading the word "${id}"` : null
    case 'find':
      return `Finding everything for the ${id} bin`
    case 'leave':
      return `Not rubbish: ${id}`
    case 'ache':
      return `What does not belong to ${id}?`
    case 'made':
      return `What was it before: ${id}`
    case 'riddle':
      return `A riddle about what it is made of and what it is for: ${id}`
    default:
      return null
  }
}
