/**
 * Animal Safari: Twinkle drives past the animals in a jeep, and each time
 * there is a clue: who has a long trunk, who lives in the sea, whose baby is
 * called a calf. She takes a photo of the animal it is about, and five photos
 * fill the album.
 *
 * What it practises is to listen to a whole clue and to think of what she
 * knows about animals: the beginning of science. A wrong animal always says
 * why it is not the one. In the last levels a clue has two halves, and both
 * have to be true.
 */
import { emojiName, withArticle, type EmojiId } from '../data/emoji'
import { CLUES, IN_WATER, TURNED, type Clue, type ClueKind } from '../data/nature'
import { chooseRound, evenly, type Weigh } from '../lib/adapt'
import { pick, sample, shuffle, type Rng } from '../lib/random'

export const PHOTOS = 5

export type Sight = {
  kind: ClueKind
  /** What it practises, so that it comes back while it is shaky. */
  key: string
  /** The animals that look out, and the places of the right ones. */
  animals: EmojiId[]
  right: number[]
  /** For each animal what is so, the right ones and the others: "An owl can fly." */
  facts: string[]
  /** Those that look out of a pond instead of from behind a bush. */
  ponds: boolean[]
  /** What is eaten, on the sign of the jeep. */
  picture: EmojiId | null
  /** The sentences of the riddle on the signpost, hers to read. */
  riddle: string[] | null
  text: string
  say: string
  /** Said with "show me", and after two wrong ones. */
  hint: string
}

export function safariLevel(level: number): { kind: ClueKind; animals: number; find: number } {
  switch (level) {
    case 1:
      return { kind: 'sound', animals: 4, find: 1 }
    case 2:
      return { kind: 'has', animals: 4, find: 1 }
    case 3:
      return { kind: 'can', animals: 4, find: 1 }
    case 4:
      return { kind: 'home', animals: 5, find: 2 }
    case 5:
      return { kind: 'eats', animals: 5, find: 2 }
    case 6:
      return { kind: 'baby', animals: 4, find: 1 }
    case 7:
      return { kind: 'group', animals: 6, find: 2 }
    case 8:
      return { kind: 'not', animals: 5, find: 1 }
    case 9:
      return { kind: 'both', animals: 5, find: 1 }
    default:
      return { kind: 'read', animals: 5, find: 1 }
  }
}

/** With these clues a pond would give the answer away, so that everybody is behind a bush. */
const NO_PONDS: ClueKind[] = ['home', 'group', 'not', 'both', 'read']

const some = (id: EmojiId) => withArticle(emojiName(id)).replace(/^a/, 'A')

/**
 * Takes one from each group in turn, so that with two halves to a clue there
 * is always an animal that fits only the first and one that fits only the second.
 */
function others(clue: Clue, count: number, rng: Rng): [EmojiId, string][] {
  const groups = clue.no.map(([ids, why]) => shuffle(rng, ids).map((id): [EmojiId, string] => [id, why]))
  // A sound or a baby is a group of one: any of them will do.
  const queue = groups.every((group) => group.length === 1) ? [shuffle(rng, groups.flat())] : groups
  const got: [EmojiId, string][] = []
  for (let turn = 0; got.length < count && turn < 20; turn++)
    for (const group of queue) if (got.length < count && group[turn]) got.push(group[turn])
  return got
}

function makeSight(clue: Clue, level: number, rng: Rng, seen: Set<EmojiId>): Sight {
  const { kind, animals, find } = safariLevel(level)
  const turned = kind === 'not'
  let right: [EmojiId, string][]
  let wrong: [EmojiId, string][]
  if (turned) {
    const fresh = clue.no
      .map(([ids, why]) => [ids.filter((id) => !seen.has(id)), why] as const)
      .filter(([ids]) => ids.length)
    const [ids, why] = pick(rng, fresh.length > 0 ? fresh : clue.no)
    right = [[pick(rng, ids), why]]
    wrong = sample(rng, clue.yes, animals - 1).map((id) => [id, clue.is])
  } else {
    const count = clue.two ? Math.min(find, clue.yes.length) : 1
    const fresh = clue.yes.filter((id) => !seen.has(id))
    right = sample(rng, fresh.length >= count ? fresh : clue.yes, count).map((id) => [id, clue.is])
    wrong = others(clue, animals - count, rng)
  }
  right.forEach(([id]) => seen.add(id))
  const all = shuffle(rng, [...right, ...wrong])
  const facts = all.map(([id, what]) => `${some(id)} ${what}.`)
  const at = all.flatMap((one, i) => (right.includes(one) ? [i] : []))
  const ask = turned ? clue.not! : right.length > 1 ? clue.two! : clue.ask
  const told = at.map((i) => facts[i]).join(' ')
  const read = kind === 'read'
  return {
    kind,
    key: `nature:${turned ? 'not-' : ''}${clue.id}`,
    animals: all.map(([id]) => id),
    right: at,
    facts,
    ponds: all.map(([id]) => !NO_PONDS.includes(kind) && IN_WATER.includes(id)),
    picture: turned ? null : (clue.picture ?? null),
    riddle: read ? ask.split('. ').map((line) => line.replace(/\.?$/, '.')) : null,
    text: read ? 'Read the riddle!' : ask,
    say: read ? 'Read the riddle. Who is it?' : kind === 'both' ? `${ask} Who is it?` : ask,
    hint: read ? `${ask} ${told}` : clue.rule ? `${clue.rule} ${told}` : told,
  }
}

const cluesOf = (kind: ClueKind): Clue[] => (kind === 'not' ? TURNED : CLUES[kind])

export function makeSafari(level: number, rng: Rng, weigh: Weigh = evenly): Sight[] {
  const { kind } = safariLevel(level)
  const seen = new Set<EmojiId>()
  const turned = kind === 'not' ? 'not-' : ''
  return chooseRound(rng, cluesOf(kind), (clue) => weigh(`nature:${turned}${clue.id}`), PHOTOS).map((clue) =>
    makeSight(clue, level, rng, seen),
  )
}

/** Said when the first of two is found. */
export const ONE_MORE = 'And one more!'

/** Said of an animal that is not the one: what it is, and why not. */
export function notThatOneSay(sight: Sight, at: number): string {
  return sight.facts[at]
}

export const ALBUM_SAY = 'The album is full. Look at all your photos!'
