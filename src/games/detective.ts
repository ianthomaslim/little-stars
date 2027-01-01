/**
 * Detective: somebody has eaten the cake, and it was one of these little monsters. She hears what is known about it
 * ("It has a hat") and sends home everybody who cannot have been it, until one is left. That one owns up, and nobody
 * is cross.
 *
 * It is about listening exactly, ruling out, and the little words that go with it: not, and, or, next to, bigger than.
 * Here are the rules and the words. A clue knows whom it fits, and what a monster says about itself: that is the reason
 * why it may go, and also why it has to stay.
 */
import type { EmojiId } from '../data/emoji'
import { chooseRound, evenly, type Weigh } from '../lib/adapt'
import { pick, randInt, sample, shuffle, type Rng } from '../lib/random'

/** How many cases there are in a round. */
export const CASES = 5

// ------------------------------------------------------------ the monsters

/** Every colour has a shape of its own (see DetectiveArt.tsx), so that colour is never all there is to go by. */
export const COLOURS = ['blue', 'red', 'green', 'yellow', 'purple', 'orange'] as const
export type Colour = (typeof COLOURS)[number]
export const HATS = ['top', 'party', 'bobble', 'cap'] as const
export type Hat = (typeof HATS)[number]
export const THINGS = ['balloon', 'flower', 'umbrella', 'teddy'] as const
export type Thing = (typeof THINGS)[number]
export const THING_EMOJI: Record<Thing, EmojiId> = {
  balloon: 'balloon',
  flower: 'tulip',
  umbrella: 'umbrella',
  teddy: 'teddy',
}
/** What its foot looks like from below, and so what its footprint looks like. */
export const FEET = ['toes', 'flipper', 'star', 'waves', 'dots'] as const
export type Foot = (typeof FEET)[number]

const NAMES = ['Bobo', 'Zaza', 'Momo', 'Pip', 'Lulu', 'Dodo', 'Nini', 'Tuk', 'Fizz', 'Gogo', 'Mimi', 'Zip'] as const

export type Monster = {
  name: string
  colour: Colour
  eyes: 1 | 2 | 3
  hat: Hat | null
  glasses: boolean
  coat: 'plain' | 'spots' | 'stripes'
  holds: Thing | null
  /** On its tummy, where the clues are about numbers. */
  number: number | null
  /** Where the clues are about footprints. */
  foot: Foot | null
}

const MARKS = ['hat', 'glasses', 'spots', 'stripes', ...THINGS] as const
export type Mark = (typeof MARKS)[number]

export function has(monster: Monster, mark: Mark): boolean {
  if (mark === 'hat') return monster.hat !== null
  if (mark === 'glasses') return monster.glasses
  if (mark === 'spots' || mark === 'stripes') return monster.coat === mark
  return monster.holds === mark
}

// ------------------------------------------------------------ the clues

/** What can be drawn on the card of a clue. */
export type Pic = { mark: Mark } | { colour: Colour } | { eyes: number } | { text: string } | { foot: Foot }
/**
 * How the pictures on a card belong together. Somebody unknown sits next to, left or right of, or between those that
 * are drawn, or at the end of the row. A number that is bigger than what is written is a big question mark beside it.
 */
type Join = 'or' | 'and' | 'next' | 'left' | 'right' | 'between' | 'ends' | 'more' | 'fewer' | 'after' | 'before'
export type Sign = { pics: readonly Pic[]; join?: Join; not?: boolean }

export type Clue = {
  say: string
  sign: Sign
  /** What it is about. A case has no two clues about the same. */
  about: string
  /** Could it be the one at this place in the row? */
  fits: (line: readonly Monster[], at: number) => boolean
  /** What the one at this place says about itself: why it can go home, or why it has to stay. */
  why: (line: readonly Monster[], at: number) => string
  /** Everything `why` can come to. */
  whys: readonly string[]
  /** Whether it can be used with these monsters. */
  clear?: (line: readonly Monster[]) => boolean
  /** Where it is about a number: which numbers it can be. */
  test?: (n: number) => boolean
}

