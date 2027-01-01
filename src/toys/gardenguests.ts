/**
 * Who comes to visit the garden. They come for what she has grown: butterflies for flowers, the rabbit for a carrot, and
 * the hedgehog at night. They go from one plant to the next, one at a time, so that it never becomes too much.
 */
import { pick, type Rng } from '../lib/random'
import { BUD, isRipe, RIPE, WAYS, type Garden, type Plant, type Spot } from './garden'

export const ANIMALS = ['butterfly', 'bee', 'ladybird', 'snail', 'rabbit', 'bird', 'hedgehog'] as const
export type Animal = (typeof ANIMALS)[number]

/** In units of a plant: how big each of them is, and where its middle is over the place where it sits. */
export const CRITTERS: Record<Animal, { w: number; h: number; up: number }> = {
  butterfly: { w: 40, h: 35, up: 14 },
  bee: { w: 32, h: 30, up: 16 },
  ladybird: { w: 27, h: 22, up: 4 },
  snail: { w: 42, h: 33, up: 14 },
  rabbit: { w: 60, h: 70, up: 34 },
  bird: { w: 42, h: 35, up: 14 },
  hedgehog: { w: 56, h: 36, up: 15 },
}

/** Who comes for a present: some of her friends from the other toys. */
export const COMERS = ['bear', 'panda', 'cat', 'fox', 'monkey', 'pig', 'frog', 'mouse'] as const
export type Comer = (typeof COMERS)[number]

/** On a plant, somewhere on the ground, or on the fence (from left to right, 0 to 1). */
export type Perch = { on: number } | Spot | { fence: number }

export type Guest = {
  id: number
  animal: Animal
  at: Perch
  /** How far across the bed that is, also when what it sat on has gone. */
  across: number
  /** Butterflies have three colours. */
  look: number
  /** Which way it looks. */
  left: boolean
  /** On its way out of the picture. */
  leaving?: boolean
}

const onPlant = (animal: Animal) => animal === 'butterfly' || animal === 'bee' || animal === 'ladybird'

const isFlower = ({ seed, stage }: Plant) => stage === RIPE && WAYS[seed].into === 'vase'
const hasBlossom = (plant: Plant) => isFlower(plant) || (plant.stage === BUD && WAYS[plant.seed].into === 'basket')

/** The plants that an animal likes to sit on, or next to. */
export function likedBy(animal: Animal, plants: readonly Plant[]): readonly Plant[] {
  switch (animal) {
    case 'butterfly':
      return plants.filter(isFlower)
    case 'bee':
      return plants.filter(hasBlossom)
    case 'rabbit':
      return plants.filter((plant) => plant.seed === 'carrot' && isRipe(plant))
    default:
      return plants.filter(({ stage }) => stage >= 2)
  }
}

/** How many of each there should be, for what grows there now. */
export function expected({ plants, night }: Garden): Record<Animal, number> {
  const some = (animal: Animal, least = 1) => (likedBy(animal, plants).length >= least ? 1 : 0)
  return {
    butterfly: night ? 0 : Math.min(3, Math.ceil(likedBy('butterfly', plants).length / 2)),
    bee: night ? 0 : some('bee'),
    ladybird: night ? 0 : some('ladybird'),
    snail: some('snail', 3),
    rabbit: night ? 0 : some('rabbit'),
    bird: night || plants.length < 3 ? 0 : 1,
    hedgehog: night ? some('hedgehog') : 0,
  }
}

const edge = (n: number) => Math.min(0.97, Math.max(0.03, n))

