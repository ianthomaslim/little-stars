/** Shared shapes for the question-and-choices games. */
import type { EmojiId } from '../data/emoji'
import type { AnyShape, ColorId } from '../data/shapes'
import type { SolidId } from '../data/solids'
import type { Weigh } from '../lib/adapt'
import type { Line } from '../lib/clips'
import type { Rng } from '../lib/random'

/** Something to draw: a letter or number, a picture, a coloured shape, or several of one thing. */
export type Visual =
  | { kind: 'glyph'; text: string }
  | { kind: 'emoji'; id: EmojiId }
  /** A flat shape. It can be turned (in degrees) and made smaller, and is still the same shape. */
  | { kind: 'shape'; shape: AnyShape; color: ColorId; turn?: number; scale?: number }
  /** A solid shape, such as a cube or a cone. */
  | { kind: 'solid'; solid: SolidId; color: ColorId }
  /** Several of one thing in a grid. A fixed grid keeps two groups at the same scale. */
  | { kind: 'group'; item: Visual; count: number; cols?: number; rows?: number }
  /** A clock face with its two hands. */
  | { kind: 'clock'; minutes: number }
  /** One thing drawn at a fraction of full size, for bigger and smaller. */
  | { kind: 'sized'; item: Visual; scale: number }
  /** Something put together out of plain shapes. `name` is what it is called, and tells one drawing from another. */
  | { kind: 'drawing'; name: string; width: number; height: number; parts: Part[] }

/** One piece of a drawing, stretched to fill its box. */
export type Part = {
  shape: PartShape
  x: number
  y: number
  w: number
  h: number
  fill: ColorId | `#${string}`
  /** Degrees clockwise, about the middle of its box. */
  turn?: number
  /** The other way round, left to right. */
  flip?: boolean
  /** Only an outline: the place where something goes. */
  dashed?: boolean
  /** With the shape 'text': what is written, as high as its box. The letters from `mark[0]` up to `mark[1]` are lit up. */
  text?: string
  mark?: [number, number]
  /** With the shape 'picture': which one. */
  picture?: EmojiId
}

/** 'bar' is a rectangle with sharp corners, 'tile' one with soft corners and 'pill' one with round ends; 'corner' is a triangle that is half a square. */
export type PartShape =
  | 'circle'
  | 'triangle'
  | 'corner'
  | 'half circle'
  | 'quarter circle'
  | 'star'
  | 'heart' /** An arrow that points up. */
  | 'arrow'
  | 'bar'
  | 'tile'
  | 'pill'
  | 'text'
  | 'picture'

/** What sits above the choices. */
export type Stimulus =
  /** Nothing to look at: the question is heard (or read). */
  | { kind: 'none' }
  | { kind: 'visual'; visual: Visual }
  /** Things to count. Each can be tapped to count it aloud. */
  | { kind: 'count'; item: EmojiId; count: number }
  /** A row with one gap (null) to fill. */
  | { kind: 'sequence'; items: (Visual | null)[]; notes?: Notes }
  /** Boxes in rows and columns with one empty (null). When `lit`, only its row and its column stay bright. */
  | { kind: 'grid'; cols: number; items: (Visual | null)[]; lit?: boolean }
  /** Two groups to add together. */
  | { kind: 'sum'; item: EmojiId; a: number; b: number }
  /** A group with the last few crossed out: how many are left? */
  | { kind: 'takeaway'; item: EmojiId; total: number; gone: number }
  /**
   * A number bond: a whole and its two parts, with one of the three missing.
   * Counters above it show the same numbers as things to count: both parts in
   * two colours, or only the part that is known with empty places for the rest.
   * Numbers of tens are shown as sticks, with empty places for the missing ones.
   */
  | { kind: 'bond'; a: number; b: number; missing: 'whole' | 'a' | 'b'; counters: 'both' | 'first' | 'none' | 'tens' }
  /** A whole number bond, and a sentence with the same three numbers. The counters under it show what goes away. */
  | { kind: 'family'; a: number; b: number; tokens: string[]; gap: number; under?: Under }
  /** A number sentence such as 4 + 3 = ?, with or without counters in ten frames to count. */
  | { kind: 'equation'; a: number; b: number; op: '+' | '-'; counters: boolean }
  /** Animals in a line, the first one nearest the bus. */
  | { kind: 'queue'; items: EmojiId[] }
  /** Only heard: a big button to hear it again, in the place where a picture comes when she needs help. */
  | { kind: 'listen' }
  /** A number in sticks of ten and single cubes. */
  | { kind: 'blocks'; n: number }
  /**
   * A number sentence with one number missing, anywhere in it: 4 + ? = 9.
   * `gap` is its place in the row. What helps to work it out can be drawn under it.
   */
  | { kind: 'sentence'; tokens: string[]; gap: number; under?: Under }
  /** Four numbers in a row up to 100, one of them missing; the part of the hundred square they come from can be drawn under it. */
  | { kind: 'hundred'; row: number[]; missing: number; square: boolean }
  /** A piece of the number line. `side` colours the part to look in, and `answer` is put on it at the end. */
  | { kind: 'line'; from: number; to: number; marks: number[]; answer: number; side?: 'more' | 'less' | 'between' }
  /** Something measured in blocks; `change` more blocks are drawn as empty places, or taken off at the end. */
  | { kind: 'bar'; n: number; change: number }
  /** A picture made of shapes. Those in `count` can be counted; when `lit`, the others step back. */
  | { kind: 'picture'; width: number; height: number; parts: Part[]; count: number[]; lit?: boolean }
  /** A picture with its name under it, a letter in each box, one of them missing. */
  | { kind: 'spelled'; picture: EmojiId; letters: string[]; gap: number }
  /** A word to read. The letters from `mark[0]` up to `mark[1]` are lit up. */
  | { kind: 'word'; text: string; mark?: [number, number] }

