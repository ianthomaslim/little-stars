/** Dot to Dot on paper: where to write the number of each dot, so that it touches no dot, no line and no other number. */
type Point = readonly [number, number]

const away = ([x, y]: Point, [x1, y1]: Point, [x2, y2]: Point): number => {
  const [dx, dy] = [x2 - x1, y2 - y1]
  const long = dx * dx + dy * dy
  const t = long === 0 ? 0 : Math.max(0, Math.min(1, ((x - x1) * dx + (y - y1) * dy) / long))
  return Math.hypot(x - x1 - t * dx, y - y1 - t * dy)
}

/** Whether it is inside the picture, where there may be a door or an eye. */
const inside = ([x, y]: Point, points: readonly Point[]): boolean =>
  points.reduce((is, [x1, y1], i) => {
    const [x2, y2] = points[(i + 1) % points.length]
    return y1 > y !== y2 > y && x < ((x2 - x1) * (y - y1)) / (y2 - y1) + x1 ? !is : is
  }, false)

/** From the dot to the middle of its number. */
const FAR = [3.4, 4.4, 5.6]
const TURNS = 16

export function labelPlaces(points: readonly Point[], labels: readonly string[]): Point[] {
  const places: Point[] = []
  points.forEach(([x, y], i) => {
    // Long numbers need more room to the sides.
    const half = labels[i].length * 1.05
    let best: Point = [x, y]
    let most = -Infinity
    for (const far of FAR)
      for (let k = 0; k < TURNS; k++) {
        const turn = (k / TURNS) * 2 * Math.PI
        const at: Point = [
          x + Math.cos(turn) * (far + (half - 1.05) * Math.abs(Math.cos(turn))),
          y + Math.sin(turn) * far,
        ]
        const ends: Point[] = [[at[0] - half + 1, at[1]], at, [at[0] + half - 1, at[1]]]
        const lines = Math.min(
          ...ends.flatMap((end) => points.map((from, j) => away(end, from, points[(j + 1) % points.length]))),
        )
        const others = Math.min(
          99,
          ...places.map(([px, py], j) =>
            Math.hypot((px - at[0]) / (1 + 0.2 * (labels[j].length + labels[i].length)), py - at[1]),
          ),
        )
        const edge = Math.min(at[0] - half, 100 - at[0] - half, at[1] - 1.5, 101 - at[1])
        const good =
          Math.min(lines, 2.6) +
          Math.min(others, 3.2) * 1.2 +
          Math.min(edge + 3, 1) * 2 -
          far * 0.16 -
          (inside(at, points) ? 1.5 : 0)
        if (good > most) {
          most = good
          best = at
        }
      }
    places.push(best)
  })
  return places
}