const WITH: Record<Mark, string> = {
  hat: 'a hat',
  glasses: 'glasses',
  spots: 'spots',
  stripes: 'stripes',
  balloon: 'a balloon',
  flower: 'a flower',
  umbrella: 'an umbrella',
  teddy: 'a teddy',
}
const WITHOUT: Record<Mark, string> = {
  hat: 'no hat',
  glasses: 'no glasses',
  spots: 'no spots',
  stripes: 'no stripes',
  balloon: 'no balloon',
  flower: 'no flower',
  umbrella: 'no umbrella',
  teddy: 'no teddy',
}
const aboutOf = (mark: Mark): string =>
  mark === 'hat' || mark === 'glasses' ? mark : mark === 'spots' || mark === 'stripes' ? 'coat' : 'thing'
const eyesOf = (n: number): string => `${n} ${n === 1 ? 'eye' : 'eyes'}`

const iHave = (monster: Monster, mark: Mark): string => `I have ${has(monster, mark) ? WITH[mark] : WITHOUT[mark]}.`
const bothWays = (mark: Mark): string[] => [`I have ${WITH[mark]}.`, `I have ${WITHOUT[mark]}.`]
const iAm = (colour: Colour): string => `I am ${colour}.`

/** Colours that look alike to some children: where one of them is asked for, the other is not in the picture. */
const ALIKE: readonly (readonly Colour[])[] = [
  ['red', 'green'],
  ['orange', 'green'],
  ['red', 'orange'],
  ['blue', 'purple'],
]
const plainColours =
  (...meant: Colour[]) =>
  (line: readonly Monster[]): boolean =>
    line.every(
      ({ colour }) =>
        meant.includes(colour) || !ALIKE.some((two) => two.includes(colour) && meant.some((one) => two.includes(one))),
    )

const markClue = (mark: Mark, not = false): Clue => ({
  say: not ? `It does not have ${WITH[mark]}.` : `It has ${WITH[mark]}.`,
  sign: { pics: [{ mark }], not },
  about: aboutOf(mark),
  fits: (line, at) => has(line[at], mark) !== not,
  why: (line, at) => iHave(line[at], mark),
  whys: bothWays(mark),
})

const colourClue = (colour: Colour, not = false): Clue => ({
  say: not ? `It is not ${colour}.` : `It is ${colour}.`,
  sign: { pics: [{ colour }], not },
  about: 'colour',
  fits: (line, at) => (line[at].colour === colour) !== not,
  why: (line, at) => iAm(line[at].colour),
  whys: COLOURS.map(iAm),
  clear: plainColours(colour),
})

const EYES = [1, 2, 3] as const
const iSee = (monster: Monster): string => `I have ${eyesOf(monster.eyes)}.`
const eyesClue = (eyes: number, than?: 'more' | 'fewer' | 'not'): Clue => ({
  say:
    than === 'not'
      ? `It does not have ${eyesOf(eyes)}.`
      : than
        ? `It has ${than} than ${eyesOf(eyes)}.`
        : `It has ${eyesOf(eyes)}.`,
  sign: { pics: [{ eyes }], not: than === 'not', join: than === 'not' ? undefined : than },
  about: 'eyes',
  fits: (line, at) => {
    const mine = line[at].eyes
    return than === 'more' ? mine > eyes : than === 'fewer' ? mine < eyes : (mine === eyes) !== (than === 'not')
  },
  why: (line, at) => iSee(line[at]),
  whys: EYES.map((n) => `I have ${eyesOf(n)}.`),
})

/** Two things in one clue: both of them, one or the other, or neither. */
type Two = 'and' | 'or' | 'neither'
const twoClue = (a: Mark, b: Mark, join: Two): Clue => {
  const none = `I have ${WITHOUT[a]} and ${WITHOUT[b]}.`
  const both = `I have ${WITH[a]} and ${WITH[b]}.`
  return {
    say: join === 'neither' ? `It has ${WITHOUT[a]} and ${WITHOUT[b]}.` : `It has ${WITH[a]} ${join} ${WITH[b]}.`,
    sign: { pics: [{ mark: a }, { mark: b }], join: join === 'or' ? 'or' : 'and', not: join === 'neither' },
    about: `${aboutOf(a)} ${aboutOf(b)}`,
    fits: (line, at) => {
      const [one, other] = [has(line[at], a), has(line[at], b)]
      return join === 'and' ? one && other : join === 'or' ? one || other : !one && !other
    },
    why: (line, at) => {
      const me = line[at]
      const [one, other] = [has(me, a), has(me, b)]
      if (!one && !other) return none
      if (one && other) return both
      // One of the two: what there is, or, where it needs both, what is missing.
      return iHave(me, (join === 'and') === one ? b : a)
    },
    whys: [none, both, ...bothWays(a), ...bothWays(b)],
  }
}

