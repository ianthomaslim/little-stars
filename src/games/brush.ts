/**
 * Magic Brush: what she writes comes to life. This file decides which characters come, judges how she follows their
 * strokes, and finds each thing its place in the painting. The screen has the paper and the ink.
 */
import { BRUSH_SETS, LIVES, WORD_LIVES, type Life } from '../data/brush'
import { BY_HANZI, COMPOUNDS, PAIRS, type Chinese } from '../data/chinese'
import { STROKES } from '../data/strokes'
import { chooseRound, evenly, isNew, isShaky, type Weigh } from '../lib/adapt'
import { shuffle, type Rng } from '../lib/random'
import { dist, resample, type Pt } from '../tracing/geometry'
import { OLD_SHAPES } from '../tracing/oldshapes'

/** Characters in a round, and so things in the painting. */
export const IN_A_ROUND = 5
export const BRUSH_LEVELS = 10
const LESS_HELP = 8
const FROM_MEMORY = 9
const WORDS = 10

/**
 * full: the brush shows the way of every stroke. less: the pale shape is there, and she finds out which stroke comes
 * next and where it begins. memory: she has looked at the character, and it is gone.
 */
export type Help = 'full' | 'less' | 'memory'

export type BrushTask = {
  key: string
  word: Chinese
  /** One character, or two that make a word. */
  hanzi: string[]
  life: Life
  help: Help
  /** The picture turns into the character before it is written. */
  turning: boolean
  /** Said before its name, which is a recording. */
  say: string
}

// --------------------------------------------------------- which characters

export const brushKey = (word: Chinese): string => `brush:${word.hanzi}`
export const lifeOf = (word: Chinese): Life => LIVES[word.hanzi] ?? WORD_LIVES[word.hanzi]

const ofSet = (set: string): Chinese[] => [...set].map((hanzi) => BY_HANZI[hanzi])
const ALL: Chinese[] = BRUSH_SETS.flatMap(ofSet)
const TWO: Chinese[] = [...PAIRS, ...COMPOUNDS].filter(({ hanzi }) => hanzi in WORD_LIVES)

/** Neither so few strokes that there is nothing to find out, nor so many that it is a labyrinth. */
const FOR_FINDING = ALL.filter(({ hanzi }) => STROKES[hanzi].length >= 3 && STROKES[hanzi].length <= 5)
/** Few enough strokes to keep in mind. */
const TO_REMEMBER = ALL.filter(({ hanzi }) => STROKES[hanzi].length >= 2 && STROKES[hanzi].length <= 4)

/** What a level asks for when nothing from before is shaky. */
export function wordsAt(level: number): readonly Chinese[] {
  if (level === LESS_HELP) return FOR_FINDING
  if (level === FROM_MEMORY) return TO_REMEMBER
  if (level === WORDS) return TWO
  return ofSet(BRUSH_SETS[level - 1])
}

const NEXT_SAY = [
  "Let's write this one.",
  'Now this one.',
  'Here comes the next one.',
  'One more for our painting.',
  'And this is the last one.',
]
const TURNING_SAY = 'Look, the picture turns into writing.'
const FIND_SAY = 'Now you find the way. Where does the brush begin?'
const REMEMBER_SAY = 'Look at it carefully. Then write it by yourself.'
const TWO_SAY = 'Two together make a new word.'

export function makeBrushRound(level: number, rng: Rng, weigh: Weigh = evenly): BrushTask[] {
  const weight = (word: Chinese) => weigh(brushKey(word))
  const own = wordsAt(level)
  const fresh = own.filter((word) => isNew(weight(word)))
  // While there is enough that is new, that comes first, so that a big level is seen all through.
  const base = fresh.length >= IN_A_ROUND ? own.filter((word) => isNew(weight(word)) || isShaky(weight(word))) : own
  const back = (level === WORDS ? [] : BRUSH_SETS.slice(0, level - 1).flatMap(ofSet)).filter(
    (word) => !own.includes(word) && isShaky(weight(word)),
  )
  const chosen = chooseRound(rng, [...base, ...back], weight, IN_A_ROUND)
  // With nothing to go back to, the one with the fewest strokes opens the round.
  const words = chosen.some((word) => isShaky(weight(word)))
    ? chosen
    : shuffle(rng, chosen).sort((a, b) => strokeCount(a) - strokeCount(b))

  const help: Help = level === LESS_HELP ? 'less' : level === FROM_MEMORY ? 'memory' : 'full'
  let turned = false
  return words.map((word, i) => {
    const turning = help === 'full' && level < WORDS && level > 2 && word.hanzi in OLD_SHAPES
    const first = i === 0
    const say =
      turning && !turned
        ? TURNING_SAY
        : first && help === 'less'
          ? FIND_SAY
          : first && help === 'memory'
            ? REMEMBER_SAY
            : first && level === WORDS
              ? TWO_SAY
              : NEXT_SAY[i]
    turned ||= turning
    return {
      key: brushKey(word),
      word,
      hanzi: [...word.hanzi],
      life: lifeOf(word),
      help,
      turning,
      say,
    }
  })
}

