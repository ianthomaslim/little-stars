/**
 * Spot the Difference: two pictures, almost the same. She looks closely, compares point by point, and hears each
 * difference in a whole sentence: "Here the cat is on the chair, and there it is under the chair."
 *
 * Here are the rules and the words. What can differ is in src/data/twinScenes.ts.
 */
import { PLACES, SCENES, thingOf, type Box, type Place, type Thing } from '../data/twinScenes'
import { chooseRound, evenly, type Weigh } from '../lib/adapt'
import { pick, sample, shuffle, type Rng } from '../lib/random'
import type { Hat, Monster, Thing as Held } from './detective'

// ------------------------------------------------------------ what can differ

/** missing, colour, which way round, how many, how big, where, and anything else. */
export const KINDS = ['gone', 'tone', 'way', 'count', 'size', 'spot', 'state'] as const
export type Kind = (typeof KINDS)[number]
/** Everything comes in two ways: the first one or the second one of its pair. */
export type Value = 0 | 1
/** How one thing looks in a picture. What is not named is as it usually is. */
export type Look = Partial<Record<Kind, Value>>
export type Looks = Readonly<Record<string, Look>>
export type Change = { thing: string; kind: Kind; here: Value; there: Value }

const turned = (value: Value): Value => (value === 0 ? 1 : 0)

/** What can be different about a thing. */
export function kindsOf(thing: Thing): Kind[] {
  const can: Record<Kind, boolean> = {
    gone: !!thing.a,
    tone: !!thing.tones,
    way: !!thing.way,
    count: !!thing.count,
    size: !!thing.big,
    spot: !!thing.other,
    state: !!thing.state,
  }
  return KINDS.filter((kind) => can[kind])
}

/** Where a thing is, looking like that. */
export function boxOf(thing: Thing, look: Look): Box {
  if (look.spot && thing.other) return thing.other.box
  if (look.size && thing.big) return thing.big
  return thing.box
}

// ------------------------------------------------------------ the words for it

const capital = (words: string) => words[0].toUpperCase() + words.slice(1)
const it = (thing: Thing) => (thing.plural ? 'they' : 'it')
const be = (thing: Thing) => (thing.plural ? 'are' : 'is')

/** "is red", "looks to the left", "is under the chair" */
export function isLike(thing: Thing, kind: Exclude<Kind, 'count' | 'gone'>, value: Value): string {
  switch (kind) {
    case 'tone':
      return `${be(thing)} ${thing.tones![value]}`
    case 'way':
      return `${thing.way} to the ${value === 0 ? 'left' : 'right'}`
    case 'size':
      return `${be(thing)} ${value === 0 ? 'small' : 'big'}`
    case 'spot':
      return `${be(thing)} ${value === 0 ? thing.where : thing.other!.where}`
    case 'state':
      return thing.state![value]
  }
}

/** What is different, in one whole sentence. */
export function differSay(thing: Thing, { kind, here, there }: Omit<Change, 'thing'>): string {
  if (kind === 'gone')
    return here === 0
      ? `Here I see ${thing.a} ${thing.where}, and there it is gone.`
      : `Here ${thing.name} is gone, and there it is ${thing.where}.`
  if (kind === 'count') {
    const { of, many } = thing.count!
    return `Here I count ${many[here]} ${of}, and there I count ${many[there]}.`
  }
  return `Here ${thing.name} ${isLike(thing, kind, here)}, and there ${it(thing)} ${isLike(thing, kind, there)}.`
}

/** She has changed it herself. */
export function nowSay(thing: Thing, kind: Kind, value: Value): string {
  if (kind === 'gone') return value === 0 ? `Now there is ${thing.a} ${thing.where}.` : `Now ${thing.name} is gone.`
  if (kind === 'count') return `Now there are ${thing.count!.many[value]} ${thing.count!.of}.`
  return `Now ${thing.name} ${isLike(thing, kind, value)}.`
}

const PAST: Record<string, string> = {
  is: 'was',
  are: 'were',
  has: 'had',
  looks: 'looked',
  sails: 'sailed',
  flies: 'flew',
  drives: 'drove',
  swims: 'swam',
}
/** "is red" → "was red" */
export const past = (words: string): string => {
  const [verb, ...rest] = words.split(' ')
  return [PAST[verb], ...rest].join(' ')
}

