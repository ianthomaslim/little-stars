/**
 * Teddy Doctor: who comes, what is the matter with them, and what each thing in the doctor's bag does. Nobody gets worse
 * and nobody has to be helped: she may just as well stick ten plasters on the bear's nose. What hurts is never more than
 * a bump or a scratch, and everybody says thank you.
 *
 * Places are given in the picture of somebody standing: 100 wide and 150 high, as in books/Figure.
 */
import type { EmojiId } from '../data/emoji'
import { HEADS, isFriend, type Friend } from '../friends/heads'
import type { Rng } from '../lib/random'
import { isTongue, type Tongue } from './tongues'

/** Who comes to be looked after. The lion is a teacher, and never ill. */
export const PATIENTS = ['bear', 'rabbit', 'cat', 'dog', 'fox', 'panda', 'tiger', 'monkey', 'frog'] as const
export type Patient = (typeof PATIENTS)[number]

export const PARTS = ['head', 'eye', 'ear', 'nose', 'mouth', 'tummy', 'arm', 'hand', 'knee', 'foot'] as const
export type Part = (typeof PARTS)[number]

/** What is in the bag. The hand is for stroking and pointing. */
export const TOOLS = [
  'hand',
  'hug',
  'listen',
  'warm',
  'xray',
  'wash',
  'brush',
  'cool',
  'pull',
  'plaster',
  'bandage',
  'snack',
] as const
export type Tool = (typeof TOOLS)[number]
/** These go on for as long as the finger is down; the others do something once. */
export const LASTING: readonly Tool[] = ['hand', 'listen', 'xray', 'wash', 'brush', 'cool']

export const MATTERS = [
  'scratch',
  'bump',
  'mud',
  'splinter',
  'hot',
  'tummy',
  'bone',
  'tooth',
  'dust',
  'scared',
  'hello',
] as const
export type Matter = (typeof MATTERS)[number]

/** Where it can be. */
export const WHERE: Record<Matter, readonly Part[]> = {
  scratch: ['knee', 'arm', 'hand', 'foot', 'nose'],
  bump: ['head', 'ear', 'arm', 'knee', 'nose'],
  mud: ['tummy'],
  splinter: ['hand', 'foot'],
  hot: ['head'],
  tummy: ['tummy'],
  bone: ['arm', 'knee'],
  tooth: ['mouth'],
  dust: ['eye'],
  scared: ['tummy'],
  hello: ['tummy'],
}

export type Spot = readonly [x: number, y: number]

/** The ears in the 32 by 32 picture of the head, the left and the right one. A frog's cannot be seen. */
const EARS: Record<Patient, readonly [Spot, Spot] | null> = {
  bear: [
    [5.6, 6.4],
    [26.4, 6.4],
  ],
  rabbit: [
    [10.4, 5.4],
    [21.6, 5.4],
  ],
  cat: [
    [6.2, 6.6],
    [25.8, 6.6],
  ],
  dog: [
    [4.6, 11],
    [27.4, 11],
  ],
  fox: [
    [6, 7.4],
    [26, 7.4],
  ],
  panda: [
    [6, 6.4],
    [26, 6.4],
  ],
  tiger: [
    [6.2, 6.4],
    [25.8, 6.4],
  ],
  monkey: [
    [3.4, 15.4],
    [28.6, 15.4],
  ],
  frog: null,
}

/** A place in the picture of the head, in that of the whole figure. */
const onFigure = ([x, y]: Spot): Spot => [17 + x * 2.0625, y * 2.0625]

