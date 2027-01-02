/**
 * Silly Photos: reading a whole sentence, and understanding it. A note says what the photo should be, and nobody reads
 * it out: who is on it, what they have, where they are. She sets it all up and presses the button. If something is not
 * right, the word that she has to read again turns yellow. When it is right, the camera flashes, and then she hears
 * what she has read.
 */
import {
  MISTAKEN,
  NEW_WORDS,
  NOTES_CAPTION,
  NOTES_COLOUR,
  NOTES_HAS,
  NOTES_IN,
  NOTES_NO,
  NOTES_PAIR,
  NOTES_RIDDLE,
  NOTES_SHE,
  NOTES_TWO,
  NOTES_WHERE,
  NOUNS,
  READ_COLOURS,
  SAME_SPOT,
  SPOT_IDS,
  WORN_ON,
  wordSaid,
  type Noun,
  type ReadColour,
  type Spot,
} from '../data/photos'
import { chooseRound, type Weigh } from '../lib/adapt'
import { pick, sample, shuffle, type Rng } from '../lib/random'
import type { Friend } from '../toys/dressup'

export const PHOTO_TASKS = 5
export const PHOTO_LEVELS = 10
export const PHOTO_KINDS = ['in', 'colour', 'has', 'where', 'two', 'no', 'caption', 'pair', 'she', 'riddle'] as const
export type Kind = (typeof PHOTO_KINDS)[number]

export type Wear = { noun: Noun; colour: ReadColour | null }
type Person = { who: Friend; wears: readonly Wear[]; without: readonly Noun[] }

/** What a word of a note is about, so that she can be shown the one to read again. */
type About =
  | { part: 'who'; person: number }
  | { part: 'noun' | 'colour'; person: number; wear: number }
  | { part: 'without'; person: number; noun: Noun }
  | { part: 'spot' }
export type NoteWord = { text: string; about: About | null }
export type Note = { text: string; words: readonly NoteWord[]; people: readonly Person[]; spot: Spot | null }

// ------------------------------------------------------------------ reading the marks

const MARK = /\{([^}]+)\}|<([^>]+)>|@([^@]+)@/g

export function parseNote(marked: string): Note {
  const people: { who: Friend; wears: Wear[]; without: Noun[] }[] = []
  let spot: Spot | null = null
  /** The note letter by letter, each with what it is about. */
  const letters: { letter: string; about: About | null }[] = []
  const write = (text: string, about: About | null) => {
    for (const letter of text) letters.push({ letter, about })
  }
  let at = 0
  for (const found of marked.matchAll(MARK)) {
    write(marked.slice(at, found.index), null)
    at = found.index + found[0].length
    const [, whom, what, where] = found
    if (whom) {
      const [who, text = who] = whom.split('=') as [Friend, string?]
      if (people.at(-1)?.who !== who) people.push({ who, wears: [], without: [] })
      write(text, { part: 'who', person: people.length - 1 })
    } else if (where) {
      spot = where as Spot
      write(where, { part: 'spot' })
    } else {
      const person = people.length - 1
      const { wears, without } = people[person]
      if (what.startsWith('+')) {
        const colour = what.slice(1) as ReadColour
        const wear = wears.length - 1
        wears[wear] = { ...wears[wear], colour }
        write(colour, { part: 'colour', person, wear })
      } else if (what.startsWith('-')) {
        const noun = what.slice(1) as Noun
        without.push(noun)
        write(noun, { part: 'without', person, noun })
      } else {
        const [first, second] = what.split(' ')
        const wear = wears.length
        wears.push({ noun: (second ?? first) as Noun, colour: second ? (first as ReadColour) : null })
        if (second) {
          write(first, { part: 'colour', person, wear })
          write(' ', null)
        }
        write(second ?? first, { part: 'noun', person, wear })
      }
    }
  }
  write(marked.slice(at), null)
  const words: NoteWord[] = []
  let begun = false
  for (const { letter, about } of letters) {
    if (letter === ' ') begun = false
    else if (begun) {
      const last = words[words.length - 1]
      words[words.length - 1] = { text: last.text + letter, about: last.about ?? about }
    } else {
      words.push({ text: letter, about })
      begun = true
    }
  }
  return { text: words.map(({ text }) => text).join(' '), words, people, spot }
}

