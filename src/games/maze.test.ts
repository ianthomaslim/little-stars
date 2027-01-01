import { describe, expect, it } from 'vitest'
import { cvcPicture } from '../data/cvc'
import { emojiUrl } from '../data/emoji'
import { GAMES } from '../data/games'
import { FUNNY, WORLDS } from '../data/mazePlaces'
import { seededRng } from '../lib/random'
import { heroesOf, layMaze, LEVELS, makeMazeRound, nextPlace, turnMaze, WORDS, type Laid, type MazeTask } from './maze'
import { bridgesOf, cellSize, deadEnds, isFork, middleOf, placesOf, shapeFor, stepsFrom, wayTo } from './mazeGrid'

const levels = Array.from({ length: LEVELS }, (_, i) => i + 1)
const seeds = (count: number) => Array.from({ length: count }, (_, i) => i + 1)
/** The room for the maze on a small phone, a phone upright and on its side, and two tablets. */
const ROOMS = {
  small: [320, 448],
  phone: [390, 720],
  side: [844, 318],
  tablet: [768, 890],
  wide: [1280, 710],
} as const
type Room = keyof typeof ROOMS
const rooms = Object.keys(ROOMS) as Room[]
const lay = (task: MazeTask, room: Room) => layMaze(task, ROOMS[room][0], ROOMS[room][1])

const solution = ({ maze, start, goal }: Laid) => wayTo(maze, start, goal)

describe('the mazes', () => {
  it.each(levels)('level %i: there is exactly one way to everything, on every screen', (level) => {
    for (const seed of seeds(12)) {
      for (const task of makeMazeRound(level, seededRng(seed))) {
        for (const room of rooms) {
          const laid = lay(task, room)
          const places = placesOf(laid.maze)
          // A path with so many places and one fewer openings between them has no loop, if all of it hangs together.
          const openings = laid.maze.open.reduce((sum, to) => sum + to.length, 0) / 2
          expect(openings).toBe(places.length - 1)
          const steps = stepsFrom(laid.maze, laid.start)
          expect(places.every((place) => steps[place] >= 0)).toBe(true)
          expect(laid.start).not.toBe(laid.goal)
          expect(solution(laid).length).toBeGreaterThanOrEqual(5)
          // Everything lies somewhere of its own.
          const taken = [laid.start, laid.goal, ...laid.things.map((t) => t.place), ...laid.funny.map((f) => f.place)]
          expect(new Set(taken).size).toBe(taken.length)
          expect(taken.every((place) => places.includes(place))).toBe(true)
          expect(laid.things.filter((thing) => thing.turn !== null)).toHaveLength(task.items.length)
        }
      }
    }
  })

  it('can be turned on their side, and back again', () => {
    for (const level of [1, 7, 9]) {
      const [task] = makeMazeRound(level, seededRng(5))
      const laid = lay(task, 'phone')
      const turned = turnMaze(laid)
      expect(turned.maze.cols).toBe(laid.maze.rows)
      expect(solution(turned)).toHaveLength(solution(laid).length)
      for (const place of placesOf(turned.maze)) {
        const at = middleOf(turned.maze, place)
        for (const next of turned.maze.open[place]) {
          const to = middleOf(turned.maze, next)
          expect(Math.abs(at.x - to.x) + Math.abs(at.y - to.y)).toBe(1)
        }
      }
      expect(turnMaze(turned)).toEqual(laid)
    }
  })

  it('are the same again on the same screen', () => {
    const [task] = makeMazeRound(5, seededRng(4))
    expect(lay(task, 'phone')).toEqual(lay(task, 'phone'))
  })

  it.each(levels)('level %i: no path is too narrow for a finger on a small phone', (level) => {
    for (const task of makeMazeRound(level, seededRng(level))) {
      for (const room of rooms) {
        const [width, height] = ROOMS[room]
        const { cols, rows } = shapeFor(task.cells, width, height)
        expect(cellSize(cols, rows, width, height)).toBeGreaterThanOrEqual(49)
        expect(cols * rows).toBeGreaterThanOrEqual(Math.floor(task.cells * 0.72))
      }
    }
  })

  it('wind without a fork at first', () => {
    for (const seed of seeds(20)) {
      for (const task of makeMazeRound(1, seededRng(seed))) {
        const laid = lay(task, 'phone')
        expect(placesOf(laid.maze).some((place) => isFork(laid.maze, place))).toBe(false)
        expect(solution(laid).length).toBeGreaterThanOrEqual(7)
      }
    }
  })

  it('get longer, with more places where she has to choose', () => {
    const average = (level: number) => {
      const all = seeds(15).flatMap((seed) => makeMazeRound(level, seededRng(seed)).map((task) => lay(task, 'tablet')))
      const mean = (of: (laid: Laid) => number) => all.reduce((sum, laid) => sum + of(laid), 0) / all.length
      return {
        long: mean((laid) => solution(laid).length),
        forks: mean((laid) => solution(laid).filter((place) => isFork(laid.maze, place)).length),
        ends: mean((laid) => deadEnds(laid.maze).length),
      }
    }
    const [two, three, five, nine] = [2, 3, 5, 9].map(average)
    for (const [a, b] of [
      [two, three],
      [three, five],
      [five, nine],
    ]) {
      expect(b.long).toBeGreaterThan(a.long)
      expect(b.forks).toBeGreaterThan(a.forks)
      expect(b.ends).toBeGreaterThan(a.ends)
    }
    expect(two.forks).toBeGreaterThanOrEqual(1)
    expect(two.forks).toBeLessThan(2.2)
  })

  it('have a bridge on the way at level 9', () => {
    let used = 0
    let all = 0
    for (const seed of seeds(12)) {
      for (const task of makeMazeRound(9, seededRng(seed))) {
        for (const room of ['small', 'phone', 'wide'] as const) {
          const laid = lay(task, room)
          expect(bridgesOf(laid.maze)).toHaveLength(1)
          all++
          const [under] = bridgesOf(laid.maze)
          const way = solution(laid)
          if (way.includes(under) || way.includes(under % (laid.maze.cols * laid.maze.rows))) used++
        }
      }
    }
    expect(used / all).toBeGreaterThan(0.9)
  })

  it('never bring her past a letter or a number before its turn, when she goes the right way', () => {
    for (const level of [6, 7]) {
      for (const seed of seeds(25)) {
        for (const task of makeMazeRound(level, seededRng(seed))) {
          const laid = lay(task, seed % 2 ? 'phone' : 'wide')
          let at = laid.start
          const order = laid.things.filter((t) => t.turn !== null).sort((a, b) => a.turn! - b.turn!)
          order.forEach((thing, i) => {
            const way = wayTo(laid.maze, at, thing.place)
            for (const later of order.slice(i + 1)) expect(way).not.toContain(later.place)
            at = thing.place
          })
        }
      }
    }
  })

  it('lead from one thing to the next, and to the goal at last', () => {
    for (const level of [4, 7, 8]) {
      const [task] = makeMazeRound(level, seededRng(8))
      const laid = lay(task, 'phone')
      const taken = laid.things.map(() => false)
      let at = laid.start
      for (let i = 0; i < task.items.length; i++) {
        at = nextPlace(laid, task.inOrder, taken, at)
        const found = laid.things.findIndex((thing) => thing.place === at)
        expect(taken[found]).toBe(false)
        if (task.inOrder) expect(laid.things[found].turn).toBe(i)
        taken[found] = true
      }
      expect(nextPlace(laid, task.inOrder, taken, at)).toBe(laid.goal)
    }
  })

  it('almost always have something funny at the end of a wrong way', () => {
    let funny = 0
    let all = 0
    for (const seed of seeds(20)) {
      for (const task of makeMazeRound(5, seededRng(seed))) {
        funny += lay(task, 'phone').funny.length
        all++
      }
    }
    expect(funny / all).toBeGreaterThan(2.5)
  })
})