/** Where a part is, one place or two. */
export function spotsOf(who: Patient, part: Part): readonly Spot[] {
  const { eyes, mouth } = HEADS[who]
  const [x1, x2, y, r] = eyes
  switch (part) {
    case 'head':
      return [onFigure([16, who === 'frog' ? 12.6 : Math.max(5.6, y - r - 4.6)])]
    case 'eye':
      return [onFigure([x1, y]), onFigure([x2, y])]
    case 'ear':
      return EARS[who]?.map(onFigure) ?? []
    case 'nose':
      return [onFigure([16, who === 'frog' ? 16.6 : y + (mouth[1] - y) * 0.52])]
    case 'mouth':
      return [onFigure([mouth[0], mouth[1]])]
    case 'tummy':
      return [[50, 94]]
    case 'arm':
      return [
        [29, 83.5],
        [71, 83.5],
      ]
    case 'hand':
      return [
        [22, 96],
        [78, 96],
      ]
    case 'knee':
      return [
        [41, 121],
        [59, 121],
      ]
    case 'foot':
      return [
        [43, 142],
        [63, 142],
      ]
  }
}

const far = (x: number, y: number, [a, b]: Spot) => Math.hypot(x - a, y - b)
/** How near a finger has to be. What is small is meant before what it is on. */
const SMALL: readonly (readonly [Part, number])[] = [
  ['eye', 7.5],
  ['mouth', 8.5],
  ['nose', 6.5],
  ['ear', 11],
  ['hand', 9],
  ['foot', 11],
  ['knee', 11],
  ['arm', 10],
]

/** What is under a finger, or null beside somebody. */
export function partAt(who: Patient, x: number, y: number): Part | null {
  let best: Part | null = null
  let least = 1
  for (const [part, reach] of SMALL)
    for (const spot of spotsOf(who, part)) {
      const off = far(x, y, spot) / reach
      if (off < least) [best, least] = [part, off]
    }
  if (best) return best
  if (far(x, y, [50, 33]) < 34) return 'head'
  if (((x - 50) / 25) ** 2 + ((y - 90) / 32) ** 2 < 1) return 'tummy'
  return null
}

// ---------------------------------------------------------------- a visit

export const PLASTER_LOOKS = ['stars', 'hearts', 'dots', 'flower', 'rainbow'] as const
export type PlasterLook = (typeof PLASTER_LOOKS)[number]
export type Plaster = { x: number; y: number; turn: number; look: PlasterLook }

/** Where a bandage goes round. The ears and the nose are part of the head for it. */
export const BANDS = ['head', 'tummy', 'arm0', 'arm1', 'hand0', 'hand1', 'knee0', 'knee1', 'foot0', 'foot1'] as const
export type Band = (typeof BANDS)[number]

/** What there is to eat, in turn. It is found again with the X-ray. */
export const SNACKS = ['apple', 'banana', 'carrot', 'bread', 'strawberry', 'cheese', 'pear', 'watermelon'] as const

export type Visit = {
  who: Patient
  matter: Matter
  part: Part
  /** The left or the right one, as it is seen. */
  side: 0 | 1
  /** How much there still is to do, from 1 to 0. */
  left: number
  /** The scratch has been washed, the crack has been seen. */
  known: boolean
  /** The mud that is still there. */
  mud: Spot[]
  well: boolean
  plasters: Plaster[]
  bands: Band[]
  eaten: EmojiId[]
}

/** Nobody can wear more than this. The first one comes off for the next. */
export const MOST_PLASTERS = 14
const MOST_EATEN = 6
const MUD: readonly Spot[] = [
  [36, 42],
  [64, 20],
  [45, 84],
  [60, 100],
  [25, 91],
  [41, 128],
  [64, 141],
]

export function startVisit(who: Patient, matter: Matter, part: Part, side: 0 | 1 = 0): Visit {
  return {
    who,
    matter,
    part,
    side: spotsOf(who, part).length > 1 ? side : 0,
    left: 1,
    known: false,
    mud: matter === 'mud' ? [...MUD] : [],
    well: false,
    plasters: [],
    bands: [],
    eaten: matter === 'tummy' ? ['cookie', 'cookie', 'cookie', 'cookie', 'cookie'] : [],
  }
}

/** Where it hurts. */
export const sore = ({ who, part, side }: Visit): Spot => {
  const spots = spotsOf(who, part)
  return spots[side] ?? spots[0]
}

const pick = <T>(rng: Rng, list: readonly T[]): T => list[Math.floor(rng() * list.length)]

