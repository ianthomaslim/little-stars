/**
 * Fair Shares: friends at a picnic and a pile of food. She gives it out one
 * piece at a time so that everyone has the same, then says it is ready.
 * Sharing equally is dividing; "give each friend 3" is multiplying.
 *
 * Later she says how many friends can come when each gets 3, and builds what
 * the sign × says: 3 × 4 is 3 groups of 4, the way Primary 1 reads it.
 *
 * This file sets up each picnic and judges the plates; the screens do the giving.
 */
import { emojiName, emojiPlural, type EmojiId } from '../data/emoji'
import { chooseRound, evenly, isShaky, type Weigh } from '../lib/adapt'
import { pick, sample, shuffle, type Rng } from '../lib/random'

export type Picnic = {
  /** Tracks the sum inside it, so that it comes back while it is shaky. */
  key: string
  /**
   * 'share': give out the whole pile equally. 'groups': give each friend a set number; some are left over.
   * 'friends': say how many friends can have that much each. 'times': build 3 × 4 out of boxes, then say how many it makes.
   */
  kind: 'share' | 'groups' | 'friends' | 'times'
  /** Who is there; for 'friends', everyone who might come. Nobody for 'times'. */
  friends: EmojiId[]
  food: EmojiId
  /** Pieces of food in the pile to begin with. */
  pile: number
  /** What each friend should end up with, or the size of each group. */
  each: number
  /** How many friends or groups there are when it is right. */
  many: number
  text: string
  say: string
  /** Said when the plates are right. */
  done: string
  /** The number sentence for it, shown when it is right on the levels that have the sign ×. */
  sentence?: string
  /** 'times': the sizes of box to choose from. */
  boxes: number[]
  /** 'times': the totals to choose from. */
  totals: number[]
}

/** Picnics in a round, and the most that fits on one plate. */
export const PICNICS = 5
export const PLATE_MOST = 6
/** Places at the picnic for friends who are asked to come, and for groups: always more than are needed. */
export const PLACES = 6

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

/** "share:12/3" and "friends:12/3" (3 friends, 3 each), "groups:3x4" and "times:3x4". */
const planKey = ({ kind, friends, each }: Plan) => {
  if (kind === 'share') return `share:${friends * each}/${friends}`
  if (kind === 'friends') return `friends:${friends * each}/${each}`
  return `${kind}:${friends}x${each}`
}

/** The parts of a picnic that only some kinds have. */
const NONE = { boxes: [], totals: [] }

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
    many: n,
    ...NONE,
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
    many: n,
    ...NONE,
    text: `Give each friend ${each} ${things}`,
    say: `Give each friend ${each} ${things}.`,
    done: `${n} friends with ${each} each. ${Array.from({ length: n }, () => each).join(' and ')} make ${n * each}.`,
  }
}

/** 12 apples and 3 for each: how many friends can come? */
function inviting(friends: EmojiId[], food: EmojiId, many: number, each: number): Picnic {
  const pile = many * each
  return {
    key: planKey({ kind: 'friends', friends: many, each }),
    kind: 'friends',
    friends,
    food,
    pile,
    each,
    many,
    ...NONE,
    text: `${pile} ${emojiPlural(food)}, ${each} for each friend. How many friends can come?`,
    say: `${pile} ${emojiPlural(food)}, and ${each} for each friend. How many friends can come?`,
    done: `Just right! ${many} friends with ${each} each. ${many} groups of ${each} make ${pile}.`,
  }
}

const sentenceOf = (many: number, each: number) => `${many} × ${each} = ${many * each}`

