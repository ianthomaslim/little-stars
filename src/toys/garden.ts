/**
 * The Garden: what grows in it and how, without anything that is seen or heard. Every plant takes the same way: a seed
 * in its little heap, a sprout, leaves, a bud, and then the flower or the fruit. Water takes it one step further, three
 * times, and the sun opens the bud. Nothing ever wilts, and nothing happens in it while she is away.
 */
import { pick, type Rng } from '../lib/random'
import { isTongue, type Tongue } from './tongues'

/** In the order in which the packets lie in the tray. */
export const SEEDS = [
  'sunflower',
  'tulip',
  'rose',
  'strawberry',
  'carrot',
  'tomato',
  'corn',
  'pumpkin',
  'apple',
  'magic',
] as const
export type Seed = (typeof SEEDS)[number]

/** What can come out of the magic seed. */
export const GIFTS = ['rainbow', 'lollipop', 'star', 'heart', 'balloon'] as const
export type Gift = (typeof GIFTS)[number]

/** Where something goes when it is picked. */
export type Store = 'vase' | 'basket'

/** In the heap, a sprout, leaves, a bud or a blossom, and ripe. */
export type Stage = 0 | 1 | 2 | 3 | 4
export const BUD = 3
export const RIPE = 4

type Ways = {
  into: Store
  /** How many flowers or fruits it bears at a time. */
  bears: number
  /** A bush and a tree go on when they are empty; of a tulip or a carrot nothing is left. */
  stays: boolean
}

export const WAYS: Record<Seed, Ways> = {
  sunflower: { into: 'vase', bears: 1, stays: false },
  tulip: { into: 'vase', bears: 1, stays: false },
  rose: { into: 'vase', bears: 3, stays: true },
  strawberry: { into: 'basket', bears: 3, stays: true },
  carrot: { into: 'basket', bears: 1, stays: false },
  tomato: { into: 'basket', bears: 3, stays: true },
  corn: { into: 'basket', bears: 2, stays: false },
  pumpkin: { into: 'basket', bears: 1, stays: false },
  apple: { into: 'basket', bears: 4, stays: true },
  magic: { into: 'vase', bears: 3, stays: true },
}

/** Flowers and blossoms come in this many colours. */
export const LOOKS = 4

/** What has been picked. */
export type Pick = { seed: Seed; look: number; gift?: Gift }

export type Plant = Pick & {
  id: number
  /** Where in the bed: from left to right and from the back to the front, both from 0 to 1. */
  x: number
  y: number
  stage: Stage
  /** What still hangs on it, once it is ripe. */
  left: number
}

export type Garden = {
  plants: readonly Plant[]
  vase: readonly Pick[]
  basket: readonly Pick[]
  night: boolean
  /** The number of the next plant. */
  next: number
  /** In which language things are called by their names. */
  tongue: Tongue
}

/** So many can be planted. */
export const MOST_PLANTS = 24
/** So much goes into the vase, and into the basket. */
export const MOST_PICKED = 12

/** The first time something is growing already, so that water and sun have something to do at once. */
export const newGarden = (): Garden => ({
  plants: [
    { id: 1, seed: 'sunflower', look: 0, x: 0.24, y: 0.16, stage: BUD, left: 0 },
    { id: 2, seed: 'tulip', look: 0, x: 0.7, y: 0.4, stage: 1, left: 0 },
  ],
  vase: [],
  basket: [],
  night: false,
  next: 3,
  tongue: 'en',
})

// ------------------------------------------------------------------ room in the bed

export type Spot = { x: number; y: number }

/** Two plants are at least this far apart, across the bed and into it. */
const APART = { x: 0.13, y: 0.23 }
/** How finely a free place is looked for. */
const STEPS = 40

const between = (a: Spot, b: Spot) => Math.hypot((a.x - b.x) / APART.x, (a.y - b.y) / APART.y)
const inBed = (n: number) => Math.min(1, Math.max(0, n))

/** The free place nearest to where she wants to have it, or null when there is none at all. */
export function freeSpot(plants: readonly Spot[], x: number, y: number): Spot | null {
  const wanted = { x: inBed(x), y: inBed(y) }
  const free = (spot: Spot) => plants.every((plant) => between(plant, spot) >= 1)
  if (free(wanted)) return wanted
  let best: Spot | null = null
  let least = Infinity
  for (let i = 0; i <= STEPS; i++)
    for (let j = 0; j <= STEPS; j++) {
      const spot = { x: i / STEPS, y: j / STEPS }
      const far = between(spot, wanted)
      if (far < least && free(spot)) {
        best = spot
        least = far
      }
    }
  return best
}

/** There is something right at this place already: whoever taps there means that, and not the soil. */
export const isTaken = (plants: readonly Spot[], spot: Spot) => plants.some((plant) => between(plant, spot) < 0.45)

// ------------------------------------------------------------------ growing

