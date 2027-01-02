/**
 * Puppet Show: a sentence with a word missing, and a stage where the puppets
 * do whatever the sentence says. She picks the word card that belongs; a
 * wrong word is acted out too, and that is how she sees it is wrong. The
 * last show of a round is her own: any words will do, the sillier the better.
 *
 * This file writes the sentences; the screen puts them on the stage.
 */
import { emojiName, emojiPlural, type EmojiId } from '../data/emoji'
import { chooseRound, evenly, type Weigh } from '../lib/adapt'
import { pick, sample, shuffle, type Rng } from '../lib/random'

export const ACTS = ['jumping', 'sleeping', 'dancing', 'spinning', 'running', 'flying', 'singing'] as const
export type ActId = (typeof ACTS)[number]
export const WHERES = ['in', 'on', 'under', 'behind', 'next to'] as const
export type Where = (typeof WHERES)[number]
export const PROPS = ['box', 'tree', 'bed'] as const
export type Prop = (typeof PROPS)[number]

/** What is to be seen on the stage. */
export type Scene = {
  /** The puppets, all doing the same. Twinkle herself where it is "I". */
  who: EmojiId[] | 'twinkle'
  act?: ActId
  prop?: Prop
  where?: Where
  /** A thing to look at, in place of puppets. */
  thing?: EmojiId
}

export type Card = {
  text: string
  /** A picture beside the word, while the word alone would be too hard. */
  look?: { picture: EmojiId } | { act: ActId } | { where: Where }
  /** What the stage shows when this card is in the gap; the others only wobble. */
  shows?: Partial<Scene>
}

export type ShowKind = 'who' | 'do' | 'where' | 'many' | 'is' | 'an' | 'he' | 'order' | 'own'

export type Show = {
  kind: ShowKind
  /** What it practises, so that it comes back while it is shaky. Her own show follows nothing. */
  key: string | null
  /** The sentence, a word to a place, with its full stop. */
  words: string[]
  /** The places to fill, in order. */
  gaps: number[]
  /** For each gap the cards to choose from. When the words are put in order all gaps share the same cards. */
  cards: Card[][]
  /** For each gap the card that belongs, or null when any will do. */
  right: (number | null)[]
  /** What the stage shows before anything is chosen, and when the sentence is whole. */
  before: Scene
  after: Scene
  /** Shown on screen: with the voice off it gives the whole sentence, unless the picture is enough. */
  text: string
  say: string
  /** The whole sentence, said when it is done. */
  full: string
  /** Said after a wrong card. */
  hint: string
}

export const SHOWS = 5

/** Animals and others that are puppets: each has one plain name and a plain plural. */
const PUPPETS: EmojiId[] = [
  'frog',
  'cat',
  'dog',
  'lion',
  'tiger',
  'bear',
  'monkey',
  'rabbit',
  'pig',
  'cow',
  'elephant',
  'panda',
  'penguin',
  'robot',
  'dragon',
  'duck',
  'chicken',
  'horse',
  'goat',
  'zebra',
]
const HES: EmojiId[] = ['boy', 'man', 'grandpa']
const SHES: EmojiId[] = ['girl', 'woman', 'grandma']
/** Things only: in the stories an animal is a he or a she. */
const ITS: EmojiId[] = ['ball', 'car', 'kite', 'teddy', 'balloon']

/** Things for "a", "an" and "some". */
const ONE_A: EmojiId[] = [
  'banana',
  'ball',
  'hat',
  'pear',
  'lemon',
  'book',
  'kite',
  'drum',
  'spoon',
  'cake',
  'carrot',
  'key',
]
const ONE_AN: EmojiId[] = [
  'apple',
  'egg',
  'orange',
  'onion',
  'umbrella',
  'elephant',
  'octopus',
  'owl',
  'ant',
  'airplane',
]
const SOME: EmojiId[] = ['rice', 'milk', 'bread', 'honey', 'juice', 'cheese', 'water', 'popcorn', 'corn']

const capital = (text: string) => text[0].toUpperCase() + text.slice(1)
const the = (id: EmojiId) => `The ${emojiName(id)}`

