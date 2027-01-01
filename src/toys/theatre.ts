/**
 * My Theatre: puppets on a stage that she moves with her fingers, while she tells what happens. The show is written
 * down twenty times a second, as a list of what has changed, and can be watched again like a film.
 *
 * The stage is 400 wide and 300 high, like the places in the books. A puppet stands where its feet are.
 */
import type { EmojiId } from '../data/emoji'
import { boxOf, LOOKS, type Pose, type Who } from '../books/people'
import type { BackdropId } from '../books/places'

export const PUPPETS = [
  'rabbit',
  'bear',
  'cat',
  'girl',
  'lion',
  'dog',
  'mouse',
  'fox',
  'boy',
  'panda',
  'frog',
  'pig',
  'monkey',
  'grandma',
  'cow',
  'tiger',
  'wolf',
  'grandpa',
  'woman',
  'man',
] as const satisfies readonly Who[]
export const THINGS = [
  'crown',
  'key',
  'cake',
  'balloon',
  'umbrella',
  'ball',
  'rocket',
  'ship',
  'car',
  'castle',
  'apple',
  'gift',
  'tree',
  'dinosaur',
  'unicorn',
  'duck',
  'elephant',
  'dragon',
  'robot',
  'snowman',
] as const satisfies readonly EmojiId[]
export type PuppetId = (typeof PUPPETS)[number] | (typeof THINGS)[number]
const ALL: readonly string[] = [...PUPPETS, ...THINGS]
export const isPuppet = (id: unknown): id is PuppetId => typeof id === 'string' && ALL.includes(id)
/** With arms and legs, and not a thing. */
export const hasBody = (id: PuppetId): id is (typeof PUPPETS)[number] => id in LOOKS

export const STAGES = [
  'meadow',
  'wood',
  'shore',
  'village',
  'bedroom',
  'kitchen',
  'kampung',
  'pasar',
  'schoolyard',
  'night',
  'lakewinter',
  'space',
] as const satisfies readonly BackdropId[]
export type StageId = (typeof STAGES)[number]

/** What a puppet does when it is tapped, one after the other. */
export const ACTS = ['stand', 'wave', 'cheer', 'hips', 'cry', 'sit', 'sleep', 'walk'] as const satisfies readonly Pose[]
export type Act = (typeof ACTS)[number]
/** It walks when it is moved, and never when it is tapped. */
const WALK = ACTS.indexOf('walk')
export const nextAct = (act: Act): Act => ACTS[(ACTS.indexOf(act) + 1) % WALK]

export type Puppet = { id: number; who: PuppetId; x: number; y: number; flip: boolean; act: Act }

/** As many as can be told apart, and moved. */
export const MOST = 7
export const WIDE = 400
export const HIGH = 300

/** Whoever stands further down is nearer, and bigger: the height of somebody who stands, out of 300. */
export const sizeAt = (y: number): number => 104 + Math.max(0, y - 205) * 0.5
/** A place on the stage or above it: a bird flies, and a rocket too. */
export const within = (x: number, y: number): [number, number] => [
  Math.round(Math.min(WIDE - 12, Math.max(12, x))),
  Math.round(Math.min(HIGH - 6, Math.max(70, y))),
]

/** Things are smaller than people, but not all of them. */
const SIZES: Partial<Record<PuppetId, number>> = {
  crown: 0.42,
  key: 0.36,
  apple: 0.36,
  ball: 0.42,
  cake: 0.5,
  gift: 0.5,
  balloon: 0.62,
  umbrella: 0.62,
  duck: 0.52,
  castle: 1.15,
  tree: 1.25,
  ship: 1.1,
  rocket: 1,
  dinosaur: 1.1,
  dragon: 1.05,
  elephant: 1.05,
  unicorn: 0.95,
}

/** How a puppet stands on the stage: everything in per cent of it. */
export function placeOf({ who, x, y, act }: Puppet) {
  const tall = sizeAt(y)
  const [w, h] = hasBody(who) ? boxOf(act) : [150, 150]
  const high = hasBody(who) ? (tall * h) / 150 : tall * (SIZES[who] ?? 0.7)
  const wide = (high * w) / h
  return {
    left: `${((x - wide / 2) / WIDE) * 100}%`,
    top: `${((y - high) / HIGH) * 100}%`,
    width: `${(wide / WIDE) * 100}%`,
    height: `${(high / HIGH) * 100}%`,
    zIndex: Math.round(y),
  }
}

/** Where the next one comes to stand: where there is most room. */
export function freeSpot(there: readonly Puppet[]): [number, number] {
  let best: [number, number] = [WIDE / 2, 268]
  let most = -1
  for (const x of [200, 120, 280, 60, 340]) {
    for (const y of [268, 238]) {
      const near = Math.min(999, ...there.map((one) => Math.hypot(one.x - x, (one.y - y) * 1.6)))
      if (near > most + 8) {
        most = near
        best = [x, y]
      }
    }
  }
  return best
}

