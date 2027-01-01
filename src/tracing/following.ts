/** Writing over a pale letter: how much of it is covered, and where the finger should go next. */
import { dist, type Pt } from './geometry'

/** So much of every stroke has to be covered. A small finger cuts corners. */
const ENOUGH = 0.82
/** How far beside the line still counts, in hundredths of the box. */
export const REACH = 11
/** More ink than this many times the letter is a scribble. */
const SCRIBBLE = 2.7

const lengthOf = (stroke: readonly Pt[]) =>
  stroke.reduce((sum, p, i) => (i === 0 ? 0 : sum + dist(stroke[i - 1], p)), 0)

/** How near a point is to a line drawn through these points. */
function nearTo(p: Pt, stroke: readonly Pt[]): number {
  let nearest = stroke.length === 1 ? dist(p, stroke[0]) : Infinity
  for (let i = 1; i < stroke.length; i++) {
    const a = stroke[i - 1]
    const b = stroke[i]
    const long = (b.x - a.x) ** 2 + (b.y - a.y) ** 2
    const t = long === 0 ? 0 : Math.max(0, Math.min(1, ((p.x - a.x) * (b.x - a.x) + (p.y - a.y) * (b.y - a.y)) / long))
    nearest = Math.min(nearest, Math.hypot(p.x - a.x - t * (b.x - a.x), p.y - a.y - t * (b.y - a.y)))
  }
  return nearest
}

/** How much of a stroke the ink has covered, from 0 to 1. */
export const coveredOf = (stroke: readonly Pt[], ink: readonly (readonly Pt[])[], reach = REACH): number =>
  stroke.filter((p) => ink.some((one) => nearTo(p, one) <= reach)).length / stroke.length

/** The first stroke that is still to be written, or -1 when all of them are. */
export const strokeLeft = (strokes: readonly (readonly Pt[])[], ink: readonly (readonly Pt[])[]): number =>
  strokes.findIndex((stroke) => coveredOf(stroke, ink) < ENOUGH)

/** The finger has been everywhere, without looking for the letter. */
export const scribbled = (strokes: readonly (readonly Pt[])[], ink: readonly (readonly Pt[])[]): boolean => {
  const sum = (all: readonly (readonly Pt[])[]) => all.reduce((long, stroke) => long + lengthOf(stroke), 0)
  return sum(ink) > SCRIBBLE * sum(strokes) + 30
}
