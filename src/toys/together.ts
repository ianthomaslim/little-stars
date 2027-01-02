/**
 * Playing together: who sits at a board. She plays with somebody at home, who takes the tablet in turns with her, or
 * with Twinkle, who likes a good game and does not mind losing it.
 */
import type { EmojiId } from '../data/emoji'

/** The pieces there are to choose from. Each has a colour of its own. */
export const PIECES = ['rabbit', 'cat', 'panda', 'unicorn', 'frog', 'penguin'] as const satisfies readonly EmojiId[]
export type Piece = (typeof PIECES)[number]
export type Seat = Piece | 'twinkle'

export const SEAT_COLOURS: Record<Seat, [plain: string, deep: string]> = {
  rabbit: ['#f78fb8', '#cf5f8d'],
  cat: ['#ffa94d', '#d67c1c'],
  panda: ['#8f9bb8', '#5f6b8a'],
  unicorn: ['#b78cf2', '#875bc9'],
  frog: ['#6fcf6a', '#3f9a48'],
  penguin: ['#5fb4f2', '#2f83c4'],
  twinkle: ['#ffd449', '#d9a21a'],
}

/** With Twinkle, with one more at home, or with two. */
export const PARTIES = ['twinkle', 'two', 'three'] as const
export type Party = (typeof PARTIES)[number]

/** Who sits at the board: her piece first, and for the others the next ones in the row. */
export function seatsFor(party: Party, mine: Piece): Seat[] {
  if (party === 'twinkle') return [mine, 'twinkle']
  const at = PIECES.indexOf(mine)
  return Array.from({ length: party === 'two' ? 2 : 3 }, (_, i) => PIECES[(at + i) % PIECES.length])
}

/** What was kept of it: which piece she likes, and how large a board. */
export type Table = { mine: Piece; big: boolean }
export function tableOf(kept: unknown): Table {
  const { mine, big } = (kept && typeof kept === 'object' ? kept : {}) as Partial<Table>
  return { mine: PIECES.includes(mine as Piece) ? (mine as Piece) : 'rabbit', big: big === true }
}