// ---------------------------------------------------------------- the film

export const FRAME_MS = 50
/** A minute is a long story. */
export const LONGEST = (60 * 1000) / FRAME_MS
export const NOISES = ['drums', 'thunder', 'magic', 'knock', 'boing', 'clap'] as const
export type NoiseId = (typeof NOISES)[number]

/** One change: when, who, where, which way it looks (0 or 1), and what it does. Less than 0: it has left. */
export type Move = readonly [frame: number, id: number, x: number, y: number, flip: number, act: number]
export type Film = {
  id: number
  place: StageId
  /** A picture of hers that hung there instead of the place, as a data URL. */
  scene?: string
  cast: { id: number; who: PuppetId }[]
  moves: Move[]
  noises: [frame: number, noise: NoiseId][]
  /** For each frame, how loud her voice was: 0 to 9. */
  loud: string
  /** Who had been touched last, and was talking therefore. */
  talks: [frame: number, id: number][]
  frames: number
  voice: Uint8Array<ArrayBuffer> | null
}

/** Writes a show down while it goes on. */
export class Take {
  private last = new Map<number, string>()
  private talker = -1
  readonly film: Film

  constructor(id: number, place: StageId, scene?: string) {
    this.film = {
      id,
      place,
      ...(scene && { scene }),
      cast: [],
      moves: [],
      noises: [],
      loud: '',
      talks: [],
      frames: 0,
      voice: null,
    }
  }

  /** One frame: whoever has changed is written down. */
  see(puppets: readonly Puppet[], talker: number, loud: number): void {
    const { film, last } = this
    const now = film.frames
    for (const { id, who, x, y, flip, act } of puppets) {
      const line = `${x} ${y} ${flip} ${act}`
      if (last.get(id) === line) continue
      if (!film.cast.some((one) => one.id === id)) film.cast.push({ id, who })
      last.set(id, line)
      film.moves.push([now, id, x, y, flip ? 1 : 0, ACTS.indexOf(act)])
    }
    for (const id of last.keys()) {
      if (puppets.some((one) => one.id === id)) continue
      last.delete(id)
      film.moves.push([now, id, 0, 0, 0, -1])
    }
    if (talker !== this.talker) {
      this.talker = talker
      film.talks.push([now, talker])
    }
    film.loud += Math.min(9, Math.max(0, Math.round(loud * 9)))
    film.frames++
  }

  noise(id: NoiseId): void {
    this.film.noises.push([this.film.frames, id])
  }
}

/** Plays a film: `to` goes on to a frame, and says who stands where by then and what is to be heard. */
export class Showing {
  private move = 0
  private noise = 0
  private talk = 0
  private who: Map<number, PuppetId>
  readonly puppets: Puppet[] = []
  talker = -1
  private readonly film: Film

  constructor(film: Film) {
    this.film = film
    this.who = new Map(film.cast.map(({ id, who }) => [id, who]))
  }

  to(frame: number): { noises: NoiseId[]; loud: number; over: boolean } {
    const { film, puppets } = this
    for (; this.move < film.moves.length && film.moves[this.move][0] <= frame; this.move++) {
      const [, id, x, y, flip, act] = film.moves[this.move]
      const at = puppets.findIndex((one) => one.id === id)
      if (act < 0) {
        if (at >= 0) puppets.splice(at, 1)
        continue
      }
      const now: Puppet = { id, who: this.who.get(id)!, x, y, flip: flip === 1, act: ACTS[act] }
      if (at >= 0) puppets[at] = now
      else puppets.push(now)
    }
    for (; this.talk < film.talks.length && film.talks[this.talk][0] <= frame; this.talk++) {
      this.talker = film.talks[this.talk][1]
    }
    const noises: NoiseId[] = []
    for (; this.noise < film.noises.length && film.noises[this.noise][0] <= frame; this.noise++) {
      noises.push(film.noises[this.noise][1])
    }
    return { noises, loud: Number(film.loud[frame] ?? 0) / 9, over: frame >= film.frames }
  }
}

/** A film that somebody would want to watch: something moved in it, or something was said. */
export const isShow = ({ frames, moves, loud }: Film): boolean =>
  frames >= 20 && (moves.some(([frame]) => frame > 2) || /[3-9]{2}/.test(loud))

const isNum = (n: unknown): n is number => typeof n === 'number' && Number.isInteger(n)

const isPicture = (src: unknown): src is string =>
  typeof src === 'string' && /^data:image\/(jpeg|png);base64,/.test(src)

