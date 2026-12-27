/**
 * The pictures to colour. Each is drawn in a 100 × 100 box from a few big
 * closed parts, so that every part is easy to tap and has room for a number.
 *
 * Parts are listed back to front: a later part sits on top of an earlier one.
 */
import type { ColorId } from '../data/shapes'

export type Region = {
  /** SVG path data for the part. */
  d: string
  /** Which of the page's colours it takes when painted by numbers. */
  slot: number
  /** Where its number sits: a point well inside the part that nothing else covers. */
  at: [number, number]
}

export type Page = {
  id: string
  /** As said aloud: "You painted the fish!" */
  name: string
  /** One colour per slot, chosen so the finished picture looks right. */
  slots: ColorId[]
  regions: Region[]
  /** Lines drawn behind every part (the strings of a bunch of balloons). */
  back?: string[]
  /** Lines drawn on top that are not for painting (a stem, a smile). */
  lines?: string[]
  /** Small solid shapes drawn on top (an eye, a body). */
  solids?: string[]
}

function ellipse(cx: number, cy: number, rx: number, ry = rx): string {
  return `M${cx - rx} ${cy}a${rx} ${ry} 0 1 0 ${rx * 2} 0a${rx} ${ry} 0 1 0 ${-rx * 2} 0Z`
}

function rect(x: number, y: number, w: number, h: number): string {
  return `M${x} ${y}h${w}v${h}h${-w}Z`
}

function poly(...p: number[]): string {
  const points: string[] = []
  for (let i = 0; i + 1 < p.length; i += 2) points.push(`${p[i]} ${p[i + 1]}`)
  return `M${points.join('L')}Z`
}

const FISH: Page = {
  id: 'fish',
  name: 'fish',
  slots: ['orange', 'yellow', 'blue'],
  regions: [
    { d: poly(64, 52, 93, 30, 93, 74), slot: 1, at: [85, 52] },
    { d: poly(28, 38, 46, 12, 60, 36), slot: 1, at: [45, 25] },
    { d: poly(32, 68, 44, 92, 58, 70), slot: 1, at: [45, 77.5] },
    { d: ellipse(42, 52, 30, 20), slot: 0, at: [44, 54] },
    { d: ellipse(10, 24, 8), slot: 2, at: [10, 24] },
    { d: ellipse(22, 9.5, 8), slot: 2, at: [22, 9.5] },
  ],
  lines: ['M15 58q5 4 9 0', 'M33 41q7 11 0 22'],
  solids: [ellipse(23, 46, 2.6)],
}

const BUTTERFLY: Page = {
  id: 'butterfly',
  name: 'butterfly',
  slots: ['purple', 'pink', 'yellow'],
  regions: [
    { d: ellipse(32, 69, 18, 16), slot: 1, at: [30, 71] },
    { d: ellipse(68, 69, 18, 16), slot: 1, at: [70, 71] },
    { d: ellipse(27, 35, 22, 20), slot: 0, at: [37, 41] },
    { d: ellipse(73, 35, 22, 20), slot: 0, at: [63, 41] },
    { d: ellipse(19, 29, 8), slot: 2, at: [19, 29] },
    { d: ellipse(81, 29, 8), slot: 2, at: [81, 29] },
  ],
  lines: ['M48 19q-5-13-14-12', 'M52 19q5-13 14-12'],
  solids: [ellipse(50, 53, 4.4, 25), ellipse(50, 24, 5.6)],
}

/** Six petals round the middle of a flower. */
function petals(cx: number, cy: number, out: number, r: number): Region[] {
  return [0, 1, 2, 3, 4, 5].map((i) => {
    const a = (Math.PI / 3) * i - Math.PI / 2
    const x = +(cx + out * Math.cos(a)).toFixed(1)
    const y = +(cy + out * Math.sin(a)).toFixed(1)
    // The number sits towards the tip, clear of the middle and of the petals either side.
    const lx = +(cx + (out + 3.5) * Math.cos(a)).toFixed(1)
    const ly = +(cy + (out + 3.5) * Math.sin(a)).toFixed(1)
    return { d: ellipse(x, y, r), slot: 0, at: [lx, ly] as [number, number] }
  })
}

const FLOWER: Page = {
  id: 'flower',
  name: 'flower',
  slots: ['pink', 'yellow', 'green'],
  regions: [
    { d: 'M50 86Q30 60 12 72Q26 96 50 86Z', slot: 2, at: [30, 79] },
    { d: 'M50 80Q70 56 90 66Q76 90 50 80Z', slot: 2, at: [71, 73] },
    ...petals(50, 34, 17, 11),
    { d: ellipse(50, 34, 10), slot: 1, at: [50, 34] },
  ],
  lines: ['M50 62V97'],
}

