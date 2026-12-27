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

const HERO: Page = {
  id: 'hero',
  name: 'superhero',
  slots: ['green', 'purple', 'yellow'],
  regions: [
    { d: poly(30, 34, 70, 34, 86, 90, 14, 90), slot: 1, at: [22, 78] },
    { d: rect(38, 64, 10, 24), slot: 0, at: [43, 76] },
    { d: rect(52, 64, 10, 24), slot: 0, at: [57, 76] },
    { d: rect(35.5, 84, 13.5, 10), slot: 1, at: [42.5, 89] },
    { d: rect(51, 84, 13.5, 10), slot: 1, at: [57.5, 89] },
    { d: poly(36, 37, 21, 55, 27, 60, 38, 49), slot: 0, at: [30.5, 49.5] },
    { d: poly(64, 37, 77, 19, 83, 24, 64, 49), slot: 0, at: [71.5, 32.5] },
    { d: rect(36, 36, 28, 32), slot: 0, at: [50, 61.5] },
    { d: ellipse(50, 47, 8), slot: 2, at: [50, 47] },
    { d: ellipse(50, 23, 14), slot: 1, at: [50, 14] },
    { d: 'M43 20h14a4.5 4.5 0 0 1 0 9h-14a4.5 4.5 0 0 1 0-9Z', slot: 2, at: [50, 24.5] },
  ],
  lines: ['M11 14v8M7 18h8', 'M91 40v8M87 44h8', 'M16 44v6M13 47h6'],
}

const SPIDER: Page = {
  id: 'spider',
  name: 'spider',
  slots: ['purple', 'orange', 'yellow'],
  regions: [
    { d: ellipse(50, 62, 22, 20), slot: 0, at: [50, 73] },
    { d: ellipse(41, 58, 6.5), slot: 2, at: [41, 58] },
    { d: ellipse(59, 58, 6.5), slot: 2, at: [59, 58] },
    { d: ellipse(50, 33, 14), slot: 1, at: [50, 36] },
    { d: ellipse(86, 15, 9), slot: 2, at: [86, 15] },
  ],
  back: [
    // The thread it hangs from, eight legs, and a web in the corner.
    'M50 0V20',
    'M32 52L16 40L8 46',
    'M29 60L10 56L4 64',
    'M30 68L12 72L7 82',
    'M35 76L22 88L20 96',
    'M68 52L84 40L92 46',
    'M71 60L90 56L96 64',
    'M70 68L88 72L93 82',
    'M65 76L78 88L80 96',
    'M0 0L30 10',
    'M0 0L22 22',
    'M0 0L10 30',
    'M15 5Q13 13 5 15',
    'M27 9Q22 22 9 27',
  ],
  lines: ['M45 42q5 3.5 10 0'],
  solids: [ellipse(44, 28.5, 2.2), ellipse(56, 28.5, 2.2)],
}

const PRINCESS: Page = {
  id: 'princess',
  name: 'princess',
  slots: ['purple', 'brown', 'pink', 'blue', 'yellow'],
  regions: [
    { d: 'M32 30Q30 9 50 9Q70 9 68 30L72 66H28Z', slot: 1, at: [34.5, 53] },
    { d: 'M40 60H60Q84 70 86 93H14Q16 70 40 60Z', slot: 0, at: [27, 84] },
    { d: poly(50, 60, 62, 93, 38, 93), slot: 3, at: [50, 84] },
    { d: 'M41 44H59L61 61H39Z', slot: 3, at: [50, 53] },
    { d: ellipse(50, 28, 12.5), slot: 2, at: [50, 22.5] },
    { d: poly(39, 18, 39, 5, 45, 11, 50, 3, 55, 11, 61, 5, 61, 18), slot: 4, at: [50, 13] },
  ],
  lines: [
    'M46 34.5q4 3 8 0',
    // Snowflakes in the air.
    'M13 16v12M7.8 19l10.4 6M7.8 25l10.4-6',
    'M87 20v12M81.8 23l10.4 6M81.8 29l10.4-6',
    'M15 46v8M11.5 48l7 4M11.5 52l7-4',
    'M85 50v8M81.5 52l7 4M81.5 56l7-4',
  ],
  solids: [ellipse(45.5, 29.5, 1.6), ellipse(54.5, 29.5, 1.6)],
}

const CASTLE: Page = {
  id: 'castle',
  name: 'castle',
  slots: ['pink', 'purple', 'yellow', 'blue'],
  regions: [
    { d: rect(41, 24, 18, 30), slot: 1, at: [50, 36] },
    { d: poly(37, 24, 50, 5, 63, 24), slot: 3, at: [50, 17] },
    { d: rect(12, 36, 18, 55), slot: 1, at: [21, 62] },
    { d: rect(70, 36, 18, 55), slot: 1, at: [79, 62] },
    { d: poly(8, 36, 21, 13, 34, 36), slot: 3, at: [21, 28.5] },
    { d: poly(66, 36, 79, 13, 92, 36), slot: 3, at: [79, 28.5] },
    { d: 'M27 91V44h6v6h6v-6h6v6h10v-6h6v6h6v-6h6V91Z', slot: 0, at: [50, 60] },
    { d: 'M43 91V75A7 7 0 0 1 57 75V91Z', slot: 2, at: [50, 81] },
  ],
  lines: ['M0 91H100', 'M21 13V4l7 3-7 3', 'M79 13V4l7 3-7 3', 'M18 44h6v9h-6Z', 'M76 44h6v9h-6Z'],
}