/** Somebody else with something else than the last ones. The first is always the teddy with the sore knee. */
export function nextVisit(rng: Rng, before: readonly Pick<Visit, 'who' | 'matter'>[], called?: Patient): Visit {
  if (before.length === 0) return startVisit('bear', 'scratch', 'knee', 1)
  const who = called ?? nextPatient(rng, before)
  const lately = before.slice(-5).map(({ matter }) => matter)
  const matter = pick(
    rng,
    MATTERS.filter((one) => !lately.includes(one)),
  )
  const part = pick(
    rng,
    WHERE[matter].filter((one) => spotsOf(who, one).length > 0),
  )
  return startVisit(who, matter, part, rng() < 0.5 ? 0 : 1)
}

const nextPatient = (rng: Rng, before: readonly Pick<Visit, 'who'>[]): Patient =>
  pick(
    rng,
    PATIENTS.filter((one) => !before.slice(-4).some(({ who }) => who === one)),
  )

/** Who sits on the bench: as many as there is room for, each once, and nobody who is being looked after. */
export function fillBench(rng: Rng, bench: readonly Patient[], now: Patient, room = 3): Patient[] {
  const all = bench.filter((one) => one !== now)
  while (all.length < room)
    all.push(
      pick(
        rng,
        PATIENTS.filter((one) => one !== now && !all.includes(one)),
      ),
    )
  return all.slice(0, room)
}

// ---------------------------------------------------------------- what the things in the bag do

/** What came of it: what is to be heard and seen. */
export type Did =
  | 'nothing'
  /** The hand on something: it is named. */
  | 'named'
  | 'rubbed'
  | 'heart'
  | 'gurgle'
  | 'hot'
  | 'right'
  | 'seen'
  | 'crack'
  | 'cookies'
  | 'foam'
  | 'cleaner'
  | 'brushed'
  | 'tickled'
  | 'cold'
  | 'pulled'
  | 'plaster'
  | 'band'
  | 'bandOff'
  | 'hugged'
  | 'eaten'
  | 'full'

/** The heart is here, a little to her right, as she sees somebody. */
export const HEART: Spot = [55, 79]

const bandFor = (part: Part, x: number): Band => {
  const side = x < 50 ? 0 : 1
  switch (part) {
    case 'arm':
    case 'hand':
    case 'knee':
    case 'foot':
      return `${part}${side}`
    case 'tummy':
      return 'tummy'
    default:
      return 'head'
  }
}

/** How much is done by one touch, and by each moment that it goes on. */
const TOUCH = 0.2
const MOMENT = 0.1

type Done = { visit: Visit; did: Did }

const better = (visit: Visit, by: number): Visit => {
  const left = Math.max(0, visit.left - by)
  return { ...visit, left: left < 0.02 ? 0 : left, well: visit.well || left < 0.02 }
}

/**
 * Something from the bag at a place. `on` is true while the finger stays down after the first touch. `look` is the next
 * plaster's.
 */
