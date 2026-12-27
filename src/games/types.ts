/** Shared shapes for the question-and-choices games. */
import type { EmojiId } from '../data/emoji'
import type { ColorId, ShapeId } from '../data/shapes'
import type { Rng } from '../lib/random'

/** Something to draw: a letter or number, a picture, a coloured shape, or several of one thing. */
export type Visual =
  | { kind: 'glyph'; text: string }
  | { kind: 'emoji'; id: EmojiId }
  | { kind: 'shape'; shape: ShapeId; color: ColorId }
  /** Several of one thing in a grid. A fixed grid keeps two groups at the same scale. */
  | { kind: 'group'; item: Visual; count: number; cols?: number; rows?: number }
  /** One thing drawn at a fraction of full size, for bigger and smaller. */
  | { kind: 'sized'; item: Visual; scale: number }

/** What sits above the choices. */
export type Stimulus =
  /** Nothing to look at: the question is heard (or read). */
  | { kind: 'none' }
  | { kind: 'visual'; visual: Visual }
  /** Things to count. Each can be tapped to count it aloud. */
  | { kind: 'count'; item: EmojiId; count: number }
  /** A row with one gap (null) to fill. */
  | { kind: 'sequence'; items: (Visual | null)[] }
  /** Two groups to add together. */
  | { kind: 'sum'; item: EmojiId; a: number; b: number }

export type Choice = {
  visual: Visual
  /** Unique within the question, for React keys and tests. */
  key: string
  /** Said when this choice is tapped and is wrong, e.g. "That is the letter D." */
  wrongSay?: string
}

export type Question = {
  /** Shown on screen. Must not give away an answer that is meant to be heard. */
  text: string
  /** Spoken aloud. */
  say: string
  stimulus: Stimulus
  choices: Choice[]
  /** Index of the right choice. */
  answer: number
  /** Said after a right answer, e.g. "Yes! B is for ball." */
  correctSay: string
  /** For tracking which letters, numbers and shapes need practice. */
  itemKey?: string
  /** What the round should not repeat, e.g. the target letter. */
  topic: string
  /** Choices are large groups: give them the whole screen. */
  wide?: boolean
}

export type GenContext = {
  rng: Rng
  /** False when prompts cannot be heard, so "listen and find" questions must show the target. */
  voice: boolean
  /** How much to favour an item (new and tricky ones score higher). */
  weight: (itemKey: string) => number
  /** Topics already used this round. */
  used: ReadonlySet<string>
  /** The topic of the question just before this one, so nothing is asked twice in a row. */
  last: string | null
}

export type Generator = (level: number, ctx: GenContext) => Question

export const glyph = (text: string): Visual => ({ kind: 'glyph', text })
export const emoji = (id: EmojiId): Visual => ({ kind: 'emoji', id })
export const shape = (shapeId: ShapeId, color: ColorId): Visual => ({ kind: 'shape', shape: shapeId, color })

/** A stable description of a visual, used for keys and for checking two choices differ. */
export function visualKey(v: Visual): string {
  switch (v.kind) {
    case 'glyph':
      return `g:${v.text}`
    case 'emoji':
      return `e:${v.id}`
    case 'shape':
      return `s:${v.color}-${v.shape}`
    case 'group':
      return `n:${v.count}x${visualKey(v.item)}`
    case 'sized':
      return `z:${v.scale}x${visualKey(v.item)}`
  }
}