/** A snowflake: six arms round a middle, with a bead of ice between each pair of arms. */
function crystal(cx: number, cy: number): Region[] {
  const at = (r: number, degrees: number, side = 0): [number, number] => {
    const a = (degrees * Math.PI) / 180
    return [
      +(cx + r * Math.cos(a) - side * Math.sin(a)).toFixed(1),
      +(cy + r * Math.sin(a) + side * Math.cos(a)).toFixed(1),
    ]
  }
  const turns = [0, 1, 2, 3, 4, 5].map((i) => i * 60 - 90)
  const arms = turns.map((a, i) => ({
    d: poly(...at(11, a), ...at(25, a, 8.5), ...at(43, a), ...at(25, a, -8.5)),
    slot: i % 2,
    at: at(27, a),
  }))
  const beads = turns.map((a) => ({ d: ellipse(...at(31, a + 30), 6.5), slot: 2, at: at(31, a + 30) }))
  const middle = { d: poly(...turns.flatMap((a) => at(13, a))), slot: 2, at: [cx, cy] as [number, number] }
  return [...arms, ...beads, middle]
}

const SNOWFLAKE: Page = {
  id: 'snowflake',
  name: 'snowflake',
  slots: ['blue', 'purple', 'pink'],
  regions: crystal(50, 50),
}

const CROWN: Page = {
  id: 'crown',
  name: 'crown',
  slots: ['yellow', 'red', 'blue'],
  regions: [
    { d: poly(16, 72, 16, 32, 33, 52, 50, 22, 67, 52, 84, 32, 84, 72), slot: 0, at: [39, 63] },
    { d: rect(13, 70, 74, 16), slot: 1, at: [50, 78] },
    { d: poly(50, 40, 58, 52, 50, 64, 42, 52), slot: 2, at: [50, 52] },
    { d: ellipse(27, 59, 6.5), slot: 2, at: [27, 59] },
    { d: ellipse(73, 59, 6.5), slot: 2, at: [73, 59] },
    { d: ellipse(16, 30, 6.5), slot: 1, at: [16, 30] },
    { d: ellipse(50, 20, 6.5), slot: 1, at: [50, 20] },
    { d: ellipse(84, 30, 6.5), slot: 1, at: [84, 30] },
  ],
  lines: ['M31 9v8M27 13h8', 'M69 9v8M65 13h8'],
}

const CAT: Page = {
  id: 'cat',
  name: 'cat',
  slots: ['orange', 'pink', 'blue'],
  regions: [
    { d: poly(22, 42, 25, 10, 47, 27), slot: 0, at: [31, 23] },
    { d: poly(78, 42, 75, 10, 53, 27), slot: 0, at: [69, 23] },
    { d: ellipse(50, 55, 31, 27), slot: 0, at: [50, 43] },
    { d: ellipse(29, 63, 6.5), slot: 1, at: [29, 63] },
    { d: ellipse(71, 63, 6.5), slot: 1, at: [71, 63] },
    { d: poly(50, 87, 33, 79, 33, 96), slot: 2, at: [39, 87.5] },
    { d: poly(50, 87, 67, 79, 67, 96), slot: 2, at: [61, 87.5] },
  ],
  lines: [
    'M50 62v4',
    'M50 66q-5 6-10 1.5',
    'M50 66q5 6 10 1.5',
    'M22 60L6 56',
    'M22 65L6 68',
    'M78 60L94 56',
    'M78 65L94 68',
  ],
  solids: [ellipse(38, 51, 2.8), ellipse(62, 51, 2.8), poly(46.5, 58, 53.5, 58, 50, 62)],
}

const ICECREAM: Page = {
  id: 'icecream',
  name: 'ice cream',
  slots: ['orange', 'pink', 'brown', 'yellow', 'red'],
  regions: [
    { d: poly(31, 52, 69, 52, 50, 96), slot: 0, at: [50, 66] },
    { d: ellipse(37, 44, 15), slot: 1, at: [33, 46] },
    { d: ellipse(63, 44, 15), slot: 2, at: [67, 46] },
    { d: ellipse(50, 26, 15), slot: 3, at: [50, 26] },
    { d: ellipse(50, 9.5, 6.5), slot: 4, at: [50, 9.5] },
  ],
  lines: ['M50 3q4-3 8-1', 'M36.5 64l7 16', 'M63.5 64l-7 16'],
}

