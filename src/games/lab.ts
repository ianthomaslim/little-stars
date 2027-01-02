/**
 * The Little Lab: Twinkle has a laboratory, and every task is an experiment.
 * She guesses, then it is tried out, and she sees what really happens. Things
 * go into the tank, to the magnet, down the ramp, into the sun and into the
 * snow; paints are mixed; a torch throws shadows; plants grow; glasses ring.
 *
 * What it practises is to say what you think, to look what comes of it, and
 * to know why. So a guess that does not come true is news rather than a
 * mistake: "Oh! The key sinks. It is made of metal, and metal is heavy."
 *
 * The facts are in `src/data/lab.ts`. This is what is asked, and what is said.
 */
import {
  about,
  ALIKE,
  LONG_NECKS,
  MIXES,
  NEARLY_THE_SAME,
  NO_GOOD,
  NO_GOOD_IDS,
  SHADOW_IDS,
  SHADOWS,
  thingsThat,
  type Mixed,
  type NoGood,
  type Paint,
  type ShadowId,
  type Test,
  type ThingId,
  type Topic,
} from '../data/lab'
import { emojiName, withArticle } from '../data/emoji'
import { chooseRound, evenly, isShaky, type Weigh } from '../lib/adapt'
import { pick, sample, shuffle, type Rng } from '../lib/random'

/** Experiments in a round: there are six test tubes in the rack. */
export const TASKS = 6

/** What a ball, a boat or a car can be painted. */
export type Coat = 'red' | 'yellow' | 'blue' | 'green'
export type Thing = { id: ThingId; coat?: Coat }

/** Where things are tried out. */
export type SetName = 'tank' | 'magnet' | 'ramp' | 'sun' | 'snow' | 'mouse'

type Base = {
  /** What it practises, so that it comes back while it is shaky. */
  key: string
  /** The question in the bubble, and as it is spoken. */
  text: string
  say: string
  /** Said with "show me", and after two that did not come true. */
  hint: string
}

/** Which of these things does it? One is tried out at a time. */
export type TryTask = Base & {
  kind: 'try'
  set: SetName
  things: Thing[]
  /** What happens to each: it floats, is picked up, rolls, melts, freezes, or makes a bang. */
  does: boolean[]
  right: number
  /** What is said when it has been tried. */
  facts: string[]
}
/** One thing by itself: will it float, or will it sink? */
export type GuessTask = Base & { kind: 'guess'; thing: Thing; floats: boolean; fact: string }
export type Lane = { car: Coat; /** How high the ramp is, 1 to 3. */ ramp: number; carpet: boolean; goes: number }
/** Two cars, two ramps. `goes` is the mark on the floor where a car stops. */
export type RaceTask = Base & { kind: 'race'; lanes: [Lane, Lane]; right: number; fact: string }
/** What will the two paints become? */
export type MixTask = Base & { kind: 'mix'; pour: [Paint, Paint]; choices: Mixed[]; right: number; fact: string }
/** Which two paints make this colour? */
export type MakeTask = Base & { kind: 'make'; wanted: Mixed; pair: [Paint, Paint]; glasses: Paint[] }
export type ShadowTask = Base & { kind: 'shadow'; animals: ShadowId[]; right: number; facts: string[] }
/** The torch moves: what will the shadow do? */
export type TorchTask = Base & { kind: 'torch'; animal: ShadowId; closer: boolean; fact: string }
/** She moves the torch herself, until the shadow fills the dotted line. From 0, far away, to 4, close by. */
export type FitTask = Base & { kind: 'fit'; animal: ShadowId; from: number; to: number; fact: string }
export type Gift = 'water' | 'light' | NoGood
/** What is the plant missing? */
export type NeedTask = Base & { kind: 'need'; lacks: 'water' | 'light'; gifts: Gift[]; right: number; facts: string[] }
export type Pot = { water: boolean; light: boolean }
export type PotsTask = Base & { kind: 'pots'; pots: Pot[]; right: number; facts: string[] }
/** Glasses that ring when they are tapped. `water` is how full each one is, from 1 to 5. */
export type GlassesTask = Base & {
  kind: 'glasses'
  water: number[]
  want: 'highest' | 'lowest'
  /** They ring first, one after the other. Otherwise she goes by the water alone. */
  listen: boolean
  right: number
  facts: string[]
}