// ------------------------------------------------------------------ the photo she makes

export type Made = {
  who: readonly (Friend | null)[]
  wears: readonly (readonly Wear[])[]
  spot: Spot | null
}
export const sameWear = (one: Wear, other: Wear): boolean => one.noun === other.noun && one.colour === other.colour
export const hasOn = (made: Made, person: number, wear: Wear): boolean =>
  made.wears[person].some((one) => sameWear(one, wear))

/** Puts a thing on somebody, or takes it off again. What was in its place makes way. */
export function dressed(made: Made, person: number, wear: Wear): Made {
  const on = hasOn(made, person, wear)
  const rest = made.wears[person].filter(
    (one) => !sameWear(one, wear) && (on || WORN_ON[one.noun] !== WORN_ON[wear.noun]),
  )
  return { ...made, wears: made.wears.map((all, i) => (i === person ? (on ? rest : [...rest, wear]) : all)) }
}

/** The photo as the note wants it. */
export const asWritten = ({ people, spot }: Note): Made => ({
  who: people.map(({ who }) => who),
  wears: people.map(({ wears }) => wears),
  spot,
})

/** The words that the photo does not agree with yet. */
export function wrongWords(note: Note, made: Made): number[] {
  const wrong = ({ about }: NoteWord): boolean => {
    if (!about) return false
    if (about.part === 'spot') return made.spot !== note.spot
    const person = note.people[about.person]
    const wears = made.wears[about.person]
    if (about.part === 'who') return made.who[about.person] !== person.who
    if (about.part === 'without') return wears.some(({ noun }) => noun === about.noun)
    const wanted = person.wears[about.wear]
    if (wears.some((one) => sameWear(one, wanted))) return false
    // The right thing in the wrong colour: only the colour has to be read again. And the other way round.
    const nearly = wears.find((one) => one.noun === wanted.noun) ?? wears.find((one) => one.colour === wanted.colour)
    if (!nearly || !wanted.colour) return true
    return about.part === 'noun' ? nearly.noun !== wanted.noun : nearly.colour !== wanted.colour
  }
  return note.words.flatMap((word, i) => (wrong(word) ? [i] : []))
}
/** Somebody has something on that is not in the note. */
export const tooMany = (note: Note, made: Made): boolean =>
  made.wears.some((wears, i) => wears.some((one) => !note.people[i].wears.some((wanted) => sameWear(one, wanted))))
export const isRight = (note: Note, made: Made): boolean => wrongWords(note, made).length === 0 && !tooMany(note, made)

// ------------------------------------------------------------------ a task

export type PhotoTask = {
  kind: Kind
  key: string
  guide: string
  text: string
  note: Note
  /** Who there is to choose from. Nobody, if they are on the photo from the start. */
  whos: readonly Friend[]
  /** What each of them can put on. */
  racks: readonly (readonly Wear[])[]
  spots: readonly Spot[]
  start: Made
  /** The photo is there already, and one of these notes belongs to it. */
  notes: readonly Note[]
  right: number
}

export type Step =
  | { row: 'who'; who: Friend }
  | { row: 'wear'; person: number; wear: Wear }
  | { row: 'spot'; spot: Spot }
  | { row: 'shoot' }
/** What has to be done next, for the hand that shows it. */
export function nextStep({ note, whos }: PhotoTask, made: Made): Step {
  const { people, spot } = note
  if (whos.length > 0 && made.who[0] !== people[0].who) return { row: 'who', who: people[0].who }
  for (const [person, { wears }] of people.entries()) {
    const needless = made.wears[person].find((one) => !wears.some((wanted) => sameWear(one, wanted)))
    const missing = wears.find((wanted) => !hasOn(made, person, wanted))
    const wear = missing ?? needless
    if (wear) return { row: 'wear', person, wear }
  }
  if (spot && made.spot !== spot) return { row: 'spot', spot }
  return { row: 'shoot' }
}

// ------------------------------------------------------------------ what is said