export function treat(visit: Visit, tool: Tool, x: number, y: number, on = false, look: PlasterLook = 'stars'): Done {
  const { who, matter, well } = visit
  const part = partAt(who, x, y)
  const sick = !well
  const near = far(x, y, sore(visit)) < 15 || part === visit.part
  const by = on ? MOMENT : TOUCH
  const same = (did: Did): Done => ({ visit, did })
  if (tool === 'hug')
    return {
      visit: sick && (matter === 'scared' || matter === 'hello') ? { ...visit, left: 0, well: true } : visit,
      did: 'hugged',
    }
  if (!part) return same('nothing')
  switch (tool) {
    case 'hand':
      if (sick && matter === 'tummy' && part === 'tummy') return { visit: better(visit, by), did: 'rubbed' }
      return same(on ? 'nothing' : 'named')
    case 'listen':
      if (far(x, y, HEART) < 17 && y > 64) return same('heart')
      return same(part === 'tummy' ? 'gurgle' : 'nothing')
    case 'warm':
      return same(matter === 'hot' && sick ? 'hot' : 'right')
    case 'xray': {
      if (sick && matter === 'bone' && near && !visit.known) return { visit: { ...visit, known: true }, did: 'crack' }
      if (sick && matter === 'tummy' && part === 'tummy' && !visit.known)
        return { visit: { ...visit, known: true }, did: 'cookies' }
      return same('seen')
    }
    case 'wash': {
      if (sick && matter === 'mud') {
        const mud = visit.mud.filter((spot) => far(x, y, spot) > 13)
        if (mud.length === visit.mud.length) return same('foam')
        return { visit: { ...visit, mud, left: mud.length / MUD.length, well: mud.length === 0 }, did: 'cleaner' }
      }
      if (sick && matter === 'dust' && near) return { visit: better(visit, by), did: 'cleaner' }
      if (sick && matter === 'scratch' && near && !visit.known) {
        const left = visit.left - by
        return left < 0.3
          ? { visit: { ...visit, left: 0.3, known: true }, did: 'cleaner' }
          : { visit: { ...visit, left }, did: 'cleaner' }
      }
      // A plaster comes off in the water.
      const plasters = visit.plasters.filter((one) => far(x, y, [one.x, one.y]) > 7)
      return plasters.length < visit.plasters.length ? { visit: { ...visit, plasters }, did: 'cleaner' } : same('foam')
    }
    case 'brush':
      if (part !== 'mouth') return same('tickled')
      return sick && matter === 'tooth' ? { visit: better(visit, by), did: 'brushed' } : same('brushed')
    case 'cool':
      if (sick && ((matter === 'bump' && near) || (matter === 'hot' && inTheHead(part))))
        return { visit: better(visit, by), did: 'cold' }
      return same('cold')
    case 'pull':
      if (sick && matter === 'splinter' && near) return { visit: { ...visit, left: 0, well: true }, did: 'pulled' }
      return same('tickled')
    case 'plaster': {
      const plasters = [
        ...visit.plasters,
        { x: Math.round(x * 10) / 10, y: Math.round(y * 10) / 10, turn: turnAt(x, y), look },
      ]
      const helps = sick && matter === 'scratch' && near
      return {
        visit: { ...visit, plasters: plasters.slice(-MOST_PLASTERS), ...(helps ? { left: 0, well: true } : null) },
        did: 'plaster',
      }
    }
    case 'bandage': {
      const band = bandFor(part, x)
      const helps = sick && matter === 'bone' && near
      if (visit.bands.includes(band) && !helps)
        return { visit: { ...visit, bands: visit.bands.filter((one) => one !== band) }, did: 'bandOff' }
      const bands = visit.bands.includes(band) ? visit.bands : [...visit.bands, band]
      return { visit: { ...visit, bands, ...(helps ? { left: 0, well: true } : null) }, did: 'band' }
    }
    case 'snack': {
      if (visit.eaten.length >= MOST_EATEN) return same('full')
      return { visit: { ...visit, eaten: [...visit.eaten, snackFor(visit)] }, did: 'eaten' }
    }
  }
}

const inTheHead = (part: Part) => ['head', 'eye', 'ear', 'nose', 'mouth'].includes(part)
/** Never quite straight, and always the same at the same place. */
const turnAt = (x: number, y: number) => Math.round((Math.sin(x * 12.9 + y * 78.2) * 43758.5) % 32)

/** What they get to eat next. */
export const snackFor = ({ eaten }: Visit): EmojiId => SNACKS[eaten.length % SNACKS.length]

/** What helps now; null when all is well. */
export function helpFor({ matter, known, well }: Visit): Tool | null {
  if (well) return null
  switch (matter) {
    case 'scratch':
      return known ? 'plaster' : 'wash'
    case 'bump':
    case 'hot':
      return 'cool'
    case 'mud':
    case 'dust':
      return 'wash'
    case 'splinter':
      return 'pull'
    case 'tummy':
      return 'hand'
    case 'bone':
      return known ? 'bandage' : 'xray'
    case 'tooth':
      return 'brush'
    case 'scared':
    case 'hello':
      return 'hug'
  }
}