const twoColours = (a: Colour, b: Colour): Clue => ({
  say: `It is ${a} or ${b}.`,
  sign: { pics: [{ colour: a }, { colour: b }], join: 'or' },
  about: 'colour',
  fits: (line, at) => line[at].colour === a || line[at].colour === b,
  why: (line, at) => iAm(line[at].colour),
  whys: COLOURS.map(iAm),
  clear: plainColours(a, b),
})

/** Somebody in the row who is easy to find, and the only one of that kind. */
type Ref = Mark | Colour
const isColour = (ref: Ref): ref is Colour => (COLOURS as readonly string[]).includes(ref)
const THE: Record<Mark, string> = {
  hat: 'the one with the hat',
  glasses: 'the one with glasses',
  spots: 'the one with spots',
  stripes: 'the one with stripes',
  balloon: 'the one with the balloon',
  flower: 'the one with the flower',
  umbrella: 'the one with the umbrella',
  teddy: 'the one with the teddy',
}
const theOne = (ref: Ref): string => (isColour(ref) ? `the ${ref} one` : THE[ref])
const picOf = (ref: Ref): Pic => (isColour(ref) ? { colour: ref } : { mark: ref })
const isIt = (monster: Monster, ref: Ref): boolean => (isColour(ref) ? monster.colour === ref : has(monster, ref))
const whereIs = (line: readonly Monster[], ref: Ref): number => line.findIndex((monster) => isIt(monster, ref))
const only =
  (...refs: Ref[]) =>
  (line: readonly Monster[]): boolean =>
    refs.every(
      (ref) => line.filter((one) => isIt(one, ref)).length === 1 && (!isColour(ref) || plainColours(ref)(line)),
    )

const MYSELF = 'I cannot sit next to myself!'
const nextClue = (ref: Ref): Clue => {
  const [near, far] = ['I sit right next to it.', 'I sit too far away.']
  return {
    say: `It sits next to ${theOne(ref)}.`,
    sign: { pics: [picOf(ref)], join: 'next' },
    about: 'place',
    fits: (line, at) => Math.abs(whereIs(line, ref) - at) === 1,
    why: (line, at) => {
      const away = Math.abs(whereIs(line, ref) - at)
      return away === 0 ? MYSELF : away === 1 ? near : far
    },
    whys: [MYSELF, near, far],
    clear: only(ref),
  }
}

const sideClue = (ref: Ref, side: 'left' | 'right'): Clue => {
  const me = 'That is me, and I sit here!'
  const [left, right] = ['I sit on the left.', 'I sit on the right.']
  return {
    say: `It sits on the ${side} of ${theOne(ref)}.`,
    sign: { pics: [picOf(ref)], join: side },
    about: 'place',
    fits: (line, at) => (side === 'left' ? at < whereIs(line, ref) : at > whereIs(line, ref)),
    why: (line, at) => {
      const there = whereIs(line, ref)
      return at === there ? me : at < there ? left : right
    },
    whys: [me, left, right],
    clear: only(ref),
  }
}

const betweenClue = (a: Ref, b: Ref): Clue => {
  const [inside, outside] = ['I sit between them.', 'I do not sit between them.']
  const fits = (line: readonly Monster[], at: number) => {
    const [one, other] = [whereIs(line, a), whereIs(line, b)]
    return at > Math.min(one, other) && at < Math.max(one, other)
  }
  return {
    say: `It sits between ${theOne(a)} and ${theOne(b)}.`,
    sign: { pics: [picOf(a), picOf(b)], join: 'between' },
    about: 'place',
    fits,
    why: (line, at) => (fits(line, at) ? inside : outside),
    whys: [inside, outside],
    clear: (line) => only(a, b)(line) && whereIs(line, a) !== whereIs(line, b),
  }
}

const endClue = (not = false): Clue => {
  const [end, middle] = ['I sit at the end.', 'I sit in the middle.']
  const atEnd = (line: readonly Monster[], at: number) => at === 0 || at === line.length - 1
  return {
    say: not ? 'It does not sit at the end of the row.' : 'It sits at the end of the row.',
    sign: { pics: [], join: 'ends', not },
    about: 'place',
    fits: (line, at) => atEnd(line, at) !== not,
    why: (line, at) => (atEnd(line, at) ? end : middle),
    whys: [end, middle],
  }
}

