/**
 * The Little House: four rooms and a garden, seen from the front as a doll's house is. Her friends from the picture
 * books live in it, and she puts them wherever she likes. Places and sizes are numbers here, so that they can be
 * tested; the drawing is in HouseArt.tsx and the playing in HouseToy.tsx.
 *
 * Lengths are in units: a room is at least 120 wide and 100 high, and wider or higher where the screen has room.
 * Across a room a place is given in hundredths of its width, and some units to the side of that.
 */
import { LOOKS, type Outfit, type Pose, type Who } from '../books/people'
import type { EmojiId } from '../data/emoji'

export const ROOMS = ['bedroom', 'bathroom', 'kitchen', 'lounge', 'garden'] as const
export type Room = (typeof ROOMS)[number]
export const isRoom = (id: unknown): id is Room => (ROOMS as readonly unknown[]).includes(id)

/** How high somebody is who stands there, in units, and how wide. */
export const TALL = 46
export const WIDE = (TALL * 100) / 150
/** The floor: how far up it goes, and between which lines feet can stand. */
export const FLOOR = { top: 25, back: 17, front: 3 }

// ------------------------------------------------------------------ the furniture

export type PieceId =
  'bunk' | 'wardrobe' | 'tub' | 'sink' | 'fridge' | 'stove' | 'table' | 'sofa' | 'radio' | 'swing' | 'slide' | 'pool'

/** A place for one: in the bed, on the swing. */
export type Seat = {
  /** From the middle of the piece, and from the floor of the room, to the middle of the picture's lower edge. */
  dx: number
  y: number
  pose: Pose
  flip?: boolean
}
export type Piece = {
  room: Room
  /** Its middle, in hundredths of the room's width. */
  x: number
  /** How wide and how high, and how far above the lower edge of the room it stands. */
  w: number
  h: number
  y: number
  seats: readonly Seat[]
  /** What somebody does who is there: "The rabbit is" … */
  where?: string
}

export const PIECES: Record<PieceId, Piece> = {
  bunk: {
    room: 'bedroom',
    x: 31,
    w: 64,
    h: 72,
    y: 15,
    seats: [
      { dx: 0, y: 30, pose: 'sleep' },
      { dx: 0, y: 64, pose: 'sleep' },
    ],
    where: 'in bed',
  },
  wardrobe: { room: 'bedroom', x: 81, w: 38, h: 58, y: 18, seats: [] },
  tub: {
    room: 'bathroom',
    x: 36,
    w: 74,
    h: 28,
    y: 10,
    seats: [
      { dx: -15, y: 17, pose: 'sit' },
      { dx: 13, y: 17, pose: 'sit' },
    ],
    where: 'in the bathtub',
  },
  sink: { room: 'bathroom', x: 85, w: 32, h: 68, y: 18, seats: [] },
  fridge: { room: 'kitchen', x: 14, w: 32, h: 58, y: 18, seats: [] },
  stove: { room: 'kitchen', x: 42, w: 32, h: 46, y: 18, seats: [] },
  table: {
    room: 'kitchen',
    x: 77,
    w: 52,
    h: 26,
    y: 8,
    seats: [
      { dx: -13, y: 15, pose: 'stand' },
      { dx: 13, y: 15, pose: 'stand' },
    ],
    where: 'at the table',
  },
  sofa: {
    room: 'lounge',
    x: 37,
    w: 72,
    h: 43,
    y: 14,
    seats: [
      { dx: -13, y: 22, pose: 'sit' },
      { dx: 13, y: 22, pose: 'sit' },
    ],
    where: 'on the sofa',
  },
  radio: { room: 'lounge', x: 86, w: 32, h: 46, y: 17, seats: [] },
  swing: {
    room: 'garden',
    x: 21,
    w: 62,
    h: 92,
    y: 20,
    seats: [{ dx: 6, y: 26, pose: 'sit' }],
    where: 'on the swing',
  },
  slide: { room: 'garden', x: 80, w: 62, h: 64, y: 14, seats: [], where: 'on the slide' },
  pool: {
    room: 'garden',
    x: 50,
    w: 62,
    h: 22,
    y: 2,
    seats: [
      { dx: -13, y: 7, pose: 'sit' },
      { dx: 13, y: 7, pose: 'sit' },
    ],
    where: 'in the pool',
  },
}
export const PIECE_IDS = Object.keys(PIECES) as PieceId[]
export const piecesIn = (room: Room): PieceId[] => PIECE_IDS.filter((id) => PIECES[id].room === room)
const isPiece = (id: unknown): id is PieceId => typeof id === 'string' && Object.hasOwn(PIECES, id)

// ------------------------------------------------------------------ who lives there

