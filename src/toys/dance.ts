/**
 * The Dance Party: what the dancers can do, drawn as angles of their arms and legs for every half beat, the dance she
 * puts together out of four moves, and the band that keeps the time.
 */
import type { Outfit, Who } from '../books/people'
import { pick, sample, type Rng } from '../lib/random'
import { hiss, play, soundClock } from '../lib/sfx'
import { PLAYERS, soundOf, STEPS, type Player } from './band'
import { isTongue, type Tongue } from './tongues'

// ------------------------------------------------------------ how somebody stands

/** Two joints: the upper one from hanging straight down outwards, and the lower one from there on. In degrees. */
export type Joint = readonly [upper: number, lower: number]
export type Body = {
  /** Left and right as she sees them. */
  arms: readonly [left: Joint, right: Joint]
  legs: readonly [left: Joint, right: Joint]
  /** Off the floor, in hundredths of the width. */
  up: number
  /** To the side. */
  x: number
  lean: number
  /** 1 looks at her, 0 is from the side, -1 is turned round. */
  turn: number
  /** The head goes down: a bow. */
  bow: number
}

/** How long the two halves of an arm and of a leg are. */
export const ARM = 18
export const LEG = 17

const STAND: Body = {
  arms: [
    [16, 8],
    [16, 8],
  ],
  legs: [
    [5, -3],
    [5, -3],
  ],
  up: 0,
  x: 0,
  lean: 0,
  turn: 1,
  bow: 0,
}
const body = (some: Partial<Body>): Body => ({ ...STAND, ...some })
/** Both sides the same. */
const both = (upper: number, lower: number): Body['arms'] => [
  [upper, lower],
  [upper, lower],
]
const other = ({ arms, legs, ...rest }: Body): Body => ({
  ...rest,
  arms: [arms[1], arms[0]],
  legs: [legs[1], legs[0]],
  x: -rest.x,
  lean: -rest.lean,
})

const rad = (degrees: number) => (degrees * Math.PI) / 180
/** How far down a leg reaches. Whoever bends the knees comes down by the rest of it. */
const reach = ([upper, lower]: Joint) => LEG * Math.cos(rad(upper)) + LEG * Math.cos(rad(upper + lower))
export const sinks = ({ legs }: Pick<Body, 'legs'>): number => 2 * LEG - Math.max(reach(legs[0]), reach(legs[1]))

// ------------------------------------------------------------ the moves

export const MOVES = ['clap', 'jump', 'turn', 'stomp', 'wave', 'wiggle', 'up', 'low', 'left', 'right', 'hop'] as const
export type Move = (typeof MOVES)[number]
/** A move lasts one bar: eight half beats. */
export const FRAMES = 8

const KNEES: Body['legs'] = both(34, -62)
const clapOpen = body({ arms: both(48, 26) })
const clapShut = body({ arms: both(10, -122), legs: both(14, -24) })
const jumpDown = body({ arms: both(34, -24), legs: KNEES })
const jumpUp = body({ arms: both(122, 34), legs: both(20, -8), up: 22 })
const stompUp = body({
  arms: [
    [30, -60],
    [72, 40],
  ],
  legs: [
    [58, -84],
    [5, -3],
  ],
  lean: 3,
})
const stompDown = body({ arms: both(40, -50), legs: both(16, -26) })
const waveOut = body({
  arms: [
    [48, -112],
    [126, 24],
  ],
  lean: 2,
})
const waveIn = body({
  arms: [
    [48, -112],
    [118, 74],
  ],
  lean: -2,
})
const wiggleLeft = body({
  arms: [
    [74, 60],
    [52, -40],
  ],
  legs: [
    [20, -34],
    [5, -3],
  ],
  x: -7,
  lean: 6,
})
const lowDown = body({ arms: both(66, -36), legs: both(64, -118) })
const lowUp = body({ arms: both(80, 30), legs: both(46, -84) })
const sideOpen = (x: number) =>
  body({
    arms: [
      [96, 4],
      [46, -110],
    ],
    legs: both(22, -14),
    x,
    lean: -4,
  })
const sideShut = (x: number) => body({ arms: both(20, -104), legs: both(8, -12), x })
const LEFT: Body[] = [
  sideOpen(-8),
  sideShut(-12),
  sideOpen(-19),
  sideShut(-24),
  sideOpen(-24),
  sideShut(-24),
  sideOpen(-24),
  sideShut(-16),
]
const hopDown = body({
  arms: both(70, 20),
  legs: [
    [26, -104],
    [18, -32],
  ],
})
const hopUp = body({
  arms: both(96, 24),
  legs: [
    [26, -104],
    [4, 2],
  ],
  up: 15,
})
const turning = (turn: number) =>
  body({ arms: both(84, 8), turn, legs: both(10, -6), up: Math.abs(turn) < 0.5 ? 3 : 0 })

