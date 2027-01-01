/**
 * How things lie and hang. Each is drawn in a square, mostly standing on one
 * corner, with some of the square left empty around it. So that a nail does
 * not hover over the table, it is known here how far it has to be turned, and
 * how much is empty below it then. Measured from the drawings themselves.
 */
import { about, type ThingId } from '../data/lab'

type Pose = { /** In degrees. */ turn: number; /** The empty part of the square, below it or above it. */ gap: number }

const LYING: Partial<Record<ThingId, [turn: number, gap: number]>> = {
  nail: [45, 0.32],
  saw: [45, 0.2],
  spanner: [45, 0.23],
  hammer: [-45, 0.27],
  spoon: [-45, 0.33],
  pencil: [45, 0.36],
  crayon: [45, 0.35],
  key: [45, 0.25],
  feather: [45, 0.29],
  paperclip: [45, 0.22],
  stone: [0, 0.11],
  brick: [0, 0.25],
  block: [0, 0.1],
  log: [0, 0.28],
  pebble: [0, 0.17],
  pillow: [0, 0.17],
  chocolate: [0, 0.1],
  butter: [0, 0.1],
  puddle: [0, 0.13],
  marble: [0, 0.09],
  silverball: [0, 0.09],
  snowball: [0, 0.08],
  glass: [0, 0.01],
  pan: [0, 0],
}
const HANGING: Partial<Record<ThingId, [turn: number, gap: number]>> = {
  nail: [-45, 0.06],
  saw: [-45, 0],
  spanner: [-45, 0],
  // By its head, which is what the iron is in.
  hammer: [45, 0.11],
  paperclip: [-45, 0.08],
  scissors: [0, 0.09],
  horseshoe: [0, 0.1],
}
/** What most pictures leave free on each side. */
const EDGE = 0.06

export function lying(id: ThingId): Pose {
  const [turn, gap] = LYING[id] ?? [0, EDGE]
  return { turn, gap }
}
export function hanging(id: ThingId): Pose {
  const [turn, gap] = HANGING[id] ?? [0, EDGE]
  return { turn, gap }
}

/** For the styles: `.lab-rests` puts it down on its place. */
export const restStyle = (id: ThingId) => {
  const { turn, gap } = lying(id)
  return { '--lay': `${turn}deg`, '--gap': gap }
}

export const sizeOf = (id: ThingId, largest = 1.6): number => Math.min(about(id).size ?? 1, largest)
