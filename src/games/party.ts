/**
 * Party Time: picture graphs. Friends come and say what they would like to
 * eat, and she puts each one's vote on the graph. Then the graph is read
 * (which has the most? how many more?), and the food with the most votes is
 * what everybody gets.
 *
 * This file invites the friends and writes the questions; the screen shows them.
 */
import { type EmojiId } from '../data/emoji'
import { chooseRound, evenly, type Weigh } from '../lib/adapt'
import { pick, randInt, sample, shuffle, type Rng } from '../lib/random'

export const GRAPH_KINDS = ['most', 'fewest', 'count', 'which', 'total', 'more', 'fewer', 'both'] as const
export type GraphKind = (typeof GRAPH_KINDS)[number]

export const graphKey = (kind: GraphKind): string => `graph:${kind}`

export type GraphQuestion = {
  key: string
  kind: GraphKind
  ask: string
  /** A food (its place on the graph), or a number. */
  answer: { food: number } | { number: number }
  /** The foods to look at. */
  look: number[]
  /** The votes to count for the answer, as [food, how many from which one up]. */
  count: { food: number; from: number }[]
  /** Said when it is right. */
  done: string
  /** Said after a wrong answer: how to find out, never what it is. */
  hint: string
}

/** How she makes the graph on the later levels: from what is said, or from a table of numbers. */
export type Making = 'said' | 'table'
export const makeKey = (make: Making): string => `graph:${make}`

export type Party = {
  foods: EmojiId[]
  /** Everyone at the party with the food they want, in the order they come. */
  friends: { face: EmojiId; wants: number; /** Two come together, and share a star. */ with?: EmojiId }[]
  /** Nobody comes to the door: she is told how many there are, and makes the lines herself. */
  make?: Making
  /** How many friends one star on the graph stands for. */
  each: number
  /** The number pad goes this far. */
  pad: number
  /** How many of them have voted before she arrives. */
  early: number
  /** How long each line is, in faces or stars. */
  votes: number[]
  questions: GraphQuestion[]
  /** Room for this many on every bar, so that the empty places give nothing away. */
  tall: number
  /** The bars lie on their side. */
  sideways: boolean
  /** A star for each friend in place of a face. */
  stars: boolean
  /** The friends say what they want without a picture: the word is in the bubble. */
  words: boolean
  /** The food with the most votes: what the party gets. */
  winner: number
}

/** Questions after the votes are in. The votes themselves are the first star. */
export const QUESTIONS = 5

/** The food, as it is asked for: some is counted, some is not. */
export const FOODS: Partial<Record<EmojiId, string>> = {
  apple: 'apples',
  banana: 'bananas',
  grapes: 'grapes',
  strawberry: 'strawberries',
  watermelon: 'watermelon',
  orange: 'oranges',
  pineapple: 'pineapple',
  mango: 'mangoes',
  pizza: 'pizza',
  icecream: 'ice cream',
  cookie: 'cookies',
  popcorn: 'popcorn',
  doughnut: 'doughnuts',
  pancakes: 'pancakes',
  cupcake: 'cupcakes',
  sandwich: 'sandwiches',
}
const FOOD_IDS = Object.keys(FOODS) as EmojiId[]
export const foodName = (food: EmojiId): string => FOODS[food]!

const FACES: EmojiId[] = [
  'cat',
  'dog',
  'rabbit',
  'bear',
  'panda',
  'koala',
  'tiger',
  'lion',
  'cow',
  'pig',
  'frog',
  'monkey',
  'fox',
  'mouse',
  'hamster',
  'wolf',
  'horse',
  'polarbear',
  'unicorn',
  'dragon',
]

/** What a friend says. */
export const WISHES: ((food: string) => string)[] = [
  (food) => `I like ${food}!`,
  (food) => `${food[0].toUpperCase()}${food.slice(1)}, please!`,
  (food) => `I would like ${food}!`,
]
/** What two friends say together. */
export const WISHES_OF_TWO: ((food: string) => string)[] = [
  (food) => `We like ${food}!`,
  (food) => `We would like ${food}!`,
]

// ------------------------------------------------------------------- levels

type Level = {
  foods: number
  friends: [least: number, most: number]
  /** The longest a bar may be. */
  tall: number
  /** How many vote while she watches; the others have voted already. */
  coming: number
  /** What is asked, and how many of each kind there may be in one round. */
  kinds: Partial<Record<GraphKind, number>>
  sideways?: boolean
  stars?: boolean
  words?: boolean
  make?: Making
  each?: number
  /** The number pad goes this far: 10 when nothing is said. */
  pad?: number
}