const range = (from: number, to: number): number[] => Array.from({ length: to - from + 1 }, (_, i) => from + i)
const myNumber = (n: number): string => `My number is ${n}.`

/** The numbers that are in play: up to 10, or up to 20. */
const numberClue = (
  words: string,
  sign: Sign,
  test: (n: number) => boolean,
  upTo: 10 | 20,
  edges: readonly number[] = [],
): Clue => ({
  say: `Its number ${words}.`,
  sign,
  about: words.replace(/\d+/g, '').trim(),
  fits: (line, at) => test(line[at].number ?? 0),
  why: (line, at) => myNumber(line[at].number ?? 0),
  whys: range(1, upTo).map(myNumber),
  // Is 10 between 10 and 15? Nobody has to know: it is not there.
  clear: (line) => line.every(({ number }) => number !== null && !edges.includes(number)),
  test,
})
const biggerClue = (n: number, upTo: 10 | 20 = 10) =>
  numberClue(`is bigger than ${n}`, { pics: [{ text: `${n}` }], join: 'more' }, (one) => one > n, upTo)
const smallerClue = (n: number, upTo: 10 | 20 = 10) =>
  numberClue(`is smaller than ${n}`, { pics: [{ text: `${n}` }], join: 'fewer' }, (one) => one < n, upTo)
const notNumber = (n: number, upTo: 10 | 20 = 10) =>
  numberClue(`is not ${n}`, { pics: [{ text: `${n}` }], not: true }, (one) => one !== n, upTo)
const afterClue = (n: number) =>
  numberClue(`comes just after ${n}`, { pics: [{ text: `${n}` }], join: 'after' }, (one) => one === n + 1, 20)
const beforeClue = (n: number) =>
  numberClue(`comes just before ${n}`, { pics: [{ text: `${n}` }], join: 'before' }, (one) => one === n - 1, 20)
const withinClue = (a: number, b: number) =>
  numberClue(
    `is between ${a} and ${b}`,
    { pics: [{ text: `${a}` }, { text: `${b}` }], join: 'between' },
    (one) => one > a && one < b,
    20,
    [a, b],
  )
const tenAnd = (n: number) =>
  numberClue(`is 10 and ${n}`, { pics: [{ text: '10' }, { text: `${n}` }], join: 'and' }, (one) => one === 10 + n, 20)

const SAME_FOOT = 'My foot looks just like that.'
const OTHER_FOOT = 'My foot looks different.'
export const footClue = (foot: Foot): Clue => ({
  say: 'Its foot looks like this.',
  sign: { pics: [{ foot }] },
  about: 'foot',
  fits: (line, at) => line[at].foot === foot,
  why: (line, at) => (line[at].foot === foot ? SAME_FOOT : OTHER_FOOT),
  whys: [SAME_FOOT, OTHER_FOOT],
})

/** Everything that can be known, kind by kind. */
const WEARS: readonly Mark[] = ['hat', 'glasses']
const PLAIN: readonly Clue[] = [
  ...MARKS.map((mark) => markClue(mark)),
  ...COLOURS.map((colour) => colourClue(colour)),
  ...EYES.map((n) => eyesClue(n)),
]
const NOTS: readonly Clue[] = [
  ...MARKS.map((mark) => markClue(mark, true)),
  ...COLOURS.map((colour) => colourClue(colour, true)),
  ...EYES.map((n) => eyesClue(n, 'not')),
]
const THAN: readonly Clue[] = [eyesClue(1, 'more'), eyesClue(2, 'more'), eyesClue(2, 'fewer'), eyesClue(3, 'fewer')]
const PAIRS: readonly (readonly [Mark, Mark])[] = [
  ['hat', 'glasses'],
  ['hat', 'spots'],
  ['hat', 'stripes'],
  ['glasses', 'spots'],
  ['glasses', 'stripes'],
]
const ORS: readonly Clue[] = [
  ...PAIRS.map(([a, b]) => twoClue(a, b, 'or')),
  twoClue('balloon', 'flower', 'or'),
  twoClue('umbrella', 'teddy', 'or'),
  twoColours('green', 'yellow'),
  twoColours('green', 'blue'),
  twoColours('red', 'blue'),
  twoColours('red', 'yellow'),
  twoColours('purple', 'yellow'),
  twoColours('purple', 'green'),
  twoColours('orange', 'yellow'),
  twoColours('orange', 'blue'),
]
const ANDS: readonly Clue[] = [
  ...PAIRS.map(([a, b]) => twoClue(a, b, 'and')),
  twoClue('hat', 'glasses', 'neither'),
  twoClue('glasses', 'spots', 'neither'),
]
const REFS: readonly Ref[] = [...MARKS, ...COLOURS]
const PLACES: readonly Clue[] = [
  ...REFS.map(nextClue),
  ...REFS.flatMap((ref) => [sideClue(ref, 'left'), sideClue(ref, 'right')]),
  ...WEARS.flatMap((one) => THINGS.map((thing) => betweenClue(one, thing))),
  betweenClue('hat', 'glasses'),
  endClue(),
  endClue(true),
]
const TO_TEN: readonly Clue[] = [
  ...range(2, 8).map((n) => biggerClue(n)),
  ...range(3, 9).map((n) => smallerClue(n)),
  ...range(1, 10).map((n) => notNumber(n)),
]
/** To 20: first roughly where it is, then exactly. */
const ROUGHLY: readonly Clue[] = [
  ...[10, 12, 13, 15].map((n) => biggerClue(n, 20)),
  ...[12, 14, 15, 17].map((n) => smallerClue(n, 20)),
  ...range(11, 19).map((n) => notNumber(n, 20)),
  withinClue(10, 15),
  withinClue(11, 14),
  withinClue(12, 16),
  withinClue(13, 18),
  withinClue(14, 19),
  withinClue(15, 20),
]
const EXACTLY: readonly Clue[] = [
  ...range(10, 18).map(afterClue),
  ...range(12, 20).map(beforeClue),
  ...range(1, 9).map(tenAnd),
]
const PRINTS: readonly Clue[] = FEET.map(footClue)