/** Sitting or lying somewhere, or standing on the floor of a room: across in hundredths, and how far up in units. */
export type Spot =
  | { room: Room; at: PieceId; seat: number; x?: undefined; y?: undefined }
  | { room: Room; at?: undefined; seat?: undefined; x: number; y: number }
export type Living = { who: Who; spot: Spot; wears?: Outfit }

export const FRIENDS = Object.keys(LOOKS) as Who[]
/** More than this, and the rooms are too full to play in. */
export const MOST = 8

/** What hangs in the wardrobe. */
export const CLOTHES: readonly Outfit[] = [
  'dress-pink',
  'overalls-green',
  'shirt-yellow',
  'scarf-red',
  'dress-yellow',
  'apron-white',
  'shirt-purple',
  'overalls-red',
  'dress-green',
  'scarf-blue',
]
/** What is put on next, and without a fifth of the time nothing but its own. */
export function nextClothes(now: Outfit | undefined): Outfit | undefined {
  if (!now) return CLOTHES[0]
  const at = CLOTHES.indexOf(now)
  return at === CLOTHES.length - 1 ? undefined : CLOTHES[at + 1]
}

/** What comes out of the fridge, and what is cooked on the stove. */
export const COLD = [
  'apple',
  'banana',
  'carrot',
  'cheese',
  'cupcake',
  'watermelon',
  'strawberry',
  'cookie',
] as const satisfies readonly EmojiId[]
export const HOT = ['soup', 'noodles', 'pancakes'] as const satisfies readonly EmojiId[]
export const FOODS = [...COLD, ...HOT] as const
export type Food = (typeof FOODS)[number]
/** So much can lie on the table, and where: from its middle, in units. */
export const ON_TABLE = [0, -14, 14] as const

/** How many sorts of wallpaper there are. */
export const WALLS = 6

export type House = {
  living: Living[]
  /** Which wallpaper each room has. */
  walls: Record<Room, number>
  /** Where the light is on at night. */
  lamps: Record<Room, boolean>
  night: boolean
  food: Food[]
}

export const newHouse = (): House => ({
  living: [
    { who: 'girl', spot: { room: 'lounge', x: 78, y: 6 } },
    { who: 'rabbit', spot: { room: 'lounge', at: 'sofa', seat: 0 } },
    { who: 'bear', spot: { room: 'kitchen', x: 30, y: 6 } },
    { who: 'cat', spot: { room: 'garden', at: 'swing', seat: 0 } },
  ],
  walls: { bedroom: 0, bathroom: 1, kitchen: 2, lounge: 3, garden: 0 },
  lamps: { bedroom: true, bathroom: true, kitchen: true, lounge: true, garden: true },
  night: false,
  food: ['apple'],
})

const clamp = (value: number, least: number, most: number) => Math.min(most, Math.max(least, value))
/** On the floor of a room, with all of it to be seen. */
export const onFloor = (room: Room, x: number, y: number): Spot => ({
  room,
  x: Math.round(clamp(x, 9, 91)),
  y: Math.round(clamp(y, FLOOR.front, FLOOR.back)),
})

/** Whoever is in this seat. */
export const whoIsIn = (living: readonly Living[], at: PieceId, seat: number): Living | undefined =>
  living.find(({ spot }) => spot.at === at && spot.seat === seat)

/** The first seat that is free, nearest to a place across the piece. */
export function freeSeat(
  living: readonly Living[],
  at: PieceId,
  who: Who,
  near: (seat: Seat) => number = () => 0,
): number | null {
  const free = PIECES[at].seats
    .map((seat, i) => ({ i, far: near(seat) }))
    .filter(({ i }) => {
      const there = whoIsIn(living, at, i)
      return !there || there.who === who
    })
    .sort((a, b) => a.far - b.far)
  return free[0]?.i ?? null
}

/** A house as it was kept, with whatever makes no sense left out. */
export function cleanHouse(raw: unknown): House {
  const fresh = newHouse()
  if (typeof raw !== 'object' || raw === null) return fresh
  const { living, walls, lamps, night, food } = raw as Partial<Record<keyof House, unknown>>
  if (!Array.isArray(living)) return fresh
  const all: Living[] = []
  for (const one of living as Partial<Living>[]) {
    const { who, spot, wears } = one ?? {}
    if (!who || !FRIENDS.includes(who) || all.length === MOST || all.some((other) => other.who === who)) continue
    const there = (spot ?? {}) as Partial<Spot>
    if (!isRoom(there.room)) continue
    const { at, seat } = there
    const clothes = wears && CLOTHES.includes(wears) ? { wears } : {}
    if (isPiece(at) && PIECES[at].room === there.room && PIECES[at].seats[seat ?? -1] && !whoIsIn(all, at, seat ?? -1))
      all.push({ who, spot: { room: there.room, at, seat: seat as number }, ...clothes })
    else all.push({ who, spot: onFloor(there.room, Number(there.x) || 50, Number(there.y) || 6), ...clothes })
  }
  const from = <T>(kept: unknown, old: Record<Room, T>, fits: (value: unknown) => value is T): Record<Room, T> => {
    const found = (typeof kept === 'object' && kept !== null ? kept : {}) as Record<string, unknown>
    return Object.fromEntries(ROOMS.map((room) => [room, fits(found[room]) ? found[room] : old[room]])) as Record<
      Room,
      T
    >
  }
  return {
    living: all,
    walls: from(walls, fresh.walls, (n): n is number => Number.isInteger(n) && Number(n) >= 0 && Number(n) < WALLS),
    lamps: from(lamps, fresh.lamps, (on): on is boolean => typeof on === 'boolean'),
    night: night === true,
    food: Array.isArray(food)
      ? food.filter((one): one is Food => FOODS.includes(one as Food)).slice(0, ON_TABLE.length)
      : [],
  }
}

