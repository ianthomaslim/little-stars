/**
 * The Little Kitchen: what can be made in it, and out of what. A dish is its base (the tiers of a cake, the scoops of
 * an ice cream, the sauce of a pizza) and everything she puts on it. Places are in hundredths of the picture.
 */
import type { EmojiId } from '../data/emoji'

export const DISHES = ['cake', 'pizza', 'icecream'] as const
export type Dish = (typeof DISHES)[number]

export const FLAVOURS = {
  strawberry: { name: 'strawberry', colour: '#ff9db5', deep: '#ee7a98' },
  chocolate: { name: 'chocolate', colour: '#8d5637', deep: '#6d3f26' },
  vanilla: { name: 'vanilla', colour: '#fff0cd', deep: '#eed79f' },
  pandan: { name: 'pandan', colour: '#93d487', deep: '#6eb963' },
  blueberry: { name: 'blueberry', colour: '#8fa9f3', deep: '#6b87dc' },
  lemon: { name: 'lemon', colour: '#ffe469', deep: '#eec638' },
  orange: { name: 'orange', colour: '#ffb760', deep: '#ee9836' },
  grape: { name: 'grape', colour: '#c99fea', deep: '#ab7bd3' },
} as const
export type Flavour = keyof typeof FLAVOURS

export const SAUCES = {
  tomato: { name: 'tomato sauce', colour: '#d9452e', deep: '#b9341f' },
  cheese: { name: 'cheese', colour: '#ffd45e', deep: '#eab62f' },
  green: { name: 'green sauce', colour: '#8fb554', deep: '#71963a' },
  cream: { name: 'cream', colour: '#fff3d9', deep: '#ead6a8' },
} as const
export type Sauce = keyof typeof SAUCES

/** Drawn here, and what they are called: for a pizza things are cut up, and the pictures show them whole. */
export const DRAWN = {
  sprinkles: 'sprinkles',
  candle: 'candle',
  sausage: 'sausage',
  olive: 'olive',
  tomatoslice: 'tomato',
  champignon: 'mushroom',
  kernels: 'corn',
  pepperring: 'pepper',
  pineapplebit: 'pineapple',
  friedegg: 'egg',
  onionring: 'onion',
  basil: 'basil',
} as const
export type Drawn = keyof typeof DRAWN
export type Topping = Drawn | EmojiId

export const isDrawn = (id: Topping): id is Drawn => Object.hasOwn(DRAWN, id)

const SWEET: Topping[] = [
  ...(['strawberry', 'cherries', 'sprinkles', 'candle', 'blueberries', 'chocolate'] as const),
  ...(['star', 'banana', 'kiwi', 'heart', 'candy', 'cookie'] as const),
]
const SAVOURY: Topping[] = [
  ...(['tomatoslice', 'champignon', 'sausage', 'kernels', 'pepperring', 'pineapplebit'] as const),
  ...(['olive', 'shrimp', 'friedegg', 'broccoli', 'onionring', 'basil'] as const),
]
export const toppingsFor = (dish: Dish): Topping[] => (dish === 'pizza' ? SAVOURY : SWEET)
export const basesFor = (dish: Dish): (Flavour | Sauce)[] =>
  (dish === 'pizza' ? Object.keys(SAUCES) : Object.keys(FLAVOURS)) as (Flavour | Sauce)[]
export const baseOf = (id: string): { name: string; colour: string; deep: string } =>
  id in SAUCES ? SAUCES[id as Sauce] : FLAVOURS[id as Flavour]

/** So many tiers or scoops, and no more. */
export const MOST_PARTS: Record<Dish, number> = { cake: 3, pizza: 1, icecream: 5 }
/** More than this on it, and there is no room. */
export const MOST_TOPS = 60

export type Top = { id: Topping; x: number; y: number; turn: number; lit?: boolean }
export type Made = { dish: Dish; parts: string[]; tops: Top[] }

export const freshDish = (dish: Dish): Made => ({
  dish,
  parts: dish === 'cake' ? ['strawberry', 'vanilla'] : dish === 'pizza' ? ['tomato'] : ['vanilla'],
  tops: [],
})

// ------------------------------------------------------------- where things are

/** The tiers of a cake, from the bottom up: half the width, and the height. */
const TIERS = [
  { half: 38, high: 21 },
  { half: 27, high: 18 },
  { half: 17, high: 15 },
]
const FLOOR = 87
/** How deep a tier looks from above. */
export const DEPTH = 5

export type TierBox = { x0: number; x1: number; top: number; bottom: number }
export function tierBox(i: number): TierBox {
  const below = TIERS.slice(0, i).reduce((sum, { high }) => sum + high, 0)
  const { half, high } = TIERS[i]
  return { x0: 50 - half, x1: 50 + half, top: FLOOR - below - high, bottom: FLOOR - below }
}