// ------------------------------------------------------------ her own questions

/** What she can ask the door-keeper, and what is known then. */
export type Question = { ask: string; sign: Sign; about: string; yes: Clue; no: Clue }

const question = (ask: string, yes: Clue, no: Clue): Question => ({ ask, sign: yes.sign, about: yes.about, yes, no })
const QUESTIONS: readonly Question[] = [
  ...MARKS.map((mark) => question(`Does it have ${WITH[mark]}?`, markClue(mark), markClue(mark, true))),
  ...COLOURS.map((colour) => question(`Is it ${colour}?`, colourClue(colour), colourClue(colour, true))),
  ...EYES.map((n) => question(`Does it have ${eyesOf(n)}?`, eyesClue(n), eyesClue(n, 'not'))),
]
/** What is known once it has been asked: the one who did it has it, or has it not. */
export const answerTo = ({ yes, no }: Question, line: readonly Monster[], culprit: number): Clue =>
  yes.fits(line, culprit) ? yes : no
export const answerSay = (asked: Question, answer: Clue): string =>
  `${answer === asked.yes ? 'Yes!' : 'No!'} ${answer.say}`

// ------------------------------------------------------------ what has happened

export const CRIMES = {
  cake: { emoji: 'cake', say: 'Somebody has eaten the cake!', mine: 'It was me. It was so yummy!' },
  ball: { emoji: 'ball', say: 'Somebody has taken the ball!', mine: 'It was me. I love to play!' },
  key: { emoji: 'key', say: 'Somebody has hidden the key!', mine: 'It was me. I was sitting on it!' },
  sock: { emoji: 'sock', say: 'Somebody has taken my sock!', mine: 'It was me. My nose was so cold!' },
  crayon: { emoji: 'crayon', say: 'Somebody has painted on the wall!', mine: 'It was me. Do you like my picture?' },
  cookie: { emoji: 'cookie', say: 'Somebody has eaten all the cookies!', mine: 'It was me. They were so crunchy!' },
} as const satisfies Record<string, { emoji: EmojiId; say: string; mine: string }>
export type CrimeId = keyof typeof CRIMES
const CRIME_IDS = Object.keys(CRIMES) as CrimeId[]

// ------------------------------------------------------------ a case

type Kind = 'one' | 'two' | 'not' | 'place' | 'or' | 'number' | 'prints' | 'ask'

export type Case = {
  /** What it practises. */
  key: string
  kind: Kind
  /** The first of a kind is done together. */
  guide: string
  crime: CrimeId
  line: readonly Monster[]
  /** Who it was. */
  culprit: number
  /** One after the other. In the last kind of case there are none: she asks. */
  clues: readonly Clue[]
  questions: readonly Question[]
  /** The print on the floor, lying any way round, and the feet it could come from. */
  print: { foot: Foot; feet: readonly Foot[]; turn: number } | null
  /** Side by side whatever the screen, because it matters who sits where. */
  inRow: boolean
}

