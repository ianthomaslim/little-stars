/** Two-digit numbers as sticks of ten and single cubes: what is drawn, in the order it is counted. */

export type Block = {
  /** A stick of ten, or one cube. */
  worth: 10 | 1
  /** Put with the others by the sum: drawn in the second colour. */
  added: boolean
  /** Taken away: crossed out, and not counted. */
  gone: boolean
}

/**
 * The blocks for a number and what is added to it (`change` above zero) or
 * taken away (below zero). When there are not enough cubes to take away
 * from, one stick is drawn as ten cubes.
 */
export function blocksOf(n: number, change = 0): Block[] {
  const lessOnes = change < 0 ? -change % 10 : 0
  const lessTens = change < 0 ? Math.floor(-change / 10) : 0
  const split = lessOnes > n % 10 ? 1 : 0
  const tens = Math.floor(n / 10) - split
  const ones = (n % 10) + split * 10
  const row = (worth: 10 | 1, count: number, gone: number, more: number): Block[] => [
    ...Array.from({ length: count }, (_, i) => ({ worth, added: false, gone: i >= count - gone })),
    ...Array.from({ length: more }, () => ({ worth, added: true, gone: false })),
  ]
  return [
    ...row(10, tens, lessTens, change > 0 ? Math.floor(change / 10) : 0),
    ...row(1, ones, lessOnes, change > 0 ? change % 10 : 0),
  ]
}

/** The places of the blocks that match, for the coach to count. */
export function blockPlaces(blocks: readonly Block[], which: (block: Block) => boolean): number[] {
  return blocks.flatMap((block, i) => (which(block) ? [i] : []))
}

/** "3 tens and 4 ones", "3 tens", "2 tens and 1 one". */
export function tensAndOnes(n: number): string {
  const tens = Math.floor(n / 10)
  const ones = n % 10
  return `${tens} ${tens === 1 ? 'ten' : 'tens'}${ones > 0 ? ` and ${ones} ${ones === 1 ? 'one' : 'ones'}` : ''}`
}