export const PHOTO_SAYS = {
  make: 'Read the note, and make the photo.',
  pair: 'Read the note. Who has what?',
  riddle: 'Who wrote this? Make the photo.',
  caption: 'Look at the photo. Which note is right?',
  show: 'Tap what the note says. Then take the photo.',
  this: 'It is this note.',
  word: 'Not yet! Read the yellow word again.',
  words: 'Not yet! Read the yellow words again.',
  many: 'There is one thing too many. Read the note again.',
  first: 'First, who is in the photo?',
} as const
/** What a photographer says before the flash. */
export const CHEESE = ['Say cheese!', 'One, two, three, smile!', 'Look here, and smile!'] as const
export const PHOTO_THANKS = 'What funny photos! Tap one to hear its note.'

const ASKS: Partial<Record<Kind, string>> = {
  pair: PHOTO_SAYS.pair,
  she: PHOTO_SAYS.pair,
  riddle: PHOTO_SAYS.riddle,
  caption: PHOTO_SAYS.caption,
}

// ------------------------------------------------------------------ level by level

const NOTES: Record<Kind, readonly Note[]> = {
  in: NOTES_IN.map(parseNote),
  colour: NOTES_COLOUR.map(parseNote),
  has: NOTES_HAS.map(parseNote),
  where: NOTES_WHERE.map(parseNote),
  two: NOTES_TWO.map(parseNote),
  no: NOTES_NO.map(parseNote),
  caption: NOTES_CAPTION.map(parseNote),
  pair: NOTES_PAIR.map(parseNote),
  she: NOTES_SHE.map(parseNote),
  riddle: NOTES_RIDDLE.map(parseNote),
}
export const notesOf = (kind: Kind): readonly Note[] => NOTES[kind]

const FIRST_FRIENDS: readonly Friend[] = ['cat', 'dog', 'fox', 'frog']
const ALL_FRIENDS: readonly Friend[] = [...FIRST_FRIENDS, 'bear', 'panda', 'rabbit']
const FIRST_NOUNS: readonly Noun[] = ['hat', 'socks', 'boots', 'dress']

export const wearName = ({ noun, colour }: Wear): string => (colour ? `${colour} ${noun}` : noun)
/** What of a note she may have trouble with: it comes back until she can read it. */
function topicOf(kind: Kind, { people, spot }: Note): string {
  if (kind === 'where') return spot!
  if (kind === 'riddle') return people[0].who
  if (kind === 'no') return `no ${people[0].without[0]}`
  return people.flatMap(({ wears }) => wears.map(wearName)).join(', ')
}

const without = <T>(all: readonly T[], ...gone: readonly T[]): T[] => all.filter((one) => !gone.includes(one))

function whosFor(rng: Rng, kind: Kind, who: Friend): Friend[] {
  const known = kind === 'in' || kind === 'colour' || kind === 'has' ? FIRST_FRIENDS : ALL_FRIENDS
  const alike = kind === 'riddle' ? (MISTAKEN[who] ?? []) : []
  const many = kind === 'riddle' ? 4 : 3
  return shuffle(rng, [who, ...alike, ...sample(rng, without(known, who, ...alike), many - 1 - alike.length)])
}

/** With a colour there is the right thing in another colour, and another thing in the right one, so both words count. */
function rackFor(rng: Rng, kind: Kind, wears: readonly Wear[]): Wear[] {
  const [first] = wears
  const nouns = kind === 'in' || kind === 'colour' ? FIRST_NOUNS : NOUNS
  const others = without(nouns, ...wears.map(({ noun }) => noun))
  if (first.colour && wears.length === 1) {
    const colour = pick(rng, without(READ_COLOURS, first.colour))
    const noun = pick(rng, others)
    return shuffle(rng, [first, { ...first, colour }, { ...first, noun }, { noun, colour }])
  }
  const more = sample(rng, others, (kind === 'in' ? 3 : 4) - wears.length)
  return shuffle(rng, [...wears, ...more.map((noun) => ({ noun, colour: null }))])
}

function spotsFor(rng: Rng, spot: Spot, many: number): Spot[] {
  const goesWith = (one: Spot, other: Spot) =>
    !SAME_SPOT.some((pair) => one !== other && pair.includes(one) && pair.includes(other))
  const out: Spot[] = [spot]
  for (const one of shuffle(rng, without(SPOT_IDS, spot)))
    if (out.length < many && out.every((there) => goesWith(one, there))) out.push(one)
  return shuffle(rng, out)
}