/** What kind of cases a level has. Of two alike, one comes as often again. */
type Plan = { kind: Kind; size: readonly [number, number]; clues: readonly (readonly Clue[])[] }
const LEVELS: readonly (readonly Plan[])[] = [
  [{ kind: 'one', size: [3, 3], clues: [PLAIN] }],
  [{ kind: 'two', size: [4, 4], clues: [PLAIN, PLAIN] }],
  [
    { kind: 'not', size: [4, 4], clues: [NOTS, PLAIN] },
    { kind: 'not', size: [4, 4], clues: [PLAIN, NOTS] },
    { kind: 'not', size: [4, 4], clues: [NOTS, NOTS] },
    { kind: 'two', size: [4, 4], clues: [PLAIN, PLAIN] },
  ],
  [
    { kind: 'two', size: [5, 6], clues: [PLAIN, THAN, PLAIN] },
    { kind: 'two', size: [5, 6], clues: [THAN, PLAIN, PLAIN] },
    { kind: 'not', size: [5, 6], clues: [PLAIN, NOTS, PLAIN] },
    { kind: 'not', size: [5, 6], clues: [NOTS, THAN, PLAIN] },
  ],
  [
    { kind: 'place', size: [4, 4], clues: [PLACES, PLAIN] },
    { kind: 'place', size: [4, 5], clues: [PLACES, PLAIN] },
    { kind: 'place', size: [5, 5], clues: [PLACES, NOTS] },
  ],
  [
    { kind: 'or', size: [5, 5], clues: [ORS, PLAIN] },
    { kind: 'or', size: [5, 6], clues: [ORS, ANDS] },
    { kind: 'or', size: [5, 6], clues: [NOTS, ORS, PLAIN] },
    { kind: 'not', size: [5, 6], clues: [NOTS, NOTS, PLAIN] },
  ],
  [
    { kind: 'number', size: [4, 4], clues: [TO_TEN, TO_TEN] },
    { kind: 'number', size: [5, 5], clues: [TO_TEN, TO_TEN] },
    { kind: 'number', size: [5, 6], clues: [TO_TEN, TO_TEN, TO_TEN] },
  ],
  [
    { kind: 'number', size: [5, 5], clues: [ROUGHLY, EXACTLY] },
    { kind: 'number', size: [5, 6], clues: [ROUGHLY, ROUGHLY, EXACTLY] },
    { kind: 'number', size: [5, 5], clues: [ROUGHLY, ROUGHLY] },
  ],
  [
    { kind: 'prints', size: [4, 4], clues: [PRINTS, PLAIN] },
    { kind: 'prints', size: [5, 5], clues: [PRINTS, PLAIN] },
    { kind: 'prints', size: [5, 5], clues: [PRINTS, NOTS] },
  ],
  [{ kind: 'ask', size: [6, 6], clues: [] }],
]

/** How she looks without her colour: two in a row are never the same but for that. */
const looks = ({ eyes, hat, glasses, coat, holds, number }: Monster): string =>
  [eyes, hat !== null, glasses, coat, holds, number].join()

/** Numbers that are easily mixed up: neighbours, and 4 for 14. */
function numbersFor(rng: Rng, count: number, upTo: 10 | 20): number[] {
  if (upTo === 10) return sample(rng, range(1, 10), count)
  const first = randInt(rng, 11, 19)
  const near = [first - 1, first + 1, first - 2, first + 2, first + 3, first - 10, first - 3, 20]
  return shuffle(rng, [first, ...sample(rng, [...new Set(near.filter((n) => n > 0 && n <= 20))], count - 1)])
}

function lineUp(rng: Rng, count: number, kind: Kind, level: number): Monster[] {
  const names = sample(rng, NAMES, count)
  const colours = sample(rng, COLOURS, Math.max(3, count - 1))
  const things = sample(rng, THINGS, 2)
  const numbers = kind === 'number' ? numbersFor(rng, count, level < 8 ? 10 : 20) : null
  const feet = kind === 'prints' ? sample(rng, FEET, 3) : null
  return names.map((name, i) => ({
    name,
    colour: pick(rng, colours),
    eyes: pick(rng, EYES),
    hat: rng() < 0.5 ? pick(rng, HATS) : null,
    glasses: rng() < 0.45,
    // A number needs the whole tummy.
    coat: numbers ? 'plain' : pick(rng, ['plain', 'spots', 'stripes'] as const),
    holds: numbers || rng() < 0.45 ? null : pick(rng, things),
    number: numbers ? numbers[i] : null,
    foot: feet ? pick(rng, feet) : null,
  }))
}