export type Task =
  | TryTask
  | GuessTask
  | RaceTask
  | MixTask
  | MakeTask
  | ShadowTask
  | TorchTask
  | FitTask
  | NeedTask
  | PotsTask
  | GlassesTask

/** What each level is about, the first of them being what it opens with. */
const LEVELS: Topic[][] = [
  ['float', 'sink'],
  ['float-big', 'sink-small'],
  ['magnet', 'magnet-not'],
  ['roll', 'roll-not', 'far', 'smooth'],
  ['mix-orange', 'mix-green', 'mix-purple', 'mix-pink', 'mix-lightblue', 'mix-grey'],
  ['melt', 'melt-not', 'freeze'],
  ['shadow', 'bigger', 'smaller', 'fit'],
  ['plant-water', 'plant-light', 'plant'],
  ['sound-quiet', 'sound-loud', 'sound-high', 'sound-low'],
  ['both-colour', 'both-size', 'both-metal', 'both-food'],
]

export const labLevel = (level: number): readonly Topic[] => LEVELS[Math.min(Math.max(level, 1), LEVELS.length) - 1]
export const keyOf = (topic: Topic) => `lab:${topic}`

/** How a guess that does not come true begins. */
export const NEWS = 'Oh!'
/** Where the experiment has shown it all: she says what she sees, and that is the answer. */
export const SEE_NOW = 'Tap what you see now.'
export const DONE = 'All your experiments are done. Now watch this!'

const capital = (text: string) => text[0].toUpperCase() + text.slice(1)
const letsTry = (id: ThingId) => `Let's try the ${about(id).name}.`

/** What comes of it: "The key sinks. It is made of metal, and metal is heavy." */
export function factOf(test: Test, id: ThingId): string {
  const { name, many, [test]: fact } = about(id)
  if (!fact) throw new Error(`nobody knows: ${test} ${id}`)
  const [does, why] = fact
  const no = many ? 'do not' : 'does not'
  const s = many ? '' : 's'
  const what: Record<Test, [yes: string, no: string]> = {
    float: [`The ${name} float${s}.`, `The ${name} sink${s}.`],
    iron: [`The magnet picks up the ${name}.`, `The magnet does not pick up the ${name}.`],
    roll: [`The ${name} roll${s}.`, `The ${name} ${no} roll.`],
    melt: [`The ${name} melt${s}.`, `The ${name} ${no} melt.`],
    freeze: ['The water turns into ice.', `The ${name} ${no} change.`],
    loud: [`The ${name} make${s} a loud bang.`, `The ${name} land${s} softly.`],
  }
  return `${what[test][does ? 0 : 1]} ${why}`
}

/** Hands out what has been on the bench least often in this round. */
type Deal = <T extends string>(pool: readonly T[], count: number, not?: readonly string[]) => T[]
function dealer(rng: Rng): { deal: Deal; keep: (id: string) => void } {
  const shown = new Map<string, number>()
  const count = (id: string, by: number) => shown.set(id, (shown.get(id) ?? 0) + by)
  return {
    deal: (pool, n, not = []) => {
      const free = shuffle(
        rng,
        pool.filter((id) => !not.includes(id)),
      )
      const got = free.sort((a, b) => (shown.get(a) ?? 0) - (shown.get(b) ?? 0)).slice(0, n)
      got.forEach((id) => count(id, 1))
      return got
    },
    /** It was the answer once: it had better not be the answer again. */
    keep: (id) => void count(id, 3),
  }
}

/** Everything a task is made with: chance, what has been used, and how far the round has got. */
type Making = {
  rng: Rng
  at: number
  deal: Deal
  keep: (id: string) => void
  /** The first time in this set today. */ opening: boolean
}

type Question = {
  set: SetName
  test: Test
  does: boolean
  ask: string
  /** The pools, where not just anything will do: those that do it, and those that do not. */
  from?: [yes: ThingId[], no: ThingId[]]
}