/** What has changed behind the curtain. */
export function changedSay(thing: Thing, { kind, here, there }: Omit<Change, 'thing'>): string {
  if (kind === 'gone') return `Before, there was ${thing.a!.replace(/^an? /, 'no ')}. ${nowSay(thing, kind, 0)}`
  if (kind === 'count') {
    const { of, many } = thing.count!
    return `Before, there were ${many[here]} ${of}. Now there are ${many[there]}.`
  }
  return `Before, ${thing.name} ${past(isLike(thing, kind, here))}. Now ${it(thing)} ${isLike(thing, kind, there)}.`
}

export const sameSay = (thing: Thing): string => `${capital(thing.name)} ${be(thing)} the same in both pictures.`
export const lookSay = (place: Place, part: string): string =>
  `They are the same. Look ${SCENES[place].parts[part].look}.`

export const TELLS = {
  /** Nothing was touched at all, or something behind it all. */
  nothing: 'It is the same here and there.',
  asBefore: 'That is the same as before.',
  slowly: 'Look first. Then touch it.',
  lens: 'Look closely here. Do you see it?',
  remember: 'Look carefully at this picture, and remember it.',
  change: 'Abracadabra!',
  again: 'This is how it was before.',
  twins: 'They are twins! They are just the same.',
  take: 'Look at this one. Touch it.',
  which: 'And which one is its twin?',
  letter: 'This letter is the same in both rows.',
  word: 'This word is the same in both rows.',
  rows: 'Go along both rows with your finger.',
  album: 'Here are your pictures! Touch the big one, and change it.',
} as const

// ------------------------------------------------------------ the jobs

export type Form = 'gone' | 'gone3' | 'tone' | 'way' | 'much' | 'where' | 'five' | 'pair' | 'before' | 'sign'

type Base = {
  key: string
  guide: string
  /** For the bubble. */
  text: string
  say: string
  /** Said when the way is shown. */
  hint: string
}
export type SceneTask = Base & {
  form: Exclude<Form, 'pair' | 'sign'>
  place: Place
  /** What there is to be seen, and how it looks in both pictures, where it does not differ. */
  looks: Looks
  changes: Change[]
}

/** A kite: its colour, what is on it, how many bows it has on its tail, and its face. */
export const KITE_TONES = ['red', 'blue', 'yellow'] as const
export const PRINTS = ['spots', 'stripes', 'stars'] as const
export type Kite = {
  tone: (typeof KITE_TONES)[number]
  print: (typeof PRINTS)[number]
  bows: 2 | 3 | 4
  mood: 'smile' | 'wow' | 'sleep'
}
export type PairTask = Base & { form: 'pair'; answers: [number, number] } & (
    { sort: 'monsters'; cards: Monster[] } | { sort: 'kites'; cards: Kite[] }
  )
export type SignTask = Base & { form: 'sign'; of: 'letters' | 'words'; here: string[]; there: string[]; at: number }
export type TwinsTask = SceneTask | PairTask | SignTask

export const FORMS: readonly Form[] = [
  'gone',
  'gone3',
  'tone',
  'way',
  'much',
  'where',
  'five',
  'pair',
  'before',
  'sign',
]
export const LEVELS = FORMS.length

const keyOf = (form: Form, what: string) => `twins:${form}-${what}`

