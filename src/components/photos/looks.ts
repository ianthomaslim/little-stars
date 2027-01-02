/** Silly Photos: how everybody looks on a photo, with the clothes and the faces from the wardrobe of Dressing Up. */
import type { Noun, ReadColour } from '../../data/photos'
import type { Wear } from '../../games/photos'
import { plainly, putOn, type Friend, type Look, type Paint, type ThingId, type Worn } from '../../toys/dressup'

const THING: Record<Noun, ThingId> = {
  hat: 'sunhat',
  crown: 'crown',
  scarf: 'scarf',
  dress: 'dress',
  skirt: 'skirt',
  bag: 'backpack',
  wings: 'wings',
  wand: 'wand',
  socks: 'socks',
  boots: 'boots',
}
const plain = (colour: ReadColour | 'white' | 'yellow'): Paint => ({ colour, pattern: 'plain' })

/** A green bag is hard to see on a green frog. */
const BAG: Worn = { id: 'backpack', a: { colour: 'blue', pattern: 'dots' }, b: plain('yellow') }

/** A thing in the colour that the note says, or as it hangs in the wardrobe. */
export function wornOf({ noun, colour }: Wear): Worn {
  const id = THING[noun]
  if (!colour) return noun === 'bag' ? BAG : plainly(id)
  return { id, a: plain(colour), b: plain(colour === 'black' ? 'yellow' : 'white') }
}

const BARE: Look = { skin: 1, hair: 'plaits', hairColour: 'black', worn: [] }
const WHITE: Worn = { id: 'tshirt', a: plain('white'), b: plain('white') }
const first = (who: Friend): Look =>
  who === 'girl'
    ? { ...BARE, worn: [WHITE, plainly('trousers')] }
    : who === 'boy'
      ? { ...BARE, skin: 2, hair: 'short', hairColour: 'darkbrown', worn: [WHITE, plainly('trousers')] }
      : BARE
export const faceOf = (who: Friend): Omit<Look, 'worn'> => {
  const { skin, hair, hairColour } = first(who)
  return { skin, hair, hairColour }
}
export const lookOf = (who: Friend, wears: readonly Wear[]): Look =>
  wears.reduce((look, wear) => putOn(look, wornOf(wear)), first(who))