const BALLOONS: Page = {
  id: 'balloons',
  name: 'balloons',
  slots: ['red', 'blue', 'yellow'],
  regions: [
    { d: ellipse(21, 25, 12.5, 15.5), slot: 0, at: [21, 25] },
    { d: ellipse(50, 19, 12.5, 15.5), slot: 1, at: [50, 19] },
    { d: ellipse(79, 25, 12.5, 15.5), slot: 2, at: [79, 25] },
    { d: ellipse(35, 52, 12.5, 15.5), slot: 2, at: [35, 53] },
    { d: ellipse(65, 52, 12.5, 15.5), slot: 0, at: [65, 53] },
  ],
  back: ['M21 40.5L50 96', 'M50 34.5V96', 'M79 40.5L50 96', 'M35 67.5L50 96', 'M65 67.5L50 96'],
}

const ROCKET: Page = {
  id: 'rocket',
  name: 'rocket',
  slots: ['red', 'yellow', 'blue', 'orange'],
  regions: [
    { d: 'M37 77Q50 110 63 77Z', slot: 1, at: [50, 85] },
    { d: poly(35, 48, 9, 84, 35, 76), slot: 3, at: [25.5, 73] },
    { d: poly(65, 48, 91, 84, 65, 76), slot: 3, at: [74.5, 73] },
    { d: rect(34, 30, 32, 48), slot: 0, at: [50, 65] },
    { d: 'M34 30Q50 -6 66 30Z', slot: 1, at: [50, 21] },
    { d: ellipse(50, 44, 8.5), slot: 2, at: [50, 44] },
    { d: ellipse(85, 15, 9), slot: 1, at: [85, 15] },
  ],
  lines: ['M14 10v8M10 14h8', 'M20 36v6M17 39h6'],
}

const HOUSE: Page = {
  id: 'house',
  name: 'house',
  slots: ['red', 'orange', 'blue', 'yellow', 'green'],
  regions: [
    { d: rect(0, 82, 100, 18), slot: 4, at: [12, 91.5] },
    { d: rect(22, 46, 56, 40), slot: 1, at: [50, 54] },
    { d: poly(13, 48, 50, 15, 87, 48), slot: 0, at: [50, 36] },
    { d: rect(42, 62, 16, 24), slot: 0, at: [50, 70.5] },
    { d: rect(25.5, 57, 14, 14), slot: 2, at: [32.5, 64] },
    { d: rect(60.5, 57, 14, 14), slot: 2, at: [67.5, 64] },
    { d: ellipse(86, 14, 9), slot: 3, at: [86, 14] },
  ],
  solids: [ellipse(54.5, 79.5, 1.1)],
}

const CAR: Page = {
  id: 'car',
  name: 'car',
  slots: ['red', 'blue', 'black', 'yellow'],
  regions: [
    {
      d: 'M7 60a8 8 0 0 1 8-8h10l8-23h34l10 23h8a8 8 0 0 1 8 8v8a8 8 0 0 1-8 8H15a8 8 0 0 1-8-8Z',
      slot: 0,
      at: [50, 63],
    },
    { d: poly(30.5, 51, 37, 33, 48.5, 33, 48.5, 51), slot: 1, at: [41.5, 43.5] },
    { d: poly(52.5, 33, 63.5, 33, 70, 51, 52.5, 51), slot: 1, at: [59, 43.5] },
    { d: ellipse(27, 77, 10.5), slot: 2, at: [27, 77] },
    { d: ellipse(73, 77, 10.5), slot: 2, at: [73, 77] },
    { d: ellipse(14, 15, 9), slot: 3, at: [14, 15] },
  ],
  lines: ['M0 89.5H100'],
}

const BOAT: Page = {
  id: 'boat',
  name: 'boat',
  slots: ['blue', 'red', 'yellow', 'orange'],
  regions: [
    { d: rect(0, 76, 100, 24), slot: 0, at: [13, 89] },
    { d: poly(12, 62, 88, 62, 75, 83, 25, 83), slot: 1, at: [50, 72.5] },
    { d: poly(47, 14, 47, 57, 15, 57), slot: 2, at: [37, 46] },
    { d: poly(53, 24, 53, 57, 82, 57), slot: 3, at: [62.5, 47] },
    { d: ellipse(85, 15, 9), slot: 2, at: [85, 15] },
  ],
  lines: ['M50 8V62', 'M50 8l10 4-10 4'],
}

export const PAGES: Page[] = [FISH, BUTTERFLY, FLOWER, BALLOONS, ROCKET, HOUSE, CAR, BOAT]

export const PAGE_BY_ID: Record<string, Page> = Object.fromEntries(PAGES.map((p) => [p.id, p]))