const CLEAR: [ThingId[], ThingId[]] = [
  ['rubberduck', 'toyboat', 'ball', 'block', 'leaf', 'cork', 'apple'],
  ['stone', 'key', 'spoon', 'hammer', 'scissors', 'brick', 'anchor'],
]
const BIG_AND_SMALL: [ThingId[], ThingId[]] = [
  ['watermelon', 'pumpkin', 'log', 'beachball'],
  ['coin', 'marble', 'nail', 'ring', 'pebble'],
]

const QUESTIONS = {
  float: { set: 'tank', test: 'float', does: true, ask: 'Which one will float?', from: CLEAR },
  sink: { set: 'tank', test: 'float', does: false, ask: 'Which one will sink?', from: CLEAR },
  'float-big': { set: 'tank', test: 'float', does: true, ask: 'Which one will float?', from: BIG_AND_SMALL },
  'sink-small': { set: 'tank', test: 'float', does: false, ask: 'Which one will sink?', from: BIG_AND_SMALL },
  magnet: { set: 'magnet', test: 'iron', does: true, ask: 'Which one will the magnet pick up?' },
  'magnet-not': { set: 'magnet', test: 'iron', does: false, ask: 'Which one will the magnet not pick up?' },
  roll: { set: 'ramp', test: 'roll', does: true, ask: 'Which one will roll down?' },
  'roll-not': { set: 'ramp', test: 'roll', does: false, ask: 'Which one will not roll?' },
  melt: { set: 'sun', test: 'melt', does: true, ask: 'Which one will melt?' },
  'melt-not': { set: 'sun', test: 'melt', does: false, ask: 'Which one will not melt?' },
  freeze: { set: 'snow', test: 'freeze', does: true, ask: 'Which one will turn into ice?' },
  'sound-quiet': { set: 'mouse', test: 'loud', does: false, ask: 'Which one will not wake the mouse?' },
  'sound-loud': { set: 'mouse', test: 'loud', does: true, ask: 'Which one makes a loud bang?' },
} satisfies Partial<Record<Topic, Question>>

/** Said before the first question in each set. The mouse asks for it every time. */
const OPENING: Record<SetName, string> = {
  tank: 'Here is a tank of water.',
  magnet: 'Here is a strong magnet.',
  ramp: 'Here is a ramp.',
  sun: 'The sun is very hot today.',
  snow: 'It is freezing cold today.',
  mouse: '',
}
const MOUSE = { quiet: 'Shh! The mouse is asleep.', loud: 'It is time for the mouse to get up.' }

/** Kept back for the last level, where it matters what they are made of. */
const LATER: ThingId[] = ['silverball']

function makeTry(topic: keyof typeof QUESTIONS, count: number, { rng, deal, keep, opening }: Making): TryTask {
  const { set, test, does, ask, from }: Question = QUESTIONS[topic]
  const [yes, no] = from ?? [thingsThat(test, true), thingsThat(test, false)]
  const pools = does ? [yes, no] : [no, yes]
  const [answer] = deal(pools[0], 1, LATER)
  keep(answer)
  const ids = shuffle(rng, [answer, ...deal(pools[1], count - 1, LATER)])
  const lead = set === 'mouse' ? MOUSE[does ? 'loud' : 'quiet'] : opening ? OPENING[set] : ''
  const why = about(answer)[test]![1]
  return {
    kind: 'try',
    key: keyOf(topic),
    set,
    things: ids.map((id) => ({ id })),
    does: ids.map((id) => about(id)[test]![0]),
    right: ids.indexOf(answer),
    facts: ids.map((id) => factOf(test, id)),
    text: ask,
    say: lead ? `${lead} ${ask}` : ask,
    hint: `${letsTry(answer)} ${why}`,
  }
}

function makeGuess(topic: 'float-big' | 'sink-small', { deal, keep }: Making): GuessTask {
  const floats = topic === 'float-big'
  const [id] = deal(BIG_AND_SMALL[floats ? 0 : 1], 1)
  keep(id)
  return {
    kind: 'guess',
    key: keyOf(topic),
    thing: { id },
    floats,
    fact: factOf('float', id),
    text: 'Will it float or sink?',
    say: `Here is ${withArticle(about(id).name)}. Will it float, or will it sink?`,
    hint: floats ? 'I think it floats. Tap the top.' : 'I think it sinks. Tap the bottom.',
  }
}

