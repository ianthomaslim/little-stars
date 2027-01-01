import { describe, expect, it } from 'vitest'
import { seededRng } from '../lib/random'
import {
  cardSay,
  checkPizza,
  LEVELS,
  makePizzaRound,
  nextStep,
  PIZZA_SAYS,
  TELLS,
  type PizzaTask,
  type Plate,
  type Topping,
} from './pizza'
import { fairCuts, pieceSpot, piecesOf, unfairCuts } from './pizzacuts'

const levels = Array.from({ length: LEVELS }, (_, i) => i + 1)
const rounds = (level: number) => Array.from({ length: 50 }, (_, seed) => makePizzaRound(level, seededRng(seed + 1)))
const tasks = (level: number) => rounds(level).flat()
const bare = (task: PizzaTask): Plate => Array.from({ length: task.slices }, () => null)

describe('cutting a pizza', () => {
  it('makes pieces of the same size, whichever way it is cut', () => {
    for (const pieces of [2, 4] as const)
      for (const turn of [0, 20, 45, 70, 90, 135]) {
        const shares = piecesOf(fairCuts(pieces, turn)).map(({ share }) => share)
        expect(shares).toHaveLength(pieces)
        for (const share of shares) expect(share).toBeCloseTo(1 / pieces, 1.9)
      }
  })

  it('and pieces that are clearly not the same', () => {
    for (const pieces of [2, 4] as const)
      for (const way of [0, 1, 2] as const)
        for (const turn of [0, 45, 90, 120]) {
          const shares = piecesOf(unfairCuts(pieces, turn, way)).map(({ share }) => share)
          expect(shares).toHaveLength(pieces)
          expect(shares.reduce((sum, share) => sum + share, 0)).toBeCloseTo(1, 1)
          expect(Math.max(...shares) / Math.min(...shares)).toBeGreaterThan(1.4)
        }
  })

  it('has the middle of each piece on the pizza', () => {
    for (const at of [0, 1, 2, 3]) {
      const { left, top } = pieceSpot(fairCuts(4, 0), at)
      for (const place of [left, top]) {
        expect(parseFloat(place)).toBeGreaterThan(15)
        expect(parseFloat(place)).toBeLessThan(85)
      }
    }
  })
})

describe('pizza chef', () => {
  it.each(levels)('level %i has five guests with something to do', (level) => {
    for (const round of rounds(level)) {
      expect(round).toHaveLength(5)
      expect(new Set(round.map(({ guest }) => guest)).size).toBe(5)
      for (const task of round) {
        expect(task.say).not.toMatch(/undefined/)
        expect(task.right).not.toMatch(/undefined/)
        expect(task.text.length).toBeGreaterThan(4)
      }
    }
  })

  it('has one fair pizza among three', () => {
    for (const level of [1, 2])
      for (const { pizzas, answer, slices } of tasks(level)) {
        expect(pizzas).toHaveLength(3)
        pizzas.forEach((cuts, i) => {
          const shares = piecesOf(cuts).map(({ share }) => share)
          expect(shares).toHaveLength(slices)
          expect(Math.max(...shares) - Math.min(...shares) < 0.04).toBe(i === answer)
        })
      }
  })

  it('can be made by doing what the hand shows, and it is right only then', () => {
    for (const level of [3, 4, 5, 7, 8, 9])
      for (const task of tasks(level)) {
        expect(task.wishes.reduce((sum, { quarters }) => sum + quarters, 0)).toBeLessThanOrEqual(4)
        let plate = bare(task)
        let holding: Topping | null = null
        let steps = 0
        for (let step = nextStep(task, plate, holding); step !== 'give'; step = nextStep(task, plate, holding)) {
          expect(++steps).toBeLessThan(12)
          expect(checkPizza(task, plate)).not.toBeNull()
          if ('take' in step) holding = step.take
          else {
            const { tap } = step
            plate = plate.map((one, i) => (i === tap ? (one ? null : holding) : one))
          }
        }
        expect(checkPizza(task, plate)).toBeNull()
      }
  })

  it('gets there from any muddle as well', () => {
    const rng = seededRng(4)
    for (const level of [5, 8, 9])
      for (const task of tasks(level)) {
        let plate: Plate = bare(task).map(() => [null, ...task.tray][Math.floor(rng() * (task.tray.length + 1))])
        let holding: Topping | null = null
        let steps = 0
        for (let step = nextStep(task, plate, holding); step !== 'give'; step = nextStep(task, plate, holding)) {
          expect(++steps).toBeLessThan(16)
          if ('take' in step) holding = step.take
          else {
            const { tap } = step
            plate = plate.map((one, i) => (i === tap ? (one ? null : holding) : one))
          }
        }
        expect(checkPizza(task, plate)).toBeNull()
      }
  })

  it('says what is wrong, in words that are on the list', () => {
    const rng = seededRng(9)
    for (const level of [3, 4, 5, 7, 8, 9])
      for (const task of tasks(level)) {
        expect(checkPizza(task, bare(task))).toBe(TELLS.nothing)
        for (let i = 0; i < 6; i++) {
          const wrong = checkPizza(
            task,
            bare(task).map(() => [null, ...task.tray][Math.floor(rng() * (task.tray.length + 1))]),
          )
          if (wrong) expect(PIZZA_SAYS).toContain(wrong)
        }
      }
  })

  it('does not say what has to be read', () => {
    for (const level of [7, 9]) for (const { say } of tasks(level)) expect(say).not.toMatch(/quarter|half|corn|tomato/)
  })

  it('has cards with one right answer', () => {
    for (const level of [6, 10])
      for (const task of tasks(level)) {
        expect(new Set(task.cards).size).toBe(3)
        if (level === 10) expect(Number(task.cards[task.answer]) * task.slices).toBe(task.many)
        for (const at of [0, 1, 2]) if (at !== task.answer) expect(cardSay(task, at)).not.toMatch(/undefined|NaN/)
      }
  })
})