export const SCOOP = 13
const SCOOP_UP = 11.5
export const scoopAt = (i: number): { x: number; y: number } => ({
  x: 50 + (i % 2 === 0 ? 0 : 1.6),
  y: 61 - i * SCOOP_UP,
})

export const PIZZA = { x: 50, y: 50, r: 45, sauce: 38 }

/** Which tier or scoop is at this place, or -1. */
export function partAt({ dish, parts }: Made, x: number, y: number): number {
  if (dish === 'pizza') return Math.hypot(x - PIZZA.x, y - PIZZA.y) <= PIZZA.r ? 0 : -1
  for (let i = parts.length - 1; i >= 0; i--) {
    if (dish === 'icecream') {
      const at = scoopAt(i)
      if (Math.hypot(x - at.x, y - at.y) <= SCOOP) return i
    } else {
      const { x0, x1, top, bottom } = tierBox(i)
      if (x >= x0 && x <= x1 && y >= top - DEPTH && y <= bottom + (i === 0 ? 2 : 0)) return i
    }
  }
  return -1
}

/** The spot on the dish nearest to where she tapped: whatever she aims at, it lands on the food. */
export function onto(made: Made, x: number, y: number): { x: number; y: number } {
  if (partAt(made, x, y) >= 0 && !(made.dish === 'pizza' && Math.hypot(x - 50, y - 50) > PIZZA.sauce)) return { x, y }
  let best = { x: 50, y: 50 }
  let near = Infinity
  const spots: [number, number][] = []
  if (made.dish === 'pizza') {
    const far = Math.hypot(x - 50, y - 50) || 1
    return { x: 50 + ((x - 50) / far) * (PIZZA.sauce - 1), y: 50 + ((y - 50) / far) * (PIZZA.sauce - 1) }
  }
  made.parts.forEach((_, i) => {
    if (made.dish === 'icecream') {
      const at = scoopAt(i)
      const far = Math.hypot(x - at.x, y - at.y) || 1
      spots.push([at.x + ((x - at.x) / far) * (SCOOP - 1), at.y + ((y - at.y) / far) * (SCOOP - 1)])
    } else {
      const { x0, x1, top, bottom } = tierBox(i)
      spots.push([Math.min(x1 - 2, Math.max(x0 + 2, x)), Math.min(bottom - 1, Math.max(top - DEPTH + 1, y))])
    }
  })
  for (const [sx, sy] of spots) {
    const far = Math.hypot(sx - x, sy - y)
    if (far < near) {
      near = far
      best = { x: sx, y: sy }
    }
  }
  return best
}

/** Where the next tier or scoop would go, or null when it is high enough. */
export function roomFor({ dish, parts }: Made): { x: number; y: number } | null {
  if (parts.length >= MOST_PARTS[dish]) return null
  if (dish === 'icecream') return scoopAt(parts.length)
  if (dish === 'pizza') return null
  const { top, bottom } = tierBox(parts.length)
  return { x: 50, y: (top + bottom) / 2 - DEPTH / 2 }
}

/** Which of the things on the dish is under her finger, the last one put on first. -1 when there is none. */
export function topAt({ tops }: Made, x: number, y: number, reach = 5.5): number {
  for (let i = tops.length - 1; i >= 0; i--)
    if (Math.hypot(tops[i].x - x, tops[i].y - (tops[i].id === 'candle' ? 5 : 0) - y) <= reach) return i
  return -1
}

/** Only what makes sense of a dish that was kept. */
export function cleanDish(raw: unknown): Made | null {
  const { dish, parts, tops } = (raw ?? {}) as Partial<Made>
  if (!DISHES.includes(dish as Dish) || !Array.isArray(parts) || !Array.isArray(tops)) return null
  const kind = dish as Dish
  const bases = basesFor(kind) as string[]
  const good = parts.filter((part) => bases.includes(part)).slice(0, MOST_PARTS[kind])
  if (good.length === 0) return null
  const known = toppingsFor(kind)
  const inside = (n: unknown): n is number => typeof n === 'number' && n >= 0 && n <= 100
  return {
    dish: kind,
    parts: good,
    tops: tops
      .filter((top) => top && known.includes(top.id) && inside(top.x) && inside(top.y))
      .slice(0, MOST_TOPS)
      .map(({ id, x, y, turn, lit }) => ({
        id,
        x,
        y,
        turn: typeof turn === 'number' && Number.isFinite(turn) ? turn : 0,
        ...(id === 'candle' ? { lit: lit !== false } : {}),
      })),
  }
}
