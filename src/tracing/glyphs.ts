/**
 * Stroke paths for tracing: pre-writing lines and shapes, numbers, capital
 * letters, small letters and the first Chinese characters. Each is drawn in a 100 × 100 box, in the order
 * and direction children are usually taught (top to bottom, left to right,
 * round letters anticlockwise).
 */
import { BY_HANZI } from '../data/chinese'
import { arc, curve, join, line, resample, type Pt } from './geometry'

export type GlyphSet = 'lines' | 'numbers' | 'upper' | 'lower' | 'hanzi'

/** Which writing lines to draw behind the glyph. */
export type Rules = 'none' | 'capital' | 'small'

export type Glyph = {
  id: string
  set: GlyphSet
  /** Fits "Trace ___." */
  name: string
  rules: Rules
  /** Evenly spaced points for each stroke, in writing order. */
  strokes: Pt[][]
}

/** Distance between tracking points. Small enough that curves stay smooth. */
const STEP = 2

// Writing lines. Capitals and numbers sit between TOP and BASE.
export const CAPITAL_LINES = { top: 14, mid: 50, base: 86 }
// Small letters: tall letters reach ASC, round ones fill XTOP to BASE, tails drop to DESC.
export const SMALL_LINES = { top: 10, mid: 42, base: 74 }
const DESC = 97

/** A dot (on i and j): a tap is enough. */
const dot = (x: number, y: number): Pt[] => line([x, y - 1], [x, y + 1])

const LINES: Record<string, { name: string; strokes: Pt[][] }> = {
  down: { name: 'the line going down', strokes: [line([50, 12], [50, 88])] },
  across: { name: 'the line going across', strokes: [line([12, 50], [88, 50])] },
  'slant-down': { name: 'the slanting line', strokes: [line([20, 16], [80, 84])] },
  'slant-up': { name: 'the slanting line', strokes: [line([20, 84], [80, 16])] },
  cross: { name: 'the cross', strokes: [line([50, 14], [50, 86]), line([14, 50], [86, 50])] },
  zigzag: { name: 'the zigzag', strokes: [line([12, 72], [31, 28], [50, 72], [69, 28], [88, 72])] },
  arch: { name: 'the rainbow', strokes: [arc(50, 78, 36, 52, 180, 360)] },
  wave: {
    name: 'the wave',
    strokes: [join(arc(26, 50, 12, 20, 180, 360), arc(50, 50, 12, 20, 180, 0), arc(74, 50, 12, 20, 180, 360))],
  },
  circle: { name: 'the circle', strokes: [arc(50, 50, 34, 34, -90, -450)] },
  square: { name: 'the square', strokes: [line([20, 20], [20, 80], [80, 80], [80, 20], [20, 20])] },
  triangle: { name: 'the triangle', strokes: [line([50, 16], [16, 82], [84, 82], [50, 16])] },
}

const NUMBERS: Record<string, Pt[][]> = {
  '0': [arc(50, 50, 24, 36, -90, -450)],
  '1': [line([36, 28], [52, 14], [52, 86])],
  '2': [join(arc(50, 34, 22, 20, -160, 45), line([26, 86], [76, 86]))],
  '3': [join(arc(48, 32, 20, 18, -150, 90), arc(48, 68, 22, 18, -90, 150))],
  '4': [line([62, 14], [22, 62], [80, 62]), line([62, 14], [62, 86])],
  '5': [join(line([34, 14], [34, 42]), arc(48, 62, 26, 24, -122.6, 150)), line([34, 14], [72, 14])],
  '6': [join(curve([64, 16], [28, 26], [26, 64]), arc(48, 64, 22, 22, 180, -180))],
  '7': [line([26, 14], [74, 14], [42, 86])],
  '8': [join(arc(50, 32, 19, 18, -90, -270), arc(50, 68, 22, 18, -90, 270), arc(50, 32, 19, 18, 90, -90))],
  '9': [join(arc(50, 36, 22, 22, 0, -360), line([72, 36], [72, 86]))],
}

