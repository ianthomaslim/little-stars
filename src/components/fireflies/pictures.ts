/** What the fireflies dance into at the end of a round. */
import { FIELD, type Spot } from '../../games/fireflies'

const MIDDLE: Spot = [FIELD.width / 2, FIELD.height / 2]
/** So many of them dance. */
export const DANCERS = 26

/** So many places along a closed line through these corners, each as far from the next. */
function along(corners: readonly Spot[], many: number): Spot[] {
  const sides = corners.map((from, i) => {
    const to = corners[(i + 1) % corners.length]
    return { from, to, long: Math.hypot(to[0] - from[0], to[1] - from[1]) }
  })
  const all = sides.reduce((sum, { long }) => sum + long, 0)
  return Array.from({ length: many }, (_, i) => {
    let rest = (i / many) * all
    for (const { from, to, long } of sides) {
      if (rest <= long) {
        const part = rest / long
        return [from[0] + (to[0] - from[0]) * part, from[1] + (to[1] - from[1]) * part] as const
      }
      rest -= long
    }
    return corners[0]
  })
}
const round = (many: number, at: (turn: number) => Spot): Spot[] =>
  Array.from({ length: many }, (_, i) => at((i / many) * Math.PI * 2))

const heart = (): Spot[] =>
  along(
    round(120, (t) => [
      MIDDLE[0] + 2.25 * 16 * Math.sin(t) ** 3,
      MIDDLE[1] - 3 - 2.15 * (13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)),
    ]),
    DANCERS,
  )
const star = (): Spot[] =>
  along(
    Array.from({ length: 10 }, (_, i) => {
      const [far, turn] = [i % 2 ? 17 : 36, (i / 10) * Math.PI * 2 - Math.PI / 2]
      return [MIDDLE[0] + far * Math.cos(turn), MIDDLE[1] + 2.5 + far * Math.sin(turn)] as const
    }),
    DANCERS,
  )
const flower = (): Spot[] => [
  ...along(
    round(120, (t) => {
      const far = 25 + 10 * Math.cos(5 * t)
      return [MIDDLE[0] + far * Math.sin(t), MIDDLE[1] - far * Math.cos(t)]
    }),
    DANCERS - 5,
  ),
  ...round(5, (t) => [MIDDLE[0] + 6.5 * Math.sin(t), MIDDLE[1] - 6.5 * Math.cos(t)]),
]
const smile = (): Spot[] => [
  ...round(16, (t) => [MIDDLE[0] + 35 * Math.sin(t), MIDDLE[1] - 35 * Math.cos(t)]),
  [MIDDLE[0] - 12, MIDDLE[1] - 10],
  [MIDDLE[0] + 12, MIDDLE[1] - 10],
  ...Array.from({ length: 8 }, (_, i) => {
    const turn = Math.PI * (0.14 + (0.72 * i) / 7)
    return [MIDDLE[0] + 20 * Math.cos(turn), MIDDLE[1] + 2 + 18 * Math.sin(turn)] as const
  }),
]
const fish = (): Spot[] => [
  ...along(
    round(100, (t) => [MIDDLE[0] - 9 + 32 * Math.cos(t), MIDDLE[1] + 20 * Math.sin(t)]),
    17,
  ),
  ...along(
    [
      [MIDDLE[0] + 28.5, MIDDLE[1]],
      [MIDDLE[0] + 45, MIDDLE[1] - 20],
      [MIDDLE[0] + 45, MIDDLE[1] + 20],
    ],
    8,
  ),
  [MIDDLE[0] - 26, MIDDLE[1] - 5],
]

const PICTURES = [heart, star, flower, smile, fish] as const
export const PICTURE_COUNT = PICTURES.length
export const pictureOf = (n: number): Spot[] => PICTURES[n % PICTURES.length]()