/** Red and green side by side look the same to some children. */
const together = (a: Coat, b: Coat) => !(a !== b && [a, b].includes('red') && [a, b].includes('green'))
const COATS: Coat[] = ['red', 'yellow', 'blue', 'green']

/** The mark that a car reaches from a low, a middling and a high ramp, and how much a carpet takes off it. */
const REACH = [0, 3, 5, 8]
const CARPET = 3
/** How high the two ramps are: at first as different as can be. */
const RAMPS = [
  [3, 1],
  [3, 2],
  [2, 1],
]

function makeRace(topic: 'far' | 'smooth', { rng, at }: Making): RaceTask {
  const best = pick(rng, COATS)
  const other = pick(
    rng,
    COATS.filter((coat) => coat !== best && together(coat, best)),
  )
  const carpet = topic === 'smooth'
  const [high, low] = carpet ? [3, 3] : at < 3 ? RAMPS[0] : pick(rng, RAMPS)
  const winner: Lane = { car: best, ramp: high, carpet: false, goes: REACH[high] }
  const loser: Lane = { car: other, ramp: low, carpet, goes: REACH[low] - (carpet ? CARPET : 0) }
  const right = pick(rng, [0, 1])
  return {
    kind: 'race',
    key: keyOf(topic),
    lanes: right === 0 ? [winner, loser] : [loser, winner],
    right,
    fact: `The ${best} car goes further. ${carpet ? 'A carpet slows a car down.' : 'Its ramp is higher.'}`,
    text: 'Which car will go further?',
    say: `${carpet ? 'One car has to roll over a carpet.' : 'Two cars roll down two ramps.'} Which car will go further?`,
    hint: carpet ? `The ${best} car has no carpet.` : `The ${best} car starts higher up.`,
  }
}

const MIX_TOPICS: Record<string, Mixed> = {
  'mix-orange': 'orange',
  'mix-green': 'green',
  'mix-purple': 'purple',
  'mix-pink': 'pink',
  'mix-lightblue': 'light blue',
  'mix-grey': 'grey',
}
const mixOf = (mixed: Mixed) => MIXES.find(([, , made]) => made === mixed)!

/** What two paints make, in whichever order they were poured. Null for one that is not in the book. */
export function mixed(a: Paint, b: Paint): Mixed | null {
  return MIXES.find(([one, two]) => (one === a && two === b) || (one === b && two === a))?.[2] ?? null
}
export function mixFact(a: Paint, b: Paint): string {
  const [one, two, made] = MIXES.find((mix) => mix.includes(a) && mix.includes(b))!
  return `${capital(one)} and ${two} make ${made}.`
}

const alike = (a: Mixed, b: Mixed) => NEARLY_THE_SAME.some((pair) => pair.includes(a) && pair.includes(b))

function makeMix(topic: Topic, { rng }: Making): MixTask {
  const [a, b, made] = mixOf(MIX_TOPICS[topic])
  const others: Mixed[] = []
  for (const [, , one] of shuffle(rng, MIXES))
    if (one !== made && others.length < 2 && ![made, ...others].some((other) => alike(one, other))) others.push(one)
  const choices = shuffle(rng, [made, ...others])
  return {
    kind: 'mix',
    key: keyOf(topic),
    pour: [a, b],
    choices,
    right: choices.indexOf(made),
    fact: mixFact(a, b),
    text: 'What colour will they make?',
    say: `${capital(a)} and ${b}. What colour will they make?`,
    hint: `Let's say ${made}. Watch!`,
  }
}

/** The paints that can be told apart in any pair: each two of them make something with a name. */
const ON_THE_SHELF: Paint[] = ['red', 'yellow', 'blue', 'white']