type SceneForm = SceneTask['form']
type Recipe = {
  kinds: readonly Kind[]
  /** So many differences. */
  many: number
  /** So many things are in the picture, counting those that differ. */
  things: number
  rounds: number
  text: string
  say: string
}
const ALL = 99
export const RECIPES: Record<SceneForm, Recipe> = {
  gone: {
    kinds: ['gone'],
    many: 1,
    things: 7,
    rounds: 5,
    text: 'What is missing?',
    say: 'Look at both pictures. One thing is missing there. What is it?',
  },
  gone3: {
    kinds: ['gone'],
    many: 3,
    things: 9,
    rounds: 3,
    text: 'Find 3 differences',
    say: 'Some things are missing, here or there. Can you find 3 differences?',
  },
  tone: {
    kinds: ['tone'],
    many: 1,
    things: 8,
    rounds: 5,
    text: 'What is a different colour?',
    say: 'Look at the colours. What is different?',
  },
  way: {
    kinds: ['way'],
    many: 1,
    things: 8,
    rounds: 5,
    text: 'What is the other way round?',
    say: 'One thing is the other way round. Which one is it?',
  },
  much: {
    kinds: ['count', 'size'],
    many: 1,
    things: 8,
    rounds: 5,
    text: 'How many? How big?',
    say: 'Look how many there are, and how big they are. What is different?',
  },
  where: {
    kinds: ['spot'],
    many: 1,
    things: 9,
    rounds: 5,
    text: 'What is in another place?',
    say: 'One thing is in another place. Which one is it?',
  },
  five: {
    kinds: KINDS,
    many: 5,
    things: ALL,
    rounds: 3,
    text: 'Find 5 differences',
    say: 'Look everywhere! Can you find 5 differences?',
  },
  before: {
    kinds: ['gone', 'tone', 'count', 'size', 'spot', 'state'],
    many: 1,
    things: 5,
    rounds: 5,
    text: 'What has changed?',
    say: 'Something has changed. What is it?',
  },
}

/** What is left to find, said after each one that is found. */
export const moreSay = (left: number): string => (left === 1 ? 'One more!' : `${left} more!`)

/** All there is to change about the things of a place, for a kind of job. */
export const changesIn = (place: Place, kinds: readonly Kind[]): { thing: Thing; kind: Kind }[] =>
  SCENES[place].things.flatMap((thing) =>
    kindsOf(thing)
      .filter((kind) => kinds.includes(kind))
      .map((kind) => ({ thing, kind })),
  )

/** So many things that differ, each in one way, in as many different ways as there are. */
function pickChanges(rng: Rng, form: SceneForm, place: Place): Change[] {
  const { kinds, many } = RECIPES[form]
  const chosen: { thing: Thing; kind: Kind }[] = []
  let pool = changesIn(place, kinds)
  while (chosen.length < many && pool.length > 0) {
    const used = new Set(chosen.map(({ kind }) => kind))
    const fresh = pool.filter(({ kind }) => !used.has(kind))
    const one = pick(rng, fresh.length > 0 ? fresh : pool)
    chosen.push(one)
    // Nothing differs twice, and what stands on, or under, another thing does not differ together with it.
    pool = pool.filter(
      ({ thing }) => thing !== one.thing && thing.needs !== one.thing.id && one.thing.needs !== thing.id,
    )
  }
  return chosen.map(({ thing, kind }, i) => {
    // What is missing is missing in the second picture at first, and later in either of them. Behind the curtain things
    // only ever change one way, or there would be twice as much to say: somebody comes, and nobody goes.
    const here: Value = form === 'gone' ? 0 : form === 'before' ? (kind === 'gone' ? 1 : 0) : pick(rng, [0, 1] as const)
    // Three that are missing are never all missing on the same side.
    const first = form === 'gone3' && i < 2 ? (i as Value) : here
    return { thing: thing.id, kind, here: first, there: turned(first) }
  })
}

/** How a thing looks where it does not differ: in any of its colours and ways, but in its own place. */
function usualLook(rng: Rng, thing: Thing, needed: boolean): Look {
  const look: Look = {}
  if (thing.tones) look.tone = pick(rng, [0, 1] as const)
  if (thing.way) look.way = pick(rng, [0, 1] as const)
  if (thing.count) look.count = pick(rng, [0, 1] as const)
  // Somebody sits under the umbrella: then it is open.
  if (thing.state) look.state = needed ? 0 : pick(rng, [0, 1] as const)
  return look
}

