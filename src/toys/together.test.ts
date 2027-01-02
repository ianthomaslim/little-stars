import { describe, expect, it } from 'vitest'
import { seededRng } from '../lib/random'
import {
  acrossFrom,
  choicesOf,
  freshBoard,
  gathered,
  homeOf,
  LITTLE,
  playFrom,
  twinkleFrom,
  WHOLE,
  type Holes,
  type Side,
} from './congklak'
import { emptyGrid, FOUR, landing, places, put, rowIn, THREE, twinkleAt, type Cells } from './rows'
import { hopsFrom, LARGE, lastOf, placeOf, rideAt, rollOf, SMALL } from './snakes'
import { PIECES, seatsFor, tableOf } from './together'

describe('who sits at the board', () => {
  it('is she with Twinkle, or as many as there are at home, each with another piece', () => {
    expect(seatsFor('twinkle', 'frog')).toEqual(['frog', 'twinkle'])
    for (const mine of PIECES) {
      for (const party of ['two', 'three'] as const) {
        const seats = seatsFor(party, mine)
        expect(seats[0]).toBe(mine)
        expect(new Set(seats).size).toBe(party === 'two' ? 2 : 3)
      }
    }
  })
  it('makes sense whatever was in the storage', () => {
    for (const raw of [null, 7, 'x', [], { mine: 'dodo', big: 'yes' }])
      expect(tableOf(raw)).toEqual({ mine: 'rabbit', big: false })
    expect(tableOf({ mine: 'cat', big: true })).toEqual({ mine: 'cat', big: true })
  })
})

describe.each([
  ['small', SMALL, 5, 13],
  ['large', LARGE, 12, 34],
] as const)('the %s board of Snakes and Ladders', (_, board, least, most) => {
  const jumps = [...board.ladders, ...board.snakes]
  it('has every square once, each beside the one before', () => {
    const seen = new Set<string>()
    for (let n = 1; n <= lastOf(board); n++) {
      const { col, row } = placeOf(board, n)
      seen.add(`${col} ${row}`)
      if (n === 1) expect([col, row]).toEqual([0, board.rows - 1])
      else {
        const before = placeOf(board, n - 1)
        expect(Math.abs(before.col - col) + Math.abs(before.row - row)).toBe(1)
      }
    }
    expect(seen.size).toBe(lastOf(board))
  })
  it('has ladders that go up and snakes that go down, and never one after the other', () => {
    const ends = jumps.flat()
    expect(new Set(ends).size).toBe(ends.length)
    for (const [from, to] of board.ladders) expect(placeOf(board, to).row).toBeLessThan(placeOf(board, from).row)
    for (const [from, to] of board.snakes) expect(placeOf(board, to).row).toBeGreaterThan(placeOf(board, from).row)
    for (const end of ends) {
      expect(end).toBeGreaterThan(1)
      expect(end).toBeLessThan(lastOf(board))
    }
  })
  it('brings somebody home before it gets long', () => {
    const rng = seededRng(5)
    const turns = Array.from({ length: 600 }, () => {
      const at = [0, 0]
      for (let n = 1; ; n++)
        for (const who of [0, 1]) {
          const to = hopsFrom(board, at[who], rollOf(rng)).at(-1)!
          at[who] = rideAt(board, to)?.to ?? to
          if (at[who] === lastOf(board)) return n
        }
    }).sort((a, b) => a - b)
    expect(turns[300]).toBeGreaterThanOrEqual(least)
    expect(turns[300]).toBeLessThanOrEqual(most)
  })
})

