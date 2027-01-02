/** Who goes to school with a lunch box, what they have on, and the colour of their box. */
import type { CSSProperties } from 'react'
import type { Outfit, Who } from '../../books/people'
import type { FoodId, WishId } from '../../data/lunch'

export type Kid = { who: Who; wears: Outfit; box: string; deep: string }
export const KIDS: readonly Kid[] = [
  { who: 'bear', wears: 'overalls-blue', box: '#4f9be8', deep: '#3878bd' },
  { who: 'rabbit', wears: 'dress-pink', box: '#f48cb6', deep: '#d1638f' },
  { who: 'frog', wears: 'dress-purple', box: '#a985e0', deep: '#8462bd' },
  { who: 'monkey', wears: 'overalls-red', box: '#f3a63a', deep: '#cf821a' },
  { who: 'panda', wears: 'shirt-green', box: '#4fb79f', deep: '#35907b' },
]
export const colours = ({ box, deep }: Kid): CSSProperties =>
  ({ ['--box' as string]: box, ['--deep' as string]: deep }) as CSSProperties

/** What is crossed out in the bubble. */
export const CROSSED: Record<WishId, readonly FoodId[]> = {
  nuts: ['nuts'],
  egg: ['egg'],
  milk: ['cheese'],
  fish: ['fish', 'shrimp'],
  meat: ['drumstick', 'fish'],
  wheat: ['bread', 'noodles'],
}
/** So long it takes until the food is in the box. */
export const FLY_MS = 380

/** From one thing to the middle of another, in pixels. */
export function wayTo(from: Element | null | undefined, to: Element | null | undefined): { x: number; y: number } {
  const [a, b] = [from?.getBoundingClientRect(), to?.getBoundingClientRect()]
  return a && b
    ? { x: b.left + b.width / 2 - a.left - a.width / 2, y: b.top + b.height / 2 - a.top - a.height / 2 }
    : { x: 0, y: 0 }
}