/** What has been said in this round already, and what it was about: there is always something new to listen for. */
type Heard = { clues: Set<string>; about: Map<string, number> }
/** Two footprints are two clues, though the words are the same. */
const idOf = ({ say, sign }: Clue): string => say + JSON.stringify(sign.pics)

/**
 * Clues that lead to one and only one. Every one of them sends home somebody who is still there, and leaves enough for
 * the next.
 */
function follow(
  rng: Rng,
  line: readonly Monster[],
  culprit: number,
  plan: readonly (readonly Clue[])[],
  there: readonly number[],
  heard: Heard,
  topics: readonly string[] = [],
): Clue[] | null {
  const [pool, ...rest] = plan
  const open = shuffle(
    rng,
    pool.filter(
      (clue) =>
        !topics.includes(clue.about) &&
        !heard.clues.has(idOf(clue)) &&
        (!clue.clear || clue.clear(line)) &&
        clue.fits(line, culprit),
    ),
  ).sort((a, b) => (heard.about.get(a.about) ?? 0) - (heard.about.get(b.about) ?? 0))
  for (const clue of open) {
    const left = there.filter((at) => clue.fits(line, at))
    if (left.length === there.length || (rest.length === 0 ? left.length !== 1 : left.length <= rest.length)) continue
    if (rest.length === 0) return [clue]
    const more = follow(rng, line, culprit, rest, left, heard, [...topics, clue.about])
    if (more) return [clue, ...more]
  }
  return null
}

/** Four questions that tell in the end who it was, in whatever order they are asked. None of them does it alone. */
function questionsFor(rng: Rng, line: readonly Monster[], culprit: number): Question[] | null {
  const everybody = line.map((_, at) => at)
  const useful = shuffle(rng, QUESTIONS).filter((one) => {
    if (one.yes.clear && !one.yes.clear(line)) return false
    const answer = answerTo(one, line, culprit)
    const left = everybody.filter((at) => answer.fits(line, at))
    return left.length > 1 && left.length < line.length
  })
  const four: Question[] = []
  for (const one of useful) if (four.length < 4 && !four.some(({ about }) => about === one.about)) four.push(one)
  if (four.length < 4) return null
  const left = everybody.filter((at) => four.every((one) => answerTo(one, line, culprit).fits(line, at)))
  return left.length === 1 ? four : null
}

const TURNS = [95, 130, 180, 215, 260] as const

function makeCase(rng: Rng, plan: Plan, level: number, crime: CrimeId, heard: Heard): Case {
  const { kind } = plan
  for (let tries = 1; ; tries++) {
    const line = lineUp(rng, randInt(rng, ...plan.size), kind, level)
    if (new Set(line.map(looks)).size < line.length) continue
    const culprit = randInt(rng, 0, line.length - 1)
    const everybody = line.map((_, at) => at)
    const questions = kind === 'ask' ? questionsFor(rng, line, culprit) : []
    // Now and then there is nothing new to say about them: what was heard longest ago may come again.
    if (tries % 100 === 0) {
      const [oldest] = heard.clues
      heard.clues.delete(oldest)
    }
    const clues = kind === 'ask' ? [] : follow(rng, line, culprit, plan.clues, everybody, heard)
    if (!clues || !questions) continue
    for (const clue of clues) {
      heard.clues.add(idOf(clue))
      heard.about.set(clue.about, (heard.about.get(clue.about) ?? 0) + 1)
    }
    const foot = line[culprit].foot
    return {
      key: `clue:${kind}`,
      kind,
      guide: `detective-${kind}`,
      crime,
      line,
      culprit,
      clues,
      questions,
      print: foot && {
        foot,
        feet: shuffle(rng, [
          foot,
          ...sample(
            rng,
            FEET.filter((one) => one !== foot),
            2,
          ),
        ]),
        turn: pick(rng, TURNS),
      },
      inRow: kind === 'place',
    }
  }
}