function sceneTask(form: SceneForm, place: Place, rng: Rng): SceneTask {
  const { text, say, things: many } = RECIPES[form]
  const { things } = SCENES[place]
  const changes = pickChanges(rng, form, place)
  const shown = new Set(changes.flatMap(({ thing }) => [thing, thingOf(place, thing).needs ?? thing]))
  for (const { id, needs } of shuffle(rng, things)) {
    if (shown.size >= many) break
    if (!needs || shown.has(needs)) shown.add(id)
  }
  const needed = new Set(things.filter(({ id }) => shown.has(id)).map(({ needs }) => needs))
  return {
    form,
    place,
    key: keyOf(form, place),
    guide: `twins:${form}`,
    text,
    say,
    hint: TELLS.lens,
    looks: Object.fromEntries(
      things.filter(({ id }) => shown.has(id)).map((thing) => [thing.id, usualLook(rng, thing, needed.has(thing.id))]),
    ),
    changes,
  }
}

/** As much of a job as is to be seen. */
export type Seen = Pick<SceneTask, 'place' | 'looks' | 'changes'>

/** How everything looks in the first picture, or in the second. */
export function looksIn(task: Seen, side: 'here' | 'there'): Looks {
  const looks: Record<string, Look> = { ...task.looks }
  for (const change of task.changes)
    looks[change.thing] = { ...looks[change.thing], [change.kind]: change[side] satisfies Value }
  return looks
}

// ------------------------------------------------------------ where a finger has touched

/** How far a point is from a box: nothing when it is in it. */
export function awayFrom([x, y, w, h]: Box, px: number, py: number): number {
  const dx = Math.max(x - px, 0, px - x - w)
  const dy = Math.max(y - py, 0, py - y - h)
  return Math.hypot(dx, dy)
}

/** The places where a difference can be seen: for something that has moved both of them, in both pictures. */
export function boxesOf(task: Seen, at: number): Box[] {
  const { thing: id, kind } = task.changes[at]
  const thing = thingOf(task.place, id)
  const look = task.looks[id]
  return kind === 'spot'
    ? [boxOf(thing, { ...look, spot: 0 }), boxOf(thing, { ...look, spot: 1 })]
    : [boxOf(thing, kind === 'size' ? { ...look, size: 1 } : look)]
}

/** Where a difference is in one of the pictures: for a ring around it, or a lens over it. */
export function placeIn(task: Seen, at: number, side: 'here' | 'there'): Box {
  const boxes = boxesOf(task, at)
  return boxes[boxes.length > 1 ? task.changes[at][side] : 0]
}

export type Touched = { change: number } | { thing: string } | null

/** What she means when she touches the picture there: whatever is nearest, and a difference a little sooner than the rest. */
export function touchedAt(task: Seen, x: number, y: number, reach: number): Touched {
  let best: Touched = null
  let nearest = reach
  const near = (away: number, what: Touched) => {
    if (away > nearest || (away === nearest && best)) return
    best = what
    nearest = away
  }
  task.changes.forEach((_, change) => boxesOf(task, change).forEach((box) => near(awayFrom(box, x, y), { change })))
  const differ = new Set(task.changes.map(({ thing }) => thing))
  // What lies on top was drawn last, and is the one that is meant.
  for (const { id } of [...SCENES[task.place].things].reverse())
    if (id in task.looks && !differ.has(id))
      near(awayFrom(boxOf(thingOf(task.place, id), task.looks[id]), x, y) * 1.5, { thing: id })
  return best
}

// ------------------------------------------------------------ which two are the same

const HATS: readonly (Hat | null)[] = ['top', 'party', 'bobble', null]
const HELD: readonly (Held | null)[] = ['balloon', 'flower', 'umbrella', 'teddy']
/** All a monster can have, one way or another. What they look like is in DetectiveArt.tsx. */
const MONSTER = {
  eyes: [1, 2, 3],
  hat: HATS,
  coat: ['plain', 'spots', 'stripes'],
  holds: HELD,
  glasses: [false, true],
  colour: ['blue', 'yellow', 'red'],
} as const
const KITE = { bows: [2, 3, 4], print: PRINTS, mood: ['smile', 'wow', 'sleep'], tone: KITE_TONES } as const

