/**
 * Zebra Crossing: the little animals want to go to school, and she sees to it that they get across the road. Waiting for
 * the green man, looking to the right, to the left and to the right again, listening in the fog, letting so many walk and
 * no more: every level is a thing to know before a child walks to school, and all of them ask her to stop and think
 * before she acts.
 */
import type { Who } from '../books/people'
import { emojiName, type EmojiId } from '../data/emoji'
import { numberWord } from '../data/letters'
import { chooseRound, evenly, type Weigh } from '../lib/adapt'
import { pick, sample, shuffle, type Rng } from '../lib/random'

export const ROAD_TASKS = 5
export const ROAD_LEVELS = 10

/** Who goes to this school. */
export const CHILDREN = [
  'rabbit',
  'fox',
  'mouse',
  'pig',
  'bear',
  'dog',
  'cat',
  'frog',
  'cow',
  'monkey',
  'tiger',
  'panda',
] as const satisfies readonly Who[]
export type Child = (typeof CHILDREN)[number]
export type Side = 'left' | 'right'
/** What drives by: every one of them is a picture that looks to the left. */
export const TRAFFIC = [
  'car',
  'bus',
  'taxi',
  'truck',
  'van',
  'motorbike',
  'bicycle',
] as const satisfies readonly EmojiId[]
export const SIRENS = ['ambulance', 'fireengine', 'policecar'] as const satisfies readonly EmojiId[]
export type Vehicle = (typeof TRAFFIC)[number] | (typeof SIRENS)[number]

type Words = {
  key: string
  guide: string
  text: string
  say: string
  /** When it is done together. */
  show: string
  done: string
  who: Child[]
}
/** The red man turns green after a while; on some days she presses the button first, or somebody in a hurry comes along. */
export type LightTask = Words & {
  kind: 'light'
  /** How long it is red, once she has been told. */
  redMs: number
  press: boolean
  siren: Vehicle | null
}
/** Three looks: what is to be seen at each of them. */
export type LookTask = Words & {
  kind: 'look'
  looks: readonly { side: Side; comes: Vehicle | null }[]
  comes: Vehicle | null
}
export const QUIET = ['birds', 'dog', 'rain'] as const
export type Sound = Vehicle | (typeof QUIET)[number]
export type HearTask = Words & { kind: 'hear'; sound: Sound; comes: Vehicle | null }
export type CountTask = Words & { kind: 'count'; many: number }
/** Which side is stopped first, and which one then. */
export type SideTask = Words & { kind: 'side'; order: Side[]; cars: Record<Side, Vehicle> }
export type PickTask = Words & {
  kind: 'pick'
  of: 'spot' | 'sign'
  choices: (SpotId | SignId)[]
  right: number
  why: string[]
}
export type RoadTask = LightTask | LookTask | HearTask | CountTask | SideTask | PickTask

// ------------------------------------------------------------------ what is said

export const ROAD_SAYS = {
  red: 'Wait! The man is still red.',
  green: 'The man is green. Look first, and then walk!',
  press: 'First press the button.',
  siren: 'Listen! Somebody is in a hurry. Let them go first.',
  first: 'First look to the right.',
  then: 'Then look to the left.',
  again: 'And look to the right once more.',
  safe: 'Is it safe to walk now?',
  comes: 'Look, something is coming. Wait!',
  free: 'Nothing is coming. They can walk!',
  heard: 'Something is coming! Listen once more.',
  unheard: 'That was not a car. Nothing is coming.',
  stop: 'Enough! Now hold up the sign.',
  other: 'That is the other side.',
  left: 'This side is the left.',
  right: 'This side is the right.',
  gone: 'Now the road is clear.',
  across: 'Across the road, safe and sound!',
} as const
/** At the end of every level: what she is to remember for the real road. */
export const ROAD_THANKS =
  "Ding dong! Everybody is at school, safe and sound. And you: always hold a grown-up's hand by the road!"
const FOG_SAFE = 'Safe and sound! When you cannot see, always wait for a grown-up.'