export const showKey = (word: string): string => `sen:${word}`

/** Every word or idea a kind of sentence is about. */
const ABOUT: Record<Exclude<ShowKind, 'own'>, readonly string[]> = {
  who: ['who'],
  do: ACTS,
  where: ['in', 'on', 'under'],
  many: ['one', 'more'],
  is: ['am', 'is', 'are'],
  an: ['a', 'an', 'some'],
  he: ['he', 'she', 'it', 'they'],
  order: ['order'],
}

type Level = { kind: Exclude<ShowKind, 'own'>; about?: readonly string[]; pictures?: boolean; long?: boolean }

export function puppetLevel(level: number): Level {
  switch (level) {
    case 1:
      return { kind: 'who', pictures: true }
    case 2:
      return { kind: 'do', pictures: true }
    case 3:
      return { kind: 'where', pictures: true }
    case 4:
      return { kind: 'where', about: WHERES }
    case 5:
      return { kind: 'many' }
    case 6:
      return { kind: 'is' }
    case 7:
      return { kind: 'an' }
    case 8:
      return { kind: 'he' }
    case 9:
      return { kind: 'order' }
    default:
      return { kind: 'order', long: true }
  }
}

/** A bird is in a tree, not on it, so there is no tree to be on. */
const propFor = (where: Where, rng: Rng): Prop => pick(rng, where === 'on' ? PROPS.filter((p) => p !== 'tree') : PROPS)

/** Puts the right card somewhere among the others. */
function deal(right: Card, others: Card[], rng: Rng): { cards: Card[]; at: number } {
  const cards = shuffle(rng, [right, ...others])
  return { cards, at: cards.indexOf(right) }
}

const three = (id: EmojiId): EmojiId[] => [id, id, id]

