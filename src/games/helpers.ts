/**
 * Helper Town: the telephone rings, somebody is in trouble, and she sends the one who can help.
 *
 * Who does what, what they need for it and where they work; then the way to the right house, by what she hears; what
 * comes first and what comes then; and last, when to ring 112 and how.
 */
import {
  HELPER_IDS,
  HELPERS,
  HOUSE_COLORS,
  NOT_URGENT,
  PETS,
  PLACES,
  STORIES,
  TROUBLES,
  URGENT,
  type Case,
  type HelperId,
  type HouseColor,
  type Pet,
  type PlaceId,
  type Story,
  type Trouble,
} from '../data/helpers'
import { chooseRound, evenly, type Weigh } from '../lib/adapt'
import { pick, sample, shuffle, type Rng } from '../lib/random'

export const CALLS = 5
export const HELPERS_LEVELS = 10

type Words = {
  key: string
  /** The first one with this mark is done together. */
  guide: string
  text: string
  say: string
  done: string
  show: string
  /** Who was sent, for the parade at the end. */
  sent: HelperId
}

/** Who can help? Or, in a riddle: who am I? */
export type Call = Words & {
  kind: 'call'
  how: 'pictures' | 'words' | 'riddle'
  trouble: Trouble | null
  choices: HelperId[]
  right: number
  why: string[]
}
/** What is needed for the work. */
export type Need = Words & { kind: 'need'; choices: HelperId[]; right: number; why: string[] }
/** Where somebody works. */
export type Work = Words & { kind: 'work'; places: PlaceId[]; right: number; why: string[] }

export type House = { color: HouseColor; tall: boolean; pet: Pet | null; number: number | null }
export const CLUES = ['tall', 'between', 'pet', 'tree', 'number'] as const
export type Clue = (typeof CLUES)[number]
/** To which house? */
export type Drive = Words & {
  kind: 'drive'
  clue: Clue
  houses: House[]
  /** A tree stands at this end of the street. */
  tree: 'left' | 'right' | null
  right: number
  why: string
}
/** What comes first? */
export type Order = Words & {
  kind: 'order'
  story: Story
  /** How the three are laid out: which part each card shows. */
  cards: number[]
}
/** When do we ring 112? */
export type Ring = Words & { kind: 'ring'; cases: Case[]; right: number }
/** Two at once. */
export type Send = Words & {
  kind: 'send'
  houses: House[]
  helpers: HelperId[]
  goes: [{ helper: HelperId; house: number }, { helper: HelperId; house: number }]
}
export type HelperTask = Call | Need | Work | Drive | Order | Ring | Send

// ---------------------------------------------------------------- what is said

const WHO = 'Who can help?'
const NEED = 'What do I need?'
const FIRST = 'What comes first?'
export const NEXT = 'And what comes next?'
export const LATER = 'That comes later.'
export const WHEN = 'When do we ring 1 1 2?'
export const DIAL = 'Ring 1 1 2!'
export const GROWN_UP = 'Mummy or Daddy can help with that.'
export const AND_THEN = 'And now the other one.'
export const AGAIN = 'Listen once more.'
export const THANKS = 'Thank you, helpers! What a good day in our town!'
/** After the level with the telephone. */
export const REMEMBER = 'Well done! And remember: ring 1 1 2 only when somebody is in danger. Never ring it for fun.'
export const GENERAL = [REMEMBER, NEXT, LATER, WHEN, DIAL, GROWN_UP, AND_THEN, AGAIN, THANKS, FIRST]

const the = (id: HelperId) => `the ${HELPERS[id].name}`
const The = (id: HelperId) => `The ${HELPERS[id].name}`

/** Everything that one job can say. */
export function wordsOf(task: HelperTask): string[] {
  const own = [task.say, task.done, task.show]
  switch (task.kind) {
    case 'call':
    case 'need':
    case 'work':
      return [...own, ...task.why]
    case 'drive':
      return [...own, task.why]
    case 'order':
      return [...own, ...task.story.parts]
    case 'ring':
      return [...own, ...task.cases.map(({ say }) => say)]
    case 'send':
      return own
  }
}

type Maker = (rng: Rng, weigh: Weigh) => HelperTask[]
const five = <T>(rng: Rng, pool: readonly T[], weigh: Weigh, key: (one: T) => string) =>
  chooseRound(rng, pool, (one) => weigh(key(one)), CALLS, { again: true })

// ---------------------------------------------------------------- who, with what, and where

/** Others to choose from, and nobody whose work would be right as well. */
const others = (rng: Rng, id: HelperId, count: number): HelperId[] =>
  sample(
    rng,
    HELPER_IDS.filter((other) => other !== id && other !== HELPERS[id].like),
    count,
  )

