/** Amounts as beads, one for every thousand, and what a piece of money is called. */
import { MONEY, written, type Money } from '../../data/warung'

/** Full: it is there. Hole: it is missing. Over: it is too much. Price: what the thing itself costs. */
export type Bead = 'full' | 'hole' | 'over' | 'price'
export type Run = { as: Bead; amount: number }

/** What is there against what is wanted. */
export function against(sum: number, due: number): Run[] {
  const runs: Run[] = [
    { as: 'full', amount: Math.min(sum, due) },
    { as: 'hole', amount: Math.max(0, due - sum) },
    { as: 'over', amount: Math.max(0, sum - due) },
  ]
  return runs.filter(({ amount }) => amount > 0)
}

/** For a screen reader: "a note of 2.000". */
export const moneyName = (money: Money): string => `${money[0] === 'c' ? 'Coin' : 'Note'} ${written(MONEY[money])}`