/** Somewhere new for it to be. */
function placeFor(animal: Animal, { plants }: Garden, was: Perch | null, rng: Rng): Perch {
  if (animal === 'bird') return { fence: 0.12 + 0.76 * rng() }
  const all = likedBy(animal, plants)
  const on = was && 'on' in was ? was.on : 0
  const others = all.filter(({ id }) => id !== on)
  const plant = pick(rng, others.length > 0 ? others : all)
  if (onPlant(animal)) return { on: plant.id }
  // Beside it and a little in front, so that it can be seen. A snail does not come far.
  const side = plant.x > 0.5 ? -1 : 1
  if (animal === 'snail' && was && 'x' in was)
    return { x: edge(was.x + (rng() - 0.5) * 0.24), y: edge(was.y + (rng() - 0.5) * 0.16) }
  return { x: edge(plant.x + side * (animal === 'rabbit' ? 0.13 : 0.09)), y: edge(plant.y + 0.07) }
}

const acrossOf = (at: Perch, plants: readonly Plant[]): number =>
  'on' in at ? (plants.find(({ id }) => id === at.on)?.x ?? 0.5) : 'x' in at ? at.x : at.fence

function moved(guest: Guest, garden: Garden, rng: Rng): Guest {
  const at = placeFor(guest.animal, garden, guest.at, rng)
  const across = acrossOf(at, garden.plants)
  return { ...guest, at, across, left: across === guest.across ? guest.left : across < guest.across }
}

/** Those who sit on a plant that is not there any more fly on, or away. */
export function settled(guests: readonly Guest[], garden: Garden, rng: Rng): readonly Guest[] {
  const homeless = (guest: Guest) => {
    const { at, leaving } = guest
    return !leaving && 'on' in at && !garden.plants.some(({ id }) => id === at.on)
  }
  if (!guests.some(homeless)) return guests
  return guests.map((guest) => {
    if (!homeless(guest)) return guest
    return likedBy(guest.animal, garden.plants).length > 0
      ? moved(guest, garden, rng)
      : { ...guest, at: { fence: guest.left ? 0 : 1 }, leaving: true }
  })
}

/** Who flies or walks on oftener than the others. */
const LIVELY: Record<Animal, number> = {
  butterfly: 5,
  bee: 6,
  ladybird: 2,
  snail: 3,
  rabbit: 0,
  bird: 2,
  hedgehog: 3,
}

type Moment = {
  /** The number for somebody new. */
  next: number
  /** Those who are just doing something, and stay where they are. */
  busy: readonly number[]
  /** For who wants less movement: they come and go, and sit still in between. */
  still?: boolean
}

/** A moment later: somebody leaves, or comes, or goes to another place, and only one of them at a time. */
export function strolled(
  guests: readonly Guest[],
  garden: Garden,
  { next, busy, still }: Moment,
  rng: Rng,
): readonly Guest[] {
  // Whoever was on the way out has gone.
  const here = guests.filter(({ leaving }) => !leaving)
  const wanted = expected(garden)
  const count = (animal: Animal) => here.filter((guest) => guest.animal === animal).length
  const tooMany = here.find(({ id, animal }) => count(animal) > wanted[animal] && !busy.includes(id))
  if (tooMany) return here.map((guest) => (guest === tooMany ? { ...guest, leaving: true } : guest))
  const missing = ANIMALS.filter((animal) => count(animal) < wanted[animal])
  if (missing.length > 0) {
    const animal = pick(rng, missing)
    const at = placeFor(animal, garden, null, rng)
    const look = here.filter((guest) => guest.animal === animal).length
    const across = acrossOf(at, garden.plants)
    // It comes in from the nearer side, and looks where it goes.
    return [...here, { id: next, animal, at, across, look, left: across > 0.5 }]
  }
  const free = here.filter(({ id, animal }) => LIVELY[animal] > 0 && !busy.includes(id))
  if (still || free.length === 0) return here
  const total = free.reduce((sum, { animal }) => sum + LIVELY[animal], 0)
  let roll = rng() * total
  const one = free.find(({ animal }) => (roll -= LIVELY[animal]) < 0) ?? free[0]
  return here.map((guest) => (guest === one ? moved(guest, garden, rng) : guest))
}
