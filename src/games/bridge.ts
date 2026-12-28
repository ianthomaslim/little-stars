/**
 * Bridge Builder: a piece of the bridge is missing, and some animals want to
 * get home. She finds the plank that fits: first by eye, then by counting
 * blocks, then with a ruler, and at last with two or three planks together.
 *
 * A plank that is too short falls in the water and one that is too long gets
 * stuck on the edge, so the bridge itself shows what is wrong with it.
 */
import { emojiPlural, type EmojiId } from '../data/emoji'
import { chooseRound, evenly, type Weigh } from '../lib/adapt'
import { pick, sample, shuffle, type Rng } from '../lib/random'

export type BridgeKind = 'fit' | 'words' | 'blocks' | 'count' | 'ruler' | 'more' | 'two' | 'from' | 'three'

export type Bridge = {
  kind: BridgeKind
  /** What it practises, so that it comes back while it is shaky. */
  key: string
  /** Who wants to cross. */
  who: EmojiId
  /** How long the missing piece is, in blocks or centimetres. */
  gap: number
  /** The longest gap of the level: everything is drawn to one scale. */
  widest: number
  /** Planks that lie there already. */
  laid: number[]
  /** The planks to choose from. */
  planks: number[]
  /** How many of them it takes. */
  need: number
  /** Planks drawn as long as they are, or cards with a number on them. */
  cards: 'planks' | 'blocks' | 'numbers' | 'cm'
  /** The number on the ruler where the gap begins, or null without a ruler. */
  ruler: number | null
  /** The length of the gap is written over it. */
  told: boolean
  /** Mist over the gap: then only the words say which plank it is. */
  mist: boolean
  text: string
  say: string
  /** Said with "show me", and after two wrong planks. */
  hint: string
}

export const BRIDGES = 5

export const TRAVELLERS: EmojiId[] = [
  'rabbit',
  'cat',
  'dog',
  'pig',
  'cow',
  'hedgehog',
  'chicken',
  'goat',
  'monkey',
  'panda',
  'lion',
  'elephant',
]

type Level = { kind: BridgeKind; from: number; to: number; choices: number }

export function bridgeLevel(level: number): Level {
  switch (level) {
    case 1:
      return { kind: 'fit', from: 3, to: 8, choices: 3 }
    case 2:
      return { kind: 'words', from: 3, to: 10, choices: 3 }
    case 3:
      return { kind: 'blocks', from: 3, to: 9, choices: 4 }
    case 4:
      return { kind: 'count', from: 4, to: 10, choices: 3 }
    case 5:
      return { kind: 'ruler', from: 3, to: 10, choices: 3 }
    case 6:
      return { kind: 'ruler', from: 11, to: 20, choices: 3 }
    case 7:
      return { kind: 'more', from: 5, to: 10, choices: 3 }
    case 8:
      return { kind: 'two', from: 7, to: 16, choices: 4 }
    case 9:
      return { kind: 'from', from: 3, to: 8, choices: 4 }
    default:
      return { kind: 'three', from: 11, to: 20, choices: 5 }
  }
}

const range = (from: number, to: number) => Array.from({ length: to - from + 1 }, (_, i) => from + i)
export const total = (planks: readonly number[]) => planks.reduce((sum, plank) => sum + plank, 0)

/** The planks that fill what is left, that many of them, or null when it cannot be done. */
export function solve(left: number, planks: readonly number[], need: number): number[] | null {
  if (need === 0) return left === 0 ? [] : null
  for (const [i, plank] of planks.entries()) {
    if (plank > left) continue
    const rest = solve(
      left - plank,
      planks.filter((_, at) => at !== i),
      need - 1,
    )
    if (rest) return [plank, ...rest]
  }
  return null
}

/** How wide the scene is drawn, and one block or centimetre in it: the planks she picks from are drawn to the same scale. */
export const SCENE_WIDTH = 360
export function unitOf(bridge: Bridge): number {
  if (bridge.kind === 'from') return 20
  return bridge.widest <= 10 ? 25 : bridge.widest <= 16 ? 17 : 14
}

export type Verdict = 'goes' | 'fits' | 'short' | 'long' | 'stuck'