const NAMES: Record<Child, string> = {
  rabbit: 'rabbit',
  fox: 'fox',
  mouse: 'mouse',
  pig: 'pig',
  bear: 'bear',
  dog: 'dog',
  cat: 'cat',
  frog: 'frog',
  cow: 'cow',
  monkey: 'monkey',
  tiger: 'tiger',
  panda: 'panda',
}
const MANY = ['', '', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven'] as const
const plural = (who: Child): string => (who === 'fox' ? 'foxes' : who === 'mouse' ? 'mice' : `${NAMES[who]}s`)

// ------------------------------------------------------------------ level by level

type Maker = (rng: Rng, weigh: Weigh) => RoadTask[]
const five = <T>(rng: Rng, pool: readonly T[], weigh: Weigh, key: (one: T) => string) =>
  chooseRound(rng, pool, (one) => weigh(key(one)), ROAD_TASKS, { again: true })
const group = (rng: Rng, most = 3): Child[] =>
  sample(
    rng,
    CHILDREN,
    pick(
      rng,
      Array.from({ length: most }, (_, i) => i + 1),
    ),
  )

const light = (rng: Rng, kind: 'green' | 'button' | 'siren' | 'nosiren'): LightTask => {
  const siren = kind === 'siren' ? pick(rng, SIRENS) : null
  const press = kind === 'button'
  const text = press
    ? 'Press the button, and wait for the green man.'
    : kind === 'green'
      ? 'Wait for the green man. Then they can walk!'
      : 'Wait for the green man. But if there is a siren, let it go first.'
  return {
    kind: 'light',
    key: `road:${kind}`,
    guide: press ? 'road-button' : kind === 'green' ? 'road-green' : 'road-siren',
    text,
    say: text,
    show: press
      ? 'First the button. Then we wait for the green man.'
      : 'Red man: wait. Green man: look, and then walk!',
    done: ROAD_SAYS.across,
    who: group(rng),
    redMs: press ? 5000 : 2600 + Math.floor(rng() * 3) * 1300,
    press,
    siren,
  }
}
const greens: Maker = (rng) => Array.from({ length: ROAD_TASKS }, () => light(rng, 'green'))
const buttons: Maker = (rng) => Array.from({ length: ROAD_TASKS }, () => light(rng, 'button'))

const LOOKS = ['free', 'right', 'left', 'again'] as const
type LookId = (typeof LOOKS)[number]
const look = (rng: Rng, id: LookId): LookTask => {
  const comes = id === 'free' ? null : pick(rng, TRAFFIC)
  const at = { free: -1, right: 0, left: 1, again: 2 }[id]
  const text = 'Look right, look left, and look right again.'
  return {
    kind: 'look',
    key: `road:look-${id}`,
    guide: 'road-look',
    text,
    say: text,
    show: 'First look to the right. That is where the next car comes from.',
    done: ROAD_SAYS.across,
    who: group(rng),
    // What comes from the right at the first look is there at the last one, too, and nearer.
    looks: (['right', 'left', 'right'] as const).map((side, i) => ({
      side,
      comes: i === at || (id === 'right' && i === 2) ? comes : null,
    })),
    comes,
  }
}
const looking: Maker = (rng, weigh) => five(rng, LOOKS, weigh, (id) => `road:look-${id}`).map((id) => look(rng, id))

const HEARD: readonly Sound[] = ['truck', 'motorbike', 'bicycle', 'bus', 'ambulance']
const hear = (rng: Rng, comes: boolean, sound: Sound = pick(rng, comes ? HEARD : QUIET)): HearTask => {
  const vehicle = comes ? (sound as Vehicle) : null
  const text = 'There is fog on the road. Listen! Is something coming?'
  return {
    kind: 'hear',
    key: `road:hear-${comes ? 'car' : 'quiet'}`,
    guide: 'road-hear',
    text,
    say: text,
    show: 'We cannot see it. But we can hear it!',
    done: vehicle ? `It was ${/^[aeiou]/.test(emojiName(vehicle)) ? 'an' : 'a'} ${emojiName(vehicle)}!` : FOG_SAFE,
    who: group(rng),
    sound,
    comes: vehicle,
  }
}
const listening: Maker = (rng, weigh) => {
  const loud = shuffle(rng, HEARD)
  const quiet = shuffle(rng, QUIET)
  return five(rng, [true, false], weigh, (comes) => `road:hear-${comes ? 'car' : 'quiet'}`).map((comes, i) =>
    hear(rng, comes, comes ? loud[i] : quiet[i % quiet.length]),
  )
}

const counted = (rng: Rng, many: number): CountTask => {
  const who = pick(rng, CHILDREN)
  const text = `Let ${numberWord(many)} ${plural(who)} walk. Then hold up the sign.`
  return {
    kind: 'count',
    key: `road:count-${many}`,
    guide: 'road-count',
    text,
    say: text,
    show: 'Count them: one tap, and one of them walks.',
    done: `${MANY[many]} ${plural(who)} are on the other side!`,
    who: Array.from({ length: Math.min(8, many + pick(rng, [1, 2])) }, () => who),
    many,
  }
}
const counting: Maker = (rng, weigh) =>
  five(rng, [2, 3, 4, 5, 6], weigh, (n) => `road:count-${n}`).map((many) => counted(rng, many))

const SIDES: readonly Side[][] = [['left'], ['right'], ['left', 'right'], ['right', 'left']]
const sideKey = (order: readonly Side[]) => `road:side-${order.join('-')}`
const side = (rng: Rng, order: Side[]): SideTask => {
  const [left, right] = sample(rng, TRAFFIC, 2)
  const text =
    order.length === 1
      ? `Stop the cars that come from the ${order[0]}.`
      : `First stop the ${order[0]} side. Then stop the ${order[1]} side.`
  return {
    kind: 'side',
    key: sideKey(order),
    guide: 'road-side',
    text,
    say: text,
    show: `This side is the ${order[0]}.`,
    done: ROAD_SAYS.across,
    who: group(rng, 2),
    order,
    cars: { left, right },
  }
}
const sides: Maker = (rng, weigh) => five(rng, SIDES, weigh, sideKey).map((order) => side(rng, order))

const sirens: Maker = (rng, weigh) =>
  five(rng, ['siren', 'nosiren'] as const, weigh, (kind) => `road:${kind}`).map((kind) => light(rng, kind))

// ------------------------------------------------------------------ places and signs

/** Where to cross and where not, and why. */
export const SPOTS = {
  zebra: 'At the zebra stripes the drivers can see you. Stop and look first!',
  light: 'Where there is a green man, you know when to walk.',
  bridge: 'On the bridge you are high above the cars.',
  police: 'Here somebody stops the cars for you.',
  parked: 'Between parked cars nobody can see you.',
  bend: 'Around the bend you cannot see what is coming.',
  fast: 'There are too many fast cars here.',
} as const
export type SpotId = keyof typeof SPOTS
const GOOD = ['zebra', 'light', 'bridge', 'police'] as const satisfies readonly SpotId[]
const BAD = ['parked', 'bend', 'fast'] as const satisfies readonly SpotId[]
const spot = (rng: Rng, good: (typeof GOOD)[number]): PickTask => {
  const choices = shuffle(rng, [good, ...sample(rng, BAD, 2)])
  const text = 'Where is a good place to cross the road?'
  return {
    kind: 'pick',
    of: 'spot',
    key: `road:spot-${good}`,
    guide: 'road-spot',
    text,
    say: text,
    show: 'Look for stripes, a green man, a bridge or a helper.',
    done: SPOTS[good],
    who: group(rng),
    choices,
    right: choices.indexOf(good),
    why: choices.map((id) => SPOTS[id]),
  }
}
const spots: Maker = (rng, weigh) => five(rng, GOOD, weigh, (id) => `road:spot-${id}`).map((id) => spot(rng, id))

/** What the signs along the road say, and how one asks for them. */
export const SIGNS = {
  stop: ['Which sign tells the cars to stop?', 'This sign says: stop!'],
  cross: ['Which sign shows a place to cross the road?', 'This sign says: you can cross here.'],
  school: ['Which sign says that there are children about?', 'This sign says: children on the road.'],
  bike: ['Which sign is for bicycles?', 'This sign says: here is the way for bicycles.'],
  bus: ['Which sign says where the bus stops?', 'This sign says: the bus stops here.'],
  parking: ['Which sign says where a car can park?', 'This sign says: you can park here.'],
  noentry: ['Which sign says that no car may go in?', 'This sign says: do not go in here.'],
} as const
export type SignId = keyof typeof SIGNS
const SIGN_IDS = Object.keys(SIGNS) as SignId[]
const sign = (rng: Rng, id: SignId): PickTask => {
  const choices = shuffle(rng, [
    id,
    ...sample(
      rng,
      SIGN_IDS.filter((other) => other !== id),
      2,
    ),
  ])
  return {
    kind: 'pick',
    of: 'sign',
    key: `road:sign-${id}`,
    guide: 'road-sign',
    text: SIGNS[id][0],
    say: SIGNS[id][0],
    show: 'Look at the little picture in it, and at its colour.',
    done: SIGNS[id][1],
    who: group(rng),
    choices,
    right: choices.indexOf(id),
    why: choices.map((other) => SIGNS[other][1]),
  }
}
const signs: Maker = (rng, weigh) => five(rng, SIGN_IDS, weigh, (id) => `road:sign-${id}`).map((id) => sign(rng, id))

/** The whole way to school: something of everything. */
const WAY = ['siren', 'look', 'hear', 'side', 'spot', 'sign'] as const
const WAY_KEYS: Record<(typeof WAY)[number], string> = {
  siren: 'road:siren',
  look: 'road:look-again',
  hear: 'road:hear-car',
  side: 'road:side-right-left',
  spot: 'road:spot-bridge',
  sign: 'road:sign-noentry',
}
const way: Maker = (rng, weigh) =>
  five(rng, WAY, weigh, (what) => WAY_KEYS[what]).map((what): RoadTask => {
    switch (what) {
      case 'siren':
        return light(rng, 'siren')
      case 'look':
        return look(rng, 'again')
      case 'hear':
        return hear(rng, true)
      case 'side':
        return side(rng, ['right', 'left'])
      case 'spot':
        return spot(rng, 'bridge')
      case 'sign':
        return sign(rng, 'noentry')
    }
  })

const LEVELS: readonly Maker[] = [greens, buttons, looking, listening, counting, sides, sirens, spots, signs, way]
export const makeRoadRound = (level: number, rng: Rng, weigh: Weigh = evenly): RoadTask[] =>
  LEVELS[Math.min(ROAD_LEVELS, Math.max(1, level)) - 1](rng, weigh)

/** What can be said in a task, apart from the cheers. */
export const roadWordsOf = (task: RoadTask): string[] => [
  task.text,
  task.say,
  task.show,
  task.done,
  ...Object.values(ROAD_SAYS),
  ...(task.kind === 'pick' ? task.why : []),
  ...(task.kind === 'count'
    ? Array.from({ length: 8 }, (_, n) => [String(n + 1), tooMany(n + 1, task.many)]).flat()
    : []),
]
/** She held up the sign too soon, or too late. */
export const tooMany = (n: number, many: number): string =>
  n < many
    ? `Not yet! We are waiting for number ${numberWord(many)}.`
    : n === many + 1
      ? `Oh, one too many! We said ${numberWord(many)}.`
      : `Oh, too many! We said ${numberWord(many)}.`

/** For the grown-up's list. */
export function roadLabel(value: string): string | null {
  const [what, ...more] = value.split('-')
  const id = more.join('-')
  switch (what) {
    case 'green':
      return 'Waiting for the green man'
    case 'button':
      return 'Pressing the button, and then waiting'
    case 'siren':
      return 'Letting an ambulance go first, even when the man is green'
    case 'nosiren':
      return 'Walking when the man is green and there is no siren'
    case 'look':
      return LOOKS.includes(id as LookId)
        ? `Looking right, left and right: ${{ free: 'nothing comes', right: 'a car from the right', left: 'a car from the left', again: 'a car at the last look' }[id as LookId]}`
        : null
    case 'hear':
      return id === 'car' ? 'Hearing that something is coming' : 'Hearing that it was not a car'
    case 'count':
      return Number(id) ? `Letting ${numberWord(Number(id))} walk, and no more` : null
    case 'side':
      return id ? `Stopping the cars: ${id.replace('-', ', then ')}` : null
    case 'spot':
      return id in SPOTS
        ? `A good place to cross: ${{ zebra: 'zebra stripes', light: 'a traffic light', bridge: 'a footbridge', police: 'where somebody helps', parked: '', bend: '', fast: '' }[id as SpotId]}`
        : null
    case 'sign':
      return id in SIGNS
        ? `Road signs: ${SIGNS[id as SignId][1].replace('This sign says: ', '').replace(/[.!]$/, '')}`
        : null
    default:
      return null
  }
}