function makeMake(topic: Topic, { rng, at }: Making): MakeTask {
  const [a, b, wanted] = mixOf(MIX_TOPICS[topic])
  const others = ON_THE_SHELF.filter((paint) => paint !== a && paint !== b)
  return {
    kind: 'make',
    key: keyOf(topic),
    wanted,
    pair: [a, b],
    glasses: shuffle(rng, [a, b, ...sample(rng, others, at < 5 ? 1 : 2)]),
    text: `Let's make ${wanted}.`,
    say: `Let's make ${wanted}. Which 2 colours do we need?`,
    hint: `We need ${a} and ${b}.`,
  }
}

const near = (a: ShadowId, b: ShadowId) =>
  [...ALIKE, LONG_NECKS].some((group) => group.includes(a) && group.includes(b))

function makeShadow({ rng, at, deal, keep }: Making): ShadowTask {
  const [answer] = deal(SHADOW_IDS, 1)
  keep(answer)
  const groups = ALIKE.filter((group) => group.includes(answer))
  const others: ShadowId[] = []
  // Early on they look quite different. Later one or two of them come close.
  if (at >= 3 && groups.length > 0) others.push(...deal(pick(rng, groups), 2, [answer]))
  for (const id of shuffle(rng, SHADOW_IDS))
    if (others.length < 2 && ![answer, ...others].some((one) => one === id || near(one, id))) others.push(id)
  const animals = shuffle(rng, [answer, ...others])
  return {
    kind: 'shadow',
    key: keyOf('shadow'),
    animals,
    right: animals.indexOf(answer),
    facts: animals.map((id) => `The ${emojiName(id)} ${id === answer ? 'fits' : 'does not fit'}. ${SHADOWS[id]}`),
    text: 'Whose shadow is this?',
    say: 'Whose shadow is this? Put somebody in the light.',
    hint: `Let's try the ${emojiName(answer)}. ${SHADOWS[answer]}`,
  }
}

/** Small enough to stand in front of the torch, and to leave the shadow room to grow. */
const TOYS: ShadowId[] = ['rabbit', 'elephant', 'dinosaur', 'duck', 'camel', 'squirrel', 'kangaroo', 'turtle', 'snail']

function makeTorch(topic: 'bigger' | 'smaller', { deal }: Making): TorchTask {
  const closer = topic === 'bigger'
  return {
    kind: 'torch',
    key: keyOf(topic),
    animal: deal(TOYS, 1)[0],
    closer,
    fact: closer
      ? 'The shadow gets bigger. The torch is very close now.'
      : 'The shadow gets smaller. The torch is far away now.',
    text: 'Will the shadow get bigger or smaller?',
    say: `The torch ${closer ? 'comes closer' : 'moves away'}. Will the shadow get bigger or smaller?`,
    hint: closer ? 'When the torch is close, the shadow is big.' : 'When the torch is far away, the shadow is small.',
  }
}

/** The places where the torch can stand, from far away to close by. */
export const PLACES = 5
const MOVES = [
  [0, 3],
  [0, 2],
  [1, 4],
  [4, 1],
  [4, 2],
  [3, 0],
]

function makeFit({ rng, deal }: Making): FitTask {
  const [from, to] = pick(rng, MOVES)
  const closer = to > from
  return {
    kind: 'fit',
    key: keyOf('fit'),
    animal: deal(TOYS, 1)[0],
    from,
    to,
    fact: closer
      ? 'It fits! A torch that is close makes a big shadow.'
      : 'It fits! A torch that is far away makes a small shadow.',
    text: 'Fill the dotted line with the shadow.',
    say: 'Now you can move the torch. Fill the dotted line with the shadow.',
    hint: closer ? 'Move the torch closer. The shadow gets bigger.' : 'Move the torch away. The shadow gets smaller.',
  }
}

function makeNeed(topic: 'plant-water' | 'plant-light', { rng, deal }: Making): NeedTask {
  const lacks = topic === 'plant-water' ? 'water' : 'light'
  const [silly] = deal(NO_GOOD_IDS, 1)
  const gifts = shuffle(rng, ['water', 'light', silly] as Gift[])
  const sayOf = (gift: Gift) => {
    if (gift === lacks)
      return lacks === 'water'
        ? 'The plant drinks the water. Now it can grow.'
        : 'Now the plant has light. It can grow.'
    if (gift === 'water') return 'The soil is wet already. The plant needs light.'
    if (gift === 'light') return 'There is light already. The plant needs water.'
    return NO_GOOD[gift]
  }
  return {
    kind: 'need',
    key: keyOf(topic),
    lacks,
    gifts,
    right: gifts.indexOf(lacks),
    facts: gifts.map(sayOf),
    text: 'What does the plant need?',
    say: `${lacks === 'water' ? 'The soil is very dry.' : 'It is dark in here.'} What does the plant need?`,
    hint: lacks === 'water' ? 'A plant has to drink. Give it water.' : 'A plant needs light. Let the sun in.',
  }
}