/** Two of them, and each could have what the other one has. */
function racksForTwo(rng: Rng, people: readonly Person[]): Wear[][] {
  const [mine, yours] = people.map(({ wears }) => wears[0])
  const used = new Set([mine.noun, yours.noun])
  const noun = pick(
    rng,
    NOUNS.filter((one) => !used.has(one)),
  )
  const third: Wear = { noun, colour: mine.colour && pick(rng, READ_COLOURS) }
  return people.map(() => shuffle(rng, [mine, yours, third]))
}

/** The note that is right, and two in which one thing is different. */
function notesFor(rng: Rng, note: Note): Note[] {
  const [{ who, wears }] = note.people
  const [{ noun, colour }] = wears
  const written = (one: { who: Friend; noun: Noun; colour: ReadColour; spot: Spot }): Note => {
    const at = ['rain', 'snow', 'castle', 'garden'].includes(one.spot) ? 'in' : 'on'
    return parseNote(`The {${one.who}} in the <${one.colour} ${one.noun}> is ${at} the @${one.spot}@.`)
  }
  const right = { who, noun, colour: colour!, spot: note.spot! }
  const changed = [
    { ...right, who: pick(rng, without(ALL_FRIENDS, who)) },
    { ...right, colour: pick(rng, without(READ_COLOURS, right.colour)) },
    { ...right, noun: pick(rng, without(FIRST_NOUNS, noun)) },
    { ...right, spot: pick(rng, without(spotsFor(rng, right.spot, 4), right.spot)) },
  ]
  return shuffle(rng, [note, ...sample(rng, changed, 2).map(written)])
}

export function makePhotoRound(level: number, rng: Rng, weigh: Weigh): PhotoTask[] {
  const kind = PHOTO_KINDS[Math.min(Math.max(level, 1), PHOTO_LEVELS) - 1]
  const keyOf = (note: Note) => `photos:${kind}-${topicOf(kind, note)}`
  return chooseRound(rng, NOTES[kind], (note) => weigh(keyOf(note)), PHOTO_TASKS).map((note): PhotoTask => {
    const { people, spot } = note
    const two = people.length > 1
    const [{ who, wears, without: gone }] = people
    const notes = kind === 'caption' ? notesFor(rng, note) : []
    const ready = two || kind === 'no' || kind === 'caption'
    const nothing: Made = { who: [ready ? who : null], wears: [[]], spot: null }
    const start: Made =
      kind === 'caption'
        ? asWritten(note)
        : two
          ? { who: people.map((one) => one.who), wears: people.map(() => []), spot: null }
          : kind === 'no'
            ? { ...nothing, wears: [shuffle(rng, [{ noun: gone[0], colour: null }, pick(rng, wears)])] }
            : nothing
    const racks =
      kind === 'caption' || kind === 'where'
        ? []
        : two
          ? racksForTwo(rng, people)
          : kind === 'no'
            ? [rackFor(rng, kind, [...wears, { noun: gone[0], colour: null }])]
            : [rackFor(rng, kind, wears)]
    return {
      kind,
      key: keyOf(note),
      guide: `photos-${kind}`,
      text: ASKS[kind] ?? PHOTO_SAYS.make,
      note,
      whos: ready ? [] : whosFor(rng, kind, who),
      racks,
      spots: spot && kind !== 'caption' ? spotsFor(rng, spot, kind === 'where' ? 4 : 3) : [],
      start,
      notes,
      right: notes.indexOf(note),
    }
  })
}

/** Everything that can be said in a task, for the recordings. */
export const photoWordsOf = ({ text, note }: PhotoTask): string[] => [
  text,
  note.text,
  ...Object.values(PHOTO_SAYS),
  ...CHEESE,
  ...NEW_WORDS.map(wordSaid),
]

/** For the grown-up's list. */
export function photosLabel(value: string): string | null {
  const at = value.indexOf('-')
  const [kind, topic] = [value.slice(0, at) as Kind, value.slice(at + 1)]
  if (!PHOTO_KINDS.includes(kind) || !NOTES[kind].some((note) => topicOf(kind, note) === topic)) return null
  if (kind === 'riddle') return `Reading a riddle about the ${topic}`
  return `Reading a sentence with “${topic}”`
}
