import type { CSSProperties } from 'react'

/** Sizes, places and colours that the styles work with. */
export const vars = (values: Record<string, string | number>): CSSProperties => values as CSSProperties

/** Every house of the street is painted in other colours: the wall, the roof and its edge, and the curtains. */
const PAINTS = [
  ['#ffe3c2', '#e8745c', '#c4533f', '#f2799a'],
  ['#d8f0e3', '#4f9c95', '#367871', '#ffb45c'],
  ['#ffe0e6', '#9a6bbd', '#764c98', '#5bb8e8'],
  ['#fff0b8', '#5b86cf', '#3f66a8', '#8fcb74'],
  ['#dfe7ff', '#d9923f', '#b3712a', '#c38be0'],
  ['#eadcff', '#5ba66a', '#40804e', '#ff8f8f'],
] as const
export const paintsOf = (nth: number): CSSProperties => {
  const [wall, roof, eaves, cloth] = PAINTS[nth % PAINTS.length]
  return vars({ '--wall': wall, '--roof-paint': roof, '--eaves': eaves, '--cloth': cloth })
}
