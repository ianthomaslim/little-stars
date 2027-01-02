/**
 * The Panda Bus: the driver speaks only Chinese. He calls out who gets on,
 * and she taps the one he means. This file decides who is called and who
 * else waits at the stop; the screen drives the bus.
 */
import {
  BY_HANZI,
  DOING,
  FIRST_WORDS,
  PLACED,
  WORD_SETS,
  WORDS,
  zhClip,
  zhPhrase,
  type Chinese,
  type Look,
  type Thing,
} from '../data/chinese'
import { evenly, type Weigh } from '../lib/adapt'
import type { Line } from '../lib/clips'
import { sample, shuffle, type Rng } from '../lib/random'
import { othersOf, said, saidTwice, thisIsWord, wordKey } from './chinese'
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
  ['雨伞', 'umbrella'],
]

const COLOURED: Rider[] = WORD_SETS[4].words
  .filter((colour) => colour.look.tint !== 'black')
  .flatMap((colour) =>
    PAINTED_THINGS.map(([hanzi, thing]) => {
      const word = BY_HANZI[hanzi] ?? WORDS.find((one) => one.hanzi === hanzi)!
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

/** Whole sentences, each said in one go: "The cat is inside", "The cat eats fish". */
const PLACES: Rider[] = PLACED.map(asRider)
const DOINGS: Rider[] = DOING.map(asRider)

type Together = { key: string; riders: Rider[] }
const TOGETHER: Together[] = [
  { key: 'zhtwo:count', riders: COUNTED },
  { key: 'zhtwo:colour', riders: COLOURED },
  { key: 'zhtwo:place', riders: PLACES },
  { key: 'zhtwo:doing', riders: DOINGS },
]
const togetherOf = (rider: Rider) => TOGETHER.find(({ riders }) => riders.includes(rider))

/** The recordings only used in words said together. */
export const TOGETHER_CLIPS: string[] = [
  ...new Set(TOGETHER.flatMap(({ riders }) => riders.map((rider) => rider.line[0] as string))),
]

const keyOf = (rider: Rider): string => togetherOf(rider)?.key ?? wordKey(rider)

/** The two things to be heard: who or what, and how many, in which colour, where, or with what. */
export const partsOf = ({ emoji, thing, count, tint, box, with: beside }: Look): [unknown, unknown] => [
  emoji ?? thing,
  count ?? tint ?? box ?? beside,
]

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
      return { pool: riders(FIRST_WORDS), choices: 6 }
    case 8:
      return { pool: [...COUNTED, ...COLOURED], choices: 4 }
    case 9:
    case 10:
    case 11:
    case 12:
    case 13:
      return { pool: riders(WORD_SETS[level - 3].words), choices: 4 }
    case 14:
      return { pool: PLACES, choices: 4 }
    default:
      return { pool: DOINGS, choices: 4 }
  }
}

/** For words said together the others differ in one of the two, so that both have to be heard. */
function besideTogether(rng: Rng, rider: Rider, { riders }: Together): Rider[] {
  const [who, what] = partsOf(rider.look)
  const others = riders.filter((r) => r !== rider)
  const one = sample(
    rng,
    others.filter((r) => partsOf(r.look)[1] === what),
    1,
  )[0]
  const two = sample(
    rng,
    others.filter((r) => partsOf(r.look)[0] === who),
    1,
  )[0]
  // The fourth has what the other two have, so nothing stands out: three cats, three dogs, two cats, two dogs.
  const both = riders.find((r) => {
    const [a, b] = partsOf(r.look)
    return a === partsOf(one.look)[0] && b === partsOf(two.look)[1]
  })!
  return [one, two, both]
}

export function makeBusRound(level: number, rng: Rng, weigh: Weigh = evenly): BusTask[] {
  const { pool, choices } = busLevel(level)
  const turns = roundWithNew(rng, pool, (rider) => weigh(keyOf(rider)), SEATS)
  const round = turns.map((turn) => turn.item)
  return turns.map(({ item, meet }) => {
    const together = togetherOf(item)
    const others = together
      ? besideTogether(rng, item, together)
      : (othersOf(rng, item, round, pool, choices - 1) as Rider[])
    return { key: keyOf(item), rider: item, choices: shuffle(rng, [item, ...others]), meet: meet && !together }
  })
}

/** Only somebody can be asked to get on: the animals, the family, and two or three of them together. */
const SOMEBODY = new Set<string>([
  ...[...WORD_SETS[0].words, ...WORD_SETS[3].words, ...WORD_SETS[5].words.slice(0, 5)].map((word) => word.id),
  ...COUNTED.map((rider) => rider.id),
])

/** "Who gets on? ... māo." and then, by turns, "māo, please get on!" */
export const busAsk = ({ id, line }: Rider, turn: number): Line =>
  turn % 2 === 0
    ? [zhPhrase('who'), 380, ...line]
    : SOMEBODY.has(id)
      ? [...line, 260, zhPhrase('aboard'), 420, ...line]
      : saidTwice(line)

/** "This is" goes before a thing or an animal, not before a whole sentence, a place or something one does. */
const NOT_A_THING = new Set<string>(
  [...PLACES, ...DOINGS, ...WORD_SETS[9].words, ...WORD_SETS[10].words].map(({ id }) => id),
)
export const thisRider = ({ id, line }: Rider): Line => (NOT_A_THING.has(id) ? line : thisIsWord(line))
