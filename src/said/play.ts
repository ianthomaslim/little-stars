/** What is said in the games where she builds and tries things: also what comes of trying the wrong one. */
import { bridgeSay, makeBridgeRound, solve, total, tryPlank, wrongPlankSay, type Bridge } from '../games/bridge'
import { makeBagRound, notThatSay, packedSay } from '../games/bag'
import { WAYS, follow, lostSay, makeGardenRound } from '../games/ladybird'
import { makePuppetRound, wrongCardSay } from '../games/puppets'
import { ALBUM_SAY, makeSafari, ONE_MORE } from '../games/safari'
import { lookAgainSay, makeStoryRound, NOT_YET, orderSay, titleSaid, WIND } from '../games/story'
import {
  TOWN_DONE,
  madeSay,
  makeTownRound,
  nameOf,
  showSay as townShowSay,
  turnSay,
  wrongSay as wrongShapeSay,
} from '../games/town'
import { evenly } from '../lib/adapt'
import { pick, type Rng } from '../lib/random'

export function puppetsSay(level: number, rng: Rng): string[] {
  return makePuppetRound(level, rng, true, evenly).flatMap((show) => {
    if (show.kind === 'own') {
      const [who, act, where] = show.cards.map((cards) => pick(rng, cards).text)
      const words = [...show.words]
      for (const [i, word] of [who, act, where].entries()) words[show.gaps[i]] = word
      return [show.say, `${who}! What is it doing?`, `${act}! And where?`, `${words.join(' ')} What a show!`]
    }
    return [
      show.say,
      show.full,
      `${show.hint} ${show.full}`,
      ...show.gaps.flatMap((gap, i) =>
        show.cards[i].flatMap((card, at) =>
          at === show.right[i]
            ? [card.text.replace(/\.$/, '')]
            : [wrongCardSay(show, gap, card, false), wrongCardSay(show, gap, card, true)],
        ),
      ),
    ]
  })
}

/** The planks of one way to fill the gap, as places in the list. */
function fill(bridge: Bridge): number[] {
  const planks = solve(bridge.gap - total(bridge.laid), bridge.planks, bridge.need) ?? []
  return planks.map((plank) => bridge.planks.indexOf(plank))
}

export function bridgeSays(level: number, rng: Rng): string[] {
  return makeBridgeRound(level, rng, evenly).flatMap((bridge) => {
    const way = fill(bridge)
    const steps = way.slice(0, -1).map((at, i) => {
      const left = bridge.gap - total(bridge.laid) - total(way.slice(0, i + 1).map((one) => bridge.planks[one]))
      return `${bridge.planks[at]}. ${left} more to go.`
    })
    const wrong = bridge.planks.flatMap((_, at) =>
      /^(fits|goes)$/.test(tryPlank(bridge, [], at)) ? [] : [wrongPlankSay(bridge, [], at)],
    )
    return [bridge.say, `${bridge.say} ${bridge.hint}`, bridgeSay(bridge, way), ...steps, ...wrong]
  })
}

export function bagSays(level: number, rng: Rng): string[] {
  return [
    'The bag is ready.',
    'Off to school!',
    ...makeBagRound(level, rng, evenly).flatMap((bag) => [
      bag.say,
      bag.hint,
      ...bag.table.map((id, at) => (bag.list.includes(id) ? packedSay(id) : notThatSay(bag, [], at))),
      ...(bag.ordered ? [notThatSay(bag, [], bag.table.indexOf(bag.list[1]))] : []),
      ...(bag.kind === 'count' ? bag.table.map((_, at) => notThatSay(bag, [at], at)) : []),
    ]),
  ]
}

export function safariSays(level: number, rng: Rng): string[] {
  return [
    ONE_MORE,
    ALBUM_SAY,
    ...makeSafari(level, rng, evenly).flatMap((sight) => [sight.say, sight.hint, ...sight.facts]),
  ]
}

export function gardenSays(level: number, rng: Rng): string[] {
  return makeGardenRound(level, rng, evenly).flatMap((garden) => [
    garden.say,
    garden.hint,
    'That is the way to the flower.',
    ...garden.cards.map(({ way, steps }) => (steps > 1 ? `${way}, ${steps}.` : `${way}.`)),
    ...WAYS.map((way) => `That is ${way}.`),
    ...WAYS.map((way) =>
      lostSay(
        garden,
        follow(
          garden,
          Array.from({ length: 5 }, () => ({ way, steps: 1 })),
        ),
      ),
    ),
    ...(garden.leaves.length > 0 ? [lostSay(garden, { cells: [], by: [], end: 'leaf' })] : []),
  ])
}

export function storySays(level: number, rng: Rng): string[] {
  return [
    'You read it to me!',
    'Turn the page.',
    'Now the story is whole again.',
    `${WIND} ${orderSay(0)}`,
    `${NOT_YET} ${orderSay(0)}`,
    `${NOT_YET} ${orderSay(1)}`,
    orderSay(1),
    ...makeStoryRound(level, rng, evenly).flatMap(({ book, guess, jobs }) => [
      titleSaid(book.title),
      ...book.pages.map((page) => page.text),
      ...[...(guess ? [guess] : []), ...jobs].flatMap((job) =>
        job.kind === 'order'
          ? []
          : [
              job.say,
              job.tell,
              ...job.choices.map((choice) => choice.label),
              ...job.choices.map((_, at) => lookAgainSay(job, at)),
            ],
      ),
    ]),
  ]
}

export function townSays(level: number, rng: Rng): string[] {
  return [
    TOWN_DONE,
    ...makeTownRound(level, rng).flatMap((task) => [
      task.say,
      madeSay(task),
      ...task.pieces.flatMap((piece, i) => [
        nameOf(piece),
        townShowSay(task, i),
        ...(task.turning ? [turnSay(task, i)] : []),
        wrongShapeSay(task, i, 'no'),
        wrongShapeSay(task, i, 'turn'),
        ...(task.kind === 'shadow' || task.kind === 'big' ? [wrongShapeSay(task, i, 'hole')] : []),
      ]),
    ]),
  ]
}