const twice = (...four: Body[]) => [...four, ...four]
export const DANCES: Record<Move, readonly Body[]> = {
  clap: twice(clapOpen, clapShut, clapOpen, clapShut),
  jump: twice(jumpDown, jumpUp, jumpDown, jumpUp),
  turn: twice(turning(0.1), turning(-1), turning(-0.1), turning(1)),
  stomp: twice(stompUp, stompDown, other(stompUp), stompDown),
  wave: twice(waveOut, waveIn, waveOut, waveIn),
  wiggle: twice(wiggleLeft, other(wiggleLeft), wiggleLeft, other(wiggleLeft)),
  up: [
    body({ arms: both(60, 20), legs: both(18, -30) }),
    body({ arms: both(128, 40), up: 5 }),
    body({ arms: both(142, 24), x: -4, lean: -4 }),
    body({ arms: both(128, 40), up: 5 }),
    body({ arms: both(142, 24), x: 4, lean: 4 }),
    body({ arms: both(128, 40), up: 5 }),
    body({ arms: both(142, 24), x: -4, lean: -4 }),
    body({ arms: both(128, 40), up: 5 }),
  ],
  low: [jumpDown, lowDown, lowUp, lowDown, lowUp, lowDown, lowUp, jumpDown],
  left: LEFT,
  right: LEFT.map(other),
  hop: [hopDown, hopUp, hopDown, hopUp, other(hopDown), other(hopUp), other(hopDown), other(hopUp)],
}

/** One picture of each move, for the cards. */
export const PICTURES: Record<Move, Body> = {
  clap: clapShut,
  jump: body({ ...jumpUp, up: 12 }),
  turn: turning(1),
  stomp: stompUp,
  wave: waveOut,
  wiggle: wiggleLeft,
  up: body({ arms: both(142, 24) }),
  low: lowDown,
  left: { ...sideOpen(-8), lean: -7 },
  right: { ...other(sideOpen(-8)), lean: 7 },
  hop: { ...hopUp, up: 8 },
}

/** Knees and shoulders go with the music while nothing else is to be done. */
export const SWAYS: readonly Body[] = [
  body({ arms: both(24, -30), legs: both(14, -22), lean: -2 }),
  body({ lean: -1 }),
  body({ arms: both(24, -30), legs: both(14, -22), lean: 2 }),
  body({ lean: 1 }),
]
export const REST: Body = STAND

/** How somebody can be caught when the music stops. */
export const STATUES: readonly Body[] = [
  body({ ...hopUp, up: 0, lean: -6, arms: both(112, 0) }),
  body({
    arms: [
      [126, 40],
      [44, -110],
    ],
    legs: both(26, -30),
    lean: 5,
  }),
  body({ ...lowUp, arms: both(96, 60) }),
  other(body({ ...stompUp, lean: -7 })),
  body({ arms: both(44, -112), legs: both(20, -10), lean: 7 }),
  body({ ...wiggleLeft, lean: 10 }),
]
export const BOWS: readonly Body[] = [
  body({ arms: both(40, -96) }),
  body({ arms: both(30, -104), bow: 17, legs: both(14, -24) }),
  body({ arms: both(30, -104), bow: 17, legs: both(14, -24) }),
  body({ arms: both(126, 36), legs: both(12, -6) }),
]

// ------------------------------------------------------------ who dances, and what

export const TROUPE = [
  'rabbit',
  'bear',
  'panda',
  'cat',
  'frog',
  'fox',
  'pig',
  'tiger',
  'monkey',
  'cow',
  'dog',
  'lion',
  'mouse',
] as const satisfies readonly Who[]
export type Dancer = (typeof TROUPE)[number]
export const COSTUMES: Record<Dancer, Outfit> = {
  rabbit: 'dress-pink',
  bear: 'shirt-blue',
  panda: 'shirt-yellow',
  cat: 'dress-purple',
  frog: 'shirt-red',
  fox: 'shirt-purple',
  pig: 'dress-blue',
  tiger: 'shirt-green',
  monkey: 'dress-yellow',
  cow: 'dress-green',
  dog: 'shirt-red',
  lion: 'shirt-blue',
  mouse: 'dress-red',
}

export const DANCERS = 3
/** So many moves make a dance. */
export const LONG = 4
/** It is danced so many times, and then they bow. */
export const ROUNDS = 5

/** Seconds from one half beat to the next. */
export const SPEEDS = { slow: 0.36, middle: 0.29, fast: 0.235 } as const
export type Speed = keyof typeof SPEEDS
const SPEED_IDS = Object.keys(SPEEDS) as Speed[]
export const nextSpeed = (speed: Speed): Speed => SPEED_IDS[(SPEED_IDS.indexOf(speed) + 1) % SPEED_IDS.length]

export type Show = { dancers: Dancer[]; moves: Move[]; speed: Speed; tongue: Tongue }
export const FIRST_SHOW: Show = {
  dancers: ['rabbit', 'bear', 'panda'],
  moves: ['clap', 'jump', 'wiggle', 'turn'],
  speed: 'middle',
  tongue: 'en',
}

