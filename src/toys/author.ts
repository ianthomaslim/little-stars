/**
 * My Own Books: she chooses who a story is about, where it goes and what happens, and every choice changes the
 * sentence and the picture together. What comes out is a book like the others of the shelf (see books/book.ts), and it
 * is read aloud like them.
 */
import type { EmojiId } from '../data/emoji'
import { bare, bookOf, NAME, type Book, type RawPage, type Someone } from '../books/book'
import type { BackdropId } from '../books/places'

// ------------------------------------------------------------------ who

/** Whom a story can be about: herself first of all. */
export const HEROES = {
  me: { called: NAME, art: 'girl', voice: 'girl' },
  bear: { called: 'Bear', art: 'bear', voice: 'deep' },
  rabbit: { called: 'Rabbit', art: 'rabbit', voice: 'small' },
  cat: { called: 'Cat', art: 'cat', voice: 'kind' },
  dog: { called: 'Dog', art: 'dog', voice: 'cheeky' },
  panda: { called: 'Panda', art: 'panda', voice: 'deep' },
  fox: { called: 'Fox', art: 'fox', voice: 'cheeky' },
  mouse: { called: 'Mouse', art: 'mouse', voice: 'small' },
  lion: { called: 'Lion', art: 'lion', voice: 'deep' },
  monkey: { called: 'Monkey', art: 'monkey', voice: 'cheeky' },
  pig: { called: 'Pig', art: 'pig', voice: 'kind' },
  frog: { called: 'Frog', art: 'frog', voice: 'small' },
  tiger: { called: 'Tiger', art: 'tiger', voice: 'deep' },
  grandma: { called: 'Grandma', art: 'grandma', voice: 'old' },
} satisfies Record<string, Someone>
export type HeroId = keyof typeof HEROES
export const HERO_IDS = Object.keys(HEROES) as HeroId[]
/** "the bear", but "Grandma". */
const inText = (who: HeroId) => (who === 'me' ? NAME : who === 'grandma' ? 'Grandma' : `the ${who}`)
const capital = (text: string) => text.charAt(0).toUpperCase() + text.slice(1)

// ------------------------------------------------------------------ where

export type Spot = {
  place: BackdropId
  /** How the story begins there, and how it goes on there. */
  begins: string
  goes: string
}
export const SPOTS = {
  home: { place: 'room', begins: 'One day, at home...', goes: 'Then home again!' },
  garden: { place: 'garden', begins: 'One day, in the garden...', goes: 'Off to the garden!' },
  forest: { place: 'wood', begins: 'One day, in the forest...', goes: 'Off to the forest!' },
  beach: { place: 'shore', begins: 'One day, at the beach...', goes: 'Off to the beach!' },
  village: { place: 'kampung', begins: 'One day, in the village...', goes: 'Off to the village!' },
  town: { place: 'street', begins: 'One day, in the town...', goes: 'Off to the town!' },
  school: { place: 'schoolyard', begins: 'One day, at school...', goes: 'Off to school!' },
  meadow: { place: 'meadow', begins: 'One day, in the meadow...', goes: 'Off to the meadow!' },
  kitchen: { place: 'kitchen', begins: 'One day, in the kitchen...', goes: 'Off to the kitchen!' },
  night: { place: 'villagenight', begins: 'One night, under the stars...', goes: 'Then it was night.' },
  bedroom: { place: 'bedtime', begins: 'One night, at bedtime...', goes: 'Then it was time for bed.' },
  moon: { place: 'moonland', begins: 'One day, on the moon...', goes: 'Off to the moon!' },
} satisfies Record<string, Spot>
export type SpotId = keyof typeof SPOTS
export const SPOT_IDS = Object.keys(SPOTS) as SpotId[]

// ------------------------------------------------------------------ what happens

