/**
 * The Panda Bus: the driver speaks only Chinese. He calls out who gets on,
 * and she taps the one he means. This file decides who is called and who
 * else waits at the stop; the screen drives the bus.
 */
import { BY_HANZI, WORD_SETS, WORDS, zhClip, zhPhrase, type Chinese, type Thing } from '../data/chinese'
import { evenly, type Weigh } from '../lib/adapt'
import type { Line } from '../lib/clips'
import { sample, shuffle, type Rng } from '../lib/random'
import { othersOf, said, wordKey } from './chinese'
import { roundWithNew } from './newthings'

/** One who may get on: a word, or two words together ("three cats", "a red flower"). */
export type Rider = Chinese & { line: Line }

export type BusTask = {
  key: string
  rider: Rider
  choices: Rider[]
  /** She has not met this word yet: it is shown to her by itself first. */
  meet: boolean
}

/** Seats in the bus, and so questions in a round. */
export const SEATS = 6

const asRider = (word: Chinese): Rider => ({ ...word, line: said(word) })
const RIDERS = new Map(WORDS.map((word) => [word, asRider(word)]))
const riders = (words: readonly Chinese[]) => words.map((word) => RIDERS.get(word)!)

// --------------------------------------------------- two words said together

const HOW_MANY = ['yi4zhi1', 'liang3zhi1', 'san1zhi1', 'si4zhi1', 'wu3zhi1']
const HOW_MANY_WRITTEN = ['一只', '两只', '三只', '四只', '五只']
const HOW_MANY_SAID = ['yì zhī', 'liǎng zhī', 'sān zhī', 'sì zhī', 'wǔ zhī']
const NUMBER_NAMES = ['one', 'two', 'three', 'four', 'five']
const PLURALS: Record<string, string> = {
  猫: 'cats',
  狗: 'dogs',
  鸟: 'birds',
  兔子: 'rabbits',
  熊猫: 'pandas',
}

const COUNTED: Rider[] = WORD_SETS[0].words
  .filter((animal) => animal.hanzi in PLURALS)
  .flatMap((animal) =>
    HOW_MANY.map((many, i) => ({
      id: many + animal.id,
      hanzi: HOW_MANY_WRITTEN[i] + animal.hanzi,
      pinyin: `${HOW_MANY_SAID[i]} ${animal.pinyin}`,
      means: `${NUMBER_NAMES[i]} ${i === 0 ? animal.means : PLURALS[animal.hanzi]}`,
      look: { ...animal.look, count: i + 1 },
      line: [zhClip(many), -30, zhClip(animal.id)],
    })),
  )

const PAINTED_THINGS: [hanzi: string, thing: Thing][] = [
  ['花', 'flower'],
  ['车', 'car'],
  ['书', 'book'],
]

const COLOURED: Rider[] = WORD_SETS[4].words
  .filter((colour) => colour.look.tint !== 'black')
  .flatMap((colour) =>
    PAINTED_THINGS.map(([hanzi, thing]) => {
      const word = BY_HANZI[hanzi]
      return {
        id: `${colour.id}de5${word.id}`,
        hanzi: `${colour.hanzi}的${hanzi}`,
        pinyin: `${colour.pinyin} de ${word.pinyin}`,
        means: `${colour.means} ${word.means}`,
        look: { tint: colour.look.tint, thing },
        line: [zhClip(`${colour.id}de5`), -30, zhClip(word.id)],
      }
    }),
  )

/** The recordings only used in two words together. */
export const TOGETHER_CLIPS: string[] = [...new Set([...COUNTED, ...COLOURED].map((rider) => rider.line[0] as string))]

const keyOf = (rider: Rider): string =>
  COUNTED.includes(rider) ? 'zhtwo:count' : COLOURED.includes(rider) ? 'zhtwo:colour' : wordKey(rider)

// ------------------------------------------------------------------- levels

export function busLevel(level: number): { pool: Rider[]; choices: number } {
  switch (level) {
    case 1:
    case 2:
      return { pool: riders(WORD_SETS[level - 1].words), choices: 3 }
    case 3:
    case 4:
    case 5:
    case 6:
      return { pool: riders(WORD_SETS[level - 1].words), choices: 4 }
    case 7:
      return { pool: riders(WORDS), choices: 6 }
    default:
      return { pool: [...COUNTED, ...COLOURED], choices: 4 }
  }
}

/** For two words together the others differ in one of the two, so that both have to be heard. */
function besideTogether(rng: Rng, rider: Rider, count: number): Rider[] {
  const all = COUNTED.includes(rider) ? COUNTED : COLOURED
  const { look } = rider
  const sameFirst = all.filter((r) => r !== rider && r.look.count === look.count && r.look.tint === look.tint)
  const sameSecond = all.filter((r) => r !== rider && r.look.emoji === look.emoji && r.look.thing === look.thing)
  const one = sample(rng, sameFirst, 1)[0]
  const two = sample(rng, sameSecond, 1)[0]
  // The fourth has what the other two have, so nothing stands out: three cats, three dogs, two cats, two dogs.
  const both = all.find(
    (r) =>
      r.look.count === two.look.count &&
      r.look.tint === two.look.tint &&
      r.look.emoji === one.look.emoji &&
      r.look.thing === one.look.thing,
  )!
  return [one, two, both].slice(0, count)
}

export function makeBusRound(level: number, rng: Rng, weigh: Weigh = evenly): BusTask[] {
  const { pool, choices } = busLevel(level)
  const turns = roundWithNew(rng, pool, (rider) => weigh(keyOf(rider)), SEATS)
  const round = turns.map((turn) => turn.item)
  return turns.map(({ item, meet }) => {
    const single = item.line.length === 1
    const others = single
      ? (othersOf(rng, item, round, pool, choices - 1) as Rider[])
      : besideTogether(rng, item, choices - 1)
    return { key: keyOf(item), rider: item, choices: shuffle(rng, [item, ...others]), meet: meet && single }
  })
}

/** "Who gets on? ... māo." and then, by turns, "māo, please get on!" */
export const busAsk = ({ line }: Rider, turn: number): Line =>
  turn % 2 === 0 ? [zhPhrase('who'), 380, ...line] : [...line, 260, zhPhrase('aboard'), 420, ...line]