const UPPER: Record<string, Pt[][]> = {
  A: [line([50, 14], [22, 86]), line([50, 14], [78, 86]), line([33, 60], [67, 60])],
  B: [
    line([28, 14], [28, 86]),
    join(
      line([28, 14], [52, 14]),
      arc(52, 32, 18, 18, -90, 90),
      line([28, 50], [54, 50]),
      arc(54, 68, 18, 18, -90, 90),
      line([28, 86]),
    ),
  ],
  C: [arc(52, 50, 30, 36, -50, -310)],
  D: [line([28, 14], [28, 86]), join(line([28, 14], [44, 14]), arc(44, 50, 34, 36, -90, 90), line([28, 86]))],
  E: [line([30, 14], [30, 86]), line([30, 14], [72, 14]), line([30, 50], [66, 50]), line([30, 86], [72, 86])],
  F: [line([30, 14], [30, 86]), line([30, 14], [72, 14]), line([30, 50], [64, 50])],
  G: [join(arc(50, 50, 30, 36, -50, -360), line([56, 50]))],
  H: [line([26, 14], [26, 86]), line([74, 14], [74, 86]), line([26, 50], [74, 50])],
  I: [line([50, 14], [50, 86])],
  J: [join(line([62, 14], [62, 64]), arc(44, 64, 18, 22, 0, 180))],
  K: [line([28, 14], [28, 86]), line([72, 14], [28, 54]), line([42, 41], [74, 86])],
  L: [line([30, 14], [30, 86], [72, 86])],
  M: [line([22, 14], [22, 86]), line([22, 14], [50, 62], [78, 14], [78, 86])],
  N: [line([26, 14], [26, 86]), line([26, 14], [74, 86], [74, 14])],
  O: [arc(50, 50, 30, 36, -90, -450)],
  P: [line([28, 14], [28, 86]), join(line([28, 14], [52, 14]), arc(52, 33, 19, 19, -90, 90), line([28, 52]))],
  Q: [arc(50, 50, 30, 36, -90, -450), line([60, 66], [80, 90])],
  R: [
    line([28, 14], [28, 86]),
    join(line([28, 14], [52, 14]), arc(52, 33, 19, 19, -90, 90), line([28, 52])),
    line([44, 52], [74, 86]),
  ],
  S: [join(arc(50, 32, 22, 18, -20, -270), arc(50, 68, 24, 18, -90, 160))],
  T: [line([50, 14], [50, 86]), line([22, 14], [78, 14])],
  U: [join(line([26, 14], [26, 58]), arc(50, 58, 24, 28, 180, 0), line([74, 14]))],
  V: [line([24, 14], [50, 86], [76, 14])],
  W: [line([14, 14], [32, 86], [50, 30], [68, 86], [86, 14])],
  X: [line([26, 14], [74, 86]), line([74, 14], [26, 86])],
  Y: [line([26, 14], [50, 50]), line([74, 14], [50, 50], [50, 86])],
  Z: [line([26, 14], [74, 14], [26, 86], [74, 86])],
}

const LOWER: Record<string, Pt[][]> = {
  a: [join(arc(46, 58, 16, 16, -30, -390), line([62, 42], [62, 74]))],
  b: [line([34, 10], [34, 74]), arc(50, 58, 16, 16, 180, 540)],
  c: [arc(50, 58, 16, 16, -40, -320)],
  d: [arc(46, 58, 16, 16, 0, -360), line([62, 10], [62, 74])],
  e: [join(line([34, 58], [66, 58]), arc(50, 58, 16, 16, 0, -310))],
  f: [join(arc(54, 22, 11, 12, -10, -180), line([43, 74])), line([31, 42], [57, 42])],
  g: [arc(46, 58, 16, 16, 0, -360), join(line([62, 42], [62, 85]), arc(47, 85, 15, 12, 0, 150))],
  h: [line([34, 10], [34, 74]), join(arc(48, 56, 14, 14, 180, 360), line([62, 74]))],
  i: [line([50, 42], [50, 74]), dot(50, 26)],
  j: [join(line([56, 42], [56, 85]), arc(43, 85, 13, 12, 0, 150)), dot(56, 26)],
  k: [line([34, 10], [34, 74]), line([60, 42], [34, 60]), line([43, 54], [62, 74])],
  l: [line([50, 10], [50, 74])],
  m: [
    line([20, 42], [20, 74]),
    join(arc(33, 55, 13, 13, 180, 360), line([46, 74])),
    join(arc(59, 55, 13, 13, 180, 360), line([72, 74])),
  ],
  n: [line([34, 42], [34, 74]), join(arc(48, 56, 14, 14, 180, 360), line([62, 74]))],
  o: [arc(50, 58, 16, 16, -90, -450)],
  p: [line([34, 42], [34, DESC]), arc(50, 58, 16, 16, 180, 540)],
  q: [arc(46, 58, 16, 16, 0, -360), line([62, 42], [62, DESC])],
  r: [line([38, 42], [38, 74]), arc(52, 57, 14, 15, 180, 300)],
  s: [join(arc(50, 50, 11, 8, -25, -270), arc(50, 66, 12, 8, -90, 155))],
  t: [join(line([46, 18], [46, 62]), arc(57, 62, 11, 12, 180, 65)), line([33, 42], [61, 42])],
  u: [join(line([34, 42], [34, 58]), arc(48, 58, 14, 16, 180, 0), line([62, 42])), line([62, 42], [62, 74])],
  v: [line([32, 42], [50, 74], [68, 42])],
  w: [line([20, 42], [35, 74], [50, 48], [65, 74], [80, 42])],
  x: [line([34, 42], [66, 74]), line([66, 42], [34, 74])],
  y: [line([34, 42], [50, 74]), line([68, 42], [42, DESC])],
  z: [line([34, 42], [66, 42], [34, 74], [66, 74])],
}