export type Deed = {
  /** What is on its button. */
  picture: EmojiId
  text: string
  /** The hero and what belongs to it, as the books write it: % is the hero. They stand at 36, on the ground at 95. */
  scene: string
}
export const DEEDS = {
  walk: { picture: 'foot', text: 'went for a walk.', scene: '%:walk 36 95 59 walk' },
  run: { picture: 'trainers', text: 'ran as fast as the wind.', scene: '%:run 36 95 59 run' },
  kite: { picture: 'kite', text: 'flew a kite.', scene: 'kite 61 33 27 sway, %:raise 34 95 59' },
  bike: { picture: 'bicycle', text: 'rode a bike.', scene: '%:ride 38 88 57 bob, bicycle 39 97 48 bob' },
  sleep: { picture: 'zzz', text: 'fell fast asleep.', scene: '%:sleep 38 95 59 snore' },
  eat: { picture: 'apple', text: 'ate a big red apple.', scene: '%:hold 36 95 59 bob, apple 36 74 15 bob' },
  icecream: { picture: 'icecream', text: 'had a big ice cream.', scene: '%:give 34 95 59, icecream 53 72 21' },
  dance: { picture: 'guitar', text: 'danced and danced.', scene: '%:cheer 36 95 59 sway, guitar 11 97 25' },
  sing: {
    picture: 'bird',
    text: 'sang a happy song.',
    scene: '%:hug 36 95 59 sway, bird 63 47 15 float, bird 13 38 13 float',
  },
  drum: { picture: 'drum', text: 'played the drum.', scene: '%:raise 34 95 59 hop, drum 50 97 25 shake' },
  cry: { picture: 'crying', text: 'began to cry.', scene: '%:cry 36 95 59' },
  laugh: { picture: 'party', text: 'laughed and laughed.', scene: '%:cheer 36 95 59 hop' },
  hide: { picture: 'tree', text: 'hid behind a tree.', scene: '%:shy 45 93 52, tree 31 100 71' },
  treasure: { picture: 'gem', text: 'found a treasure.', scene: '%:gasp 29 95 59, gem 54 97 21 bob' },
  present: { picture: 'gift', text: 'got a present.', scene: '%:give 34 95 59, gift 55 79 23 bob' },
  cake: { picture: 'cake', text: 'made a cake.', scene: '%:hold 34 95 59, cake 57 97 30' },
  book: { picture: 'book', text: 'read a book.', scene: '%:sit 36 95 59, book 36 86 18' },
  build: { picture: 'castle', text: 'built a castle.', scene: '%:point 27 95 57, castle 57 97 41 grow' },
  boat: { picture: 'sailboat', text: 'found a little boat.', scene: '%:point 25 95 55, sailboat 57 100 48 bob' },
  rocket: { picture: 'rocket', text: 'saw a rocket.', scene: '%:point 31 95 59, rocket 63 40 36 float' },
  spider: { picture: 'spider', text: 'saw a spider.', scene: '%:gasp 31 95 59, spider 59 97 14 shake' },
  flowers: { picture: 'tulip', text: 'picked some flowers.', scene: '%:hold 36 95 59, tulip 36 77 21 bob' },
  ball: { picture: 'ball', text: 'played with a ball.', scene: '%:cheer 31 95 59 hop, ball 59 97 17 hop' },
  lost: { picture: 'question', text: 'got lost.', scene: '%:droop 36 95 59, question 57 49 18 float' },
} satisfies Record<string, Deed>
export type DeedId = keyof typeof DEEDS
export const DEED_IDS = Object.keys(DEEDS) as DeedId[]

// ------------------------------------------------------------------ and then

/** What somebody says. */
export const SPEECHES = {
  hello: { picture: 'hand', text: 'Hello, everybody!' },
  hungry: { picture: 'cookie', text: 'I am so hungry!' },
  look: { picture: 'eyes', text: 'Look at me!' },
  yum: { picture: 'pizza', text: 'Yum, yum, yum!' },
  ohno: { picture: 'raincloud', text: 'Oh no!' },
  love: { picture: 'heart', text: 'I love you!' },
  where: { picture: 'question', text: 'Where is everybody?' },
  play: { picture: 'ball', text: "Let's play!" },
  hooray: { picture: 'trophy', text: 'Hip, hip, hooray!' },
  tired: { picture: 'moon', text: 'I am so tired.' },
  birthday: { picture: 'cake', text: 'Happy birthday!' },
  night: { picture: 'star', text: 'Good night!' },
} satisfies Record<string, { picture: EmojiId; text: string }>
export type SpeechId = keyof typeof SPEECHES
export const SPEECH_IDS = Object.keys(SPEECHES) as SpeechId[]

// ------------------------------------------------------------------ what she puts in

/** Things to put into the picture wherever she likes, and how high each is. */
export const THINGS = {
  sun: 20,
  rainbow: 34,
  cloud: 20,
  star: 12,
  moon: 18,
  tree: 46,
  sunflower: 30,
  mushroom: 16,
  butterfly: 12,
  bird: 13,
  bee: 9,
  heart: 12,
  balloon: 26,
  tent: 34,
  snowman: 32,
  car: 24,
  teddy: 20,
  crown: 12,
  pizza: 14,
  cupcake: 14,
  elephant: 40,
  duck: 16,
  turtle: 16,
  dinosaur: 46,
  unicorn: 34,
  robot: 32,
} satisfies Partial<Record<EmojiId, number>>
export type ThingId = keyof typeof THINGS
export const THING_IDS = Object.keys(THINGS) as ThingId[]
export const MOST_THINGS = 6
/** A tree stands behind everybody, and a crown sits on top of somebody. */
export const isBehind = (id: ThingId): boolean => THINGS[id] >= 30