type MonsterPart = keyof typeof MONSTER
type KitePart = keyof typeof KITE
/** What the others differ in, and so what she has to look at. */
export const PAIR_ABOUT = ['eyes', 'hat', 'coat', 'holds', 'bows', 'print', 'mood'] as const
type About = (typeof PAIR_ABOUT)[number]
const isKite = (about: About): about is 'bows' | 'print' | 'mood' => about in KITE

/** Two that are the same, and four others that differ from them in one or two things, and from each other. */
function makeTwins<T extends object>(
  rng: Rng,
  parts: { readonly [P in keyof T]?: readonly T[P][] },
  twin: T,
  about: keyof T,
  easy: boolean,
): T[] {
  const names = (Object.keys(parts) as (keyof T)[]).filter((name) => name !== about)
  const changed = (card: T, name: keyof T): T => ({
    ...card,
    [name]: pick(
      rng,
      parts[name]!.filter((one) => one !== twin[name]),
    ),
  })
  const others: T[] = []
  while (others.length < 4) {
    // At first they all differ in two things. Later two of them differ in just the one.
    const one = changed(twin, about)
    const two = easy || others.length >= 2 ? changed(one, pick(rng, names)) : one
    const three = !easy && others.length === 3 ? changed(twin, pick(rng, names)) : two
    if (others.every((other) => JSON.stringify(other) !== JSON.stringify(three))) others.push(three)
  }
  return [twin, { ...twin }, ...others]
}

const MONSTER_BASE = { name: '', number: null, foot: null } as const
function pairTask(about: About, rng: Rng, easy: boolean): PairTask {
  const order = shuffle(rng, [0, 1, 2, 3, 4, 5])
  const answers = [order.indexOf(0), order.indexOf(1)].sort((a, b) => a - b) as [number, number]
  const base = {
    form: 'pair' as const,
    key: keyOf('pair', about),
    guide: 'twins:pair',
    text: 'Which two are twins?',
    say: `Two of these ${isKite(about) ? 'kites' : 'monsters'} are just the same. Which two?`,
    hint: TELLS.which,
    answers,
  }
  if (isKite(about)) {
    const twin: Kite = {
      tone: pick(rng, KITE.tone),
      print: pick(rng, KITE.print),
      bows: pick(rng, KITE.bows),
      mood: pick(rng, KITE.mood),
    }
    const cards = makeTwins<Kite>(rng, KITE, twin, about, easy)
    return { ...base, sort: 'kites', cards: order.map((at) => cards[at]) }
  }
  const twin: Monster = {
    ...MONSTER_BASE,
    colour: pick(rng, MONSTER.colour),
    eyes: pick(rng, MONSTER.eyes),
    hat: pick(rng, MONSTER.hat),
    coat: pick(rng, MONSTER.coat),
    holds: pick(rng, MONSTER.holds),
    glasses: pick(rng, MONSTER.glasses),
  }
  const cards = makeTwins<Monster>(rng, MONSTER, twin, about, easy)
  return { ...base, sort: 'monsters', cards: order.map((at) => cards[at]) }
}

export const isTwins = (task: PairTask, a: number, b: number): boolean =>
  task.answers.includes(a) && task.answers.includes(b) && a !== b

/** In one order, whichever was touched first: so there are half as many sentences. */
const between = <T>(values: readonly T[], a: T, b: T, say: (one: T, other: T) => string): string =>
  values.indexOf(a) < values.indexOf(b) ? say(a, b) : say(b, a)