/** A round of five cases. Something else has happened every time. */
export function makeDetectiveRound(level: number, rng: Rng, weigh: Weigh = evenly): Case[] {
  const plans = LEVELS[Math.max(0, Math.min(LEVELS.length, level) - 1)]
  const crimes = shuffle(rng, CRIME_IDS)
  const heard: Heard = { clues: new Set(), about: new Map() }
  const names = new Set<string>()
  return chooseRound(rng, plans, ({ kind }) => weigh(`clue:${kind}`), CASES).map((plan, i) => {
    const one = makeCase(rng, plan, level, crimes[i], heard)
    // They all meet at the end of the round, and there each has a name of its own.
    const mine = one.line[one.culprit]
    const free = NAMES.filter((name) => !names.has(name) && !one.line.some((other) => other.name === name))
    const name = names.has(mine.name) ? pick(rng, free) : mine.name
    names.add(name)
    return { ...one, line: one.line.map((monster) => (monster === mine ? { ...mine, name } : monster)) }
  })
}

// ------------------------------------------------------------ what is said

export const WHO = 'Who was it?'
export const SEND = 'Who can go home?'
export const NEXT = 'Next clue!'
export const LOOK_PRINT = 'Look, a footprint! Which foot made it?'
export const FOOT_FITS = 'Yes, it fits!'
export const FOOT_NO = 'No, it does not fit. Look at the shape.'
export const ASK = 'What do you want to ask?'
export const ASK_MORE = 'Ask something else.'
export const NOBODY = 'Nobody can go home now.'
/** It sent home half of them, or more. */
export const GOOD = 'Good question!'
export const DOOR = 'The bear saw it all. He only says yes or no.'
export const TAP_HERE = 'Tap here.'
export const PARTY = 'Case closed! You are a great detective. Here is a new cake for everybody!'
export const tickled = ({ name }: Monster): string => `I am ${name}!`

/** What is asked about a clue, with what was said before it. */
export const askSay = (kind: Kind, clue: Clue): string => `${clue.say} ${kind === 'one' ? WHO : SEND}`

/** The beginning of a case. Who the bear is has to be said only once. */
export function openSay({ crime, kind, clues }: Case, first = true): string {
  const { say } = CRIMES[crime]
  if (kind === 'prints') return `${say} ${LOOK_PRINT}`
  return kind === 'ask' ? `${say} ${first ? `${DOOR} ` : ''}${ASK}` : `${say} ${askSay(kind, clues[0])}`
}
/** What is in the bubble to begin with. Later it is the clue it is about. */
export const openText = ({ kind, clues }: Case): string =>
  kind === 'prints' ? LOOK_PRINT : kind === 'ask' ? ASK : clues[0].say

/** Somebody who cannot have been it goes home, and says why. */
export const byeSay = (clue: Clue, line: readonly Monster[], at: number): string => `${clue.why(line, at)} Bye-bye!`
/** Somebody is to go home who could still have been it. */
export const waitSay = (clue: Clue, line: readonly Monster[], at: number): string =>
  `Wait! ${clue.why(line, at)} It could be me!`
/** With one clue and one answer: it was somebody else. */
export const notMeSay = (clue: Clue, line: readonly Monster[], at: number): string =>
  `${clue.why(line, at)} It was not me!`

/** Who can go home once this is known. */
export const homeward = (clue: Clue, line: readonly Monster[], there: readonly number[]): number[] =>
  there.filter((at) => !clue.fits(line, at))

/** All sentences a level can use, whatever comes up in a round. */
export function everythingSaid(level: number): string[] {
  const plans = LEVELS[level - 1]
  const clues = new Set(plans.flatMap((plan) => plan.clues.flat()))
  const asks = plans.some(({ kind }) => kind === 'ask')
  return [
    WHO,
    SEND,
    NEXT,
    TAP_HERE,
    PARTY,
    'Bye-bye!',
    'Wait!',
    'It could be me!',
    'It was not me!',
    ...NAMES.map((name) => `I am ${name}!`),
    ...Object.values(CRIMES).flatMap(({ say, mine }) => [say, mine]),
    ...[...clues].flatMap(({ say, whys }) => [say, ...whys]),
    ...(plans.some(({ kind }) => kind === 'prints') ? [LOOK_PRINT, FOOT_FITS, FOOT_NO] : []),
    ...(asks
      ? [
          ASK,
          ASK_MORE,
          NOBODY,
          GOOD,
          DOOR,
          'Yes!',
          'No!',
          ...QUESTIONS.flatMap(({ ask, yes, no }) => [ask, yes.say, no.say, ...yes.whys]),
        ]
      : []),
  ]
}
