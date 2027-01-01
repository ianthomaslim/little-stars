/** The sea between the islands: how a boat gets from one harbour to another without sailing over land. */
import { PULAU, PULAU_IDS, type Point, type PulauId } from './nusantara'

/** Places at sea where a boat can turn, besides the harbours. */
const WATERS = {
  natuna: [107.8, 1.6],
  karimata: [107.8, -1.6],
  laut: [108, -4.4],
  makassar: [118.9, -3],
  flores: [119.2, -6.6],
  seram: [122, -7],
  banda: [125.6, -5.2],
  molluken: [126.8, -2.1],
  halmahera: [130.6, -1.7],
  raja: [131.1, 0.3],
  cenderawasih: [134, 0.9],
  kai: [132.4, -3.9],
  sele: [132.2, -2.5],
} as const satisfies Record<string, Point>
type Water = keyof typeof WATERS | PulauId

const LINKS: readonly (readonly [Water, Water])[] = [
  ['sumatra', 'natuna'],
  ['natuna', 'karimata'],
  ['karimata', 'laut'],
  ['laut', 'jawa'],
  ['jawa', 'kalimantan'],
  ['laut', 'kalimantan'],
  ['kalimantan', 'bali'],
  ['bali', 'flores'],
  ['kalimantan', 'flores'],
  ['makassar', 'flores'],
  ['flores', 'seram'],
  ['seram', 'nusa'],
  ['nusa', 'banda'],
  ['banda', 'sulawesi'],
  ['banda', 'maluku'],
  ['nusa', 'maluku'],
  ['sulawesi', 'molluken'],
  ['molluken', 'halmahera'],
  ['halmahera', 'raja'],
  ['raja', 'cenderawasih'],
  ['cenderawasih', 'papua'],
  ['maluku', 'kai'],
  ['kai', 'sele'],
  ['sele', 'halmahera'],
]

/** Where the boat lies before the first voyage: out at sea. */
export const START = 'laut' satisfies Water
export type Harbour = PulauId | typeof START

const isHarbour = (id: Water): id is PulauId => (PULAU_IDS as readonly string[]).includes(id)
export const harbourAt = (id: Water): Point => (isHarbour(id) ? PULAU[id].dock : WATERS[id])

const between = ([ax, ay]: Point, [bx, by]: Point): number => Math.hypot(bx - ax, by - ay)

/** The shortest way by sea, with every place where it turns. */
export function wayTo(from: Harbour, to: PulauId): Point[] {
  const far = new Map<Water, number>([[from, 0]])
  const before = new Map<Water, Water>()
  const open = new Set<Water>([from])
  const done = new Set<Water>()
  while (open.size > 0) {
    const here = [...open].reduce((a, b) => (far.get(a)! <= far.get(b)! ? a : b))
    if (here === to) break
    open.delete(here)
    done.add(here)
    for (const link of LINKS) {
      const next = link[0] === here ? link[1] : link[1] === here ? link[0] : null
      if (!next || done.has(next)) continue
      const long = far.get(here)! + between(harbourAt(here), harbourAt(next))
      if (long >= (far.get(next) ?? Infinity)) continue
      far.set(next, long)
      before.set(next, here)
      open.add(next)
    }
  }
  const way: Water[] = [to]
  while (way[0] !== from) {
    const back = before.get(way[0])
    if (!back) break
    way.unshift(back)
  }
  return way.map(harbourAt)
}

/** The same way as a soft curve: a place every so often, and how far along each is, from 0 to 1. */
export function curveOf(way: readonly Point[], every = 0.5): { at: Point; along: number }[] {
  const at = (i: number) => way[Math.min(way.length - 1, Math.max(0, i))]
  const points: Point[] = [way[0]]
  for (let i = 0; i < way.length - 1; i++) {
    const [p0, p1, p2, p3] = [at(i - 1), at(i), at(i + 1), at(i + 2)]
    const steps = Math.max(2, Math.ceil(between(p1, p2) / every))
    for (let k = 1; k <= steps; k++) {
      const t = k / steps
      // Catmull-Rom, but flatter: it goes through every place and never swings out far enough to touch the land.
      const one = (a: number, b: number, c: number, d: number) => {
        const [ma, mb] = [(c - a) * 0.28, (d - b) * 0.28]
        return (
          (2 * t ** 3 - 3 * t ** 2 + 1) * b +
          (t ** 3 - 2 * t ** 2 + t) * ma +
          (-2 * t ** 3 + 3 * t ** 2) * c +
          (t ** 3 - t ** 2) * mb
        )
      }
      points.push([one(p0[0], p1[0], p2[0], p3[0]), one(p0[1], p1[1], p2[1], p3[1])])
    }
  }
  let sum = 0
  const sums = points.map((p, i) => (sum += i === 0 ? 0 : between(points[i - 1], p)))
  return points.map((p, i) => ({ at: p, along: sum > 0 ? sums[i] / sum : 1 }))
}
export const longOf = (way: readonly Point[]): number =>
  way.reduce((sum, p, i) => sum + (i === 0 ? 0 : between(way[i - 1], p)), 0)