function potFact({ water, light }: Pot): string {
  if (!water) return 'This plant has no water. It dries out.'
  return light
    ? 'This plant has water and light. It grows big and strong.'
    : 'This plant has no light. It stays pale and weak.'
}

const GOOD: Pot = { water: true, light: true }
const DRY: Pot = { water: false, light: true }
const DARK: Pot = { water: true, light: false }

/** Two pots, and three when she has done the first ones. */
function makePots({ rng, at }: Making): PotsTask {
  const pots = shuffle(rng, [GOOD, ...(at < 3 ? [pick(rng, [DRY, DARK])] : [DRY, DARK])])
  return {
    kind: 'pots',
    key: keyOf('plant'),
    pots,
    right: pots.indexOf(GOOD),
    facts: pots.map(potFact),
    text: 'Which plant will grow big?',
    say: 'Some days will go by. Which plant will grow big and strong?',
    hint: 'A plant needs water and light. Tap the one that has both.',
  }
}

function makeGlasses(topic: 'sound-high' | 'sound-low', { rng, at }: Making): GlassesTask {
  const want = topic === 'sound-high' ? 'highest' : 'lowest'
  const listen = at < 3
  const water = shuffle(rng, listen ? [1, 3, 5] : sample(rng, [1, 2, 3, 4, 5], 4))
  const most = want === 'highest' ? Math.min(...water) : Math.max(...water)
  const right = water.indexOf(most)
  return {
    kind: 'glasses',
    key: keyOf(topic),
    water,
    want,
    listen,
    right,
    facts: water.map((_, i) => {
      if (want === 'highest')
        return i === right
          ? 'This glass sounds the highest. It has the least water.'
          : 'This glass has more water. More water makes a lower sound.'
      return i === right
        ? 'This glass sounds the lowest. It has the most water.'
        : 'This glass has less water. Less water makes a higher sound.'
    }),
    text: `Which glass sounds the ${want}?`,
    say: `${listen ? 'Listen to the glasses.' : 'Look at the water.'} Which glass sounds the ${want}?`,
    hint: want === 'highest' ? 'A little water makes a high sound.' : 'A lot of water makes a low sound.',
  }
}

/**
 * Two things at once. There are four on the bench: one for which both are
 * true, one for which only the first is, one for which only the second is, and
 * one for which neither is. So listening to half of the question is not enough.
 */
type Both = { set: SetName; ask: string; hint: string; cells: [answer: Cell, ...others: Cell[]] }
type Cell = { thing: Thing; does: boolean; fact: string }
const cell = (id: ThingId, does: boolean, what: string, coat?: Coat): Cell => ({
  thing: coat ? { id, coat } : { id },
  does,
  fact: `The ${about(id).name} ${what}.`,
})

/** "Which one floats, and is red?" Later on: "Which one floats, but is not red?" */
function floatsAndIs({ rng, at, deal }: Making): Both {
  const coat = pick(rng, COATS)
  const other = pick(
    rng,
    COATS.filter((one) => one !== coat && together(one, coat)),
  )
  const [a, b] = deal(['ball', 'block', 'toyboat'], 2)
  const [c] = deal(coat === 'red' ? ['marble', 'anchor', 'brick'] : ['marble', 'anchor'], 1)
  // The key is of the colour of gold, which is rather like yellow.
  const [d] = deal(coat === 'yellow' ? ['stone', 'spoon'] : ['stone', 'spoon', 'key'], 1)
  // Bricks are red as they are.
  const painted = c === 'brick' ? undefined : coat
  if (at < 4)
    return {
      set: 'tank',
      ask: `Which one floats, and is ${coat}?`,
      hint: `${letsTry(a)} It is ${coat}.`,
      cells: [
        cell(a, true, `floats, and it is ${coat}`, coat),
        cell(b, true, `floats, but it is ${other}`, other),
        cell(c, false, `is ${coat}, but it sinks`, painted),
        cell(d, false, `sinks, and it is not ${coat}`),
      ],
    }
  return {
    set: 'tank',
    ask: `Which one floats, but is not ${coat}?`,
    hint: `${letsTry(b)} It is not ${coat}.`,
    cells: [
      cell(b, true, `floats, and it is not ${coat}`, other),
      cell(a, true, `floats, but it is ${coat}`, coat),
      cell(d, false, `is not ${coat}, but it sinks`),
      cell(c, false, `is ${coat}, and it sinks`, painted),
    ],
  }
}

