import { describe, expect, it } from 'vitest'
import { BIG_SHAPES, TOWN, TURNS, boxOf, mirror } from '../data/town'
import { seededRng } from '../lib/random'
import { drop, fillUp, levelOf, makeTownRound, pointsOf, wayFor, wrongSay, type Laid, type Task } from './town'

const LEVELS = Array.from({ length: 10 }, (_, i) => i + 1)
const rounds = (level: number, seeds = 12) =>
  Array.from({ length: seeds }, (_, i) => makeTownRound(level, seededRng(i + 1))).flat()

/** Puts in every piece where the hand would show it, in the order they come. */
function build(task: Task): Laid[] {
  const laid: Laid[] = []
  for (const piece of task.order) {
    const way = wayFor(task, laid, piece)
    expect(way, `${task.picture.id}: ${piece}`).not.toBeNull()
    const { w, h } = boxOf({ ...task.pieces[piece], turn: way!.turn })
    const verdict = drop(task, laid, piece, way!.turn, way!.x + w / 2 + 0.3, way!.y + h / 2 - 0.3)
    expect(verdict.is, `${task.picture.id}: ${piece}`).toBe('in')
    if (verdict.is === 'in') laid.push(verdict.at)
  }
  return laid
}

describe('the pictures of Shape Town', () => {
  it.each([...TOWN, ...BIG_SHAPES])('$id has shapes that lie side by side, inside its frame', (picture) => {
    const seen = new Set<number>()
    for (const block of picture.blocks) {
      const { w, h } = boxOf(block)
      expect(block.x).toBeGreaterThanOrEqual(0)
      expect(block.y).toBeGreaterThanOrEqual(0)
      expect(block.x + w).toBeLessThanOrEqual(picture.w)
      expect(block.y + h).toBeLessThanOrEqual(picture.h)
      expect(block.turn).toBeLessThan(TURNS[block.kind])
      const points = pointsOf(block)
      expect(points.length).toBeGreaterThan(0)
      for (const point of points) {
        expect(seen.has(point)).toBe(false)
        seen.add(point)
      }
    }
    expect(picture.w).toBeLessThanOrEqual(6)
    expect(picture.h).toBeLessThanOrEqual(6)
  })

  it('are the same on both sides where they say so', () => {
    const twins = TOWN.filter((one) => one.half)
    expect(twins.length).toBeGreaterThanOrEqual(6)
    for (const { blocks, half = 0, w } of twins) {
      expect(blocks).toHaveLength(half * 2)
      for (const block of blocks) expect(mirror(mirror(block, w), w)).toEqual(block)
      for (const block of blocks.slice(0, half)) expect(block.x + boxOf(block).w).toBeLessThanOrEqual(w / 2)
    }
  })
})

describe('Shape Town', () => {
  it.each(LEVELS)('level %i can be built, piece by piece, as the hand shows it', (level) => {
    for (const task of rounds(level)) expect(build(task)).toHaveLength(task.pieces.length)
  })

  it.each(LEVELS)('level %i has new pictures in every round while there are some', (level) => {
    const rng = seededRng(3)
    const first = makeTownRound(level, rng)
    expect(first).toHaveLength(levelOf(level).count)
    expect(new Set(first.map((task) => task.picture.id)).size).toBe(first.length)
    const made = first.map((task) => task.picture.id)
    const second = makeTownRound(level, rng, made)
    // Every level has enough pictures for two rounds that share at most one.
    expect(second.filter((task) => made.includes(task.picture.id)).length).toBeLessThanOrEqual(1)
  })

  it('says to turn a shape that lies the wrong way round', () => {
    for (const task of rounds(3)) {
      for (const [i, piece] of task.pieces.entries()) {
        const { w, h } = boxOf(piece)
        if (TURNS[piece.kind] < 4) continue
        const verdict = drop(task, [], i, (piece.turn + 2) % 4, piece.x + w / 2, piece.y + h / 2)
        // Unless another place for the same shape is as near, the other way round.
        if (verdict.is !== 'in') expect(verdict.is).toBe('turn')
      }
    }
  })

  it('takes any way of filling a shadow, but not one that leaves a gap no shape can fill', () => {
    const [square] = rounds(5).filter((task) => task.picture.id === 'square')
    // Two triangles make a square both ways.
    const other = drop(square, [], 0, 1, 1, 1)
    expect(other.is).toBe('in')
    if (other.is === 'in') expect(wayFor(square, [other.at], 1)?.turn).toBe(3)
    const [rocket] = rounds(4, 40).filter((task) => task.picture.id === 'rocket')
    // The big squares of the rocket may be put one square too low: then a strip is left over.
    const low = drop(rocket, [], 1, 0, 2, 3)
    expect(low.is).toBe('hole')
    expect(wrongSay(rocket, 1, 'hole')).toMatch(/gap/)
  })

  it('wants the right colour as well when a picture is copied', () => {
    const task = rounds(7, 40).find((one) => one.picture.id === 'boat')!
    // The yellow sail does not go where the orange one is, whatever way it lies.
    expect(drop(task, [], 0, 3, 3, 1).is).toBe('no')
    expect(drop(task, [], 0, 3, 1, 1).is).toBe('in')
  })

  it('shows one half and asks for the other', () => {
    for (const task of rounds(8)) {
      expect(task.laid).toHaveLength(task.pieces.length)
      for (const piece of task.pieces) expect(piece.x).toBeGreaterThanOrEqual(task.picture.w / 2)
    }
  })

  it('finds that nothing fills a shadow with the wrong shapes', () => {
    const task = rounds(4, 40).find((one) => one.picture.id === 'rocket')!
    const open = new Set(task.pieces.flatMap((piece) => pointsOf(piece)))
    expect(fillUp(task, open, [0, 1, 2])).toBeNull()
    expect(fillUp(task, open, [0, 1, 2, 3, 4, 5])).toHaveLength(6)
  })
})