const MONSTER_WHY: Record<MonsterPart, (a: Monster, b: Monster) => string> = {
  colour: () => 'They are not the same colour.',
  eyes: (a, b) =>
    between(
      MONSTER.eyes,
      a.eyes,
      b.eyes,
      (one, two) => `One has ${one} ${one === 1 ? 'eye' : 'eyes'}, and the other has ${two}.`,
    ),
  hat: (a, b) =>
    a.hat && b.hat ? 'Look at their hats. They are not the same.' : 'One has a hat, and the other has no hat.',
  coat: (a, b) =>
    between(MONSTER.coat, a.coat, b.coat, (one, two) =>
      one === 'plain' ? `One has ${two}, and the other has none.` : `One has ${one}, and the other has ${two}.`,
    ),
  holds: () => 'Look at their hands. They are not holding the same thing.',
  glasses: () => 'One has glasses, and the other has no glasses.',
}
const KITE_WHY: Record<KitePart, (a: Kite, b: Kite) => string> = {
  tone: (a, b) => between(KITE.tone, a.tone, b.tone, (one, two) => `One is ${one}, and the other is ${two}.`),
  print: (a, b) => between(KITE.print, a.print, b.print, (one, two) => `One has ${one}, and the other has ${two}.`),
  bows: (a, b) =>
    between(KITE.bows, a.bows, b.bows, (one, two) => `One has ${one} bows on its tail, and the other has ${two}.`),
  mood: () => 'Look at their faces. They are not the same.',
}
const firstWhy = <T extends object, P extends keyof T>(whys: Record<P, (a: T, b: T) => string>, a: T, b: T): string => {
  const part = (Object.keys(whys) as P[]).find((name) => a[name] !== b[name])
  return part ? whys[part](a, b) : TELLS.twins
}
/** What makes these two different. */
export function whyNotTwins(task: PairTask, a: number, b: number): string {
  return task.sort === 'kites'
    ? firstWhy(KITE_WHY, task.cards[a], task.cards[b])
    : firstWhy(MONSTER_WHY, task.cards[a], task.cards[b])
}

// ------------------------------------------------------------ letters and words

/** Two that are easily mixed up, and what else is in the rows. */
export const SIGNS = {
  bd: { of: 'letters', two: ['b', 'd'], rest: ['a', 'o', 's', 'e'] },
  pq: { of: 'letters', two: ['p', 'q'], rest: ['a', 'o', 'c', 's'] },
  nm: { of: 'letters', two: ['n', 'm'], rest: ['o', 's', 'e', 'r'] },
  bp: { of: 'letters', two: ['b', 'p'], rest: ['o', 'a', 's', 'e'] },
  nu: { of: 'letters', two: ['n', 'u'], rest: ['o', 'a', 's', 'c'] },
  catcot: { of: 'words', two: ['cat', 'cot'], rest: ['sun', 'bed', 'pig'] },
  wassaw: { of: 'words', two: ['was', 'saw'], rest: ['the', 'dog', 'and'] },
  onno: { of: 'words', two: ['on', 'no'], rest: ['yes', 'up', 'hat'] },
  doggod: { of: 'words', two: ['dog', 'dig'], rest: ['run', 'sit', 'cat'] },
  tennet: { of: 'words', two: ['ten', 'net'], rest: ['fish', 'sun', 'red'] },
  penpan: { of: 'words', two: ['pen', 'pan'], rest: ['cup', 'box', 'jam'] },
} as const satisfies Record<
  string,
  { of: 'letters' | 'words'; two: readonly [string, string]; rest: readonly string[] }
>
export type SignId = keyof typeof SIGNS
export const SIGN_IDS = Object.keys(SIGNS) as SignId[]

function signTask(id: SignId, rng: Rng, hard: boolean): SignTask {
  const { of, two, rest } = SIGNS[id]
  const [a, b] = shuffle<string>(rng, two)
  const many = of === 'letters' ? 4 : 3
  const at = Math.floor(rng() * many)
  // Later the two that are mixed up stand in other places of the row as well, the same in both.
  const others: string[] =
    hard && of === 'letters' ? [a, b, pick<string>(rng, rest)] : sample<string>(rng, rest, many - 1)
  const row = shuffle(rng, others)
  const withOne = (one: string) => [...row.slice(0, at), one, ...row.slice(at)]
  const what = of === 'letters' ? 'letter' : 'word'
  return {
    form: 'sign',
    of,
    key: keyOf('sign', id),
    guide: `twins:sign-${of}`,
    text: `Which ${what} is different?`,
    say: `One ${what} is different. Which one is it?`,
    hint: TELLS.rows,
    here: withOne(a),
    there: withOne(b),
    at,
  }
}

