/** Dressing Up: a colour with its shades, its pattern, and the names they have in a picture. */
import { createContext } from 'react'
import { COLOURS, type Paint, type Paints, type Part } from './dressup'

/** What is drawn more than once on a page has names of its own for its patterns and shades. */
export const Ids = createContext('dress')

/** A colour, its shade, the light on it, and the names of its pattern and of its shades. */
export type Ink = { main: string; deep: string; light: string; fill?: string; shade: string; part: Part }

export type Inks = Record<Part, Ink>

const inkOf = (ids: string, paint: Paint, part: Part): Ink => {
  const [main, deep, light] = COLOURS[paint.colour]
  return {
    main,
    deep,
    light,
    part,
    shade: `${ids}-${part}`,
    fill: paint.pattern === 'plain' ? undefined : `url(#${ids}-${part})`,
  }
}
export const inksOf = (ids: string, paints: Paints): Inks => ({
  a: inkOf(ids, paints.a, 'a'),
  b: inkOf(ids, paints.b, 'b'),
})