const TRAIN: Page = {
  id: 'train',
  name: 'train',
  slots: ['red', 'blue', 'yellow', 'black'],
  regions: [
    { d: rect(40, 46, 46, 26), slot: 0, at: [64, 58] },
    { d: poly(66, 46, 63, 27, 81, 27, 78, 46), slot: 3, at: [72, 36] },
    { d: rect(12, 26, 32, 46), slot: 1, at: [28, 60] },
    { d: rect(19, 33, 18, 15), slot: 2, at: [28, 40.5] },
    { d: ellipse(82, 13, 8.5), slot: 1, at: [82, 13] },
    { d: ellipse(27, 78, 10.5), slot: 3, at: [27, 78] },
    { d: ellipse(55, 80, 8.5), slot: 3, at: [55, 80] },
    { d: ellipse(75, 80, 8.5), slot: 3, at: [75, 80] },
  ],
  lines: ['M0 89H100', 'M8 26H48'],
}

const CATERPILLAR: Page = {
  id: 'caterpillar',
  name: 'caterpillar',
  slots: ['green', 'yellow', 'red'],
  regions: [
    { d: 'M8 32Q22 6 47 15Q35 40 8 32Z', slot: 0, at: [27, 23.5] },
    { d: ellipse(61, 13, 9), slot: 1, at: [61, 13] },
    { d: ellipse(16, 71, 11), slot: 0, at: [16, 71] },
    { d: ellipse(33, 63, 11), slot: 1, at: [33, 63] },
    { d: ellipse(50, 71, 11), slot: 0, at: [50, 71] },
    { d: ellipse(67, 63, 11), slot: 1, at: [67, 63] },
    { d: ellipse(81, 44, 14), slot: 2, at: [81, 36.5] },
  ],
  back: ['M12 81v6', 'M20 81v6', 'M29 73v6', 'M37 73v6', 'M46 81v6', 'M54 81v6', 'M63 73v6', 'M71 73v6'],
  lines: ['M0 88H100', 'M76 31l-4-10', 'M86 31l4-10', 'M76 51q5 3.5 10 0'],
  solids: [ellipse(76, 45, 1.9), ellipse(86, 45, 1.9), ellipse(72, 20, 1.8), ellipse(90, 20, 1.8)],
}

/** One band of a rainbow: half a ring. */
function arch(cx: number, cy: number, outer: number, inner: number): string {
  return `M${cx - outer} ${cy}A${outer} ${outer} 0 0 1 ${cx + outer} ${cy}L${cx + inner} ${cy}A${inner} ${inner} 0 0 0 ${cx - inner} ${cy}Z`
}

const RAINBOW: Page = {
  id: 'rainbow',
  name: 'rainbow',
  slots: ['red', 'orange', 'yellow', 'green', 'blue'],
  regions: [
    { d: arch(50, 84, 46, 36), slot: 0, at: [50, 43] },
    { d: arch(50, 84, 36, 26), slot: 1, at: [65.5, 57] },
    { d: arch(50, 84, 26, 16), slot: 2, at: [39.5, 66] },
    { d: arch(50, 84, 16, 6), slot: 3, at: [50, 73] },
    { d: 'M9 91a8 8 0 0 1 1-16a10 10 0 0 1 18-3a8 8 0 0 1 5 19Z', slot: 4, at: [19, 82] },
    { d: 'M67 91a8 8 0 0 1 5-19a10 10 0 0 1 18 3a8 8 0 0 1 1 16Z', slot: 4, at: [81, 82] },
    { d: ellipse(14, 16, 9), slot: 2, at: [14, 16] },
  ],
}

const ROBOT: Page = {
  id: 'robot',
  name: 'robot',
  slots: ['blue', 'yellow', 'red', 'green'],
  regions: [
    { d: rect(12, 48, 13, 27), slot: 3, at: [18.5, 61.5] },
    { d: rect(75, 48, 13, 27), slot: 3, at: [81.5, 61.5] },
    { d: rect(33, 76, 13, 18), slot: 0, at: [39.5, 86] },
    { d: rect(54, 76, 13, 18), slot: 0, at: [60.5, 86] },
    { d: rect(25, 46, 50, 33), slot: 2, at: [50, 72.5] },
    { d: rect(39, 51, 22, 14), slot: 1, at: [50, 58] },
    { d: rect(30, 12, 40, 32), slot: 0, at: [50, 37] },
    { d: ellipse(41.5, 24, 6.5), slot: 1, at: [41.5, 24] },
    { d: ellipse(58.5, 24, 6.5), slot: 1, at: [58.5, 24] },
  ],
  lines: ['M50 12V7'],
  solids: [ellipse(50, 5, 2.4)],
}

/** Heroes and the ice kingdom first, then everything else. */
export const PAGES: Page[] = [
  HERO,
  PRINCESS,
  SPIDER,
  CASTLE,
  SNOWFLAKE,
  CROWN,
  FISH,
  BUTTERFLY,
  FLOWER,
  BALLOONS,
  ROCKET,
  HOUSE,
  CAR,
  BOAT,
  CAT,
  ICECREAM,
  TRAIN,
  CATERPILLAR,
  RAINBOW,
  ROBOT,
]

export const PAGE_BY_ID: Record<string, Page> = Object.fromEntries(PAGES.map((p) => [p.id, p]))