function makeShow(level: number, about: string, rng: Rng, voice: boolean, used: Set<EmojiId | ActId>): Show {
  const { kind, pictures, about: list, long } = puppetLevel(level)
  const fresh = (from: EmojiId[], count = 1) => {
    const left = from.filter((id) => !used.has(id))
    const got = sample(rng, left.length >= count ? left : from, count)
    got.forEach((id) => used.add(id))
    return got
  }
  /** Something else to do in every sentence, so that no sentence comes twice. */
  const freshAct = () => {
    const act = pick(
      rng,
      ACTS.filter((one) => !used.has(one)),
    )
    used.add(act)
    return act
  }
  /** One card to choose for one gap. */
  const oneGap = (
    words: string[],
    gap: number,
    { cards, at }: { cards: Card[]; at: number },
    rest: Pick<Show, 'before' | 'after' | 'hint'> & Partial<Pick<Show, 'say' | 'text'>>,
  ): Show => {
    const full = words.join(' ')
    return {
      kind,
      key: showKey(about),
      words,
      gaps: [gap],
      cards: [cards],
      right: [at],
      text: voice ? 'Listen, and finish the sentence' : full,
      say: full,
      full,
      ...rest,
    }
  }

  switch (kind) {
    case 'who': {
      const [who, ...others] = fresh(PUPPETS, 3)
      const act = freshAct()
      const card = (id: EmojiId): Card => ({ text: emojiName(id), look: { picture: id }, shows: { who: [id], act } })
      return oneGap(['The', emojiName(who), 'is', `${act}.`], 1, deal(card(who), others.map(card), rng), {
        before: { who: [] },
        after: { who: [who], act },
        hint: `Who is ${act}?`,
      })
    }
    case 'do': {
      const [who] = fresh(PUPPETS)
      const act = about as ActId
      const card = (one: ActId): Card => ({
        text: `${one}.`,
        look: pictures ? { act: one } : undefined,
        shows: { act: one },
      })
      const others = sample(
        rng,
        ACTS.filter((one) => one !== act),
        2,
      )
      return oneGap(['The', emojiName(who), 'is', `${act}.`], 3, deal(card(act), others.map(card), rng), {
        before: { who: [who] },
        after: { who: [who], act },
        hint: `What is the ${emojiName(who)} doing?`,
      })
    }
    case 'where': {
      const [who] = fresh(PUPPETS)
      const where = about as Where
      const prop = propFor(where, rng)
      const card = (one: Where): Card => ({
        text: one,
        look: pictures ? { where: one } : undefined,
        shows: { where: one },
      })
      const others = sample(rng, (list ?? ABOUT.where).filter((one) => one !== where) as Where[], 2)
      return oneGap(
        ['The', emojiName(who), 'is', where, 'the', `${prop}.`],
        3,
        deal(card(where), others.map(card), rng),
        {
          before: { who: [who], prop },
          after: { who: [who], prop, where },
          hint: `Where is the ${emojiName(who)}?`,
        },
      )
    }
    case 'many': {
      const [who, other] = fresh(PUPPETS, 2)
      const many = about === 'more'
      const count = many ? 2 + Math.floor(rng() * 3) : 1
      const [one, more] = [emojiName(who), emojiPlural(who)]
      const { cards, at } = deal(
        { text: `${many ? more : one}.` },
        [{ text: `${many ? one : more}.` }, { text: `${many ? emojiPlural(other) : emojiName(other)}.` }],
        rng,
      )
      return oneGap(
        ['I', 'can', 'see', String(count), `${many ? more : one}.`],
        4,
        { cards, at },
        {
          before: { who: Array.from({ length: count }, () => who) },
          after: { who: Array.from({ length: count }, () => who), act: 'jumping' },
          text: 'How many can you see?',
          say: `Look! ${capital(one)}, or ${more}?`,
          hint: 'More than one has an s at the end.',
        },
      )
    }
    case 'is': {
      const act = freshAct()
      const [who] = fresh(PUPPETS)
      const start = about === 'am' ? 'I' : about === 'is' ? the(who) : `The ${emojiPlural(who)}`
      const scene: Scene = { who: about === 'am' ? 'twinkle' : about === 'is' ? [who] : three(who) }
      const others = ABOUT.is.filter((one) => one !== about).map((text): Card => ({ text }))
      const words = about === 'am' ? ['I'] : start.split(' ')
      return oneGap([...words, about, `${act}.`], words.length, deal({ text: about }, others, rng), {
        before: scene,
        after: { ...scene, act },
        text: `Am, is or are? ${start} … ${act}.`,
        say: `${start}, ${act}. Am, is, or are?`,
        hint: about === 'am' ? 'After I, we say am.' : 'One cat is. Two cats are.',
      })
    }
    case 'an': {
      const [thing] = fresh(about === 'a' ? ONE_A : about === 'an' ? ONE_AN : SOME)
      const others = ABOUT.an.filter((one) => one !== about).map((text): Card => ({ text }))
      return oneGap(['This', 'is', about, `${emojiName(thing)}.`], 2, deal({ text: about }, others, rng), {
        before: { who: [], thing },
        after: { who: [], thing, act: 'jumping' },
        text: `A, an or some? This is … ${emojiName(thing)}.`,
        say: `This is, ${emojiName(thing)}. A, an, or some?`,
        hint:
          about === 'an'
            ? 'Listen to how it starts. Before a, e, i, o, and u, we say an.'
            : about === 'some'
              ? 'We do not count it one by one. So we say some.'
              : 'It is one thing. Listen to how it starts.',
      })
    }
    case 'he': {
      const act = freshAct()
      const who =
        about === 'he'
          ? fresh(HES)
          : about === 'she'
            ? fresh(SHES)
            : about === 'it'
              ? fresh(ITS)
              : [fresh(HES)[0], fresh(SHES)[0]]
      const others = sample(
        rng,
        ABOUT.he.filter((one) => one !== about),
        2,
      ).map((text): Card => ({ text: capital(text) }))
      const many = about === 'they'
      const asked = about === 'it' ? 'What' : 'Who'
      return oneGap([capital(about), many ? 'are' : 'is', `${act}.`], 0, deal({ text: capital(about) }, others, rng), {
        before: { who, act },
        after: { who, act },
        text: `${asked} is ${act}?`,
        say: `${asked} is ${act}?`,
        hint:
          about === 'it'
            ? 'For a thing, we say it.'
            : 'For a boy, we say he. For a girl, we say she. For more than one, we say they.',
      })
    }
    case 'order': {
      const [who] = fresh(PUPPETS)
      const act = freshAct()
      const where = pick(rng, ['in', 'on', 'under', 'behind'] as const)
      const prop = propFor(where, rng)
      const words = long
        ? ['The', emojiName(who), 'is', where, 'the', `${prop}.`]
        : ['The', emojiName(who), 'is', `${act}.`]
      const after: Scene = long ? { who: [who], prop, where } : { who: [who], act }
      const order = mixedUp(words.length, rng)
      const cards = order.map((i): Card => ({ text: words[i] }))
      const full = words.join(' ')
      return {
        kind,
        key: showKey(long ? 'order6' : 'order4'),
        words,
        gaps: words.map((_, i) => i),
        cards: words.map(() => cards),
        right: words.map((_, i) => order.indexOf(i)),
        before: long ? { who: [who], prop } : { who: [who] },
        after,
        text: voice ? 'Put the words in order' : `Put the words in order: ${full}`,
        say: `Put the words in order. ${full}`,
        full,
        hint: 'The first word has a capital letter. The last word has a full stop.',
      }
    }
  }
}

