/**
 * Paint by numbers: which number stands for which colour, and what is written
 * on each part of the picture. Plain functions, so they can be tested.
 */
import { NUMBER_WORDS } from '../data/letters'
import type { ColorId } from '../data/shapes'
import { randInt, sample, shuffle, type Rng } from '../lib/random'
import { PAGES, type Page } from './pages'

export type PaintStep = {
  /** The number to look for. On the sums level it is what the sums make. */
  number: number
  colour: ColorId
  /** The parts of the picture that take this colour. */
  regions: number[]
}

export type PaintTask = {
  page: Page
  /** True when the parts show little sums (2 + 1) instead of numbers. */
  sums: boolean
  /** In the order they are painted: smallest number first. */
  steps: PaintStep[]
  /** What is written on each part. */
  labels: string[]
  /** How each part is read aloud: "three", or "two plus one makes three". */
  spoken: string[]
  /** Which step each part belongs to. */
  stepOf: number[]
}

export const PAINT_LEVELS = 3

/** Level 1 keeps to three colours; level 2 has four or five; the sums level uses every picture. */
export function pagesFor(level: number): Page[] {
  if (level <= 1) return PAGES.filter((p) => p.slots.length <= 3)
  if (level === 2) return PAGES.filter((p) => p.slots.length >= 4)
  return PAGES
}

export function makeTask(page: Page, level: number, rng: Rng): PaintTask {
  const count = page.slots.length
  const sums = level >= 3
  // Which number goes with which colour changes every time, so it has to be read, not remembered.
  const numbers = sums
    ? sample(rng, [2, 3, 4, 5, 6], count)
    : shuffle(
        rng,
        Array.from({ length: count }, (_, i) => i + 1),
      )
  const order = numbers.map((_, slot) => slot).sort((a, b) => numbers[a] - numbers[b])
  const steps: PaintStep[] = order.map((slot) => ({
    number: numbers[slot],
    colour: page.slots[slot],
    regions: page.regions.flatMap((r, i) => (r.slot === slot ? [i] : [])),
  }))
  const labels: string[] = []
  const spoken: string[] = []
  const stepOf: number[] = []
  steps.forEach((step, index) => {
    // Different sums for the same answer where there are enough to go round.
    let firsts = shuffle(
      rng,
      Array.from({ length: step.number - 1 }, (_, i) => i + 1),
    )
    step.regions.forEach((region, n) => {
      stepOf[region] = index
      if (!sums) {
        labels[region] = String(step.number)
        spoken[region] = NUMBER_WORDS[step.number]
        return
      }
      if (n > 0 && n % firsts.length === 0) firsts = shuffle(rng, firsts)
      const a = firsts[n % firsts.length] ?? randInt(rng, 1, step.number - 1)
      const b = step.number - a
      labels[region] = `${a}+${b}`
      spoken[region] = `${NUMBER_WORDS[a]} plus ${NUMBER_WORDS[b]} makes ${NUMBER_WORDS[step.number]}`
    })
  })
  return { page, sums, steps, labels, spoken, stepOf }
}

/** What to do for a step, as an instruction. */
export function stepSay(task: PaintTask, index: number): string {
  const step = task.steps[index]
  const word = NUMBER_WORDS[step.number]
  return task.sums
    ? `Find the sums that make ${word}. Tap them to paint them ${step.colour}.`
    : `Find the number ${word}. Tap every ${word} to paint it ${step.colour}.`
}

/** The same, as a few words for the bubble at the top. */
export function stepText(task: PaintTask, index: number): string {
  const step = task.steps[index]
  return task.sums ? `Sums that make ${step.number} are ${step.colour}` : `Number ${step.number} is ${step.colour}`
}

/** Said after tapping a part that belongs to another number. */
export function wrongSay(task: PaintTask, region: number, index: number): string {
  const want = NUMBER_WORDS[task.steps[index].number]
  return task.sums
    ? `${capital(task.spoken[region])}. Look for sums that make ${want}.`
    : `That is the number ${task.spoken[region]}. Look for the number ${want}.`
}

function capital(text: string): string {
  return text.charAt(0).toUpperCase() + text.slice(1)
}