/** What happens to a plank that is put in after those already chosen. */
export function tryPlank(bridge: Bridge, chosen: readonly number[], at: number): Verdict {
  const left = bridge.gap - total(bridge.laid) - total(chosen.map((i) => bridge.planks[i]))
  const plank = bridge.planks[at]
  const need = bridge.need - chosen.length - 1
  if (plank > left) return 'long'
  if (need === 0) return plank === left ? 'fits' : 'short'
  const others = bridge.planks.filter((_, i) => i !== at && !chosen.includes(i))
  return solve(left - plank, others, need) ? 'goes' : 'stuck'
}

const cm = (length: number) => `${length} centimetre${length === 1 ? '' : 's'}`

/** Lengths near the right one, and as many on either side as there is room for. */
function near(rng: Rng, right: number, count: number, least: number, most: number, apart = 1): number[] {
  const others: number[] = []
  for (const step of range(1, 6)) {
    for (const other of shuffle(rng, [right - step * apart, right + step * apart])) {
      if (others.length < count && other >= least && other <= most) others.push(other)
    }
  }
  return others
}

function makeBridge(level: number, about: string, rng: Rng, who: EmojiId, before: number | null): Bridge {
  const { kind, from, to, choices } = bridgeLevel(level)
  const gaps = range(from, to).filter((one) => one !== before)
  const go = `The ${emojiPlural(who)} want to go home.`
  const plain = {
    kind,
    key: `len:${about}`,
    who,
    widest: to,
    laid: [] as number[],
    need: 1,
    ruler: null,
    told: false,
    mist: false,
  }

  switch (kind) {
    case 'fit': {
      const gap = pick(rng, gaps)
      return {
        ...plain,
        gap,
        planks: shuffle(rng, [gap, ...near(rng, gap, choices - 1, 1, to + 2, 2)]),
        cards: 'planks',
        text: 'Find the plank that fits',
        say: `${go} Find the plank that fits.`,
        hint: 'Look how wide the gap is. This one is just as long.',
      }
    }
    case 'words': {
      const longest = about === 'longest'
      const planks = longest ? sample(rng, range(from, to), choices) : sample(rng, range(from, to - 1), choices)
      return {
        ...plain,
        gap: longest ? Math.max(...planks) : Math.min(...planks),
        planks,
        cards: 'planks',
        mist: true,
        text: `Find the ${about} plank`,
        say: `${go} Find the ${about} plank.`,
        hint: longest ? 'The longest is longer than all the others.' : 'The shortest is shorter than all the others.',
      }
    }
    case 'blocks': {
      const gap = pick(rng, gaps)
      return {
        ...plain,
        gap,
        planks: shuffle(rng, [gap, ...near(rng, gap, choices - 1, 2, to + 1)]),
        cards: 'blocks',
        text: 'Count the blocks, and find the plank',
        say: `${go} Count the blocks in the gap, and find the plank.`,
        hint: `The gap is ${gap} blocks long.`,
      }
    }
    case 'count': {
      const gap = pick(rng, gaps)
      return {
        ...plain,
        gap,
        planks: shuffle(rng, [gap, ...near(rng, gap, choices - 1, 2, to + 2)]),
        cards: 'numbers',
        text: 'How many blocks long is the gap?',
        say: `${go} How many blocks long is the gap?`,
        hint: 'Count the blocks, one by one.',
      }
    }
    case 'ruler': {
      const gap = pick(rng, gaps)
      return {
        ...plain,
        gap,
        planks: shuffle(rng, [gap, ...near(rng, gap, choices - 1, 1, to)]),
        cards: 'cm',
        ruler: 0,
        text: 'Read the ruler. How long is the gap?',
        say: `${go} Read the ruler. How long is the gap?`,
        hint: 'The ruler starts at 0. Read the number where the gap ends.',
      }
    }
    case 'more': {
      const gap = Number(about)
      const there = 1 + Math.floor(rng() * (gap - 2))
      const right = gap - there
      const planks = new Set([right, ...(there !== right ? [there] : []), ...near(rng, right, choices, 1, 9)])
      return {
        ...plain,
        key: `bond:${gap}`,
        gap,
        laid: [there],
        planks: shuffle(rng, [...planks].slice(0, choices)),
        cards: 'cm',
        told: true,
        text: `${there} cm and how many more make ${gap} cm?`,
        say: `The gap is ${cm(gap)} long. ${there} and how many more make ${gap}?`,
        hint: `${there} and ${right} make ${gap}.`,
      }
    }
    case 'two': {
      const gap = Number(about)
      const parts = range(Math.max(2, gap - 9), Math.min(9, gap - 2)).filter((one) => one * 2 !== gap)
      const one = pick(rng, parts)
      const pair = [one, gap - one]
      // The others go with none of these, so that there is one pair to find.
      const others = shuffle(rng, range(2, 9)).reduce<number[]>((list, plank) => {
        const taken = [...pair, ...list]
        const pairs = taken.some((other) => other + plank === gap)
        return list.length < choices - 2 && !taken.includes(plank) && !pairs ? [...list, plank] : list
      }, [])
      return {
        ...plain,
        key: `bond:${gap}`,
        gap,
        planks: shuffle(rng, [...pair, ...others]),
        need: 2,
        cards: 'cm',
        told: true,
        text: `Find two planks that make ${gap} cm`,
        say: `The gap is ${cm(gap)} long. Find two planks that make ${gap}.`,
        hint: `${pair[0]} and ${pair[1]} make ${gap}.`,
      }
    }
    case 'from': {
      const gap = pick(rng, gaps)
      const start = 1 + Math.floor(rng() * 4)
      const planks = new Set([gap, gap + start, ...near(rng, gap, choices, 1, 12)])
      return {
        ...plain,
        gap,
        planks: shuffle(rng, [...planks].slice(0, choices)),
        cards: 'cm',
        ruler: start,
        text: 'How long is the gap? Look where it starts!',
        say: 'Look where the gap starts on the ruler, and where it ends. How long is the gap?',
        hint: `It goes from ${start} to ${start + gap}. Count the steps in between.`,
      }
    }
    case 'three': {
      const gap = pick(rng, gaps)
      for (;;) {
        const planks = sample(rng, range(2, 10), choices)
        const answer = solve(gap, planks, 3)
        if (!answer || solve(gap, planks, 2) || solve(gap, planks, 1)) continue
        return {
          ...plain,
          gap,
          planks,
          need: 3,
          cards: 'cm',
          told: true,
          text: `Find three planks that make ${gap} cm`,
          say: `The gap is ${cm(gap)} long. Find three planks that make ${gap}.`,
          hint: `${answer[0]}, ${answer[1]} and ${answer[2]} make ${gap}.`,
        }
      }
    }
  }
}

