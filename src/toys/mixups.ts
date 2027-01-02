/**
 * The Mix-Up Book: eight animals whose names have three beats, cut in three. The head brings the first beat of the
 * name, the middle the second, the legs the third: cro-co-dile and but-ter-fly make a cro-co-fly.
 */
import ANIMALS from '../data/mixups.json'

export const BEASTS = [
  'crocodile',
  'elephant',
  'kangaroo',
  'octopus',
  'dinosaur',
  'butterfly',
  'unicorn',
  'ladybird',
] as const
export type Beast = (typeof BEASTS)[number]
/** The head, the middle and the legs. */
export type Mix = readonly [Beast, Beast, Beast]
export type Strip = 0 | 1 | 2
export const STRIPS: readonly Strip[] = [0, 1, 2]

const BEATS = new Map(ANIMALS.map(({ id, parts }) => [id, parts]))

const capital = (text: string) => text[0].toUpperCase() + text.slice(1)

/** The three beats of its name: "cro", "co", "fly". */
export const beatsOf = (mix: Mix): string[] => STRIPS.map((strip) => BEATS.get(mix[strip])![strip])
export const nameOf = (mix: Mix): string => beatsOf(mix).join('')
export const nameSay = (mix: Mix): string => `${capital(nameOf(mix))}!`
export const isReal = ([head, middle, legs]: Mix): boolean => head === middle && middle === legs
export const sameMix = (a: Mix, b: Mix): boolean => STRIPS.every((strip) => a[strip] === b[strip])

/** Every animal that can come out. */
export const ALL_MIXES: readonly Mix[] = BEASTS.flatMap((a) => BEASTS.flatMap((b) => BEASTS.map((c): Mix => [a, b, c])))

const swapped = (mix: Mix, strip: Strip, beast: Beast): Mix => {
  const next: [Beast, Beast, Beast] = [...mix]
  next[strip] = beast
  return next
}

/** One page further, or back. The book has no first and no last page. */
export const turned = (mix: Mix, strip: Strip, by: 1 | -1): Mix =>
  swapped(mix, strip, BEASTS[(BEASTS.indexOf(mix[strip]) + by + BEASTS.length) % BEASTS.length])

const other = (rng: () => number, than: readonly Beast[]): Beast => {
  const rest = BEASTS.filter((beast) => !than.includes(beast))
  return rest[Math.floor(rng() * rest.length)]
}

/** Three pages turned at once: every strip shows something else than before, and no two of them belong together. */
export function shuffled(rng: () => number, mix: Mix): Mix {
  const head = other(rng, [mix[0]])
  const middle = other(rng, [mix[1], head])
  return [head, middle, other(rng, [mix[2], head, middle])]
}

/** What Twinkle would like to see: now and then a real animal, and never what lies there already. */
export function wished(rng: () => number, mix: Mix): Mix {
  if (rng() < 0.25) {
    const one = other(rng, mix)
    return [one, one, one]
  }
  return shuffled(rng, mix)
}

// ---------------------------------------------------------------- the zoo

/** So many live there. When one more comes, the one that came first goes home. */
export const ROOM_IN_ZOO = 8

export const moveIn = (zoo: readonly Mix[], mix: Mix): Mix[] =>
  [...zoo.filter((one) => !sameMix(one, mix)), mix].slice(-ROOM_IN_ZOO)

const isMix = (one: unknown): one is Mix =>
  Array.isArray(one) && one.length === 3 && one.every((beast) => (BEASTS as readonly unknown[]).includes(beast))

/** What was kept, if it makes sense. */
export const zooFrom = (kept: unknown): Mix[] => (Array.isArray(kept) ? kept.filter(isMix).slice(-ROOM_IN_ZOO) : [])