/** What the story is like: a word before the name. */
export const MOODS = {
  brave: { picture: 'shield', text: 'Brave' },
  happy: { picture: 'smile', text: 'Happy' },
  sleepy: { picture: 'zzz', text: 'Sleepy' },
  funny: { picture: 'clown', text: 'Funny' },
  hungry: { picture: 'spoon', text: 'Hungry' },
  lucky: { picture: 'gem', text: 'Lucky' },
} satisfies Record<string, { picture: EmojiId; text: string }>
export type MoodId = keyof typeof MOODS
export const MOOD_IDS = Object.keys(MOODS) as MoodId[]
export const COVERS = ['#c9413f', '#d9722b', '#2f8f57', '#2272b9', '#7a4fc0', '#c2478f'] as const

// ------------------------------------------------------------------ a book of hers

export type Placed = { id: ThingId; x: number; y: number }
export type Leaf = {
  who: HeroId
  spot: SpotId
  deed: DeedId
  /** Somebody who comes along. */
  friend?: HeroId
  says?: SpeechId
  things: Placed[]
}
export type Own = { id: number; hero: HeroId; mood: MoodId; cover: number; leaves: Leaf[] }

export const MOST_LEAVES = 10
/** So many books fit on her shelf. */
export const MOST_BOOKS = 12

export const titleOf = ({ hero, mood }: Pick<Own, 'hero' | 'mood'>): string =>
  hero === 'me' ? `${MOODS[mood].text} ${NAME}` : `The ${MOODS[mood].text} ${HEROES[hero].called}`
/** Who wrote it stands on the cover, as on every book. */
export const BY = `by ${NAME}`
/** What happens on a page, in one sentence: "The bear flew a kite." */
export const deedSaid = (who: HeroId, deed: DeedId): string => `${capital(inText(who))} ${DEEDS[deed].text}`
export const friendSaid = (friend: HeroId): string => `Along came ${inText(friend)}!`
/** Where it is: on the first page, and whenever the story moves on to another place. */
export const spotSaid = (leaves: readonly Leaf[], at: number): string | null => {
  const { begins, goes } = SPOTS[leaves[at].spot]
  if (at === 0) return begins
  return leaves[at - 1].spot === leaves[at].spot ? null : goes
}

/** What can be changed: on a page, and on the cover. */
export type Tab = 'who' | 'where' | 'what' | 'friend' | 'says' | 'things' | 'mood' | 'colour'
export type Piece = {
  tab: Tab
  /** What is written, and the whole sentence that it is said in. */
  text: string
  said: string | null
}
/** The sentences of a page, cut where she chose something: each piece has the colour of what it came from. */
export function piecesOn(leaves: readonly Leaf[], at: number): Piece[] {
  const { who, deed, friend, says } = leaves[at]
  const where = spotSaid(leaves, at)
  return [
    ...(where ? [{ tab: 'where', text: where, said: where } as const] : []),
    { tab: 'who', text: capital(inText(who)), said: null },
    { tab: 'what', text: DEEDS[deed].text, said: deedSaid(who, deed) },
    ...(friend ? [{ tab: 'friend', text: friendSaid(friend), said: friendSaid(friend) } as const] : []),
    ...(says ? [{ tab: 'says', text: `“${SPEECHES[says].text}”`, said: SPEECHES[says].text } as const] : []),
  ]
}

/** Everything that is written on a page, as in the other books. */
export function linesOn(leaves: readonly Leaf[], at: number): string[] {
  const { who, deed, friend, says } = leaves[at]
  const where = spotSaid(leaves, at)
  return [
    ...(where ? [where] : []),
    deedSaid(who, deed),
    ...(friend ? [friendSaid(friend)] : []),
    ...(says ? [`${who}: ${SPEECHES[says].text}`] : []),
  ]
}

/** What the picture of a page is made of. */
export function sceneOn({ who, deed, friend, things }: Leaf): string {
  const put = (behind: boolean) =>
    things.filter(({ id }) => isBehind(id) === behind).map(({ id, x, y }) => `${id} ${x} ${y} ${THINGS[id]}`)
  return [
    ...put(true),
    DEEDS[deed].scene.replace('%', who),
    ...(friend ? [`<${friend}:wave 81 95 54`] : []),
    ...put(false),
  ].join(', ')
}