/** "Here is the letter B, and there is the letter D." Letters are named by their capital, or the voice would say a sound. */
export function signSay({ of, here, there, at }: SignTask): string {
  return of === 'letters'
    ? `Here is the letter ${here[at].toUpperCase()}, and there is the letter ${there[at].toUpperCase()}.`
    : `Here it says ${here[at]}, and there it says ${there[at]}.`
}

// ------------------------------------------------------------ a round

const PER_ROUND = 5
const placesFor = (form: SceneForm): Place[] =>
  PLACES.filter((place) => {
    const things = new Set(changesIn(place, RECIPES[form].kinds).map(({ thing }) => thing))
    return things.size >= RECIPES[form].many
  })

export function makeTwinsRound(level: number, rng: Rng, weigh: Weigh = evenly): TwinsTask[] {
  const form = FORMS[Math.min(Math.max(1, level), LEVELS) - 1]
  const choose = <T extends string>(pool: readonly T[], many: number) =>
    chooseRound(rng, pool, (what) => weigh(keyOf(form, what)), many)
  if (form === 'pair') return choose(PAIR_ABOUT, PER_ROUND).map((about, i) => pairTask(about, rng, i < 2))
  if (form === 'sign') return choose(SIGN_IDS, PER_ROUND).map((id, i) => signTask(id, rng, i >= 2))
  return choose(placesFor(form), RECIPES[form].rounds).map((place) => sceneTask(form, place, rng))
}

// ------------------------------------------------------------ everything that can be said

/** What she can change at the end: the thing, and what about it. */
export const toysOf = (place: Place): { thing: Thing; kind: Kind }[] =>
  SCENES[place].toys.map((toy) => {
    const [id, kind] = toy.split(':')
    return { thing: thingOf(place, id), kind: kind as Kind }
  })

const BOTH = [0, 1] as const

/** Every sentence of a level: a level says the same things whatever the round, so none is left to chance. */
export function everythingSaid(level: number): string[] {
  const form = FORMS[level - 1]
  const always: string[] = [...Object.values(TELLS), ...[1, 2, 3, 4].map(moreSay)]
  if (form === 'pair' || form === 'sign') return always
  const { kinds, say } = RECIPES[form]
  const said = form === 'before' ? changedSay : differSay
  return [
    ...always,
    say,
    ...PLACES.flatMap((place) => [
      ...changesIn(place, kinds).flatMap(({ thing, kind }) =>
        BOTH.filter((here) => form !== 'gone' || here === 0)
          .filter((here) => form !== 'before' || here === (kind === 'gone' ? 1 : 0))
          .map((here) => said(thing, { kind, here, there: turned(here) })),
      ),
      ...SCENES[place].things.map(sameSay),
      ...Object.keys(SCENES[place].parts).map((part) => lookSay(place, part)),
      ...toysOf(place).flatMap(({ thing, kind }) => BOTH.map((value) => nowSay(thing, kind, value))),
    ]),
  ]
}

/** What is said about one job with cards or signs. */
export function saidOf(task: TwinsTask): string[] {
  if (task.form === 'pair')
    return [
      task.say,
      task.hint,
      ...task.cards.flatMap((_, a) => task.cards.flatMap((_, b) => (a === b ? [] : [whyNotTwins(task, a, b)]))),
    ]
  if (task.form === 'sign') return [task.say, task.hint, signSay(task)]
  return [task.say, task.hint]
}

/** For the grown-ups: what a key is about. */
export function twinsLabel(what: string): string {
  const [form, about] = what.split('-') as [Form, string]
  if (form === 'pair')
    return `Finding the two that are the same: ${{ eyes: 'eyes', hat: 'hats', coat: 'spots and stripes', holds: 'what they hold', bows: 'how many bows', print: 'patterns', mood: 'faces' }[about as About]}`
  if (form === 'sign') return `Looking closely: ${SIGNS[about as SignId].two.join(' and ')}`
  const kinds: Record<SceneForm, string> = {
    gone: 'what is missing',
    gone3: 'three things that are missing',
    tone: 'colours',
    way: 'which way round',
    much: 'how many and how big',
    where: 'on, under and beside',
    five: 'five differences',
    before: 'what has changed',
  }
  return `Spot the difference: ${kinds[form]} (${SCENES[about as Place].says})`
}
