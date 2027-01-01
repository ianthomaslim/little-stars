/** Writes as a child of five does, for the tests: crooked, leaning, too wide, with ends that are too short. */
import type { Rng } from '../lib/random'
import type { Pt } from './geometry'

export function scrawl(strokes: readonly (readonly Pt[])[], rng: Rng, much: number): Pt[][] {
  const some = (n: number) => (rng() * 2 - 1) * n * much
  const lean = some(0.2)
  const turn = some(0.13)
  const wide = 1 + some(0.22)
  const size = 0.5 + rng() * 0.9
  return strokes.map((stroke) => {
    const [ox, oy] = [some(3.5), some(3.5)]
    const waves = Array.from({ length: 3 }, (_, k) => [some(1.9), some(1.9), (k + 1) * (0.7 + rng()), rng() * 6.3])
    const cut = Math.floor(rng() * 0.08 * much * stroke.length)
    const kept = rng() < 0.5 ? stroke.slice(0, stroke.length - cut) : stroke.slice(Math.min(cut, stroke.length - 2))
    return kept.map(({ x, y }, i) => {
      let px = x - 50 + ox
      let py = y - 50 + oy
      for (const [ax, ay, often, from] of waves) {
        px += ax * Math.sin((i / kept.length) * often * 6.3 + from)
        py += ay * Math.cos((i / kept.length) * often * 6.3 + from)
      }
      px = px * wide + py * lean
      return {
        x: 50 + (px * Math.cos(turn) - py * Math.sin(turn)) * size,
        y: 50 + (px * Math.sin(turn) + py * Math.cos(turn)) * size,
      }
    })
  })
}
