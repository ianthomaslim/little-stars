/**
 * Nature Camp: five things to find out in a round, each in a way that fits it.
 *
 * She shows a ladybird the part of the body, the plant or the bird that is
 * asked for; takes photos of everything that is alive, or made of wood; puts
 * an egg, a caterpillar and a butterfly in their order; tries which material
 * keeps the rain out; and reads riddles. A wrong one is never just wrong: she
 * hears what it is, or sees what comes of it.
 */
import {
  CYCLES,
  EVENTS,
  FIGURES,
  PACKED,
  PURPOSES,
  RIDDLES,
  SENSES,
  TOPICS,
  TRIALS,
  type CycleId,
  type EventId,
  type FigureId,
  type RiddleId,
  type Sense,
  type Stage,
  type Stuff,
  type Topic,
  type TopicId,
  type TrialId,
} from '../data/camp'
import { emojiName, oneOf, type EmojiId } from '../data/emoji'
import { chooseRound, isShaky, evenly, type Weigh } from '../lib/adapt'
import { pick, sample, shuffle, type Rng } from '../lib/random'

export const FINDS = 5
export const CAMP_LEVELS = 10
/** So many photos belong to one topic, among so many things. */
export const SHOTS = 3
const AMONG = 6

type Words = {
  /** What it practises. */
  key: string
  /** The first one with this mark is done together. */
  guide: string
  /** Short, for the bubble. */
  text: string
  say: string
  done: string
  show: string
}

/** The ladybird wants to go to one part of a big picture. */
export type Point = Words & {
  kind: 'point'
  figure: FigureId
  spots: string[]
  right: string
  /** What has happened, for the senses. */
  event: EventId | null
  /** What is said about a wrong part, for each of them. */
  no: Record<string, string>
}
/** Photos of everything that belongs together, or things for the backpack. */
export type Snap = Words & {
  kind: 'snap'
  topic: TopicId
  look: 'camera' | 'backpack'
  things: EmojiId[]
  right: EmojiId[]
  no: Partial<Record<EmojiId, string>>
}
/** From the egg to the butterfly, and round again. */
export type Ring = Words & {
  kind: 'ring'
  cycle: CycleId
  stages: readonly Stage[]
  cards: number[]
  steps: [string, string]
  no: string
}
/** Something is tried out, with one of three materials. */
export type Trial = Words & {
  kind: 'trial'
  trial: TrialId
  stuff: Stuff[]
  right: Stuff
  no: Partial<Record<Stuff, string>>
}
/** A riddle on a board, and four who could have written it. */
export type Riddle = Words & { kind: 'riddle'; who: RiddleId; choices: RiddleId[]; lines: string[]; read: string }

export type CampTask = Point | Snap | Ring | Trial | Riddle

export const FIRE = 'The fire is warm. What a lovely day at the camp!'
export const NEXT = 'And what comes next?'
export const GENERAL = [FIRE, NEXT]

export function wordsOf(task: CampTask): string[] {
  const own = [task.say, task.done, task.show]
  switch (task.kind) {
    case 'riddle':
      return [...own, task.read]
    case 'ring':
      return [...own, ...task.steps, task.no]
    default:
      return [...own, ...Object.values(task.no)]
  }
}

/* ---------------------------------------------- pointing */

/** Two spots have to be this far apart, in the units of the picture, so that each can be tapped on a phone. */
export const APART = 52
const apart = (figure: FigureId, a: string, b: string) => {
  const { spots } = FIGURES[figure]
  return Math.min(...spots[a].at.flatMap(([x, y]) => spots[b].at.map(([u, v]) => Math.hypot(x - u, y - v))))
}
function spotsWith(rng: Rng, figure: FigureId, right: string, most: number): string[] {
  const chosen = [right]
  for (const id of shuffle(rng, Object.keys(FIGURES[figure].spots)))
    if (chosen.length < most && chosen.every((other) => other !== id && apart(figure, other, id) >= APART))
      chosen.push(id)
  return chosen
}

const senseKey = (id: EventId) => `camp:sense-${EVENTS[id].sense}`
function sense(rng: Rng, id: EventId): Point {
  const { sense: right, says } = EVENTS[id]
  const ask = `What do we ${SENSES[right].verb} it with?`
  const all = Object.keys(SENSES) as Sense[]
  return {
    kind: 'point',
    key: senseKey(id),
    guide: 'camp:point',
    text: ask,
    say: `${says} ${ask}`,
    done: SENSES[right].done,
    show: SENSES[right].does,
    figure: 'face',
    spots: shuffle(rng, all),
    right,
    event: id,
    no: Object.fromEntries(all.filter((one) => one !== right).map((one) => [one, `${SENSES[one].does} ${ask}`])),
  }
}