/** What the turns of a level are about. */
function topics(level: number): string[] {
  const { kind, from, to } = bridgeLevel(level)
  if (kind === 'words') return ['longest', 'shortest']
  if (kind === 'more' || kind === 'two') return range(from, to).map(String)
  if (kind === 'ruler') return [to > 10 ? 'ruler20' : 'ruler']
  return [kind]
}

export function makeBridgeRound(level: number, rng: Rng, weigh: Weigh = evenly): Bridge[] {
  const { kind } = bridgeLevel(level)
  const byGap = kind === 'more' || kind === 'two'
  const abouts = chooseRound(rng, topics(level), (one) => weigh(byGap ? `bond:${one}` : `len:${one}`), BRIDGES)
  const who = sample(rng, TRAVELLERS, BRIDGES)
  const round: Bridge[] = []
  for (const [i, about] of abouts.entries()) {
    round.push(makeBridge(level, about, rng, who[i], round[i - 1]?.gap ?? null))
  }
  return round
}

/** What is said about a plank that does not do. */
export function wrongPlankSay(bridge: Bridge, chosen: readonly number[], at: number): string {
  const plank = bridge.planks[at]
  const verdict = tryPlank(bridge, chosen, at)
  const left = bridge.gap - total(bridge.laid) - total(chosen.map((i) => bridge.planks[i]))
  if (verdict === 'stuck') return `Then we need ${left - plank} more, and we do not have that.`
  const what =
    bridge.cards === 'planks' || bridge.cards === 'blocks'
      ? 'That one'
      : bridge.cards === 'numbers'
        ? `${plank} blocks`
        : cm(plank)
  return `${what} is too ${verdict}.`
}

/** What is said when the bridge is whole. */
export function bridgeSay(bridge: Bridge, chosen: readonly number[]): string {
  const planks = [...bridge.laid, ...chosen.map((i) => bridge.planks[i])]
  if (planks.length === 2) return `${planks[0]} and ${planks[1]} make ${bridge.gap}.`
  if (planks.length === 3) return `${planks[0]}, ${planks[1]} and ${planks[2]} make ${bridge.gap}.`
  if (bridge.cards === 'numbers' || bridge.cards === 'blocks') return `${bridge.gap} blocks. It fits!`
  if (bridge.cards === 'cm') return `${cm(bridge.gap)}. It fits!`
  return 'It fits!'
}
