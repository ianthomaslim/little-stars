/**
 * Fair Shares: friends at a picnic and a pile of food. She gives it out one
 * piece at a time so that everyone has the same, then says it is ready.
 * Sharing equally is dividing; "give each friend 3" is multiplying.
 *
 * This file sets up each picnic and judges the plates; the screen does the giving.
 */
import { emojiName, emojiPlural, type EmojiId } from '../data/emoji'
import { chooseRound, evenly, isShaky, type Weigh } from '../lib/adapt'
import { pick, sample, type Rng } from '../lib/random'

export type Picnic = {
  /** Tracks the sum inside it, so that it comes back while it is shaky. */
  key: string
  /** 'share': give out the whole pile equally. 'groups': give each friend a set number; some are left over. */
  kind: 'share' | 'groups'
  friends: EmojiId[]
  food: EmojiId
  /** Pieces of food in the pile to begin with. */
  pile: number
  /** What each friend should end up with. */
  each: number
  text: string
  say: string
  /** Said when the plates are right. */
  done: string
}

/** Picnics in a round, and the most that fits on one plate. */
export const PICNICS = 5
export const PLATE_MOST = 6

const FRIENDS: EmojiId[] = [
  'rabbit',
  'bear',
  'panda',
  'koala',
  'tiger',
  'lion',
  'cat',
  'dog',
  'monkey',
  'pig',
  'frog',
  'penguin',
  'owl',
  'mouse',
  'hamster',
  'cow',
]

const FOODS: EmojiId[] = [
  'apple',
  'banana',
  'strawberry',
  'orange',
  'pear',
  'peach',
  'lemon',
  'carrot',
  'cookie',
  'cupcake',
  'doughnut',
  'lollipop',
]

type Plan = { kind: Picnic['kind']; friends: number; each: number }

/** "share:12/3" or "groups:3x4" */
const planKey = ({ kind, friends, each }: Plan) =>
  kind === 'share' ? `share:${friends * each}/${friends}` : `groups:${friends}x${each}`

function sharing(friends: EmojiId[], food: EmojiId, each: number): Picnic {
  const n = friends.length
  const pile = n * each
  const things = pile === 1 ? emojiName(food) : emojiPlural(food)
  return {
    key: planKey({ kind: 'share', friends: n, each }),
    kind: 'share',
    friends,
    food,
    pile,
    each,
    text: `Share ${pile} ${things} between ${n} friends`,
    say: `${pile} ${things} for ${n} friends. Share them fairly: the same for everyone.`,
    done: `Fair! ${each} each. ${pile} shared between ${n} is ${each}.`,
  }
}

function grouping(friends: EmojiId[], food: EmojiId, each: number, spare: number): Picnic {
  const n = friends.length
  const things = each === 1 ? emojiName(food) : emojiPlural(food)
  return {
    key: planKey({ kind: 'groups', friends: n, each }),
    kind: 'groups',
    friends,
    food,
    pile: n * each + spare,
    each,
    text: `Give each friend ${each} ${things}`,
    say: `Give each friend ${each} ${things}.`,
    done: `${n} friends with ${each} each. ${Array.from({ length: n }, () => each).join(' and ')} make ${n * each}.`,
  }
}

const plans = (kind: Picnic['kind'], friends: number, least: number, most: number): Plan[] =>
  Array.from({ length: most - least + 1 }, (_, i) => ({ kind, friends, each: least + i }))

/** How many friends come and how much each gets: everything a level can ask. */
function plansFor(level: number): Plan[] {
  switch (level) {
    case 1:
      return plans('share', 2, 1, 5)
    case 2:
      return plans('share', 3, 1, 4)
    case 3:
      return [...plans('share', 2, 4, 6), ...plans('share', 3, 3, 6), ...plans('share', 4, 2, 5)]
    case 4:
      return [...plans('groups', 2, 2, 5), ...plans('groups', 3, 2, 5), ...plans('groups', 4, 2, 4)]
    default:
      return [...plansFor(3), ...plansFor(4)]
  }
}

/**
 * The picnics of one round at this level: no two the same while there are
 * enough, and a different food at each. One from an earlier level that is
 * still shaky can come back among them.
 */
export function makePicnics(level: number, rng: Rng, weigh: Weigh = evenly, count = PICNICS): Picnic[] {
  const foods = sample(rng, FOODS, count)
  const weight = (plan: Plan) => weigh(planKey(plan))
  const here = plansFor(level)
  const known = new Set(here.map(planKey))
  const back = Array.from({ length: Math.max(0, level - 1) }, (_, i) => plansFor(i + 1))
    .flat()
    .filter((plan) => {
      if (known.has(planKey(plan)) || !isShaky(weight(plan))) return false
      known.add(planKey(plan))
      return true
    })
  return chooseRound(rng, [...here, ...back], weight, count).map(({ kind, friends: many, each }, i) => {
    const friends = sample(rng, FRIENDS, many)
    return kind === 'share' ? sharing(friends, foods[i], each) : grouping(friends, foods[i], each, pick(rng, [2, 3]))
  })
}

/**
 * Looks at the plates as they are handed over. When they are not right, says
 * what is on them, and which friends have less than the others.
 */
export function checkPlates(
  picnic: Picnic,
  plates: readonly number[],
  left: number,
): { ok: boolean; say: string; short: number[] } {
  const name = (i: number) => emojiName(picnic.friends[i])
  const most = Math.max(...plates)
  const least = Math.min(...plates)
  if (picnic.kind === 'groups') {
    const wrong = plates.findIndex((n) => n !== picnic.each)
    if (wrong < 0) return { ok: true, say: picnic.done, short: [] }
    const short = plates.map((n, i) => (n < picnic.each ? i : -1)).filter((i) => i >= 0)
    const has = plates[wrong] === 0 ? 'nothing yet' : String(plates[wrong])
    return { ok: false, say: `The ${name(wrong)} has ${has}. Give each friend ${picnic.each}.`, short }
  }
  if (most !== least) {
    const short = plates.map((n, i) => (n === least ? i : -1)).filter((i) => i >= 0)
    const high = plates.indexOf(most)
    const low = plates.indexOf(least)
    const has = least === 0 ? 'none' : String(least)
    return {
      ok: false,
      say: `Not fair yet! The ${name(high)} has ${most} and the ${name(low)} has ${has}. Make them the same.`,
      short,
    }
  }
  if (left > 0) {
    return { ok: false, say: `There ${left === 1 ? 'is' : 'are'} still ${left} left. Share them all out.`, short: [] }
  }
  return { ok: true, say: picnic.done, short: [] }
}