const BODY = Object.keys(FIGURES.child.spots)
/** These are known by most children of four. */
const KNOWN = ['hand', 'tummy', 'cheek', 'chin', 'knee']
function body(rng: Rng, right: string): Point {
  const name = FIGURES.child.spots[right].name
  const ask = `The ladybird wants to sit on the ${name}. Where is the ${name}?`
  const spots = spotsWith(rng, 'child', right, 6)
  return {
    kind: 'point',
    key: `camp:body-${right}`,
    guide: 'camp:point',
    text: `Where is the ${name}?`,
    say: ask,
    done: `That is the ${name}. It tickles!`,
    show: `This is the ${name}.`,
    figure: 'child',
    spots,
    right,
    event: null,
    no: Object.fromEntries(
      spots
        .filter((one) => one !== right)
        .map((one) => [one, `That is the ${FIGURES.child.spots[one].name}. Where is the ${name}?`]),
    ),
  }
}

type PartOf = { figure: 'plant' | 'bird' | 'fish'; part: string }
const PARTS: PartOf[] = (['plant', 'bird', 'fish'] as const).flatMap((figure) =>
  Object.keys(PURPOSES[figure]).map((part) => ({ figure, part })),
)
const partKey = ({ figure, part }: PartOf) => `camp:part-${figure}/${part}`
function purpose(rng: Rng, { figure, part }: PartOf): Point {
  const { ask, done } = PURPOSES[figure][part]
  const spots = spotsWith(rng, figure, part, 4)
  return {
    kind: 'point',
    key: partKey({ figure, part }),
    guide: 'camp:point',
    text: ask,
    say: ask,
    done,
    show: done,
    figure,
    spots,
    right: part,
    event: null,
    // What the wrong one is good for is worth hearing, too.
    no: Object.fromEntries(
      spots.filter((one) => one !== part).map((one) => [one, `${PURPOSES[figure][one].done} ${ask}`]),
    ),
  }
}

/* ---------------------------------------------- photos and the backpack */

const snapKey = (id: TopicId) => `camp:topic-${id}`
function snap(rng: Rng, id: TopicId): Snap {
  const topic: Topic = TOPICS[id]
  const right = sample(rng, topic.right, SHOTS)
  const wrong = sample(rng, topic.wrong, AMONG - SHOTS)
  const packed = PACKED.includes(id)
  return {
    kind: 'snap',
    key: snapKey(id),
    guide: packed ? 'camp:pack' : 'camp:snap',
    topic: id,
    look: packed ? 'backpack' : 'camera',
    text: topic.ask,
    say: topic.ask,
    done: topic.done,
    show: topic.ask,
    things: shuffle(rng, [...right, ...wrong]),
    right,
    no: Object.fromEntries(wrong.map((one) => [one, topic.no(one)])),
  }
}

/* ---------------------------------------------- growing up */

const capital = (words: string) => words[0].toUpperCase() + words.slice(1)
function ring(rng: Rng, cycle: CycleId): Ring {
  const { stages, done } = CYCLES[cycle]
  const [first, second, third, last] = stages.map(({ name }) => name)
  return {
    kind: 'ring',
    key: `camp:ring-${cycle}`,
    guide: 'camp:ring',
    text: 'What comes next?',
    say: `It begins with ${first}. What comes next?`,
    done: `${capital(first)}, ${second}, ${third}, and ${last}. ${done}`,
    show: `First comes ${second}, and then ${third}.`,
    steps: [`${capital(second)}. ${NEXT}`, `${capital(third)}. ${NEXT}`],
    no: 'Not yet. Something else comes before that.',
    cycle,
    stages,
    cards: shuffle(rng, [1, 2, 3]),
  }
}

/* ---------------------------------------------- materials */

function trial(rng: Rng, id: TrialId): Trial {
  const { ask, right, done, wrong, hint } = TRIALS[id]
  return {
    kind: 'trial',
    key: `camp:trial-${id}`,
    guide: 'camp:trial',
    text: ask,
    say: ask,
    done,
    show: hint,
    no: wrong,
    trial: id,
    right,
    stuff: shuffle(rng, [right, ...(Object.keys(wrong) as Stuff[])]),
  }
}

/* ---------------------------------------------- riddles */

