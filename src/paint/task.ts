/**
 * Paint by numbers: which number stands for which colour, and what is written
 * on each part of the picture. Plain functions, so they can be tested.
 */
import { NUMBER_WORDS } from '../data/letters'
import type { ColorId } from '../data/shapes'
import { sample, shuffle, type Rng } from '../lib/random'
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
  /** The first picture of each sort is begun together. */
  guide: string
  /** In the order they are painted: smallest number first. */
  steps: PaintStep[]
  /** What is written on each part. */
  labels: string[]
  /** How big a long sum is written, in page units. */
  longSize?: number
  /** How each part is read aloud: "three", or "two plus one makes three". */
  spoken: string[]
  /** Which step each part belongs to. */
  stepOf: number[]
}

export const PAINT_LEVELS = 6

/** Pictures with a part so narrow that no sum can be read on it. */
const NARROW = ['hero', 'princess']
/** Pictures where every part is wide enough for a long sum (20+3), and how big it can be written on them. */
const ROOMY: Record<string, number> = {
  fish: 4.7,
  butterfly: 5.5,
  flower: 5.1,
  balloons: 6.4,
  rocket: 5.1,
  house: 4.9,
  boat: 6.3,
  train: 5.1,
  caterpillar: 5.6,
}

/** Level 1 keeps to three colours; level 2 has four or five; the levels with sums use every picture they fit on. */
export function pagesFor(level: number): Page[] {
  if (level <= 1) return PAGES.filter((p) => p.slots.length <= 3)
  if (level === 2) return PAGES.filter((p) => p.slots.length >= 4)
  if (level <= 5) return PAGES.filter((p) => !NARROW.includes(p.id))
  return PAGES.filter((p) => p.id in ROOMY)
}

/** A sum on a part of the picture, and how it is read aloud up to "makes". */
type Sum = { label: string; say: string }

const word = (n: number): string => (n <= 10 ? NUMBER_WORDS[n] : String(n))
const range = (from: number, to: number): number[] => Array.from({ length: to - from + 1 }, (_, i) => from + i)

const adding = (a: number, b: number): Sum => ({ label: `${a}+${b}`, say: `${word(a)} plus ${word(b)}` })
const taking = (a: number, b: number): Sum => ({ label: `${a}−${b}`, say: `${word(a)} take away ${word(b)}` })

/** On the levels with sums: what they may make, and every sum that makes it. */
type SumLevel = { guide: string; makes: number[]; sums: (answer: number) => Sum[] }

const addingUp = (answer: number) => range(1, answer - 1).map((a) => adding(a, answer - a))

const SUM_LEVELS: Record<number, SumLevel> = {
  3: { guide: 'paint-numbers', makes: [2, 3, 4, 5, 6], sums: addingUp },
  4: { guide: 'paint-sums', makes: [5, 6, 7, 8, 9, 10], sums: addingUp },
  5: {
    guide: 'paint-take',
    makes: [1, 2, 3, 4, 5, 6],
    // From 9 down: 10 is too wide for the small parts of a picture.
    sums: (answer) => range(answer + 1, 9).map((a) => taking(a, a - answer)),
  },
  // Numbers that look alike: 23 is not 32, and 13 is neither 31 nor 14.
  6: {
    guide: 'paint-tens',
    makes: [12, 13, 14, 21, 23, 24, 31, 32, 34, 41, 42, 43],
    sums: (answer) => {
      const ones = answer % 10
      return [adding(answer - ones, ones), adding(ones, answer - ones)]
    },
  },
}

export function makeTask(page: Page, level: number, rng: Rng): PaintTask {
  const count = page.slots.length
  const sums = level >= 3 ? SUM_LEVELS[Math.min(level, PAINT_LEVELS)] : null
  // Which number goes with which colour changes every time, so it has to be read, not remembered.
  const numbers = sums
    ? sample(rng, sums.makes, count)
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
    let written = sums ? shuffle(rng, sums.sums(step.number)) : []
    step.regions.forEach((region, n) => {
      stepOf[region] = index
      if (!sums) {
        labels[region] = String(step.number)
        spoken[region] = NUMBER_WORDS[step.number]
        return
      }
      if (n > 0 && n % written.length === 0) written = shuffle(rng, written)
      const { label, say } = written[n % written.length]
      labels[region] = label
      spoken[region] = `${say} makes ${word(step.number)}`
    })
  })
  return {
    page,
    sums: sums !== null,
    guide: sums?.guide ?? 'paint-numbers',
    steps,
    labels,
    longSize: ROOMY[page.id],
    spoken,
    stepOf,
  }
}

/** What to do for a step, as an instruction. */
export function stepSay(task: PaintTask, index: number): string {
  const step = task.steps[index]
  const number = word(step.number)
  return task.sums
    ? `Find the sums that make ${number}. Tap them to paint them ${step.colour}.`
    : `Find the number ${number}. Tap every ${number} to paint it ${step.colour}.`
}

/** The same, as a few words for the bubble at the top. */
export function stepText(task: PaintTask, index: number): string {
  const step = task.steps[index]
  return task.sums ? `Sums that make ${step.number} are ${step.colour}` : `Number ${step.number} is ${step.colour}`
}

/** Said as the hand points at the first part of a new sort: how it is worked out. */
export function togetherSay(task: PaintTask, region: number): string {
  return `${capital(task.spoken[region])}. Tap it to paint it ${task.steps[task.stepOf[region]].colour}.`
}

/** Said after tapping a part that belongs to another number. */
export function wrongSay(task: PaintTask, region: number, index: number): string {
  const want = word(task.steps[index].number)
  return task.sums
    ? `${capital(task.spoken[region])}. Look for sums that make ${want}.`
    : `That is the number ${task.spoken[region]}. Look for the number ${want}.`
}

function capital(text: string): string {
  return text.charAt(0).toUpperCase() + text.slice(1)
}