describe('the rows', () => {
  const cells = (text: string): Cells => [...text.replace(/\s/g, '')].map((c) => (c === 'x' ? 0 : c === 'o' ? 1 : null))
  it('are seen along, down and across', () => {
    expect(rowIn(THREE, cells('xxx oo. ...'))).toEqual([0, 1, 2])
    expect(rowIn(THREE, cells('x.o .xo ..x'))).toEqual([0, 4, 8])
    expect(rowIn(THREE, cells('xxo .o. o.x'))?.sort()).toEqual([2, 4, 6])
    expect(rowIn(THREE, cells('xox oxo oxo'))).toBeNull()
    expect(rowIn(FOUR, cells('....... ....... ...x... ..x.... .x..... x......'))?.sort()).toEqual([17, 23, 29, 35])
    // Not round the edge.
    expect(rowIn(FOUR, cells('....... ....... ....... ....... .....xx xx.....'))).toBeNull()
  })
  it('let a piece fall to the bottom, and nowhere when the column is full', () => {
    let now = emptyGrid(FOUR)
    for (let n = 0; n < 6; n++) {
      const at = landing(FOUR, now, 3)!
      expect(at).toBe((5 - n) * 7 + 3)
      now = put(now, at, (n % 2) as 0 | 1)
    }
    expect(landing(FOUR, now, 3)).toBeNull()
    expect(places(FOUR, now)).toHaveLength(6)
    expect(landing(THREE, cells('x.. ... ...'), 0)).toBeNull()
  })
  it('are finished by Twinkle when it can, and hers are not always stopped', () => {
    expect(twinkleAt(THREE, cells('oo. xx. ...'), 1, () => 0)).toBe(2)
    expect(twinkleAt(THREE, cells('xx. o.. ...'), 1, () => 0)).toBe(2)
    expect(twinkleAt(THREE, cells('xx. o.. ...'), 1, () => 0.99)).not.toBe(2)
  })
  it('are won about as often by somebody who looks as by Twinkle, or more', () => {
    for (const grid of [THREE, FOUR]) {
      const rng = seededRng(9)
      const won = [0, 0]
      for (let game = 0; game < 200; game++) {
        let now = emptyGrid(grid)
        for (let turn = 0; places(grid, now).length > 0; turn++) {
          const who = ((turn + game) % 2) as 0 | 1
          // She always stops a row, and plays like Twinkle otherwise.
          const look = who === 0 ? () => rng() * 0.59 : rng
          now = put(now, twinkleAt(grid, now, who, look), who)
          if (rowIn(grid, now)) {
            won[who]++
            break
          }
        }
      }
      expect(won[0]).toBeGreaterThan(won[1])
      expect(won[1]).toBeGreaterThan(5)
    }
  })
})

describe('congklak', () => {
  const sum = (board: Holes) => board.reduce((a, b) => a + b, 0)
  it('begins with as many shells in every small hole', () => {
    expect(freshBoard(LITTLE)).toEqual([4, 4, 4, 4, 4, 0, 4, 4, 4, 4, 4, 0])
    expect(sum(freshBoard(WHOLE))).toBe(98)
  })
  it('goes round past the big hole of the other one', () => {
    const turn = playFrom([0, 0, 0, 0, 7, 0, 1, 1, 1, 1, 1, 0], 0, 4)
    expect(turn.steps.map(({ at }) => at)).not.toContain(11)
    expect(sum(turn.board)).toBe(12)
  })
  it('lets her go again from her big hole, goes on from a full one, and catches from an empty one', () => {
    expect(playFrom([0, 0, 0, 2, 1, 0, 1, 0, 0, 0, 0, 0], 0, 4)).toMatchObject({ ending: 'again' })
    const on = playFrom([1, 2, 0, 0, 0, 0, 0, 3, 0, 0, 0, 0], 0, 0)
    expect(on.steps.filter(({ kind }) => kind === 'take').map(({ at }) => at)).toEqual([0, 1])
    // 0 to 1 (now 3 in hand), 2, 3, 4: empty, and nothing lies across from it
    expect(on.ending).toBe('over')
    const caught = playFrom([1, 0, 0, 0, 0, 0, 0, 0, 0, 5, 0, 0], 0, 0)
    expect(acrossFrom(freshBoard(LITTLE), 1)).toBe(9)
    expect(caught).toMatchObject({ ending: 'caught' })
    expect(caught.board[homeOf(caught.board, 0)]).toBe(6)
  })
  it('never loses a shell, always comes to an end, and is not too long', () => {
    for (const size of [LITTLE, WHOLE]) {
      const rng = seededRng(3)
      const all = sum(freshBoard(size))
      const moves: number[] = []
      for (let game = 0; game < 60; game++) {
        let board = freshBoard(size)
        let side: Side = 0
        let n = 0
        for (; choicesOf(board, side).length > 0 && n < 400; n++) {
          const turn = playFrom(board, side, twinkleFrom(board, side, rng))
          expect(sum(turn.board)).toBe(all)
          expect(turn.steps.length).toBeLessThan(600)
          board = turn.board
          if (turn.ending !== 'again') side = side ? 0 : 1
        }
        expect(n).toBeLessThan(400)
        const end = gathered(board)
        expect(end[homeOf(end, 0)] + end[homeOf(end, 1)]).toBe(all)
        moves.push(n)
      }
      moves.sort((a, b) => a - b)
      expect(moves[30]).toBeLessThan(45)
    }
  })
})
