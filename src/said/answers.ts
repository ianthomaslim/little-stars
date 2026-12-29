/** What is said around a round of a game: while they do it together, and about an answer that is not right yet. */
import { countPhrase, emojiName, emojiPlural } from '../data/emoji'
import { NUMBER_WORDS } from '../data/letters'
import { clockSays } from './clock'
import { checkPlate, courseOf, type Piece } from '../games/feed'
import { missSay, buildDeck, kindFor } from '../games/memory'
import { foodName, friendsLike, makeParty, wishOf } from '../games/party'
import { makeStories } from '../games/peekaboo'
import { checkGroups, checkGuests, checkPlates, makePicnics } from '../games/share'
import { checkPay, countedOn, makeSales, total, type Coin } from '../games/shop'
import { makeOrders } from '../games/feed'
import { evenly } from '../lib/adapt'
import { randInt, sample, type Rng } from '../lib/random'

const word = (n: number) => NUMBER_WORDS[n] ?? String(n)
const near = (rng: Rng, n: number) => Math.max(0, n + randInt(rng, -2, 2))

function feedSays(level: number, rng: Rng): string[] {
  return makeOrders(level, rng, evenly).flatMap((order) => {
    const plate = (counts: number[]): Piece[] =>
      courseOf(order).flatMap(({ food, ten }, i) => Array.from({ length: counts[i] }, () => ({ food, ten })))
    const right = courseOf(order).map(({ count }) => count)
    // One of the foods is wrong at a time, and none of it at all.
    const wrong = right.flatMap((count, at) =>
      [near(rng, count), 0].map((n) => plate(right.map((c, i) => (i === at ? n : c)))),
    )
    const [first] = order.want
    return [
      ...wrong.map((made) => checkPlate(order, made).say),
      ...order.want.map(({ food, count }) => countPhrase(1 + Math.floor(rng() * count), food)),
      `${order.want.map(({ food, count }) => countPhrase(count, food)).join(' and ')}. Now tap the green button to feed Munch.`,
      `The plate is empty. ${order.say}`,
      countPhrase(first.count, first.food),
    ]
  })
}

function shareSays(level: number, rng: Rng): string[] {
  return makePicnics(level, rng, evenly).flatMap((picnic) => {
    const { kind, food, friends, pile, each, many } = picnic
    const things = emojiPlural(food)
    if (kind === 'times') {
      const all = many * each
      const totals = picnic.totals.filter((n) => n !== all)
      return [
        `Let's do it together. Tap the box of ${each}, ${many} times.`,
        'The table is full. Tap a group to take it away.',
        `${many} groups of ${each}. Now tap the green button.`,
        `${many} groups of ${each}. How many ${things} altogether?`,
        `${all} ${things} altogether. Tap ${all}.`,
        ...totals.map((n) => `Not ${n}. Count on from group to group: ${each}, and ${each} more.`),
        ...[[], [each], [each, each + 1], Array.from({ length: near(rng, many) + 1 }, () => each + 1)].map(
          (groups) => checkGroups(picnic, groups).say,
        ),
      ]
    }
    if (kind === 'friends')
      return [
        `Let's do it together. Here are groups of ${each}: one friend for each group.`,
        'One friend for each group. Now tap the green button.',
        'Nobody is here yet. Tap a place to ask a friend.',
        ...[many - 1, many - 2, many + 1].filter((n) => n > 0).map((n) => checkGuests(picnic, n).say),
      ]
    const even = friends.map(() => each)
    const plates = [
      even.map((n, i) => (i === 0 ? n + 1 : i === 1 ? n - 1 : n)),
      even.map((n, i) => (i === 0 ? 0 : n)),
      even.map((n) => n - 1),
      sample(rng, [...even.keys()], even.length).map((i) => (i === 0 ? near(rng, each) : each)),
    ]
    return [
      ...friends.map((friend) => `One for the ${emojiName(friend)}.`),
      `There are no more ${things}. Tap one on a plate to take it back.`,
      `Everyone has ${each}. Now tap the green button.`,
      `The plates are empty. ${picnic.say}`,
      ...plates.map((made) => checkPlates(picnic, made, Math.max(0, pile - made.reduce((a, b) => a + b, 0))).say),
    ]
  })
}

function shopSays(level: number, rng: Rng): string[] {
  return makeSales(level, rng, evenly).flatMap((sale) => {
    const { kind, price, best } = sale
    if (kind === 'count') {
      const sums = countedOn(sale.coins)
      return [
        `That makes ${price}. Tap ${price}.`,
        `${sums.join(', ')}.`,
        ...sale.numbers
          .filter((n) => n !== price)
          .map((n) => `Not ${n}. Biggest coins first: ${sums[0]}, ${sums[1]}, and go on.`),
      ]
    }
    if (kind === 'enough')
      return sale.tags.map(({ item, price: cost }) => {
        const name = emojiName(item)
        const has = `The ${name} costs ${cost}. The ${emojiName(sale.customer!)} has ${price}:`
        if (sale.dear) return cost > price ? `${has} not enough. Tap the ${name}.` : `${has} enough.`
        return cost <= price
          ? `The ${name} costs ${cost}. ${price} is enough: tap the ${name}. ${price} is enough for the ${name}.`
          : `${has} not enough.`
      })
    const trays: Coin[][] = [best, best.slice(0, -1), [...best, 1], [...best, best[0]], sample(rng, sale.purse, 2)]
    return [
      ...trays.filter((tray) => tray.length > 0).map((tray) => checkPay(sale, tray).say),
      `${total(best)}. Now tap the green button${kind === 'change' ? '' : ' to pay'}.`,
      `The tray is empty. ${sale.say}`,
    ]
  })
}

function partySays(level: number, rng: Rng): string[] {
  const party = makeParty(level, rng, evenly)
  return [
    "Party time! Make the graph, and we'll see what they like.",
    'Party time! Now one star is 2 friends.',
    'Now you make the other lines.',
    ...party.foods.flatMap((food, i) => {
      const [name, votes] = [foodName(food), party.votes[i]]
      const has = near(rng, votes)
      return [
        wishOf(rng, food),
        wishOf(rng, food, true),
        friendsLike(votes, name),
        `Not ${name}. ${wishOf(rng, food)}`,
        `That is ${has}. ${has > votes ? 'Too many! ' : ''}${friendsLike(votes, name)}`,
      ]
    }),
  ]
}

function storySays(level: number, rng: Rng): string[] {
  return [
    'Three kinds this time. Listen to the story.',
    'Two things happen this time. Listen to the story.',
    'How many were there at first? Listen to the story.',
    'Peekaboo!',
    ...makeStories(level, rng, evenly).flatMap(({ sum, ask, look, answer, signed }) => [
      ...(signed ? [`${sum.left} ${sum.sign === '+' ? 'and' : 'take away'} ${sum.right}. ${ask}`] : []),
      `${near(rng, answer)}? Let's peek! ${look}`,
      `${word(answer)}! Tap the number ${answer}.`,
    ]),
  ]
}

function memorySays(level: number, rng: Rng): string[] {
  const kind = kindFor(level)
  const deck = buildDeck(level, rng, evenly)
  return deck.slice(1).map((card, i) => missSay(kind, deck[i], card))
}

/** One round of a level, and what is said around it. */
export const ANSWERS = {
  clock: clockSays,
  feed: feedSays,
  share: shareSays,
  shop: shopSays,
  party: partySays,
  peekaboo: storySays,
  memory: memorySays,
} satisfies Record<string, (level: number, rng: Rng) => string[]>