// ------------------------------------------------------------------ putting somebody somewhere

/** How near to a seat somebody has to be let go of to sit down in it: from the middle of one to the middle of the other. */
export const REACH = 27

/** The middle of somebody who is in a seat: across in units from the left of the room, and up from its lower edge. */
export function middleOf(at: PieceId, seat: Seat, roomWide: number): { x: number; y: number } {
  const piece = PIECES[at]
  const high = seat.pose === 'sleep' ? TALL * (74 / 150) : TALL
  return { x: (piece.x / 100) * roomWide + seat.dx, y: seat.y + high / 2 }
}

/** What is in reach of somebody who is let go of: a free seat, or the wardrobe, the sink or the slide. */
export function landing(
  living: readonly Living[],
  who: Who,
  room: Room,
  /** The middle of the picture: in units from the left of the room, and from its lower edge. */
  x: number,
  y: number,
  roomWide: number,
): Spot | { room: Room; use: 'wardrobe' | 'sink' | 'slide' } {
  let best: { far: number; at: PieceId; seat: number } | null = null
  for (const at of piecesIn(room)) {
    PIECES[at].seats.forEach((seat, i) => {
      const there = whoIsIn(living, at, i)
      if (there && there.who !== who) return
      const middle = middleOf(at, seat, roomWide)
      const far = Math.hypot(middle.x - x, middle.y - y)
      if (far <= REACH && (!best || far < best.far)) best = { far, at, seat: i }
    })
  }
  const found = best as { far: number; at: PieceId; seat: number } | null
  if (found) return { room, at: found.at, seat: found.seat }
  for (const use of ['wardrobe', 'sink', 'slide'] as const) {
    const piece = PIECES[use]
    if (piece.room !== room) continue
    const left = (piece.x / 100) * roomWide - piece.w / 2
    // The slide is for whoever is let go of high up; at its foot there is room to stand.
    const from = use === 'slide' ? piece.y + piece.h * 0.5 : piece.y + 6
    if (x >= left - 4 && x <= left + piece.w + 4 && y >= from && y <= piece.y + piece.h + TALL / 2) return { room, use }
  }
  return onFloor(room, (x / roomWide) * 100, y - TALL / 2)
}

/** What somebody looks like where they are. */
export const poseAt = (spot: Spot): Pose => (spot.at ? PIECES[spot.at].seats[spot.seat].pose : 'stand')

/** Night, and everybody in bed or dozing on a sofa with the lights out: the day is over. */
export const allAsleep = ({ living, night, lamps }: House): boolean =>
  night && living.length > 0 && living.every(({ spot }) => spot.at === 'bunk' || !lamps[spot.room])

// ------------------------------------------------------------------ small wishes

/** Something somebody would like. She may do it or not: a wish goes away by itself, and nobody is sad. */
export const WISHES = ['bunk', 'tub', 'swing', 'slide', 'pool', 'table', 'wardrobe', 'radio'] as const
export type Wish = (typeof WISHES)[number]

/** Who wishes for what: nothing that they have already, and nothing where there is no room. */
export function makeWish(house: House, rng: () => number, last: Who | null = null): { who: Who; wish: Wish } | null {
  const some = house.living.filter(({ who, spot }) => who !== last && spot.at !== 'bunk')
  const who = some[Math.floor(rng() * some.length)]
  if (!who) return null
  const fits = WISHES.filter((wish) => {
    if (house.night) return wish === 'bunk' && freeSeat(house.living, 'bunk', who.who) !== null
    if (wish === 'bunk' || wish === who.spot.at) return false
    if (wish === 'radio') return house.living.length > 1
    return PIECES[wish].seats.length === 0 || freeSeat(house.living, wish, who.who) !== null
  })
  const wish = fits[Math.floor(rng() * fits.length)]
  return wish ? { who: who.who, wish } : null
}