function multiplying(rng: Rng, food: EmojiId, many: number, each: number): Picnic {
  const total = many * each
  // The box that would turn the sum round is always there: 3 × 4 is not 4 boxes of 3.
  const others = shuffle(
    rng,
    [2, 3, 4, 5, 6, 10].filter((n) => n !== each && n !== many && Math.abs(n - each) <= 5),
  )
  const boxes = [...new Set([each, many, ...others])].slice(0, 4).sort((a, b) => a - b)
  // Adding instead of multiplying, and a group too many or too few.
  const near = [many + each, total + each, total - each, total + 1, total - 1, total + 2]
  const totals = [...new Set([total, ...near.filter((n) => n > each)])].slice(0, 4).sort((a, b) => a - b)
  return {
    key: planKey({ kind: 'times', friends: many, each }),
    kind: 'times',
    friends: [],
    food,
    pile: 0,
    each,
    many,
    boxes,
    totals,
    sentence: sentenceOf(many, each),
    text: `${many} × ${each}: make ${many} groups of ${each}`,
    say: `${many} times ${each}. Make ${many} groups of ${each}.`,
    done: `Yes! ${many} times ${each} makes ${total}.`,
  }
}

const plans = (kind: Picnic['kind'], friends: number, least: number, most: number): Plan[] =>
  Array.from({ length: most - least + 1 }, (_, i) => ({ kind, friends, each: least + i }))

/** Every way to split up to 20 things into groups of 2 to 5, with at least two groups and an empty place to spare. */
const invitations: Plan[] = [2, 3, 4, 5].flatMap((each) =>
  Array.from({ length: PLACES - 2 }, (_, i): Plan => ({ kind: 'friends', friends: i + 2, each })).filter(
    (plan) => plan.friends * each <= 20,
  ),
)

/** Groups to build with the sign ×: 2 to 5 of them, of these sizes. */
const times = (sizes: number[], least: number, most: number): Plan[] =>
  sizes
    .flatMap((each) => [2, 3, 4, 5].map((friends): Plan => ({ kind: 'times', friends, each })))
    .filter(({ friends, each }) => friends * each >= least && friends * each <= most)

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
    case 5:
      return [...plansFor(3), ...plansFor(4)]
    case 6:
      return [...plans('share', 5, 1, 4), ...plans('share', 4, 3, 5)]
    case 7:
      return invitations
    case 8:
      return times([2, 3, 4, 5], 4, 20)
    default:
      return [...times([2, 3, 4, 5, 6, 10], 12, 40), ...invitations, ...plansFor(6)]
  }
}
/** The level from which every answer is also written with the sign ×. */
const WITH_SIGN = 8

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
  const setUp = ({ kind, friends: many, each }: Plan, food: EmojiId): Picnic => {
    if (kind === 'times') return multiplying(rng, food, many, each)
    if (kind === 'friends') return inviting(sample(rng, FRIENDS, PLACES), food, many, each)
    const friends = sample(rng, FRIENDS, many)
    return kind === 'share' ? sharing(friends, food, each) : grouping(friends, food, each, pick(rng, [2, 3]))
  }
  return chooseRound(rng, [...here, ...back], weight, count).map((plan, i) => {
    const picnic = setUp(plan, foods[i])
    return level >= WITH_SIGN ? { ...picnic, sentence: sentenceOf(picnic.many, picnic.each) } : picnic
  })
}

/**
 * How many friends were asked to come, when each has had their share: the
 * pile runs out too soon, there is more to give, or it is just right.
 */
export function checkGuests(picnic: Picnic, guests: number): { ok: boolean; say: string } {
  const things = emojiPlural(picnic.food)
  const left = picnic.pile - guests * picnic.each
  if (left === 0) return { ok: true, say: picnic.done }
  if (left > 0) return { ok: false, say: `There are still ${left} ${things} left. More friends can come.` }
  return { ok: false, say: `There are no ${things} for some of the friends. That is too many friends.` }
}

/** Looks at the groups she has built for 3 × 4: they must all be of the right size, and there must be 3. */
export function checkGroups(picnic: Picnic, groups: readonly number[]): { ok: boolean; say: string } {
  const { many, each } = picnic
  const want = `${many} times ${each} is ${many} groups of ${each}.`
  if (groups.length === 0) return { ok: false, say: want }
  if (groups.some((n) => n !== groups[0])) return { ok: false, say: `The groups are not the same. ${want}` }
  if (groups[0] === each && groups.length === many) return { ok: true, say: picnic.done }
  const have = groups.length === 1 ? `1 group of ${groups[0]}` : `${groups.length} groups of ${groups[0]}`
  return { ok: false, say: `That is ${have}. ${want}` }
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
