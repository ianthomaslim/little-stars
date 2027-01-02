/** Where everybody stands in the queue: every which way, or two by two. */
export type Spot = { x: number; y: number; lean: number }
/** In parts of the width, and of the height, of the place in front of the wheel. */
export const PER_ROW = 6

/** As they came: in one row or two, none of them quite in line. The same for the same place in the queue, always. */
export function mixedUp(many: number): Spot[] {
  const rows = many > PER_ROW ? 2 : 1
  const front = Math.ceil(many / rows)
  return Array.from({ length: many }, (_, i) => {
    const row = i < front ? 0 : 1
    const inRow = row ? many - front : front
    const at = row ? i - front : i
    const wide = Math.min(0.92, inRow * 0.165)
    const stray = ((i * 7 + many * 3) % 5) - 2
    return {
      x: 0.5 - wide / 2 + (wide * (at + 0.5)) / inRow + stray * 0.006,
      y: rows === 1 ? 0.5 + stray * 0.05 : row ? 0.24 + stray * 0.02 : 0.73 + stray * 0.02,
      lean: stray * 2,
    }
  })
}

/** Two by two, and the last one by itself when there is nobody left for it. */
export function inPairs(many: number): Spot[] {
  const pairs = Math.ceil(many / 2)
  const rows = pairs > 3 ? 2 : 1
  const front = Math.ceil(pairs / rows)
  return Array.from({ length: many }, (_, i) => {
    const pair = Math.floor(i / 2)
    const row = pair < front ? 0 : 1
    const inRow = row ? pairs - front : front
    const at = row ? pair - front : pair
    const middle = 0.5 + (at - (inRow - 1) / 2) * 0.32
    const left = i === many - 1 && many % 2 === 1
    return { x: middle + (left ? 0 : i % 2 ? 0.068 : -0.068), y: rows === 1 ? 0.5 : row ? 0.24 : 0.73, lean: 0 }
  })
}
/** The middle of each pair, for the mat that they stand on. */
export const mats = (many: number): { x: number; y: number; alone: boolean }[] => {
  const spots = inPairs(many)
  return Array.from({ length: Math.ceil(many / 2) }, (_, n) => {
    const [a, b] = [spots[n * 2], spots[n * 2 + 1]]
    return { x: b ? (a.x + b.x) / 2 : a.x, y: a.y, alone: !b }
  })
}