/** Never laid out already in order. */
function mixedUp(count: number, rng: Rng): number[] {
  const inOrder = Array.from({ length: count }, (_, i) => i)
  for (let tries = 0; tries < 20; tries++) {
    const order = shuffle(rng, inOrder)
    if (order.filter((n, i) => n === i).length <= 1) return order
  }
  return inOrder.reverse()
}

/** Her own show: who, doing what, and where. Everything is right. */
export function ownShow(rng: Rng, voice = true): Show {
  const who = sample(rng, PUPPETS, 3)
  const acts = sample(rng, ACTS, 3)
  const places = shuffle(rng, WHERES).slice(0, 3)
  const prop = propFor('on', rng)
  return {
    kind: 'own',
    key: null,
    words: ['The', '', 'is', '', '', 'the', `${prop}.`],
    gaps: [1, 3, 4],
    cards: [
      who.map((id) => ({ text: emojiName(id), look: { picture: id }, shows: { who: [id] } })),
      acts.map((act) => ({ text: act, look: { act }, shows: { act } })),
      places.map((where) => ({ text: where, look: { where }, shows: { where } })),
    ],
    right: [null, null, null],
    before: { who: [], prop },
    after: { who: [], prop },
    text: voice ? 'Your own show! Who is it about?' : 'Your own show! Pick any words you like.',
    say: 'Now make your own show! Who is it about?',
    full: '',
    hint: '',
  }
}

/** The sentences of one round: what it is about takes turns, and the last is her own. */
export function makePuppetRound(level: number, rng: Rng, voice = true, weigh: Weigh = evenly, count = SHOWS): Show[] {
  const { kind, about, long } = puppetLevel(level)
  const list = kind === 'order' ? [long ? 'order6' : 'order4'] : (about ?? ABOUT[kind])
  const used = new Set<EmojiId | ActId>()
  const round = chooseRound(rng, list, (one) => weigh(showKey(one)), count).map((one) =>
    makeShow(level, one, rng, voice, used),
  )
  return [...round, ownShow(rng, voice)]
}

/** What is said when a card is tapped that does not belong. */
export function wrongCardSay(show: Show, gap: number, card: Card, again: boolean): string {
  const word = card.text.replace(/\.$/, '')
  if (show.kind === 'order') return again ? show.hint : `That word comes later. Listen: ${show.full}`
  if (show.kind === 'who') return `That is the ${word}. Listen: ${show.full}`
  if (show.kind === 'do') return `That is ${word}. Listen: ${show.full}`
  if (show.kind === 'where') return `That is ${word} ${show.words.slice(gap + 1).join(' ')} Listen: ${show.full}`
  return show.hint
}