/**
 * Chinese characters, stroke by stroke in the order they are written:
 * across before down, down to the left before down to the right, the middle
 * before the sides, and the bottom of a box last.
 */
const HANZI: Record<string, Pt[][]> = {
  一: [line([12, 50], [88, 50])],
  二: [line([26, 30], [74, 30]), line([12, 76], [88, 76])],
  三: [line([20, 20], [80, 20]), line([28, 49], [72, 49]), line([12, 80], [88, 80])],
  十: [line([12, 44], [88, 44]), line([50, 12], [50, 88])],
  人: [curve([51, 12], [48, 58], [12, 86]), curve([49, 40], [62, 74], [88, 86])],
  大: [line([14, 38], [86, 38]), curve([51, 11], [50, 62], [14, 88]), curve([50, 42], [62, 76], [88, 88])],
  小: [line([51, 12], [51, 84], [38, 76]), curve([29, 40], [25, 56], [12, 68]), curve([70, 40], [82, 52], [87, 66])],
  口: [line([22, 26], [26, 80]), line([22, 26], [78, 26], [74, 80]), line([26, 78], [74, 78])],
  日: [
    line([28, 13], [28, 88]),
    line([28, 13], [72, 13], [72, 88]),
    line([28, 49], [72, 49]),
    line([28, 84], [72, 84]),
  ],
  山: [line([50, 12], [50, 80]), line([18, 40], [18, 80], [82, 80]), line([82, 40], [82, 84])],
  木: [
    line([13, 35], [87, 35]),
    line([50, 10], [50, 90]),
    curve([49, 36], [38, 64], [12, 78]),
    curve([51, 36], [62, 64], [88, 78]),
  ],
  上: [line([47, 13], [47, 82]), line([47, 44], [76, 44]), line([12, 83], [88, 83])],
  下: [line([12, 19], [88, 19]), line([47, 19], [47, 89]), line([52, 40], [74, 57])],
  月: [
    join(line([31, 13], [31, 52]), curve([31, 52], [30, 76], [14, 89])),
    line([31, 13], [74, 13], [74, 86], [60, 79]),
    line([31, 37], [74, 37]),
    line([31, 60], [74, 60]),
  ],
  水: [
    line([50, 11], [50, 87], [37, 78]),
    join(line([14, 36], [38, 36]), curve([38, 36], [32, 62], [11, 78])),
    line([80, 24], [55, 47]),
    curve([52, 44], [64, 68], [89, 80]),
  ],
  火: [
    curve([22, 34], [30, 42], [30, 55]),
    curve([79, 30], [74, 44], [64, 53]),
    curve([50, 11], [52, 62], [15, 89]),
    curve([51, 48], [62, 76], [87, 89]),
  ],
}

/** "大 dà · big", on screen; what is heard is recorded. */
const hanziName = (id: string) => `${id} ${BY_HANZI[id].pinyin} · ${BY_HANZI[id].means}`

function build(id: string, set: GlyphSet, name: string, rules: Rules, strokes: Pt[][]): Glyph {
  return { id, set, name, rules, strokes: strokes.map((s) => resample(s, STEP)) }
}

const all: Glyph[] = [
  ...Object.entries(LINES).map(([id, g]) => build(id, 'lines', g.name, 'none', g.strokes)),
  ...Object.entries(NUMBERS).map(([id, strokes]) => build(id, 'numbers', `the number ${id}`, 'capital', strokes)),
  ...Object.entries(UPPER).map(([id, strokes]) => build(id, 'upper', `the letter ${id}`, 'capital', strokes)),
  ...Object.entries(LOWER).map(([id, strokes]) =>
    build(id, 'lower', `the small letter ${id.toUpperCase()}`, 'small', strokes),
  ),
  ...Object.entries(HANZI).map(([id, strokes]) => build(id, 'hanzi', hanziName(id), 'none', strokes)),
]

export const GLYPHS: Record<string, Glyph> = Object.fromEntries(all.map((g) => [g.id, g]))

export const LINE_IDS = Object.keys(LINES)
/** 1 to 9 then 0: the order numbers are usually practised. */
export const NUMBER_IDS = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '0']
export const UPPER_IDS = Object.keys(UPPER)
export const LOWER_IDS = Object.keys(LOWER)

/** From one stroke to four, so that each is made of strokes she has drawn before. */
export const HANZI_IDS = Object.keys(HANZI)

/**
 * The glyphs for writing a name: a capital first, then small letters.
 * Anything that is not a letter (a space, a hyphen) is skipped.
 */
export function nameGlyphs(name: string): string[] {
  const out: string[] = []
  let startOfWord = true
  for (const ch of name) {
    if (!/[A-Za-z]/.test(ch)) {
      startOfWord = true
      continue
    }
    out.push(startOfWord ? ch.toUpperCase() : ch.toLowerCase())
    startOfWord = false
  }
  return out.slice(0, 12)
}