/** Somebody else comes on: the next one who is not dancing yet. */
export function swapDancer(dancers: readonly Dancer[], at: number): Dancer[] {
  let next = TROUPE.indexOf(dancers[at])
  do next = (next + 1) % TROUPE.length
  while (dancers.includes(TROUPE[next]))
  return dancers.map((one, i) => (i === at ? TROUPE[next] : one))
}
export const anyMoves = (rng: Rng, not: readonly Move[]): Move[] => {
  const some = sample(rng, MOVES, LONG)
  return some.every((move, i) => move === not[i]) ? anyMoves(rng, not) : some
}
export const anyStatue = (rng: Rng, not: number): number =>
  pick(
    rng,
    STATUES.map((_, i) => i).filter((i) => i !== not),
  )

const among = <T extends string>(list: readonly T[], id: unknown): id is T => (list as readonly unknown[]).includes(id)
const listOf = (value: unknown): unknown[] => (Array.isArray(value) ? value : [])
/** What was kept the last time, as far as it makes sense. */
export function cleanShow(kept: unknown): Show {
  const was = (kept ?? {}) as Partial<Record<keyof Show, unknown>>
  const dancers = listOf(was.dancers).filter((one): one is Dancer => among(TROUPE, one))
  const moves = listOf(was.moves).filter((one): one is Move => among(MOVES, one))
  return {
    dancers: dancers.length === DANCERS && new Set(dancers).size === DANCERS ? dancers : FIRST_SHOW.dancers,
    moves: moves.length === LONG ? moves : FIRST_SHOW.moves,
    speed: among(SPEED_IDS, was.speed) ? was.speed : FIRST_SHOW.speed,
    tongue: isTongue(was.tongue) ? was.tongue : 'en',
  }
}

// ------------------------------------------------------------ what comes when

/** One half beat of the whole show: who is to be seen how, and what is called out. */
export type Moment = {
  /** counting in, one of the moves, or the end. */
  part: 'count' | 'dance' | 'end'
  /** Which of the moves. */
  slot: number
  body: Body
  /** The move that is called now, a little before it begins. */
  call?: number
  counts?: boolean
}
/** A word before each move: this many half beats. While they count, the first one comes a little later. */
const EARLY = 3
const EARLY_FIRST = 2

/** What happens at a half beat of the show, counted from the start; null when it is over. */
export function momentAt(moves: readonly Move[], step: number, rounds = ROUNDS): Moment | null {
  if (step < FRAMES) {
    const sway = SWAYS[step % SWAYS.length]
    return {
      part: 'count',
      slot: -1,
      body: sway,
      ...(step === 0 ? { counts: true } : step === FRAMES - EARLY_FIRST ? { call: 0 } : {}),
    }
  }
  const at = step - FRAMES
  const bar = Math.floor(at / FRAMES)
  if (bar >= rounds * moves.length) return null
  const slot = bar % moves.length
  const frame = at % FRAMES
  const more = bar + 1 < rounds * moves.length
  return {
    part: 'dance',
    slot,
    body: DANCES[moves[slot]][frame],
    ...(more && frame === FRAMES - EARLY ? { call: (slot + 1) % moves.length } : {}),
  }
}

// ------------------------------------------------------------ the music

/** The voice has to be heard over it. */
const SOFT = 0.62
const AHEAD_S = 0.18
const LOOK_MS = 45

/**
 * Plays the band and counts the half beats. `onStep` is told which one it is and in how many milliseconds it will be
 * heard. With the sounds switched off the clock of the page keeps the time, and they dance to nothing at all.
 */
export class Beat {
  private step = 0
  private next = 0
  private timer: ReturnType<typeof setInterval> | undefined
  private clock: 'sound' | 'page' = 'page'
  private readonly onStep: (step: number, ms: number) => void

  constructor(onStep: (step: number, ms: number) => void) {
    this.onStep = onStep
  }

  get on(): boolean {
    return this.timer !== undefined
  }

  /** From the beginning, or from a later half beat on. */
  start(seconds: number, from = 0): void {
    this.stop()
    this.step = from
    this.next = 0
    this.timer = setInterval(() => this.look(seconds), LOOK_MS)
    this.look(seconds)
  }

  stop(): void {
    clearInterval(this.timer)
    this.timer = undefined
  }

  private look(seconds: number): void {
    const sound = soundClock()
    const clock = sound === null ? 'page' : 'sound'
    const now = sound ?? performance.now() / 1000
    // At the start, after a moment away, or when the sounds come back: on from here, without catching up.
    if (clock !== this.clock || this.next < now) this.next = now + 0.06
    this.clock = clock
    while (this.timer !== undefined && this.next < now + AHEAD_S) {
      const at = this.next - now
      if (sound !== null) for (const player of PLAYERS) hit(player, this.step % STEPS, at)
      this.onStep(this.step, at * 1000)
      this.next += seconds
      this.step++
    }
  }
}

function hit(player: Player, step: number, at: number): void {
  const sound = soundOf(player, step)
  if (!sound) return
  if (sound.notes.length > 0)
    play(sound.notes.map((note) => ({ ...note, gain: (note.gain ?? 0.1) * SOFT, at: at + (note.at ?? 0) })))
  if (sound.hisses) hiss(sound.hisses.map((one) => ({ ...one, gain: (one.gain ?? 0.1) * SOFT, at })))
}
