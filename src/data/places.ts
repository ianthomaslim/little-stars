/**
 * The places she can put her stickers in. They open one after another as
 * the sticker book fills up. Scenery.tsx draws them.
 *
 * A position in a place is a fraction of its width and height, so a scene
 * looks right on any screen, upright or sideways.
 */
export const PLACE_IDS = ['farm', 'beach', 'city', 'sea', 'castle', 'space', 'snow', 'jungle', 'fair'] as const
export type PlaceId = (typeof PLACE_IDS)[number]

type Band = [from: number, to: number]

export type Place = {
  /** Fits "This is the ___." */
  name: string
  /** Fits "One day ___, there was a cow." */
  where: string
  /** How many stickers open it. */
  opens: number
  /** How high things stand (0 is the top): on the ground, in the air, and in the water where there is some. */
  ground: Band
  air: Band
  water?: Band
}

export const PLACES: Record<PlaceId, Place> = {
  farm: { name: 'farm', where: 'on the farm', opens: 1, ground: [0.62, 0.88], air: [0.1, 0.34] },
  beach: { name: 'beach', where: 'at the beach', opens: 5, ground: [0.7, 0.9], air: [0.1, 0.28], water: [0.42, 0.54] },
  city: { name: 'city', where: 'in the city', opens: 12, ground: [0.62, 0.9], air: [0.08, 0.26] },
  sea: { name: 'sea', where: 'under the sea', opens: 25, ground: [0.2, 0.86], air: [0.12, 0.4] },
  castle: { name: 'castle', where: 'at the castle', opens: 45, ground: [0.68, 0.9], air: [0.1, 0.3] },
  space: { name: 'moon', where: 'up in space', opens: 70, ground: [0.24, 0.88], air: [0.12, 0.6] },
  snow: { name: 'snowy mountain', where: 'in the snow', opens: 100, ground: [0.62, 0.9], air: [0.08, 0.26] },
  jungle: { name: 'jungle', where: 'in the jungle', opens: 130, ground: [0.64, 0.9], air: [0.12, 0.34] },
  fair: { name: 'fair', where: 'at the fair', opens: 165, ground: [0.68, 0.9], air: [0.08, 0.26] },
}

export const isPlace = (id: unknown): id is PlaceId => (PLACE_IDS as readonly unknown[]).includes(id)

/** How many more stickers open this place; 0 when it is open. The first sticker is always needed. */
export function stickersToOpen(place: PlaceId, won: number, allOpen = false): number {
  return Math.max(0, (allOpen ? 1 : PLACES[place].opens) - won)
}

/**
 * What Twinkle says of a prize that is still to be won: a place, the full sticker book, or the golden one. The number
 * is in a sentence of its own, so that both can be recorded whole: two hundred numbers in one sentence with every place
 * would have to be put together from pieces.
 */
export function prizeSaid(prize: PlaceId | 'book' | 'gold', more: number): string {
  const kind = prize === 'gold' ? 'golden sticker' : 'sticker'
  const count = more === 1 ? `One more ${kind} to go!` : `${more} more ${kind}s to go!`
  if (prize === 'gold') return `Your stickers are turning to gold. ${more > 20 ? 'There are lots more to win!' : count}`
  if (prize === 'book') return `Your sticker book is filling up. ${count}`
  return `The ${PLACES[prize].name} opens next. ${count}`
}