/** What a plant waits for. */
export type Need = 'water' | 'sun' | 'hand'
export const needOf = ({ stage }: Plant): Need => (stage < BUD ? 'water' : stage === BUD ? 'sun' : 'hand')

/** A surprise that is not in the garden yet, as long as there is one. */
function nextGift(plants: readonly Plant[], rng: Rng): Gift {
  const fresh = GIFTS.filter((gift) => !plants.some((plant) => plant.gift === gift))
  return pick(rng, fresh.length > 0 ? fresh : GIFTS)
}

/** Puts a seed into the soil, or as near to it as there is room. Null when the bed is full. */
export function sown(garden: Garden, seed: Seed, x: number, y: number, rng: Rng): Garden | null {
  const { plants, next } = garden
  const spot = plants.length < MOST_PLANTS ? freeSpot(plants, x, y) : null
  if (!spot) return null
  // The next one of a kind has the next colour: two in a row are never alike.
  const before = plants.findLast((plant) => plant.seed === seed)
  const look = before ? (before.look + 1) % LOOKS : 0
  const plant: Plant = { id: next, seed, look, ...spot, stage: 0, left: 0 }
  if (seed === 'magic') plant.gift = nextGift(plants, rng)
  return { ...garden, plants: [...plants, plant], next: next + 1 }
}

const changed = (garden: Garden, plant: Plant): Garden => ({
  ...garden,
  plants: garden.plants.map((one) => (one.id === plant.id ? plant : one)),
})

/** Water on a plant: a step further, up to the bud. Null when water does nothing more for it. */
export function watered(garden: Garden, id: number): Garden | null {
  const plant = garden.plants.find((one) => one.id === id)
  if (!plant || needOf(plant) !== 'water') return null
  return changed(garden, { ...plant, stage: (plant.stage + 1) as Stage })
}

/** The buds and blossoms that the sun will open, from left to right. */
export const waitingForSun = ({ plants }: Garden): readonly Plant[] =>
  plants.filter((plant) => needOf(plant) === 'sun').sort((a, b) => a.x - b.x)

/** The sun on a plant: the bud opens, or the blossom becomes a fruit. Null for all others. */
export function shoneOn(garden: Garden, id: number): Garden | null {
  const plant = garden.plants.find((one) => one.id === id)
  if (!plant || needOf(plant) !== 'sun') return null
  return changed(garden, { ...plant, stage: RIPE, left: WAYS[plant.seed].bears })
}

// ------------------------------------------------------------------ picking, digging and giving, and taking it back

/** What can be taken back. Growing is not: it is never undone. */
export type Step =
  | { did: 'sow'; id: number }
  /** Dug out, by her or by the rabbit, or the whole bed emptied. */
  | { did: 'dig'; plants: readonly Plant[] }
  /** The plant as it was before. */
  | { did: 'pick'; plant: Plant; into: Store }
  | { did: 'give'; from: Store; picks: readonly Pick[] }

export const isRipe = ({ stage, left }: Plant) => stage === RIPE && left > 0
export const isFull = (garden: Garden, store: Store) => garden[store].length >= MOST_PICKED

const without = (garden: Garden, ids: readonly number[]): Garden => ({
  ...garden,
  plants: garden.plants.filter(({ id }) => !ids.includes(id)),
})

/** Picks one flower or fruit. Null when there is nothing ripe on it, or no room for it. */
export function picked(garden: Garden, id: number, rng: Rng): { garden: Garden; got: Pick; into: Store } | null {
  const plant = garden.plants.find((one) => one.id === id)
  if (!plant || !isRipe(plant)) return null
  const { into, stays } = WAYS[plant.seed]
  if (isFull(garden, into)) return null
  const got: Pick = { seed: plant.seed, look: plant.look }
  if (plant.gift) got.gift = plant.gift
  const filled = { ...garden, [into]: [...garden[into], got] }
  if (plant.left > 1) return { garden: changed(filled, { ...plant, left: plant.left - 1 }), got, into }
  if (!stays) return { garden: without(filled, [id]), got, into }
  // An empty bush has its leaves, and begins again. The magic one thinks of something new.
  const again: Plant = { ...plant, stage: 2, left: 0 }
  if (plant.gift) again.gift = nextGift(garden.plants, rng)
  return { garden: changed(filled, again), got, into }
}

export const dug = (garden: Garden, ids: readonly number[]): { garden: Garden; plants: readonly Plant[] } => ({
  garden: without(garden, ids),
  plants: garden.plants.filter(({ id }) => ids.includes(id)),
})

/** Everything in the vase, or in the basket, is given away. */
export const given = (garden: Garden, from: Store): { garden: Garden; picks: readonly Pick[] } => ({
  garden: { ...garden, [from]: [] },
  picks: garden[from],
})

/** Plants come back to where they were, or next to it. Where there is no room any more they stand closer. */
function back(garden: Garden, plants: readonly Plant[]): Garden {
  const all = [...garden.plants]
  for (const plant of plants)
    if (!all.some(({ id }) => id === plant.id)) all.push({ ...plant, ...(freeSpot(all, plant.x, plant.y) ?? {}) })
  return { ...garden, plants: all }
}

