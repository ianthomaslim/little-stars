/**
 * Fair Shares: friends at a picnic and a pile of food. She gives it out one
 * piece at a time so that everyone has the same, then says it is ready.
 * Sharing equally is dividing; "give each friend 3" is multiplying.
 *
 * This file sets up each picnic and judges the plates; the screen does the giving.
 */
import { emojiName, emojiPlural, type EmojiId } from '../data/emoji'
import { pick, randInt, sample, type Rng } from '../lib/random'

export type Picnic = {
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

function sharing(friends: EmojiId[], food: EmojiId, each: number): Picnic {
  const n = friends.length
  const pile = n * each
  const things = pile === 1 ? emojiName(food) : emojiPlural(food)
  return {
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

/** How many friends come and how much each gets, at each level. */
function plan(level: number, rng: Rng): { kind: Picnic['kind']; friends: number; each: number } {
  switch (level) {
    case 1:
      return { kind: 'share', friends: 2, each: randInt(rng, 1, 5) }
    case 2:
      return { kind: 'share', friends: 3, each: randInt(rng, 1, 4) }
    case 3: {
      const friends = randInt(rng, 2, 4)
      return {
        kind: 'share',
        friends,
        each: randInt(rng, friends === 2 ? 4 : friends === 3 ? 3 : 2, friends === 4 ? 5 : 6),
      }
    }
    case 4: {
      const friends = randInt(rng, 2, 4)
      return { kind: 'groups', friends, each: randInt(rng, 2, friends === 4 ? 4 : 5) }
    }
    default:
      return plan(rng() < 0.5 ? 3 : 4, rng)
  }
}

/** The picnics of one round at this level: no two the same, and a different food at each. */
export function makePicnics(level: number, rng: Rng, count = PICNICS): Picnic[] {
  const foods = sample(rng, FOODS, count)
  const seen = new Set<string>()
  const out: Picnic[] = []
  for (let tries = 0; out.length < count; tries++) {
    const p = plan(level, rng)
    const key = `${p.kind}:${p.friends}:${p.each}`
    if (seen.has(key) && tries < 60) continue
    seen.add(key)
    const friends = sample(rng, FRIENDS, p.friends)
    const food = foods[out.length]
    out.push(p.kind === 'share' ? sharing(friends, food, p.each) : grouping(friends, food, p.each, pick(rng, [2, 3])))
  }
  return out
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
