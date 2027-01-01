/**
 * Panda TV: a panda has a show, and everybody who comes speaks Chinese. "你喜欢什么？" the panda asks, "我喜欢苹果" says
 * the guest, and she puts the right picture on the air. Who they are, what they like, how old they are, what they can
 * do, who is in the family. At last she is the guest herself, and says it with words of her own choice.
 *
 * This file decides who comes and what is asked. The screen has the studio.
 */
import type { Chinese, Look } from '../data/chinese'
import type { EmojiId } from '../data/emoji'
import {
  AGES,
  ANIMALS,
  ASKS,
  COLOURS,
  FAMILY,
  FOODS,
  GUESTS,
  HAVES,
  PETS,
  RIDDLES,
  SKILLS,
  TASTES,
  tileOf,
  TILES,
  type Ask,
  type Fact,
  type Owned,
  type Said,
  type Tile,
} from '../data/tv'
import { chooseRound, evenly, isShaky, type Weigh } from '../lib/adapt'
import { pick, sample, shuffle, type Rng } from '../lib/random'
import { clearOf, wordKey } from './chinese'
import { roundWithNew } from './newthings'

export const SHOWS = 5
export const TV_LEVELS = 10

export type TvKind = 'who' | 'like' | 'age' | 'can' | 'family' | 'have' | 'not' | 'answer' | 'riddle' | 'me'
const KINDS: readonly TvKind[] = ['who', 'like', 'age', 'can', 'family', 'have', 'not', 'answer', 'riddle', 'me']
export const kindOf = (level: number): TvKind => KINDS[level - 1] ?? 'me'

/** A picture on the table. */
export type Card = {
  id: string
  look: Look
  /** The word for it, which is said when it is not the one. */
  word: Chinese
  /** How many, or how old. */
  count?: number
  /** A whole sentence on a card: one of three answers, or what she would say about herself. */
  said?: Said
}

export type TvTask = {
  key: string
  kind: TvKind
  /** The first of a kind is done together. */
  guide: string
  guest: EmojiId
  /** What the panda asks, and what the guest says. */
  ask: Said
  says: Said
  /** What the question is about: for the last levels, where any of them can come. */
  about: Ask
  cards: Card[]
  /** What belongs on the air, in order: for "I like this, and not that" there are two. */
  wants: string[]
  /** How many candles go on the cake. */
  candles?: number
  /** A word she has not met yet: it is shown first. */
  meet?: Chinese
}

const cardOf = ({ word, look }: Fact): Card => ({ id: word.id, look, word })
const ownedCard = ({ word, look, count }: Owned): Card => ({ id: `${word.id}x${count}`, look, word, count })

/** Nobody asks for a cat as a cat. */
const guestFor = (rng: Rng, looks: readonly Look[], used: Set<EmojiId>): EmojiId => {
  const shown = looks.flatMap(({ emoji, with: beside }) => [emoji, beside])
  const free = GUESTS.filter((one) => !shown.includes(one))
  const guest = pick(rng, free.some((one) => !used.has(one)) ? free.filter((one) => !used.has(one)) : free)
  used.add(guest)
  return guest
}

const others = (rng: Rng, fact: Fact, pool: readonly Fact[], count: number): Fact[] =>
  sample(
    rng,
    pool.filter((one) => one !== fact && clearOf(fact.word, one.word)),
    count,
  )

/** The easiest ones first, but a round never opens with something she finds hard. */
function easyFirst<T>(list: readonly T[], hardness: (item: T) => number, weight: (item: T) => number): T[] {
  const order = [...list].sort((a, b) => hardness(a) - hardness(b))
  const first = order.findIndex((item) => !isShaky(weight(item)))
  return first > 0 ? [order[first], ...order.filter((_, i) => i !== first)] : order
}

type Made = Omit<TvTask, 'kind' | 'guide'>
type Maker = (rng: Rng, weigh: Weigh) => Made[]

/** One word, and a few pictures to choose from. What is new is shown first. */
const oneWord =
  (pool: readonly Fact[], about: Ask, cards: number): Maker =>
  (rng, weigh) => {
    const used = new Set<EmojiId>()
    return roundWithNew(rng, pool, ({ word }) => weigh(wordKey(word)), SHOWS).map(({ item, meet }) => {
      const choices = shuffle(rng, [item, ...others(rng, item, pool, cards - 1)])
      return {
        key: wordKey(item.word),
        // Behind the curtain it is the animal itself, and the family is that of a girl.
        guest:
          about === 'who'
            ? item.look.emoji!
            : about === 'family'
              ? 'girl'
              : guestFor(
                  rng,
                  choices.map(({ look }) => look),
                  used,
                ),
        ask: ASKS[about],
        says: item.said,
        about,
        cards: choices.map(cardOf),
        wants: [item.word.id],
        ...(meet && { meet: item.word }),
      }
    })
  }