/** Big things can float, and small ones can sink. */
function floatsAndSize({ rng, deal }: Making): Both {
  const [bigFloats] = deal(BIG_AND_SMALL[0], 1)
  const [smallSinks] = deal(BIG_AND_SMALL[1], 1)
  const [smallFloats] = deal(['cork', 'leaf', 'feather'], 1)
  const [bigSinks] = deal(['anchor', 'rock'], 1)
  if (rng() < 0.5)
    return {
      set: 'tank',
      ask: 'Which one is big, and floats?',
      hint: `${letsTry(bigFloats)} It is big.`,
      cells: [
        cell(bigFloats, true, 'is big, and it floats'),
        cell(smallFloats, true, 'floats, but it is small'),
        cell(bigSinks, false, 'is big, but it sinks'),
        cell(smallSinks, false, 'is small, and it sinks'),
      ],
    }
  return {
    set: 'tank',
    ask: 'Which one is small, and sinks?',
    hint: `${letsTry(smallSinks)} It is small.`,
    cells: [
      cell(smallSinks, false, 'is small, and it sinks'),
      cell(bigSinks, false, 'sinks, but it is big'),
      cell(smallFloats, true, 'is small, but it floats'),
      cell(bigFloats, true, 'is big, and it floats'),
    ],
  }
}

function rollsAndMetal({ deal }: Making): Both {
  const [a] = deal(['silverball', 'can'], 1)
  const [b] = deal(['ball', 'orange', 'wool', 'basketball'], 1)
  const [c] = deal(['key', 'spoon', 'horseshoe'], 1)
  const [d] = deal(['book', 'block', 'box', 'present'], 1)
  return {
    set: 'ramp',
    ask: 'Which one rolls, and is made of metal?',
    hint: `${letsTry(a)} It is round, and it is made of metal.`,
    cells: [
      cell(a, true, 'rolls, and it is made of metal'),
      cell(b, true, 'rolls, but it is not made of metal'),
      cell(c, false, 'is made of metal, but it does not roll'),
      cell(d, false, 'does not roll, and is not made of metal'),
    ],
  }
}

function meltsAndFood({ deal }: Making): Both {
  const [a] = deal(['icecream', 'icelolly', 'chocolate', 'butter'], 1)
  const [b] = deal(['snowman', 'snowball'], 1)
  const [c] = deal(['apple', 'bread', 'banana', 'orange'], 1)
  const [d] = deal(['stone', 'spoon', 'key', 'block', 'book'], 1)
  return {
    set: 'sun',
    ask: 'Which one melts, and is food?',
    hint: `${letsTry(a)} You can eat it.`,
    cells: [
      cell(a, true, 'melts, and it is food'),
      cell(b, true, 'melts, but it is not food'),
      cell(c, false, 'is food, but it does not melt'),
      cell(d, false, 'does not melt, and it is not food'),
    ],
  }
}

const BOTH = {
  'both-colour': floatsAndIs,
  'both-size': floatsAndSize,
  'both-metal': rollsAndMetal,
  'both-food': meltsAndFood,
}

function makeBoth(topic: keyof typeof BOTH, making: Making): TryTask {
  const { set, ask, hint, cells } = BOTH[topic](making)
  making.keep(cells[0].thing.id)
  const all = shuffle(making.rng, cells)
  return {
    kind: 'try',
    key: keyOf(topic),
    set,
    things: all.map(({ thing }) => thing),
    does: all.map(({ does }) => does),
    right: all.indexOf(cells[0]),
    facts: all.map(({ fact }) => fact),
    text: ask,
    say: ask,
    hint,
  }
}