describe('the round', () => {
  it.each(levels)('level %i: different places, and words for everything', (level) => {
    for (const seed of seeds(40)) {
      const round = makeMazeRound(level, seededRng(seed))
      expect(round.length).toBe(level >= 9 ? 4 : 5)
      expect(new Set(round.map((task) => task.world)).size).toBe(round.length)
      for (const task of round) {
        for (const words of [task.say, task.done, task.text]) {
          expect(words).not.toMatch(/undefined|null| {2}/)
          expect(words.length).toBeGreaterThan(3)
        }
        for (const sentence of `${task.say} ${task.done}`.match(/[^.!?]+[.!?]/g)!) {
          expect(sentence.trim().split(' ').length, sentence).toBeLessThanOrEqual(12)
        }
      }
      expect(heroesOf(round).length).toBeGreaterThanOrEqual(4)
    }
  })

  it('makes words of three different letters that have a picture, and adds letters that do not belong', () => {
    for (const word of WORDS) expect(cvcPicture(word)).toBeTruthy()
    for (const seed of seeds(60)) {
      const round = makeMazeRound(6, seededRng(seed))
      expect(new Set(round.map((task) => task.word)).size).toBe(5)
      for (const task of round) {
        expect(task.items.join('')).toBe(task.word)
        expect(task.strays.some((letter) => task.items.includes(letter))).toBe(false)
        // The k of kit would be heard as the c of cat.
        expect(task.strays).not.toContain('k')
      }
    }
  })

  it('has a level in the list for every level here', () => {
    expect(GAMES.maze.levels).toHaveLength(LEVELS)
  })
})

describe('the places', () => {
  it('have pictures for everything in them', () => {
    for (const world of Object.values(WORLDS)) {
      for (const id of [world.goal, world.cheer, world.pick, ...world.around, ...world.funny]) {
        expect(emojiUrl(id), id).toBeTruthy()
      }
      expect(new Set(world.funny).size).toBe(world.funny.length)
    }
    for (const { say } of Object.values(FUNNY)) expect(say).toMatch(/^[A-Z].*[.!?]$/)
  })
})
