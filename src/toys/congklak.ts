/**
 * Congklak, as it is played on Java: shells are dropped one by one into the holes, round the board towards one's own
 * big hole and on along the other side, past the other one's big hole.
 *
 * The holes are counted in the order in which shells fall: 0 to n-1 are the small ones of the first player, n is
 * their big one, n+1 to 2n are the small ones of the second, and 2n+1 is theirs.
 */
export type Side = 0 | 1
export type Holes = readonly number[]
export type Size = { holes: number; shells: number }
export const LITTLE: Size = { holes: 5, shells: 4 }
export const WHOLE: Size = { holes: 7, shells: 7 }

export const freshBoard = ({ holes, shells }: Size): Holes =>
  Array.from({ length: holes * 2 + 2 }, (_, i) => (i % (holes + 1) === holes ? 0 : shells))

const small = (board: Holes) => board.length / 2 - 1
export const homeOf = (board: Holes, side: Side): number => (side ? board.length - 1 : small(board))
export const isHome = (board: Holes, at: number): boolean => at === homeOf(board, 0) || at === homeOf(board, 1)
/** Whose small hole this is. */
export const sideOf = (board: Holes, at: number): Side => (at <= small(board) ? 0 : 1)
/** The hole across the board. */
export const acrossFrom = (board: Holes, at: number): number => board.length - 2 - at
export const choicesOf = (board: Holes, side: Side): number[] =>
  board.flatMap((n, at) => (n > 0 && !isHome(board, at) && sideOf(board, at) === side ? [at] : []))

/** What happens, one after the other, each with the board as it is then. */
export type Step = {
  kind: 'take' | 'drop' | 'catch'
  at: number
  /** How many are in the hand afterwards. */
  hand: number
  board: Holes
}
/** How a turn ends: in the big hole one goes again, and in an empty hole it is over. */
export type Ending = 'again' | 'over' | 'caught'
export type Turn = { steps: Step[]; board: Holes; ending: Ending }

export function playFrom(before: Holes, side: Side, from: number): Turn {
  const board = [...before]
  const steps: Step[] = []
  const note = (kind: Step['kind'], at: number, hand: number) => steps.push({ kind, at, hand, board: [...board] })
  const skip = homeOf(board, side ? 0 : 1)
  const home = homeOf(board, side)
  let at = from
  let hand = board[at]
  board[at] = 0
  note('take', at, hand)
  for (;;) {
    while (hand > 0) {
      at = (at + 1) % board.length
      if (at === skip) continue
      board[at]++
      hand--
      note('drop', at, hand)
    }
    if (at === home) return { steps, board, ending: 'again' }
    if (board[at] > 1) {
      // Others were in it already: they are taken up, and it goes on.
      hand = board[at]
      board[at] = 0
      note('take', at, hand)
      continue
    }
    const across = acrossFrom(board, at)
    if (sideOf(board, at) !== side || board[across] === 0) return { steps, board, ending: 'over' }
    // The last one fell into an empty hole on one's own side: what lies across from it is caught.
    board[home] += board[across] + 1
    board[across] = 0
    board[at] = 0
    note('catch', at, 0)
    return { steps, board, ending: 'caught' }
  }
}

/** Nobody can go on: what is left belongs to the one on whose side it lies. */
export function gathered(before: Holes): Holes {
  const board = [...before]
  for (const side of [0, 1] as const)
    for (const at of choicesOf(before, side)) {
      board[homeOf(board, side)] += board[at]
      board[at] = 0
    }
  return board
}

/** How often Twinkle looks which hole is the best one. */
export const THINKS = 0.5
export function twinkleFrom(board: Holes, side: Side, rng: () => number): number {
  const all = choicesOf(board, side)
  const gain = (at: number) => {
    const turn = playFrom(board, side, at)
    return turn.board[homeOf(board, side)] + (turn.ending === 'again' ? 2 : 0)
  }
  if (rng() < THINKS) return all.reduce((best, at) => (gain(at) > gain(best) ? at : best), all[0])
  return all[Math.floor(rng() * all.length)]
}
