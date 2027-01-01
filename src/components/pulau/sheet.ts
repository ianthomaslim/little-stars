/**
 * The sheet of paper that the map is on. On a wide screen it is one long map. On a tall one it is folded in the middle,
 * and the eastern half lies below the western one. Places are given in hundredths of the width and height of the sheet.
 */
import { EAST_NORTH, FOLD, MAP, type Point } from '../../data/nusantara'
import { curveOf, longOf } from '../../data/laut'

const WIDE = { width: MAP.east - MAP.west, height: MAP.north - MAP.south }
const HALF = FOLD - MAP.west
/** The eastern half is a little narrower, and stands in the middle. */
const INDENT = (HALF - (MAP.east - FOLD)) / 2
const TALL = { width: HALF, height: WIDE.height + EAST_NORTH - MAP.south }

export const sheetOf = (tall: boolean) => (tall ? TALL : WIDE)
/** Where the folded map begins again: how far the eastern half is moved. In degrees, and down is more. */
export const EAST_MOVED = { x: INDENT - HALF, y: WIDE.height - (MAP.north - EAST_NORTH) } as const

/** In degrees from the upper left corner of the sheet. */
export function onSheet([east, north]: Point, tall: boolean): { x: number; y: number } {
  const [x, y] = [east - MAP.west, MAP.north - north]
  return tall && east >= FOLD ? { x: x + EAST_MOVED.x, y: y + EAST_MOVED.y } : { x, y }
}

/** For the style of something that stands on the map. */
export function spotOn(point: Point, tall: boolean): { left: string; top: string } {
  const { x, y } = onSheet(point, tall)
  const { width, height } = sheetOf(tall)
  return { left: `${((x / width) * 100).toFixed(2)}%`, top: `${((y / height) * 100).toFixed(2)}%` }
}

/** How far along the width of the sheet, 0 to 100. */
export const alongOf = (point: Point, tall: boolean): number =>
  Math.round((onSheet(point, tall).x / sheetOf(tall).width) * 100)

/** The other way round: what lies under a finger, which is so far along the width and the height of the sheet, 0 to 1. */
export function underFinger(across: number, down: number, tall: boolean): Point {
  const { width, height } = sheetOf(tall)
  const [x, y] = [across * width, down * height]
  return tall && y >= WIDE.height
    ? [x - EAST_MOVED.x + MAP.west, MAP.north - (y - EAST_MOVED.y)]
    : [x + MAP.west, MAP.north - y]
}

/** How long a voyage takes: the far ones a little longer, and none of them so long that she has to wait. */
export const sailMs = (way: readonly Point[]): number => Math.round(Math.min(2600, 800 + longOf(way) * 62))

/** The steps of a voyage, as parts of the width and the height of the sheet, and how far along each is. */
export type Step = { x: number; y: number; offset: number }
export function stepsOf(way: readonly Point[], tall: boolean): Step[] {
  const { width, height } = sheetOf(tall)
  const curve = curveOf(way)
  return curve.flatMap(({ at, along }, i) => {
    const { x, y } = onSheet(at, tall)
    const step = { x: x / width, y: y / height, offset: along }
    const before = i > 0 ? curve[i - 1].at : at
    const [west, was] = [at[0] < FOLD, before[0] < FOLD]
    if (!tall || west === was) return [step]
    // Over the fold: out at one edge of the sheet, and in at the other one.
    const out = onSheet([was ? FOLD - 0.001 : FOLD, (at[1] + before[1]) / 2], true)
    const into = onSheet([was ? FOLD : FOLD - 0.001, (at[1] + before[1]) / 2], true)
    const edge = (place: { x: number; y: number }, beyond: number) => ({
      x: (place.x + beyond) / width,
      y: place.y / height,
      offset: along,
    })
    return [edge(out, was ? 2 : -2), edge(into, was ? -2 : 2), step]
  })
}