const RIDDLE_IDS = Object.keys(RIDDLES) as RiddleId[]
function riddle(rng: Rng, who: RiddleId): Riddle {
  const others: RiddleId[] = []
  for (const id of shuffle(rng, RIDDLE_IDS))
    if (others.length < 3 && [who, ...others].every((one) => RIDDLES[one].family !== RIDDLES[id].family))
      others.push(id)
  const { text } = RIDDLES[who]
  return {
    kind: 'riddle',
    key: `camp:riddle-${who}`,
    guide: 'camp:riddle',
    text: 'Read the riddle!',
    say: 'Read the riddle. Who or what is it?',
    read: `${text} Who or what is it?`,
    done: `It is ${oneOf(who)}!`,
    show: text,
    who,
    choices: shuffle(rng, [who, ...others]),
    lines: text.split('. ').map((line, i, all) => (i < all.length - 1 ? `${line}.` : line)),
  }
}

/* ---------------------------------------------- the levels */

const five = <T>(rng: Rng, pool: readonly T[], weigh: Weigh, key: (one: T) => string) =>
  chooseRound(rng, pool, (one) => weigh(key(one)), FINDS, { again: true })
const snaps = (ids: readonly TopicId[]) => (rng: Rng, weigh: Weigh) =>
  five(rng, ids, weigh, snapKey).map((id) => snap(rng, id))

const LEVELS: readonly ((rng: Rng, weigh: Weigh) => CampTask[])[] = [
  (rng, weigh) =>
    five(rng, Object.keys(SENSES) as Sense[], weigh, (one) => `camp:sense-${one}`).map((one) =>
      sense(
        rng,
        pick(
          rng,
          (Object.keys(EVENTS) as EventId[]).filter((id) => EVENTS[id].sense === one),
        ),
      ),
    ),
  (rng, weigh) => {
    const key = (one: string) => `camp:body-${one}`
    // What is hard for her comes in between what she knows. Until something is, two that most children know are in it.
    if (BODY.some((one) => isShaky(weigh(key(one))))) return five(rng, BODY, weigh, key).map((one) => body(rng, one))
    const known = chooseRound(rng, KNOWN, (one) => weigh(key(one)), 2)
    const rest = chooseRound(rng, BODY.filter((one) => !KNOWN.includes(one)), (one) => weigh(key(one)), 3) // prettier-ignore
    return [known[0], rest[0], known[1], rest[1], rest[2]].map((one) => body(rng, one))
  },
  snaps(['alive', 'things', 'plants', 'animals', 'insects', 'made']),
  (rng, weigh) =>
    five(rng, Object.keys(CYCLES) as CycleId[], weigh, (one) => `camp:ring-${one}`).map((one) => ring(rng, one)),
  (rng, weigh) => five(rng, PARTS, weigh, partKey).map((one) => purpose(rng, one)),
  snaps(['wood', 'metal', 'glass', 'paper', 'cloth']),
  (rng, weigh) =>
    five(rng, Object.keys(TRIALS) as TrialId[], weigh, (one) => `camp:trial-${one}`).map((one) => trial(rng, one)),
  snaps(PACKED),
  snaps(['milk', 'trees', 'ground', 'wool', 'seeds', 'beasts']),
  (rng, weigh) => five(rng, RIDDLE_IDS, weigh, (one) => `camp:riddle-${one}`).map((one) => riddle(rng, one)),
]

export function makeCampRound(level: number, rng: Rng, weigh: Weigh = evenly): CampTask[] {
  return LEVELS[Math.min(Math.max(level, 1), LEVELS.length) - 1](rng, weigh)
}

/** For the grown-up's list. */
export function campLabel(value: string): string | null {
  const [kind, ...rest] = value.split('-')
  const what = rest.join('-')
  switch (kind) {
    case 'sense':
      return Object.hasOwn(SENSES, what) ? `The senses: what we ${SENSES[what as Sense].verb} with` : null
    case 'body':
      return Object.hasOwn(FIGURES.child.spots, what) ? `The body: ${FIGURES.child.spots[what].name}` : null
    case 'part': {
      const [figure, part] = what.split('/')
      return `Parts of a ${figure}: ${part}`
    }
    case 'topic':
      return Object.hasOwn(TOPICS, what) ? TOPICS[what as TopicId].about : null
    case 'ring':
      return Object.hasOwn(CYCLES, what) ? CYCLES[what as CycleId].about : null
    case 'trial':
      return Object.hasOwn(TRIALS, what) ? TRIALS[what as TrialId].about : null
    case 'riddle':
      return Object.hasOwn(RIDDLES, what) ? `A riddle to read: ${emojiName(what as RiddleId)}` : null
  }
  return null
}