/** Her book, for the same reader as all the others. */
export function asBook(own: Own): Book {
  const { hero, leaves, cover } = own
  const pages: RawPage[] = leaves.map((leaf, i) => [SPOTS[leaf.spot].place, sceneOn(leaf), ...linesOn(leaves, i)])
  return bookOf({
    id: `own${own.id}`,
    title: `${titleOf(own)}, ${BY}`,
    colour: COVERS[cover],
    cast: HEROES,
    cover: [SPOTS[leaves[0]?.spot ?? 'garden'].place, `${hero}:cheer 50 94 66`],
    pages,
  })
}

/** A new page goes on where the last one stopped: the same place, and something else happens. */
export function nextLeaf(leaves: readonly Leaf[], hero: HeroId): Leaf {
  const last = leaves.at(-1)
  const used = new Set(leaves.map(({ deed }) => deed))
  const deed = DEED_IDS.find((id) => !used.has(id)) ?? 'walk'
  return { who: last?.who ?? hero, spot: last?.spot ?? 'garden', deed, things: [] }
}

// ------------------------------------------------------------------ what is kept

const oneOf = <T extends string>(ids: readonly T[], id: unknown): T | undefined => ids.find((one) => one === id)
const inside = (value: unknown, from: number, to: number): number =>
  Math.min(to, Math.max(from, Math.round(Number(value) || 0)))

function cleanLeaf(raw: unknown): Leaf | null {
  const { who, spot, deed, friend, says, things } = (raw ?? {}) as Record<keyof Leaf, unknown>
  const [w, s, d] = [oneOf(HERO_IDS, who), oneOf(SPOT_IDS, spot), oneOf(DEED_IDS, deed)]
  if (!w || !s || !d) return null
  const [f, t] = [oneOf(HERO_IDS, friend), oneOf(SPEECH_IDS, says)]
  return {
    who: w,
    spot: s,
    deed: d,
    ...(f ? { friend: f } : {}),
    ...(t ? { says: t } : {}),
    things: (Array.isArray(things) ? things : []).slice(0, MOST_THINGS).flatMap((one) => {
      const id = oneOf(THING_IDS, one?.id)
      return id ? [{ id, x: inside(one.x, 0, 100), y: inside(one.y, 5, 105) }] : []
    }),
  }
}

/** Her books as they were kept: whatever makes no sense is left out. */
export function cleanBooks(raw: unknown): Own[] {
  const books = Array.isArray((raw as { books?: unknown } | null)?.books) ? (raw as { books: unknown[] }).books : []
  const seen = new Set<number>()
  return books.slice(0, MOST_BOOKS).flatMap((one) => {
    const { id, hero, mood, cover, leaves } = (one ?? {}) as Record<keyof Own, unknown>
    const pages = (Array.isArray(leaves) ? leaves : []).slice(0, MOST_LEAVES).flatMap((leaf) => cleanLeaf(leaf) ?? [])
    const own = Number(id)
    if (!Number.isInteger(own) || own < 1 || seen.has(own) || pages.length === 0) return []
    seen.add(own)
    return [
      {
        id: own,
        hero: oneOf(HERO_IDS, hero) ?? pages[0].who,
        mood: oneOf(MOOD_IDS, mood) ?? 'happy',
        cover: inside(cover, 0, COVERS.length - 1),
        leaves: pages,
      },
    ]
  })
}

// ------------------------------------------------------------------ what is said

export const AUTHOR_SAYS = {
  shelf: 'Tap the plus, and make your own book!',
  who: 'Who is the story about?',
  where: 'Where are they?',
  what: 'What happens?',
  friend: 'Who comes along?',
  says: 'What do they say?',
  things: 'Put in whatever you like!',
  mood: 'What are they like?',
  colour: 'Which colour is your book?',
  more: 'And then? What happens next?',
  full: 'Your book is full! Time to read it.',
  away: 'Shall we throw this book away?',
}

/** Everything in these books that is read aloud, the single words as well. */
export const AUTHOR_ENGLISH: readonly string[] = (() => {
  const lines = [
    ...SPOT_IDS.flatMap((id) => [SPOTS[id].begins, SPOTS[id].goes]),
    ...HERO_IDS.flatMap((who) => [...DEED_IDS.map((deed) => deedSaid(who, deed)), friendSaid(who)]),
    ...SPEECH_IDS.map((id) => SPEECHES[id].text),
    ...HERO_IDS.flatMap((hero) => MOOD_IDS.map((mood) => titleOf({ hero, mood }))),
    BY,
  ]
  const words = new Set(lines.flatMap((line) => line.split(' ').map(bare)).filter((word) => word && word !== NAME))
  return [
    ...lines,
    ...HERO_IDS.flatMap((hero) => MOOD_IDS.map((mood) => `${titleOf({ hero, mood })}, ${BY}`)),
    ...words,
    ...HERO_IDS.map((id) => HEROES[id].called),
    ...Object.values(AUTHOR_SAYS),
  ]
})()