const strokeCount = ({ hanzi }: Chinese) => [...hanzi].reduce((sum, one) => sum + STROKES[one].length, 0)

// ------------------------------------------------------------ what is said

export const HOW_SAY = 'Put your finger on the red dot, and follow the brush.'
export const MAGIC_SAY = 'This brush is magic. What you write comes to life.'
export const SECOND_SAY = 'Now the second one.'
export const TOGETHER_SAY = 'Look, the brush shows you the way.'
export const ALIVE_SAY = 'Your painting is alive! Tap the things in it.'

/** What can be the matter with a line that is no stroke: it begins at the end, or another one comes first. */
export type Astray = 'end' | 'later' | 'away'
const ASTRAY_SAY: Record<Astray, string> = {
  end: 'Begin at the other end, at the red dot.',
  later: 'Another stroke comes first. Look for the red dot.',
  away: 'Begin at the red dot.',
}
export const astraySay = (astray: Astray): string => ASTRAY_SAY[astray]

/** Every sentence of a level, whatever is chosen. */
export function everythingSaid(level: number): string[] {
  return [
    ...wordsAt(level).map((word) => lifeOf(word).say),
    ...NEXT_SAY,
    TURNING_SAY,
    FIND_SAY,
    REMEMBER_SAY,
    TWO_SAY,
    HOW_SAY,
    MAGIC_SAY,
    SECOND_SAY,
    TOGETHER_SAY,
    ALIVE_SAY,
    ...Object.values(ASTRAY_SAY),
  ]
}

// -------------------------------------------------------------- the strokes

/** One stroke, in a box of 100 by 100: its middle line as points close together, and how far along it each lies. */
export type Stroke = {
  outline: string
  points: Pt[]
  at: number[]
  length: number
  /** From how far before the end the brush writes the rest by itself. */
  rest: number
}

const BOX = 512
const STEP = 1.5
/** How much of a stroke the brush writes by itself once she is so close to its end. */
const NEARLY = 11
/** A hook is no longer than this. It is a flick of the brush: whoever is at the turn has as good as made it. */
const HOOK = 17
const BEFORE_TURN = 4
/** So far the ink runs at the first touch, without any movement. Only a dot is written with a tap, or with many. */
const TOUCH = 5
export const DOT = 16
/** In something so short it cannot be told which way she goes. */
const SHORT = 26
/** While she draws one length, the ink may catch up with this much more. */
const CATCH_UP = 1.7

/** How far beside the line her finger may be, and how much further when it is put down. */
export const REACH: Record<Help, number> = { full: 13, less: 13, memory: 19 }
const WIDER_START = 5

const known = new Map<string, Stroke[]>()

export function strokesOf(hanzi: string): Stroke[] {
  const before = known.get(hanzi)
  if (before) return before
  const made = STROKES[hanzi].map(([outline, middle]): Stroke => {
    const numbers = middle.split(' ').map((n) => (Number(n) * 100) / BOX)
    const corners = Array.from({ length: numbers.length / 2 }, (_, i) => ({ x: numbers[2 * i], y: numbers[2 * i + 1] }))
    const points = resample(corners, STEP)
    const at = [0]
    for (let i = 1; i < points.length; i++) at.push(at[i - 1] + dist(points[i - 1], points[i]))
    const stroke = { outline, points, at, length: at[at.length - 1], rest: 0 }
    return { ...stroke, rest: restOf(stroke) }
  })
  known.set(hanzi, made)
  return made
}

/** Which way a stroke goes just before a place, as an angle. */
function wayAt(stroke: Stroke, along: number): number {
  const [a, b] = [pointAt(stroke, along - 4), pointAt(stroke, along)]
  return Math.atan2(b.y - a.y, b.x - a.x)
}

function restOf(stroke: Stroke): number {
  const { length } = stroke
  if (length <= DOT) return length
  if (length <= SHORT) return length / 2
  const end = wayAt(stroke, length)
  for (let back = 5; back <= Math.min(HOOK, length / 3); back++) {
    const turn = Math.abs(end - wayAt(stroke, length - back)) % (2 * Math.PI)
    if (Math.min(turn, 2 * Math.PI - turn) > 1.3) return Math.max(NEARLY, back + BEFORE_TURN)
  }
  return NEARLY
}

/** The place so far along a stroke. */
export function pointAt({ points, at, length }: Stroke, along: number): Pt {
  const d = Math.max(0, Math.min(length, along))
  let i = 1
  while (i < at.length - 1 && at[i] < d) i++
  const [a, b] = [points[i - 1], points[i]]
  const t = at[i] > at[i - 1] ? (d - at[i - 1]) / (at[i] - at[i - 1]) : 0
  return { x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t }
}

type Near = { at: number; off: number; ahead: Pt }