/** How often the heart beats, in milliseconds from one to the next: the smaller somebody is, the faster. */
export const beatOf = (who: Patient): number =>
  ({ bear: 980, tiger: 920, panda: 940, dog: 800, monkey: 720, fox: 700, cat: 640, frog: 560, rabbit: 480 })[who]

// ---------------------------------------------------------------- what is kept

export type Surgery = {
  tongue: Tongue
  visit: Visit
  bench: Patient[]
  /** The last visits, so that they are not the same again. */
  before: { who: Patient; matter: Matter }[]
}

export const openSurgery = (rng: Rng): Surgery => {
  const visit = nextVisit(rng, [])
  return { tongue: 'en', visit, bench: fillBench(rng, ['rabbit', 'monkey'], visit.who), before: [] }
}

/** The next one comes in: the first from the bench, or the one she calls. */
export function callIn(rng: Rng, was: Surgery, called?: Patient): Surgery {
  const before = [...was.before, { who: was.visit.who, matter: was.visit.matter }].slice(-6)
  const who = called ?? was.bench[0]
  const visit = nextVisit(rng, before, who)
  return {
    ...was,
    visit,
    before,
    bench: fillBench(
      rng,
      was.bench.filter((one) => one !== who),
      visit.who,
    ),
  }
}

const isPatient = (id: unknown): id is Patient =>
  typeof id === 'string' && isFriend(id) && (PATIENTS as readonly Friend[]).includes(id)
const among = <T extends string>(list: readonly T[], id: unknown): id is T => (list as readonly unknown[]).includes(id)
const listOf = (value: unknown): unknown[] => (Array.isArray(value) ? value : [])
const inside = (value: unknown, most: number): value is number =>
  typeof value === 'number' && value >= 0 && value <= most

/** What was kept the last time, as far as it makes sense. */
export function cleanSurgery(kept: unknown, rng: Rng): Surgery {
  const was = (kept ?? {}) as Partial<Surgery>
  const now = (was.visit ?? {}) as Partial<Visit>
  if (!isPatient(now.who) || !among(MATTERS, now.matter) || !among(PARTS, now.part)) return openSurgery(rng)
  const { who, matter, part } = now
  if (!WHERE[matter].includes(part) || spotsOf(who, part).length === 0) return openSurgery(rng)
  const fresh = startVisit(who, matter, part, now.side === 1 ? 1 : 0)
  const mud = fresh.mud.filter(([x, y]) =>
    listOf(now.mud).some((spot) => listOf(spot)[0] === x && listOf(spot)[1] === y),
  )
  const well = now.well === true || (matter === 'mud' && mud.length === 0)
  const visit: Visit = {
    ...fresh,
    left: well ? 0 : inside(now.left, 1) && now.left > 0 ? now.left : 1,
    known: now.known === true,
    mud: well ? [] : mud,
    well,
    plasters: listOf(now.plasters)
      .map((one) => (one ?? {}) as Partial<Plaster>)
      .filter(
        (one): one is Plaster =>
          inside(one.x, 100) && inside(one.y, 150) && typeof one.turn === 'number' && among(PLASTER_LOOKS, one.look),
      )
      .map(({ x, y, turn, look }) => ({ x, y, turn, look }))
      .slice(-MOST_PLASTERS),
    bands: BANDS.filter((band) => listOf(now.bands).includes(band)),
    eaten: listOf(now.eaten)
      .filter((one): one is EmojiId => one === 'cookie' || among(SNACKS, one))
      .slice(0, MOST_EATEN),
  }
  return {
    tongue: isTongue(was.tongue) ? was.tongue : 'en',
    visit,
    bench: fillBench(rng, [...new Set(listOf(was.bench).filter(isPatient))], who),
    before: listOf(was.before)
      .map((one) => (one ?? {}) as Partial<Visit>)
      .filter((one): one is { who: Patient; matter: Matter } => isPatient(one.who) && among(MATTERS, one.matter))
      .map(({ who, matter }) => ({ who, matter }))
      .slice(-6),
  }
}