/** Only a film that makes sense: a damaged one must not break the toy. */
export function cleanFilm(raw: unknown): Film | null {
  const film = raw as Partial<Film> | null
  if (!film || !isNum(film.id) || !isNum(film.frames) || film.frames < 1 || film.frames > LONGEST + 1) return null
  if (!STAGES.includes(film.place as StageId) || typeof film.loud !== 'string') return null
  if (![film.cast, film.moves, film.noises, film.talks].every(Array.isArray)) return null
  const cast = film.cast!.filter((one) => isNum(one?.id) && isPuppet(one.who))
  const known = new Set(cast.map(({ id }) => id))
  const moves = film.moves!.filter(
    (one) => Array.isArray(one) && one.length === 6 && one.every(isNum) && known.has(one[1]) && one[5] < ACTS.length,
  )
  if (moves.length === 0) return null
  return {
    id: film.id,
    place: film.place as StageId,
    ...(isPicture(film.scene) && { scene: film.scene }),
    cast,
    moves,
    noises: film.noises!.filter((one) => Array.isArray(one) && isNum(one[0]) && NOISES.includes(one[1])),
    loud: film.loud,
    talks: film.talks!.filter((one) => Array.isArray(one) && one.every(isNum)),
    frames: film.frames,
    voice: film.voice instanceof Uint8Array ? film.voice : null,
  }
}

/** Who is there when the curtain opens, for the poster. */
export const firstOf = (film: Film): Puppet[] => {
  const showing = new Showing(film)
  // Somebody may come in a little later.
  for (let frame = 0; frame < film.frames && showing.puppets.length === 0; frame++) showing.to(frame)
  return showing.puppets.map((one) => ({ ...one }))
}

// ---------------------------------------------------------------- how a story can begin

export type Starter = {
  place: StageId
  say: string
  cast: readonly (readonly [who: PuppetId, x: number, y: number, flip?: boolean, act?: Act])[]
}
/** She hears how it begins. What happens next is hers. */
export const STARTERS: readonly Starter[] = [
  {
    place: 'wood',
    say: 'A rabbit finds a golden crown in the wood. Whose crown is it? What happens next?',
    cast: [
      ['rabbit', 130, 262, false, 'cheer'],
      ['crown', 200, 272],
      ['fox', 320, 240, true],
    ],
  },
  {
    place: 'kitchen',
    say: 'Somebody has eaten the cake! Who was it? You tell the story.',
    cast: [
      ['bear', 110, 268, false, 'hips'],
      ['mouse', 300, 272, true],
      ['cat', 220, 244],
    ],
  },
  {
    place: 'space',
    say: 'A cat flies to the moon. Who lives there? What happens next?',
    cast: [
      ['rocket', 90, 200],
      ['cat', 170, 262, false, 'wave'],
      ['robot', 320, 262],
    ],
  },
  {
    place: 'village',
    say: 'A dinosaur stands at the door. It only wants to play! What happens next?',
    cast: [
      ['dinosaur', 120, 268],
      ['girl', 290, 268, true, 'wave'],
    ],
  },
  {
    place: 'lakewinter',
    say: 'The snowman can talk! What does it say? You tell the story.',
    cast: [
      ['snowman', 220, 266],
      ['panda', 100, 268, false, 'cheer'],
    ],
  },
  {
    place: 'pasar',
    say: 'A monkey runs away with the apples. Who can catch it? What happens next?',
    cast: [
      ['monkey', 290, 266],
      ['apple', 335, 272],
      ['grandma', 100, 268, false, 'hips'],
    ],
  },
  {
    place: 'bedroom',
    say: 'It is dark, and there is a little noise. Who is there? What happens next?',
    cast: [
      ['boy', 130, 268, false, 'sit'],
      ['mouse', 330, 262, true],
    ],
  },
  {
    place: 'schoolyard',
    say: 'Somebody is new at school, and feels shy. How do they make friends? You tell the story.',
    cast: [
      ['pig', 320, 268, true, 'hips'],
      ['dog', 90, 268, false, 'wave'],
      ['ball', 200, 276],
    ],
  },
  {
    place: 'meadow',
    say: 'The frog would like to fly. Who can help? What happens next?',
    cast: [
      ['frog', 130, 270, false, 'cheer'],
      ['balloon', 250, 230],
      ['cow', 330, 262, true],
    ],
  },
  {
    place: 'kampung',
    say: "Grandma's duck is gone! Where can it be? You tell the story.",
    cast: [
      ['grandma', 190, 268, false, 'cry'],
      ['dog', 90, 268],
      ['duck', 365, 226],
    ],
  },
  {
    place: 'shore',
    say: 'A ship comes to the beach. Who is on it? What is in the present? What happens next?',
    cast: [
      ['ship', 310, 226],
      ['gift', 220, 274],
      ['tiger', 110, 268],
    ],
  },
  {
    place: 'night',
    say: 'A little dragon cannot sleep. Who tells it a story? What happens next?',
    cast: [
      ['dragon', 250, 264],
      ['lion', 110, 268, false, 'sit'],
    ],
  },
]