/** Where on the next piece of the stroke she is nearest to, how far off, and which way the stroke goes there. */
function nearest(stroke: Stroke, from: number, to: number, finger: Pt): Near {
  let best: Near | null = null
  for (let i = 1; i < stroke.points.length; i++) {
    if (stroke.at[i] < from) continue
    if (stroke.at[i - 1] > to) break
    const [a, b] = [stroke.points[i - 1], stroke.points[i]]
    const long = stroke.at[i] - stroke.at[i - 1]
    if (long === 0) continue
    const ahead = { x: (b.x - a.x) / long, y: (b.y - a.y) / long }
    const along = (finger.x - a.x) * ahead.x + (finger.y - a.y) * ahead.y
    const at = Math.max(from, Math.min(to, stroke.at[i], Math.max(stroke.at[i - 1], stroke.at[i - 1] + along)))
    const on = at - stroke.at[i - 1]
    const off = dist({ x: a.x + ahead.x * on, y: a.y + ahead.y * on }, finger)
    if (!best || off < best.off) best = { at, off, ahead }
  }
  return best ?? { at: from, off: dist(pointAt(stroke, from), finger), ahead: { x: 0, y: 0 } }
}

/** From putting the finger down to lifting it. */
export type Press = {
  /** How far the stroke was written then. */
  from: number
  /** The finger is where the ink ends, and has gone this far since. */
  caught: boolean
  moved: number
  last: Pt
}

export const putDown = (reached: number, finger: Pt): Press => ({
  from: reached,
  caught: false,
  moved: 0,
  last: finger,
})

/**
 * How far the stroke is written once her finger has come to a new place. She begins where the ink ends, and it follows
 * the finger along the middle line: never back, never for a finger that goes the other way, and never further than she
 * has moved, so that tapping here and there writes nothing. Lifting the finger loses nothing, she goes on from there.
 * What is left at the very end the brush does by itself.
 */
export function follow(stroke: Stroke, reached: number, press: Press, finger: Pt, reach: number): number {
  const start = press.last
  const way = { x: finger.x - start.x, y: finger.y - start.y }
  const far = Math.hypot(way.x, way.y)
  const steps = Math.max(1, Math.ceil(far / 2))
  let now = reached
  for (let i = 1; i <= steps && now < stroke.length; i++) {
    const here = { x: start.x + (way.x * i) / steps, y: start.y + (way.y * i) / steps }
    if (press.caught) press.moved += far / steps
    else if (dist(pointAt(stroke, now), here) <= reach + WIDER_START) press.caught = true
    else continue
    const { at, off, ahead } = nearest(stroke, now, now + reach * 1.5, here)
    const back = stroke.length > SHORT && way.x * ahead.x + way.y * ahead.y < 0
    if (off > reach + WIDER_START || back) continue
    now = Math.max(now, Math.min(at, (press.from || TOUCH) + press.moved * CATCH_UP))
    if (stroke.length - now <= stroke.rest) now = stroke.length
  }
  press.last = finger
  return now
}

/** What she was about, with a line that began here and was not the stroke that comes next. */
export function strayed(strokes: readonly Stroke[], next: number, finger: Pt, reach: number): Astray {
  const stroke = strokes[next]
  const near = (place: Pt) => dist(place, finger)
  const off = near(stroke.points[0])
  if (strokes.slice(next + 1).some((other) => near(other.points[0]) < Math.min(off, reach))) return 'later'
  if (stroke.length > reach * 1.5 && near(stroke.points[stroke.points.length - 1]) < Math.min(off, reach * 1.3))
    return 'end'
  return 'away'
}

// ------------------------------------------------------------- the painting

/** Where a thing stands in the painting, in parts of a hundred; how large it is, and how much of the width it may have. */
export type Spot = { x: number; y: number; room: number; share: number }

/** How high the sky is, where on the hills they have their feet, and how far down they sit in the pond. */
const HEIGHT = { sky: 19, land: 68, water: 98 }
/** One thing by itself does not stand in the middle, or all three of them would be in a row. */
const ALONE = { sky: 70, land: 33, water: 64 }

/** Many together need more room than one. What swims must not be larger than the pond is deep. */
const roomFor = ({ count = 1, size = 1, band }: Life) =>
  count > 4 ? 1.7 : count > 1 ? 1.35 : Math.max(0.9, Math.min(size, band === 'water' ? 1.4 : 2))

/** Each has its place from the beginning, so that nothing has to move over later. */
export function spotsFor(things: readonly Life[]): Spot[] {
  return things.map((life) => {
    const beside = things.filter((other) => other.band === life.band)
    const at = beside.indexOf(life)
    const whole = beside.reduce((sum, other) => sum + roomFor(other), 0)
    const before = beside.slice(0, at).reduce((sum, other) => sum + roomFor(other), 0)
    const x = beside.length === 1 ? ALONE[life.band] : ((before + roomFor(life) / 2) / whole) * 100
    const up = beside.length === 1 ? 0 : at % 2 ? 3 : -3
    const room = roomFor(life)
    return { x, y: HEIGHT[life.band] + up, room, share: (room / Math.max(whole, 2.8)) * 100 }
  })
}