const ages: Maker = (rng, weigh) => {
  const used = new Set<EmojiId>()
  const weight = (age: (typeof AGES)[number]) => weigh(wordKey(age.word))
  const chosen = chooseRound(rng, AGES, weight, SHOWS)
  return easyFirst(chosen, ({ years }) => years, weight).map((age) => ({
    key: wordKey(age.word),
    guest: guestFor(rng, [], used),
    ask: ASKS.age,
    says: age.said,
    about: 'age',
    cards: [],
    wants: [],
    candles: age.years,
  }))
}

/** How many, and of what: of four pictures two have the right number, and two the right thing. */
const have: Maker = (rng, weigh) => {
  const used = new Set<EmojiId>()
  const words = [...new Set(HAVES.map(({ word }) => word))]
  const counts = chooseRound(rng, [1, 2, 3, 4], (count) => weigh(`zhtv:have-${count}`), SHOWS, { again: true })
  const things = sample(rng, words, SHOWS)
  return counts.map((count, i) => {
    const word = things[i]
    const other = pick(
      rng,
      words.filter((one) => one !== word && clearOf(word, one)),
    )
    const more = pick(
      rng,
      [1, 2, 3, 4].filter((n) => n !== count),
    )
    const find = (w: Chinese, n: number) => HAVES.find((one) => one.word === w && one.count === n)!
    const right = find(word, count)
    const cards = [right, find(word, more), find(other, count), find(other, more)]
    return {
      key: `zhtv:have-${count}`,
      guest: guestFor(
        rng,
        cards.map(({ look }) => look),
        used,
      ),
      ask: ASKS.have,
      says: right.said,
      about: 'have',
      cards: shuffle(rng, cards.map(ownedCard)),
      wants: [ownedCard(right).id],
    }
  })
}

/** One thing for the heart, and one that is not liked. */
const tastes: Maker = (rng, weigh) => {
  const used = new Set<EmojiId>()
  const key = (word: Chinese) => `zhtv:not-${word.hanzi}`
  const chosen = chooseRound(rng, TASTES, ({ no }) => weigh(key(no.word)), SHOWS)
  return chosen.map(({ yes, no, said }, i) => {
    const more = sample(
      rng,
      FOODS.filter((one) => one !== yes && one !== no),
      i === 0 ? 1 : 2,
    )
    const cards = shuffle(rng, [yes, no, ...more])
    return {
      key: key(no.word),
      guest: guestFor(rng, [], used),
      ask: ASKS.like,
      says: said,
      about: 'like',
      cards: cards.map(cardOf),
      wants: [yes.word.id, no.word.id],
    }
  })
}

/** What can be asked, and one of the answers that fit. */
const ANSWERS = ['who', 'like', 'age', 'can', 'have'] as const satisfies Ask[]
type Answer = (typeof ANSWERS)[number]
function answerTo(rng: Rng, about: Answer, guest: EmojiId): Card {
  const withSaid = (fact: Fact, count?: number): Card => ({
    ...cardOf(fact),
    id: `${about}-${fact.word.id}`,
    said: fact.said,
    ...(count && { count }),
  })
  switch (about) {
    case 'who':
      return withSaid(ANIMALS.find(({ look }) => look.emoji === guest)!)
    case 'like':
      return withSaid(pick(rng, FOODS))
    case 'age': {
      const age = pick(rng, AGES)
      return withSaid(age, age.years)
    }
    case 'can':
      return withSaid(pick(rng, SKILLS))
    case 'have': {
      const owned = pick(
        rng,
        HAVES.filter(({ look }) => look.emoji !== guest),
      )
      return withSaid(owned, owned.count)
    }
  }
}
/** Guests whose own name in Chinese she knows: one of the answers can be "I am a cat". */
const KNOWN_GUESTS = GUESTS.filter((guest) => ANIMALS.some(({ look }) => look.emoji === guest))

/** Three things that the guest could say, and only one of them answers the question. */
const answers: Maker = (rng, weigh) => {
  const key = (about: Answer) => `zhtv:ask-${about}`
  const asked = chooseRound(rng, [...ANSWERS], (about) => weigh(key(about)), SHOWS, { again: true })
  const guests = sample(rng, KNOWN_GUESTS, SHOWS)
  return asked.map((about, i) => {
    const wrong = sample(
      rng,
      ANSWERS.filter((one) => one !== about),
      i === 0 ? 1 : 2,
    )
    const right = answerTo(rng, about, guests[i])
    return {
      key: key(about),
      guest: guests[i],
      ask: ASKS[about],
      says: right.said!,
      about,
      cards: shuffle(rng, [right, ...wrong.map((one) => answerTo(rng, one, guests[i]))]),
      wants: [right.id],
    }
  })
}

/** Somebody behind the curtain tells two things, and she finds out who it is. */
const riddles: Maker = (rng, weigh) => {
  const key = (word: Chinese) => `zhtv:riddle-${word.hanzi}`
  return chooseRound(rng, RIDDLES, ({ word }) => weigh(key(word)), SHOWS).map(({ word, said, never }) => {
    const animal = ANIMALS.find((one) => one.word === word)!
    const pool = ANIMALS.filter((one) => one !== animal && !never.includes(one.word.hanzi))
    return {
      key: key(word),
      guest: word.look.emoji!,
      ask: ASKS.riddle,
      says: said,
      about: 'riddle',
      cards: shuffle(rng, [animal, ...sample(rng, pool, 3)]).map(cardOf),
      wants: [word.id],
    }
  })
}

