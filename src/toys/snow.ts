/**
 * The rules of the snow day: how a ball of snow grows, what a snowman can have on, and how a folded piece of paper
 * is cut and opened again.
 */

// ---------------------------------------------------------------- snowmen

/** From the bottom to the top: how big each ball gets, beside the biggest. */
export const BALLS = [1, 0.74, 0.54] as const
/** How big a ball is when she begins to roll it, as a part of what it becomes. */
export const FIRST = 0.3
/** How far a finger goes until a ball is ready, in widths of the place it is rolled in. */
export const FAR = 2.6
export const MOST_SNOWMEN = 4
export const MOST_FLAKES = 8

/** How big a ball is after it was rolled so far: quickly at first, as each turn takes up less and less. */
export const grown = (far: number): number => FIRST + (1 - FIRST) * Math.sqrt(Math.max(0, Math.min(1, far / FAR)))

export const PARTS = {
  hat: ['topper', 'beanie', 'crown', 'bucket', 'muffs', 'none'],
  face: ['smile', 'laugh', 'wink', 'sleepy'],
  nose: ['carrot', 'berry', 'cone', 'corn'],
  scarf: ['red', 'blue', 'green', 'pink'],
  arms: ['twigs', 'gloves', 'broom'],
  buttons: ['stones', 'berries', 'stars', 'biscuits'],
} as const
export type PartId = keyof typeof PARTS
export const PART_IDS = Object.keys(PARTS) as PartId[]
export type Snowman = { [P in PartId]: (typeof PARTS)[P][number] }

/** A new one has only what it needs to be a snowman, and each has something of its own. */
export function newSnowman(rng: () => number): Snowman {
  const some = <T>(from: readonly T[]): T => from[Math.floor(rng() * from.length)]
  return { hat: 'none', face: 'smile', nose: 'carrot', scarf: some(PARTS.scarf), arms: 'twigs', buttons: 'stones' }
}

export function nextOf<P extends PartId>(part: P, now: Snowman[P]): Snowman[P] {
  const all: readonly unknown[] = PARTS[part]
  return all[(all.indexOf(now) + 1) % all.length] as Snowman[P]
}

export function snowmanOf(kept: unknown): Snowman | null {
  if (typeof kept !== 'object' || kept === null) return null
  const one = kept as Record<string, unknown>
  for (const part of PART_IDS) if (!(PARTS[part] as readonly unknown[]).includes(one[part])) return null
  return Object.fromEntries(PART_IDS.map((part) => [part, one[part]])) as Snowman
}

// ---------------------------------------------------------------- snowflakes

/**
 * A paper is folded until it is a narrow piece of cake, a twelfth of the round: its point is the middle of the
 * snowflake. Places on it are in thousandths: y from the point outwards, x to both sides of its middle line.
 */
export const LONG = 1000
/** Half of the angle of the piece: fifteen degrees. */
const HALF = Math.PI / 12
/** How far out it goes on its left edge, where the arm of the star is, and on its right, between two arms. */
export const ARM = LONG
export const BETWEEN = 690
export const PAPERS = ['white', 'ice', 'lilac', 'rose'] as const
export type Paper = (typeof PAPERS)[number]
export const MOST_CUTS = 40
/** Corners of one cut. */
export const MOST_CORNERS = 36
/** A tap makes a small round hole. */
export const HOLE = 52

/** A cut: its corners, x, y, x, y ... */
export type Cut = readonly number[]
export type Flake = { paper: Paper; cuts: readonly Cut[] }

/** The corners of the folded paper: the point, the end of the arm, and the place between two arms. */
export const PIECE: Cut = [
  0,
  0,
  -ARM * Math.sin(HALF),
  ARM * Math.cos(HALF),
  BETWEEN * Math.sin(HALF),
  BETWEEN * Math.cos(HALF),
].map(Math.round)

/** Whether a place is on the folded paper (cut out or not). */
export function onPaper(x: number, y: number): boolean {
  let inside = true
  for (let i = 0; i < 6; i += 2) {
    const [ax, ay, bx, by] = [PIECE[i], PIECE[i + 1], PIECE[(i + 2) % 6], PIECE[(i + 3) % 6]]
    if ((bx - ax) * (y - ay) - (by - ay) * (x - ax) > 0) inside = false
  }
  return inside
}

export const areaOf = (cut: Cut): number => {
  let sum = 0
  for (let i = 0; i < cut.length; i += 2) {
    const [x, y, u, v] = [cut[i], cut[i + 1], cut[(i + 2) % cut.length], cut[(i + 3) % cut.length]]
    sum += x * v - u * y
  }
  return Math.abs(sum) / 2
}

/** The way of her finger becomes a cut, closed from its end to its beginning. Hardly any way at all is a hole. */
export function cutOf(way: readonly number[]): Cut | null {
  if (way.length < 2) return null
  let [x0, x1, y0, y1] = [Infinity, -Infinity, Infinity, -Infinity]
  for (let i = 0; i < way.length; i += 2) {
    x0 = Math.min(x0, way[i])
    x1 = Math.max(x1, way[i])
    y0 = Math.min(y0, way[i + 1])
    y1 = Math.max(y1, way[i + 1])
  }
  if (Math.hypot(x1 - x0, y1 - y0) < HOLE) {
    const [cx, cy] = [(x0 + x1) / 2, (y0 + y1) / 2]
    return Array.from({ length: 10 }, (_, i) => [
      Math.round(cx + HOLE * Math.cos((i * Math.PI) / 5)),
      Math.round(cy + HOLE * Math.sin((i * Math.PI) / 5)),
    ]).flat()
  }
  const cut = way.map(Math.round)
  // A straight way takes nothing out of the paper: it is a narrow snip.
  if (areaOf(cut) < 2600) {
    const [ax, ay, bx, by] = [cut[0], cut[1], cut.at(-2)!, cut.at(-1)!]
    const long = Math.max(1, Math.hypot(bx - ax, by - ay))
    const [nx, ny] = [(-(by - ay) / long) * 20, ((bx - ax) / long) * 20]
    return [ax + nx, ay + ny, bx + nx, by + ny, bx - nx, by - ny, ax - nx, ay - ny].map(Math.round)
  }
  return cut
}

/** Whether a cut takes something off the paper at all. */
export function touches(cut: Cut): boolean {
  let [cx, cy] = [0, 0]
  for (let i = 0; i < cut.length; i += 2) {
    if (onPaper(cut[i], cut[i + 1])) return true
    cx += cut[i]
    cy += cut[i + 1]
  }
  return onPaper((cx * 2) / cut.length, (cy * 2) / cut.length)
}

export function flakeOf(kept: unknown): Flake | null {
  const { paper, cuts } = (kept ?? {}) as { paper?: unknown; cuts?: unknown }
  if (!PAPERS.includes(paper as Paper) || !Array.isArray(cuts)) return null
  const good = cuts.filter(
    (cut): cut is number[] =>
      Array.isArray(cut) &&
      cut.length >= 6 &&
      cut.length % 2 === 0 &&
      cut.length <= MOST_CORNERS * 2 &&
      cut.every((n) => typeof n === 'number' && Number.isFinite(n)),
  )
  return { paper: paper as Paper, cuts: good.slice(0, MOST_CUTS) }
}