const same = (a: Pick, b: Pick) => a.seed === b.seed && a.look === b.look && a.gift === b.gift

/** Takes a step back. Null when it cannot be: nothing she has is ever lost by it. */
export function undone(garden: Garden, step: Step): Garden | null {
  switch (step.did) {
    case 'sow': {
      const plant = garden.plants.find(({ id }) => id === step.id)
      // What has grown already stays. She can still dig it out.
      return plant?.stage === 0 ? without(garden, [step.id]) : null
    }
    case 'dig':
      return back(garden, step.plants)
    case 'give':
      return { ...garden, [step.from]: [...step.picks, ...garden[step.from]] }
    case 'pick': {
      const { plant, into } = step
      const at = garden[into].findLastIndex((one) => same(one, plant))
      if (at < 0) return null
      const emptied = { ...garden, [into]: garden[into].filter((_, i) => i !== at) }
      const now = garden.plants.find(({ id }) => id === plant.id)
      if (!now) return back(emptied, [{ ...plant, left: 1 }])
      if (now.stage !== RIPE) return changed(emptied, { ...now, gift: plant.gift, stage: RIPE, left: 1 })
      // It may have borne again since, and has no room for one more, or bears something else by now.
      if (now.left >= WAYS[now.seed].bears || now.gift !== plant.gift) return null
      return changed(emptied, { ...now, left: now.left + 1 })
    }
  }
}

// ------------------------------------------------------------------ what could come next

/** The four things she does in the garden. */
export type Deed = 'sow' | 'water' | 'shine' | 'pick'

/** What she could do now, without what she has found out already. Null when there is nothing to say. */
export function nextDeed(garden: Garden, known: ReadonlySet<Deed>): Deed | null {
  const { plants, night } = garden
  const could: Record<Deed, boolean> = {
    shine: !night && plants.some((plant) => needOf(plant) === 'sun'),
    water: plants.some((plant) => needOf(plant) === 'water'),
    pick: !night && plants.some(isRipe),
    sow: plants.length < MOST_PLANTS,
  }
  // An empty bed says it every time.
  if (plants.length === 0) return 'sow'
  return (['shine', 'water', 'pick', 'sow'] as const).find((deed) => could[deed] && !known.has(deed)) ?? null
}

// ------------------------------------------------------------------ what was kept

const isShare = (n: unknown): n is number => typeof n === 'number' && n >= 0 && n <= 1
const isWhole = (n: unknown, least: number, most: number): n is number =>
  typeof n === 'number' && Number.isInteger(n) && n >= least && n <= most
/** More than can be planted or picked: what came back with "undo" may stand closer, and must not be lost. */
const MOST_KEPT = 60

function cleanPick(raw: unknown): Pick | null {
  const { seed, look, gift } = (raw ?? {}) as Partial<Pick>
  if (!SEEDS.includes(seed as Seed)) return null
  const clean: Pick = { seed: seed as Seed, look: isWhole(look, 0, LOOKS - 1) ? look : 0 }
  if (seed === 'magic') clean.gift = GIFTS.includes(gift as Gift) ? gift : GIFTS[0]
  return clean
}

function cleanPlant(raw: unknown): Plant | null {
  const kind = cleanPick(raw)
  if (!kind) return null
  const { id, x, y, stage, left } = raw as Partial<Plant>
  if (!isWhole(id, 1, Number.MAX_SAFE_INTEGER) || !isShare(x) || !isShare(y) || !isWhole(stage, 0, RIPE)) return null
  const { bears } = WAYS[kind.seed]
  return { ...kind, id, x, y, stage, left: stage === RIPE ? (isWhole(left, 1, bears) ? left : bears) : 0 }
}

/** The garden as it was left, as far as it makes sense. */
export function cleanGarden(raw: unknown): Garden {
  if (!raw || typeof raw !== 'object') return newGarden()
  const { plants, vase, basket, night, next, tongue } = raw as Record<string, unknown>
  if (!Array.isArray(plants)) return newGarden()
  const growing: Plant[] = []
  for (const one of plants.slice(0, MOST_KEPT)) {
    const plant = cleanPlant(one)
    if (plant && !growing.some(({ id }) => id === plant.id)) growing.push(plant)
  }
  const picks = (all: unknown) =>
    (Array.isArray(all) ? all.slice(0, MOST_KEPT) : []).map(cleanPick).filter((one) => one !== null)
  const highest = Math.max(0, ...growing.map(({ id }) => id))
  return {
    plants: growing,
    vase: picks(vase),
    basket: picks(basket),
    night: night === true,
    next: isWhole(next, highest + 1, Number.MAX_SAFE_INTEGER) ? next : highest + 1,
    tongue: isTongue(tongue) ? tongue : 'en',
  }
}