const calls =
  (how: 'pictures' | 'words', count: number): Maker =>
  (rng, weigh) => {
    const mark = how === 'words' ? 'read' : 'who'
    return five(rng, HELPER_IDS, weigh, (id) => `help:${mark}-${id}`).map((id): Call => {
      const trouble = pick(
        rng,
        TROUBLES.filter(({ helper }) => helper === id),
      )
      const choices = shuffle(rng, [id, ...others(rng, id, count - 1)])
      return {
        kind: 'call',
        how,
        key: `help:${mark}-${id}`,
        guide: `help:${mark}`,
        text: WHO,
        say: `${trouble.say} ${WHO}`,
        done: trouble.done,
        show: `${The(id)} can help.`,
        sent: id,
        trouble,
        choices,
        right: choices.indexOf(id),
        why: choices.map((other) => `${HELPERS[other].does} ${WHO}`),
      }
    })
  }

const riddles: Maker = (rng, weigh) =>
  five(rng, HELPER_IDS, weigh, (id) => `help:riddle-${id}`).map((id): Call => {
    const choices = shuffle(rng, [id, ...others(rng, id, 2)])
    const ask = 'Who am I?'
    return {
      kind: 'call',
      how: 'riddle',
      key: `help:riddle-${id}`,
      guide: 'help:riddle',
      text: ask,
      say: `${pick(rng, HELPERS[id].riddles)} ${ask}`,
      done: `I am ${the(id)}! ${HELPERS[id].does}`,
      show: `It is ${the(id)}.`,
      sent: id,
      trouble: null,
      choices,
      right: choices.indexOf(id),
      why: choices.map((other) => `${HELPERS[other].does} ${AGAIN}`),
    }
  })

const withTool = HELPER_IDS.filter((id) => HELPERS[id].tool)
const needs: Maker = (rng, weigh) =>
  five(rng, withTool, weigh, (id) => `help:tool-${id}`).map((id): Need => {
    const choices = shuffle(rng, [
      id,
      ...sample(
        rng,
        withTool.filter((other) => other !== id && other !== HELPERS[id].like),
        2,
      ),
    ])
    const { name, need } = HELPERS[id].tool!
    return {
      kind: 'need',
      key: `help:tool-${id}`,
      guide: 'help:tool',
      text: NEED,
      say: `I am ${the(id)}. ${need} ${NEED}`,
      done: `A ${name}! Thank you!`,
      show: `${The(id)} needs a ${name}.`,
      sent: id,
      choices,
      right: choices.indexOf(id),
      why: choices.map((other) => `That is a ${HELPERS[other].tool!.name}. ${need}`),
    }
  })

const withPlace = HELPER_IDS.filter((id) => HELPERS[id].place)
const works: Maker = (rng, weigh) =>
  five(rng, withPlace, weigh, (id) => `help:place-${id}`).map((id): Work => {
    const shown = shuffle(rng, [
      id,
      ...sample(
        rng,
        withPlace.filter((other) => other !== id),
        3,
      ),
    ])
    const places = shown.map((other) => HELPERS[other].place!)
    const ask = `Where does ${the(id)} work?`
    const answer = `${The(id)} works at the ${PLACES[HELPERS[id].place!].name}.`
    return {
      kind: 'work',
      key: `help:place-${id}`,
      guide: 'help:place',
      text: ask,
      say: ask,
      done: answer,
      show: answer,
      sent: id,
      places,
      right: shown.indexOf(id),
      why: places.map((place) => `That is the ${PLACES[place].name}. ${ask}`),
    }
  })

// ---------------------------------------------------------------- to the right house

const plain = (color: HouseColor): House => ({ color, tall: false, pet: null, number: null })
const street = (rng: Rng, count: number): House[] => sample(rng, HOUSE_COLORS, count).map(plain)
/** Numbers that sound alike or look alike: thirteen and thirty, twelve and twenty-one. */
const NUMBERS = [
  [12, 21, 20, 2],
  [13, 30, 31, 3],
  [14, 40, 41, 4],
  [15, 50, 51, 5],
  [16, 60, 61, 6],
  [17, 70, 71, 7],
  [18, 80, 81, 8],
] as const

function driveTask(rng: Rng, clue: Clue): Drive {
  const sent = pick(rng, HELPER_IDS)
  let houses = street(rng, 4)
  let tree: Drive['tree'] = null
  let right = Math.floor(rng() * 4)
  let where = ''
  switch (clue) {
    case 'tall': {
      // Two of each colour, and two of each height: one word alone is not enough.
      const [a, b] = sample(rng, HOUSE_COLORS, 2)
      houses = shuffle(rng, [{ ...plain(a), tall: true }, plain(a), { ...plain(b), tall: true }, plain(b)])
      where = `the ${houses[right].tall ? 'tall' : 'small'} ${houses[right].color} house`
      break
    }
    case 'between':
      right = 1 + Math.floor(rng() * 2)
      where = `the house between the ${houses[right - 1].color} one and the ${houses[right + 1].color} one`
      break
    case 'pet': {
      const pets = shuffle(rng, PETS)
      houses = houses.map((house, i) => ({ ...house, pet: pets[i] }))
      where = `the house with the ${pets[right]} in the window`
      break
    }
    case 'tree':
      tree = rng() < 0.5 ? 'left' : 'right'
      right = tree === 'left' ? 0 : 3
      where = 'the house next to the big tree'
      break
    case 'number': {
      const numbers = shuffle(rng, pick(rng, NUMBERS))
      houses = houses.map((house, i) => ({ ...house, number: numbers[i] }))
      where = `house number ${numbers[right]}`
      break
    }
  }
  const there = `To ${where}!`
  const say = `Where must ${the(sent)} go? ${there}`
  return {
    kind: 'drive',
    clue,
    key: `help:drive-${clue}`,
    guide: 'help:drive',
    // The number stands on the house: written here as well, it would only have to be compared.
    text: clue === 'number' ? 'To which house?' : `To ${where}`,
    say,
    done: `${The(sent)} is there.`,
    show: there,
    why: `${AGAIN} ${there}`,
    sent,
    houses,
    tree,
    right,
  }
}
const drives: Maker = (rng, weigh) =>
  five(rng, CLUES, weigh, (clue) => `help:drive-${clue}`).map((clue) => driveTask(rng, clue))