/** What she can say about herself. Every answer is right. */
const ABOUT_ME = ['like', 'colour', 'can', 'age', 'have'] as const satisfies Ask[]
type AboutMe = (typeof ABOUT_ME)[number]
const MINE: Record<AboutMe, readonly Fact[]> = {
  like: FOODS,
  colour: COLOURS,
  can: SKILLS.filter(({ word }) => word.hanzi !== '睡觉'),
  age: AGES.filter(({ years }) => years >= 4 && years <= 7),
  have: PETS,
}
const aboutMe: Maker = (rng, weigh) => {
  const key = (about: AboutMe) => `zhtv:me-${about}`
  const weight = (about: AboutMe) => weigh(key(about))
  const asked = chooseRound(rng, [...ABOUT_ME], weight, SHOWS, { again: true })
  return easyFirst(asked, (about) => ABOUT_ME.indexOf(about), weight).map((about) => {
    const facts = about === 'age' ? MINE.age : sample(rng, MINE[about], 4)
    return {
      key: key(about),
      guest: 'girl',
      ask: ASKS[about],
      says: facts[0].said,
      about,
      cards: facts.map((fact) => ({
        ...cardOf(fact),
        id: `${about}-${fact.word.id}`,
        said: fact.said,
        ...(about === 'age' && { count: (fact as (typeof AGES)[number]).years }),
      })),
      wants: [],
    }
  })
}

const MAKERS: Record<TvKind, Maker> = {
  who: oneWord(ANIMALS, 'who', 3),
  like: oneWord(FOODS, 'like', 4),
  age: ages,
  can: oneWord(SKILLS, 'can', 4),
  family: oneWord(FAMILY, 'family', 4),
  have,
  not: tastes,
  answer: answers,
  riddle: riddles,
  me: aboutMe,
}

export function makeTvRound(level: number, rng: Rng, weigh: Weigh = evenly): TvTask[] {
  const kind = kindOf(level)
  return MAKERS[kind](rng, weigh).map((made) => ({ ...made, kind, guide: `tv:${kind}` }))
}

// ------------------------------------------------- her own sentence, word by word

/** The words of what she says about herself, in order: 我, 喜欢, 苹果. */
export function tilesOf(about: Ask, { word }: Card): Tile[] {
  switch (about) {
    case 'can':
      return [TILES.me, TILES.can, tileOf(word)]
    case 'have':
      return [TILES.me, TILES.have, tileOf(word)]
    case 'age':
      return [TILES.me, tileOf(word), TILES.years]
    default:
      return [TILES.me, TILES.like, tileOf(word)]
  }
}

/** The same words, mixed up: never in the right order by chance. */
export function mixed(rng: Rng, tiles: readonly Tile[]): Tile[] {
  const order = shuffle(rng, tiles)
  return order.every((tile, i) => tile === tiles[i]) ? [...order.slice(1), order[0]] : order
}

// ------------------------------------------------------------------ for a grown-up

const KEY_NAMES: Record<Answer | AboutMe, string> = {
  who: '你是谁？ Who are you?',
  like: '喜欢 to like',
  colour: 'my favourite colour',
  can: '会 what I can do',
  age: '几岁 how old',
  have: '有 what I have',
}
/** "zhtv:ask-like" in words a parent can read. */
export function tvLabel(value: string): string | null {
  const [kind, what] = value.split('-')
  if (kind === 'have') return `Chinese sentences: I have ${what} of something (我有…)`
  if (kind === 'not') return `Chinese sentences: I do not like ${what} (不喜欢)`
  if (kind === 'riddle') return `Chinese riddles: ${what}`
  if (!(what in KEY_NAMES)) return null
  const name = KEY_NAMES[what as Answer | AboutMe]
  return kind === 'ask' ? `Chinese questions: ${name}` : `Chinese about herself: ${name}`
}

// -------------------------------------------------------------------- in English

/** Said the first time that a kind of show comes, before the panda speaks. */
export const TV_TELLS: Record<TvKind, string> = {
  who: 'This is Panda TV! Somebody is behind the curtain. Listen, and find out who it is.',
  like: 'The guests only speak Chinese. Listen, and find what they like.',
  age: 'How old is the guest today? Put the candles on the cake.',
  can: 'What can the guest do? Find the right picture, and then watch!',
  family: 'Here is a girl with pictures of her family. Who is it? Find the right one.',
  have: 'Listen for two things. How many are there, and what are they?',
  not: 'The guest likes one thing, and does not like the other. Find them both.',
  answer: 'The panda asks something. Which answer fits?',
  riddle: 'Who am I? Listen to both clues, and find the animal.',
  me: 'Today you are the guest! Choose your answer. Then put the words in order.',
}
/** When her own sentence is ready. */
export const TV_ALOUD = 'Now you say it, nice and loud!'