export function partyLevel(level: number): Level {
  switch (level) {
    case 1:
      return { foods: 3, friends: [6, 8], tall: 4, coming: 8, kinds: { most: 1, count: 3, fewest: 1 } }
    case 2:
      return { foods: 3, friends: [8, 10], tall: 5, coming: 10, kinds: { count: 2, which: 2, most: 1, fewest: 1 } }
    case 3:
      return {
        foods: 4,
        friends: [9, 10],
        tall: 5,
        coming: 10,
        kinds: { total: 1, count: 2, which: 1, most: 1, fewest: 1 },
        words: true,
      }
    case 4:
      return { foods: 3, friends: [8, 10], tall: 6, coming: 10, kinds: { more: 3, count: 1, total: 1, which: 1 } }
    case 5:
      return {
        foods: 4,
        friends: [11, 14],
        tall: 6,
        coming: 4,
        kinds: { more: 2, fewer: 2, count: 1, which: 1, most: 1 },
        sideways: true,
        words: true,
      }
    case 6:
      return {
        foods: 4,
        friends: [14, 18],
        tall: 8,
        coming: 4,
        kinds: { both: 2, more: 2, fewer: 1, which: 1, fewest: 1 },
        stars: true,
        words: true,
      }
    case 7:
      return {
        foods: 4,
        friends: [13, 18],
        tall: 7,
        coming: 4,
        kinds: { total: 1, both: 2, more: 1, fewer: 1, which: 1 },
        words: true,
        pad: 20,
      }
    case 8:
      return {
        foods: 3,
        friends: [8, 11],
        tall: 5,
        coming: 0,
        kinds: { total: 1, more: 2, fewer: 1, both: 1, which: 1 },
        stars: true,
        make: 'said',
        pad: 20,
      }
    case 9:
      return {
        foods: 4,
        friends: [12, 16],
        tall: 6,
        coming: 0,
        kinds: { total: 1, more: 1, fewer: 2, both: 1, which: 1 },
        stars: true,
        make: 'table',
        pad: 20,
      }
    default:
      return {
        foods: 3,
        friends: [7, 9],
        tall: 4,
        coming: 3,
        kinds: { count: 2, which: 1, more: 2, total: 1 },
        stars: true,
        each: 2,
        pad: 20,
      }
  }
}

/** Votes with one food ahead of all the others and one behind them all, so that "the most" and "the fewest" are one food each. */
function count(rng: Rng, { foods, friends, tall }: Level): number[] {
  for (;;) {
    const votes = Array.from({ length: foods }, () => randInt(rng, 1, tall))
    const sum = votes.reduce((a, b) => a + b, 0)
    if (sum < friends[0] || sum > friends[1]) continue
    const [first, second] = [...votes].sort((a, b) => b - a)
    const [last, before] = [...votes].sort((a, b) => a - b)
    if (first > second && last < before) return votes
  }
}

/** "3 friends like pizza." */
export const friendsLike = (n: number, food: string) => `${n} ${n === 1 ? 'friend likes' : 'friends like'} ${food}.`