function make(topic: Topic, making: Making): Task {
  const { at } = making
  switch (topic) {
    case 'float-big':
    case 'sink-small':
      // The first two are guessed one by one, and so is the fifth.
      return at < 2 || at === 4 ? makeGuess(topic, making) : makeTry(topic, 3, making)
    case 'magnet':
    case 'magnet-not':
      return makeTry(topic, at < 3 ? 3 : 4, making)
    case 'far':
    case 'smooth':
      return makeRace(topic, making)
    case 'mix-orange':
    case 'mix-green':
    case 'mix-purple':
    case 'mix-pink':
    case 'mix-lightblue':
      return at < 3 ? makeMix(topic, making) : makeMake(topic, making)
    case 'mix-grey':
      return makeMix(topic, making)
    case 'shadow':
      return makeShadow(making)
    case 'bigger':
    case 'smaller':
      return makeTorch(topic, making)
    case 'fit':
      return makeFit(making)
    case 'plant-water':
    case 'plant-light':
      return makeNeed(topic, making)
    case 'plant':
      return makePots(making)
    case 'sound-high':
    case 'sound-low':
      return makeGlasses(topic, making)
    case 'both-colour':
    case 'both-size':
    case 'both-metal':
    case 'both-food':
      return makeBoth(topic, making)
    default:
      return makeTry(topic, 3, making)
  }
}

/** Everything that can be said of a task, whatever she tries. */
export function saidOf(task: Task): string[] {
  const facts =
    task.kind === 'make'
      ? task.glasses.flatMap((a, i) => task.glasses.slice(i + 1).map((b) => mixFact(a, b)))
      : 'facts' in task
        ? task.facts
        : [task.fact]
  return [task.say, task.hint, ...facts]
}

/**
 * A level opens with its simplest idea, unless that is the one she finds
 * hard. The round is turned so that it does, by changing two places, by
 * bringing it to the front or by reading it backwards, whichever keeps the
 * same idea from coming twice running.
 */
function openWith(first: Topic, round: Topic[], weigh: Weigh): Topic[] {
  if (round[0] === first || !round.includes(first) || isShaky(weigh(keyOf(first)))) return round
  const places = round.flatMap((topic, i) => (topic === first ? [i] : []))
  const ways = [
    ...places.map((at) => round.map((topic, i) => (i === 0 ? first : i === at ? round[0] : topic))),
    ...places.map((at) => [first, ...round.filter((_, i) => i !== at)]),
    [...round].reverse(),
  ]
  const apart = (way: Topic[]) => way.every((topic, i) => i === 0 || topic !== way[i - 1])
  return ways.find((way) => way[0] === first && apart(way)) ?? round
}

/** Two halves of one idea. Once each is enough, unless she finds one of them hard. */
const HALVES: Topic[] = ['bigger', 'smaller']

export function makeLabRound(level: number, rng: Rng, weigh: Weigh = evenly): Task[] {
  const topics = labLevel(level)
  const weight = (topic: Topic) => {
    const own = weigh(keyOf(topic))
    return HALVES.includes(topic) && !isShaky(own) ? own / 20 : own
  }
  const round = openWith(topics[0], chooseRound(rng, topics, weight, TASKS), weigh)
  const { deal, keep } = dealer(rng)
  const been = new Set<string>()
  const asked = new Set<string>()
  return round.map((topic, at) => {
    const set = topic in QUESTIONS ? QUESTIONS[topic as keyof typeof QUESTIONS].set : null
    const opening = set !== null && !been.has(set)
    if (set) been.add(set)
    let task = make(topic, { rng, at, deal, keep, opening })
    // Two cars or two pots can come out the same as before: then it is dealt again.
    for (let again = 0; again < 9 && asked.has(JSON.stringify(task)); again++)
      task = make(topic, { rng, at, deal, keep, opening })
    asked.add(JSON.stringify(task))
    return task
  })
}