const sends: Maker = (rng, weigh) =>
  five(rng, HELPER_IDS, weigh, (id) => `help:send-${id}`).map((a): Send => {
    const b = pick(rng, others(rng, a, 3))
    const third = pick(
      rng,
      HELPER_IDS.filter((id) => id !== a && id !== b),
    )
    const houses = street(rng, 4)
    const [x, y] = sample(rng, [0, 1, 2, 3], 2)
    const say = `${The(a)} goes to the ${houses[x].color} house, and ${the(b)} goes to the ${houses[y].color} house.`
    return {
      kind: 'send',
      key: `help:send-${a}`,
      guide: 'help:send',
      text: 'Who goes where?',
      say,
      done: 'Both are there, and both can help!',
      show: say,
      sent: a,
      houses,
      helpers: shuffle(rng, [a, b, third]),
      goes: [
        { helper: a, house: x },
        { helper: b, house: y },
      ],
    }
  })

// ---------------------------------------------------------------- one after the other, and 112

const SENT: Record<string, HelperId> = { letter: 'postman', fire: 'firefighter', house: 'builder', ill: 'doctor' }
const orders: Maker = (rng, weigh) =>
  five(rng, STORIES, weigh, ({ id }) => `help:order-${id}`).map((story): Order => {
    let cards = shuffle(rng, [0, 1, 2])
    // Lying there in the right order already, they would ask nothing.
    if (cards.join('') === '012') cards = [2, 0, 1]
    return {
      kind: 'order',
      key: `help:order-${story.id}`,
      guide: 'help:order',
      text: FIRST,
      say: FIRST,
      done: 'That is how it goes!',
      show: story.parts.join(' '),
      sent:
        SENT[story.id] ?? (['bread', 'cake'].includes(story.id) ? 'baker' : story.id === 'car' ? 'mechanic' : 'farmer'),
      story,
      cards,
    }
  })

const rings: Maker = (rng, weigh) =>
  five(rng, URGENT, weigh, ({ id }) => `help:ring-${id}`).map((urgent): Ring => {
    const cases = shuffle(rng, [urgent, ...sample(rng, NOT_URGENT, 2)])
    return {
      kind: 'ring',
      key: `help:ring-${urgent.id}`,
      guide: 'help:ring',
      text: WHEN,
      say: WHEN,
      done: 'Help is on the way!',
      show: `${urgent.say} ${DIAL}`,
      sent: urgent.sends,
      cases,
      right: cases.indexOf(urgent),
    }
  })

// ---------------------------------------------------------------- a round

const LEVELS: readonly Maker[] = [
  ...[calls('pictures', 2), calls('pictures', 3), needs, works, riddles],
  ...[drives, calls('words', 3), orders, rings, sends],
]

export function makeHelpersRound(level: number, rng: Rng, weigh: Weigh = evenly): HelperTask[] {
  return LEVELS[Math.min(Math.max(level, 1), LEVELS.length) - 1](rng, weigh)
}

const CLUE_NAMES: Record<Clue, string> = {
  tall: 'The tall red house, or the small one',
  between: 'The house between two others',
  pet: 'The house with the cat in the window',
  tree: 'The house next to the tree',
  number: 'House number 13, and not 30',
}
/** For the grown-up's list. */
export function helpLabel(value: string): string | null {
  const [kind, what] = value.split('-')
  const name = HELPERS[what as HelperId]?.name
  switch (kind) {
    case 'who':
      return name ? `What a ${name} does` : null
    case 'riddle':
      return name ? `Riddle: ${name}` : null
    case 'read':
      return name ? `Reading: ${name}` : null
    case 'tool':
      return HELPERS[what as HelperId]?.tool ? `What a ${name} needs: a ${HELPERS[what as HelperId].tool!.name}` : null
    case 'place': {
      const place = HELPERS[what as HelperId]?.place
      return place ? `Where a ${name} works: ${PLACES[place].name}` : null
    }
    case 'send':
      return name ? `Two at once: the ${name} and another one` : null
    case 'drive':
      return CLUE_NAMES[what as Clue] ?? null
    case 'order':
      return STORIES.some(({ id }) => id === what) ? `First, then, and then: ${what}` : null
    case 'ring':
      return URGENT.some(({ id }) => id === what) ? 'When to ring 112' : null
    default:
      return null
  }
}