/** What can be drawn under a number sentence to work it out. */
export type Under =
  /** Sticks of ten and cubes: the first number, and what is added to it or taken away from it. */
  | { kind: 'blocks'; n: number; change: number }
  /** Counters, in ten frames or only in the places that are needed. */
  | { kind: 'counters'; groups: Counters[]; frames: boolean }
  /** Two rows of counters side by side: every pair counts for two, and one may be left over. */
  | { kind: 'pairs'; a: number; b: number }

/** Counters of one colour, or empty places to count. `token` is the number in the sentence they stand for. */
export type Counters = { count: number; look: 'red' | 'blue' | 'green' | 'empty'; token?: number; gone?: boolean }

/**
 * What is written under a row of pictures: under each one, or `between` it and
 * the next. The room for it is kept from the start; it is written once she
 * needs help (`shown`).
 */
export type Notes = { texts: string[]; between?: boolean; shown?: boolean }

export type Choice = {
  visual: Visual
  /** Unique within the question, for React keys and tests. */
  key: string
  /** Said when this choice is tapped and is wrong, e.g. "That is the letter D." */
  wrongSay?: string
  /** Drawn in its place once she needs help: the same choice with something to see on it. */
  aid?: Visual
}

/**
 * How the game shows the way to the answer. It runs the first time a kind of
 * question is met, when she is stuck, and when the "show me" button is tapped.
 */
export type Coach = {
  /** Said first, e.g. "Let's count the apples together." */
  intro?: string
  /** Things in the picture marked as counted straight away (the full ten, before counting on). */
  given?: number[]
  /** Things in the picture to count aloud one at a time, by position. */
  count?: number[]
  /** Count "first, second, third" instead of "one, two, three". */
  ordinal?: boolean
  /** Said last, while a hand points at the answer: "4 apples. Tap the number 4." */
  reveal: string
}

export type Question = {
  /** The kind of task, e.g. "count" or "bond-part". Each kind is walked through the first time it comes up. */
  kind: string
  /** Shown on screen. Must not give away an answer that is meant to be heard. */
  text: string
  /** Spoken aloud. Says what to look at and what to do: "Count the apples. Tap the number." */
  say: string
  /** How to work it out, said after a wrong tap or a long wait. Does not give the answer away. */
  hint: string
  coach: Coach
  stimulus: Stimulus
  /**
   * Takes the place of the picture once she needs help (with the first hint, and when the way is shown): the same
   * thing with something to see under it. When there is one, the coach counts what is in this one.
   */
  aid?: Stimulus
  /** Recordings to hear after the words: the sounds of a word one by one, after the hint and before the answer is shown. */
  sounds?: Line
  choices: Choice[]
  /** Index of the right choice. */
  answer: number
  /** Said after a right answer, e.g. "Yes! B is for ball." */
  correctSay: string
  /** Something that jumps out of the right answer: the ball, for B. */
  prize?: EmojiId
  /** What the question is about, such as "n:7", so that it comes up more often while it is shaky (see lib/adapt.ts). */
  itemKey: string
  /** What the round should not repeat, e.g. the target letter. */
  topic: string
  /** Choices are large groups: give them the whole screen. */
  wide?: boolean
  /**
   * Choices to be compared by length stay one under the other, by height side by side, on every screen.
   * 'large' gives the choices most of the room: what is above them (a number, or a picture that helps) is small.
   */
  lay?: 'rows' | 'columns' | 'large'
}

export type GenContext = {
  rng: Rng
  /** False when prompts cannot be heard, so "listen and find" questions must show the target. */
  voice: boolean
  /** How much to favour an item (new and shaky ones score higher). */
  weight: Weigh
  /** True when this turn is for something she finds hard, if there is anything. */
  practice: boolean
  /** True when something shaky may be asked about a second time this round, if nothing else shaky is left. */
  again?: boolean
  /** Topics already used this round. */
  used: ReadonlySet<string>
  /** The topic of the question just before this one, so nothing is asked twice in a row. */
  last: string | null
}

export type Generator = (level: number, ctx: GenContext) => Question

export const glyph = (text: string): Visual => ({ kind: 'glyph', text })
export const emoji = (id: EmojiId): Visual => ({ kind: 'emoji', id })
export const shape = (shapeId: AnyShape, color: ColorId): Visual => ({ kind: 'shape', shape: shapeId, color })

/** A stable description of a visual, used for keys and for checking two choices differ. */
export function visualKey(v: Visual): string {
  switch (v.kind) {
    case 'glyph':
      return `g:${v.text}`
    case 'emoji':
      return `e:${v.id}`
    case 'shape':
      return `s:${v.color}-${v.shape}${v.turn ? `-${v.turn}` : ''}${v.scale ? `@${v.scale}` : ''}`
    case 'solid':
      return `v:${v.color}-${v.solid}`
    case 'group':
      return `n:${v.count}x${visualKey(v.item)}`
    case 'clock':
      return `t:${v.minutes}`
    case 'sized':
      return `z:${v.scale}x${visualKey(v.item)}`
    case 'drawing':
      return `d:${v.name}`
  }
}