/** Everything of one kind that can be asked about a graph. */
export function questionsOf(
  kind: GraphKind,
  foods: readonly EmojiId[],
  lines: readonly number[],
  { each = 1, pad = 10 } = {},
): GraphQuestion[] {
  // How many friends there are to a line; the lines themselves are counted in stars.
  const votes = lines.map((n) => n * each)
  const two = each === 2
  const name = (i: number) => foodName(foods[i])
  const all = foods.map((_, i) => i)
  const key = graphKey(kind)
  const whole = (food: number) => ({ food, from: 0 })
  const pairs = all.flatMap((a) => all.filter((b) => b !== a).map((b): [number, number] => [a, b]))
  switch (kind) {
    case 'most': {
      const food = votes.indexOf(Math.max(...votes))
      return [
        {
          key,
          kind,
          ask: 'Which food do the most friends like?',
          answer: { food },
          look: all,
          count: [whole(food)],
          done: `Yes, ${name(food)}! ${friendsLike(votes[food], name(food))}`,
          hint: 'Look for the longest line of friends.',
        },
      ]
    }
    case 'fewest': {
      const food = votes.indexOf(Math.min(...votes))
      return [
        {
          key,
          kind,
          ask: 'Which food do the fewest friends like?',
          answer: { food },
          look: all,
          count: [whole(food)],
          done: `Yes, ${name(food)}. Only ${friendsLike(votes[food], name(food))}`,
          hint: 'Look for the shortest line of friends.',
        },
      ]
    }
    case 'count':
      return all.map((food) => ({
        key,
        kind,
        ask: `How many friends like ${name(food)}?`,
        answer: { number: votes[food] },
        look: [food],
        count: [whole(food)],
        done: `Yes! ${friendsLike(votes[food], name(food))}`,
        hint: two ? 'Each star stands for 2 friends. Count in twos.' : `Count the friends who like ${name(food)}.`,
      }))
    case 'which':
      return all
        .filter((food) => votes.filter((n) => n === votes[food]).length === 1)
        .map((food) => ({
          key,
          kind,
          ask: votes[food] === 1 ? 'Which food does only 1 friend like?' : `Which food do ${votes[food]} friends like?`,
          answer: { food },
          look: all,
          count: [whole(food)],
          done: `Yes, ${name(food)}! ${friendsLike(votes[food], name(food))}`,
          hint: two
            ? `Each star stands for 2 friends. Which line makes ${votes[food]}?`
            : `Count each line. Which one has ${votes[food]}?`,
        }))
    case 'total': {
      const sum = votes.reduce((a, b) => a + b, 0)
      return [
        {
          key,
          kind,
          ask: 'How many friends are there altogether?',
          answer: { number: sum },
          look: all,
          count: all.map(whole),
          done: `${votes.join(' and ')} make ${sum}. ${sum} friends altogether!`,
          hint: two ? 'Each star stands for 2 friends. Count them all in twos.' : 'Count every friend on the graph.',
        },
      ]
    }
    case 'more':
      return pairs
        .filter(([a, b]) => votes[a] > votes[b])
        .map(([a, b]) => ({
          key,
          kind,
          ask: `How many more friends like ${name(a)} than ${name(b)}?`,
          answer: { number: votes[a] - votes[b] },
          look: [a, b],
          count: [{ food: a, from: lines[b] }],
          done: `${votes[a]} is ${votes[a] - votes[b]} more than ${votes[b]}.`,
          hint: two
            ? 'Match the stars up. Each star left over stands for 2 friends.'
            : `Match them up. Count the friends who like ${name(a)} and have no partner.`,
        }))
    case 'fewer':
      return pairs
        .filter(([a, b]) => votes[a] < votes[b])
        .map(([a, b]) => ({
          key,
          kind,
          ask: `How many fewer friends like ${name(a)} than ${name(b)}?`,
          answer: { number: votes[b] - votes[a] },
          look: [a, b],
          count: [{ food: b, from: lines[a] }],
          done: `${votes[a]} is ${votes[b] - votes[a]} less than ${votes[b]}.`,
          hint: `Match them up. Count the friends who like ${name(b)} and have no partner.`,
        }))
    case 'both':
      return pairs
        .filter(([a, b]) => a < b && votes[a] + votes[b] <= pad)
        .map(([a, b]) => ({
          key,
          kind,
          ask: `How many friends like ${name(a)} or ${name(b)}?`,
          answer: { number: votes[a] + votes[b] },
          look: [a, b],
          count: [whole(a), whole(b)],
          done: `${votes[a]} and ${votes[b]} make ${votes[a] + votes[b]}.`,
          hint: `Count the friends who like ${name(a)}, and the friends who like ${name(b)}.`,
        }))
  }
}

export function makeParty(level: number, rng: Rng, weigh: Weigh = evenly): Party {
  const rules = partyLevel(level)
  const kinds = Object.entries(rules.kinds) as [GraphKind, number][]
  const foods = sample(rng, FOOD_IDS, rules.foods)
  const { each = 1, pad = 10 } = rules
  const asked = (kind: GraphKind, votes: number[]) => questionsOf(kind, foods, votes, { each, pad })
  // A graph of which every kind of question can be asked.
  let votes = count(rng, rules)
  while (kinds.some(([kind]) => asked(kind, votes).length === 0)) votes = count(rng, rules)
  const pool = kinds.flatMap(([kind, most]) => sample(rng, asked(kind, votes), most))
  const questions = chooseRound(rng, pool, (question) => weigh(question.key), QUESTIONS)
  const faces = shuffle(rng, FACES)
  const friends = shuffle(
    rng,
    votes.flatMap((n, wants) => Array.from({ length: n }, () => wants)),
  ).map((wants, i, all) => ({ face: faces[i], wants, ...(each === 2 && { with: faces[all.length + i] }) }))
  return {
    foods,
    friends,
    make: rules.make,
    each,
    pad,
    early: rules.make ? 0 : Math.max(0, friends.length - rules.coming),
    votes,
    questions,
    tall: rules.tall,
    sideways: rules.sideways ?? false,
    stars: rules.stars ?? false,
    words: rules.words ?? false,
    winner: votes.indexOf(Math.max(...votes)),
  }
}

/** "Grapes, please!" */
export const wishOf = (rng: Rng, food: EmojiId, together = false): string =>
  pick(rng, together ? WISHES_OF_TWO : WISHES)(foodName(food))
