/** Story sums and picture graphs: what is told must be true, and must make sense when it is read aloud. */
import { describe, expect, it } from 'vitest'
import { emojiPlural, emojiUrl } from '../data/emoji'
import { GAMES } from '../data/games'
import { NUMBER_WORDS } from '../data/letters'
import { itemLabel } from '../lib/practice'
import { seededRng } from '../lib/random'
import {
  FOODS,
  GRAPH_KINDS,
  WISHES,
  foodName,
  makeKey,
  makeParty,
  partyLevel,
  questionsOf,
  wishOf,
  type Party,
} from './party'
import {
  PLACES,
  STORIES,
  STORY_KINDS,
  makeStories,
  padFor,
  peekabooLevel,
  storyKey,
  type Sign,
  type Story,
  type StoryKind,
} from './peekaboo'

const SEEDS = Array.from({ length: 80 }, (_, i) => i + 1)

const STORY_LEVELS = GAMES.peekaboo.levels.map((_, i) => i + 1)

/** Every story of every level, from many rounds. */
const each = (check: (story: Story, level: number) => void) => {
  for (const level of STORY_LEVELS)
    for (const seed of SEEDS) for (const story of makeStories(level, seededRng(seed))) check(story, level)
}
const wordsOf = (story: Story) => story.beats.map((beat) => beat.say)
const numberIn = (text: string) => Number(/\d+/.exec(text)![0])

/** Works a story out from nothing but its words. */
function fromWords([first, second, third]: string[]): number {
  /** What a sentence does to the number in there. */
  const step = (text: string) => (/ fewer | eats | (out|off|away)\.$/.test(text) ? -numberIn(text) : numberIn(text))
  // How many at first: back from what there is now.
  if (/ some /.test(first)) return numberIn(third) - step(second)
  const start = numberIn(first)
  if (third && /^Now there/.test(third)) return Math.abs(numberIn(third) - start)
  return start + step(second) + (third ? step(third) : 0)
}

describe('story sums', () => {
  it('has the answer that the words lead to', () => {
    each((story) => expect(fromWords(wordsOf(story)), wordsOf(story).join(' ')).toBe(story.answer))
  })

  it('has a number sentence that is true with the answer in it', () => {
    each(({ sum, answer }) => {
      const with_ = (a: number, sign: Sign, b: number) => (sign === '+' ? a + b : a - b)
      expect([sum.left, sum.right, sum.total].filter((n) => n === null)).toHaveLength(1)
      const first = with_(sum.left ?? answer, sum.sign, sum.right ?? answer)
      expect(sum.then ? with_(first, sum.then.sign, sum.then.n) : first).toBe(sum.total ?? answer)
    })
  })

  it('hides exactly as many to count as the answer', () => {
    each((story) => {
      const shown = story.peek.at(-1)!
      expect(shown.filter((one) => one.counted)).toHaveLength(story.answer)
    })
  })

  it('acts out the numbers that it tells', () => {
    each((story) => {
      for (const { say, walk } of story.beats) {
        if (!walk) continue
        if (walk.many === null) expect(say).not.toMatch(/\d/)
        else expect(numberIn(say)).toBe(walk.many)
      }
    })
  })

  it('has every answer on the pad, and a word for it', () => {
    each((story, level) => {
      expect(story.answer).toBeGreaterThanOrEqual(1)
      expect(story.answer).toBeLessThanOrEqual(padFor(level))
      expect(NUMBER_WORDS[story.answer]).toBeTruthy()
    })
  })

  it('says one of a thing and more of a thing as they are said', () => {
    each((story) => {
      const text = [...wordsOf(story), story.ask, story.done, story.why, story.look].filter(Boolean).join(' ')
      expect(text).not.toMatch(/undefined|null| {2}|\.\./)
      // "1 rabbit hops", "2 rabbits hop"
      for (const [, n, noun, verb] of text.matchAll(
        /(\d+) (?:more )?([a-z ]+?) (hops?|runs?|goe?s?|fly|flies|gets?|walks?|climbs?) (?:in|on|out|off|away)/g,
      )) {
        const one = n === '1'
        expect(/s$/.test(verb), `${n} ${noun} ${verb}`).toBe(one)
      }
      expect(text).not.toMatch(/There are 1 |There is ([02-9]|1\d) |there are 1\./)
    })
  })

  it('never gives the answer away before she has it', () => {
    each((story) => {
      const known = wordsOf(story).flatMap((text) => (text.match(/\d+/g) ?? []).map(Number))
      for (const text of [story.ask, story.why, story.look])
        for (const n of text.match(/\d+/g) ?? []) expect(known).toContain(Number(n))
    })
  })

  it('asks for every kind of its level, and for no other', () => {
    for (const level of STORY_LEVELS) {
      const { kinds } = peekabooLevel(level)
      const seen = new Set(SEEDS.flatMap((seed) => makeStories(level, seededRng(seed)).map((story) => story.kind)))
      expect([...seen].sort()).toEqual([...kinds].sort())
    }
    expect(new Set(STORY_LEVELS.flatMap((level) => peekabooLevel(level).kinds)).size).toBe(STORY_KINDS.length)
  })

  it('mixes adding and taking away in a round, so that she has to listen', () => {
    for (const level of [3, 4, 5, 6, 7, 8, 11, 12])
      for (const seed of SEEDS) {
        const signs = new Set(makeStories(level, seededRng(seed)).map((story) => story.sum.sign))
        expect(signs.size, `level ${level}, seed ${seed}`).toBe(2)
      }
  })

  it('goes to another place every time, with another sum', () => {
    for (const level of STORY_LEVELS)
      for (const seed of SEEDS) {
        const round = makeStories(level, seededRng(seed))
        expect(round).toHaveLength(STORIES)
        const places = round.filter((story) => !story.friends).map((story) => story.place.id)
        expect(new Set(places).size).toBe(places.length)
        if (level > 2) expect(new Set(round.map((story) => JSON.stringify(story.sum))).size).toBe(STORIES)
      }
  })

  it('tells of three kinds that are not the same, and no more than fit', () => {
    for (const seed of SEEDS)
      for (const { beats, answer } of makeStories(9, seededRng(seed))) {
        expect(new Set(beats.map((beat) => beat.walk!.who)).size).toBe(3)
        expect(answer).toBeGreaterThanOrEqual(6)
        expect(answer).toBeLessThanOrEqual(14)
      }
  })

  it('has two steps that both matter: the answer is not a number that was told', () => {
    for (const seed of SEEDS)
      for (const { beats, answer, kind } of makeStories(10, seededRng(seed))) {
        expect(beats.map((beat) => beat.walk?.way)).toEqual([
          undefined,
          ...(kind === 'inout' ? ['in', 'out'] : ['out', 'in']),
        ])
        expect(answer).not.toBe(numberIn(beats[0].say))
      }
  })

  it('goes past ten in the last level, every time', () => {
    for (const seed of SEEDS)
      for (const { sum, answer } of makeStories(12, seededRng(seed))) {
        const all = [sum.left ?? answer, sum.right ?? answer, sum.total ?? answer]
        const whole = Math.max(...all)
        expect(whole).toBeGreaterThan(10)
        expect(all.filter((n) => n < 10)).toHaveLength(2)
      }
  })

  it('has a picture and a plural for everyone in every place', () => {
    for (const place of PLACES)
      for (const id of [place.picture, ...place.guests, ...(place.by ?? [])]) {
        expect(emojiUrl(id)).toBeTruthy()
        expect(emojiPlural(id)).toBeTruthy()
      }
  })

  it('tells more of the kind she finds hard', () => {
    const hard = storyKey('went' satisfies StoryKind)
    const times = (weigh?: (key: string) => number) =>
      SEEDS.flatMap((seed) => makeStories(6, seededRng(seed), weigh)).filter((story) => story.key === hard).length
    expect(times((key) => (key === hard ? 4 : 1))).toBeGreaterThan(times())
  })
})

const LEVELS = GAMES.party.levels.map((_, i) => i + 1)
const parties = (check: (party: Party, level: number) => void) => {
  for (const level of LEVELS) for (const seed of SEEDS) check(makeParty(level, seededRng(seed)), level)
}

/** Reads the answer to a question off the graph. */
function fromGraph(ask: string, { foods, votes: lines, each }: Party): number | string {
  const votes = lines.map((n) => n * each)
  const names = foods.map(foodName)
  const of = (name: string) => votes[names.indexOf(name)]
  const only = (n: number) => {
    const found = names.filter((_, i) => votes[i] === n)
    expect(found, ask).toHaveLength(1)
    return found[0]
  }
  let m
  if (/the most/.test(ask)) return only(Math.max(...votes))
  if (/the fewest/.test(ask)) return only(Math.min(...votes))
  if ((m = /How many more friends like (.+) than (.+)\?/.exec(ask))) return of(m[1]) - of(m[2])
  if ((m = /How many fewer friends like (.+) than (.+)\?/.exec(ask))) return of(m[2]) - of(m[1])
  if ((m = /How many friends like (.+) or (.+)\?/.exec(ask))) return of(m[1]) + of(m[2])
  if ((m = /How many friends like (.+)\?/.exec(ask))) return of(m[1])
  if (/altogether/.test(ask)) return votes.reduce((a, b) => a + b, 0)
  if ((m = /Which food (?:do|does only) (\d+) friends? like\?/.exec(ask))) return only(Number(m[1]))
  throw new Error(ask)
}

describe('picture graphs', () => {
  it('has the answer that can be read off the graph', () => {
    parties((party) => {
      for (const { ask, answer } of party.questions) {
        const read = fromGraph(ask, party)
        expect('food' in answer ? foodName(party.foods[answer.food]) : answer.number, ask).toBe(read)
      }
    })
  })

  it('has every number on the pad', () => {
    parties((party) => {
      for (const { answer } of party.questions)
        if ('number' in answer) {
          expect(answer.number).toBeGreaterThanOrEqual(1)
          expect(answer.number).toBeLessThanOrEqual(party.pad)
          expect(NUMBER_WORDS[answer.number]).toBeTruthy()
        }
    })
  })

  it('has the votes that the friends gave, and room for them all', () => {
    parties((party) => {
      party.votes.forEach((n, food) => expect(party.friends.filter((f) => f.wants === food)).toHaveLength(n))
      expect(Math.max(...party.votes)).toBeLessThanOrEqual(party.tall)
      expect(Math.min(...party.votes)).toBeGreaterThanOrEqual(1)
      const faces = party.friends.flatMap((f) => (f.with ? [f.face, f.with] : [f.face]))
      expect(new Set(faces).size).toBe(party.friends.length * party.each)
      expect(party.votes[party.winner]).toBe(Math.max(...party.votes))
    })
  })

  it('lets her put friends on the graph herself, never too many', () => {
    parties((party) => {
      const mine = party.friends.length - party.early
      expect(mine).toBeGreaterThanOrEqual(party.each === 2 ? 3 : 4)
      expect(mine).toBeLessThanOrEqual(party.make ? 16 : 10)
    })
  })

  it('counts what the answer is made of when she needs help', () => {
    parties(({ votes, questions, each }) => {
      for (const { answer, count } of questions) {
        const counted = count.reduce((sum, { food, from }) => sum + votes[food] - from, 0)
        expect(counted * each).toBe('food' in answer ? votes[answer.food] * each : answer.number)
      }
    })
  })

  it('never says the answer in the hint', () => {
    parties(({ questions }) => {
      for (const { ask, hint } of questions)
        for (const n of hint.replace('stands for 2 friends', '').match(/\d+/g) ?? []) expect(ask).toContain(n)
    })
  })

  it('asks five different things, and all kinds of its level over time', () => {
    parties((party) => {
      expect(party.questions).toHaveLength(5)
      expect(new Set(party.questions.map((q) => q.ask)).size).toBe(5)
    })
    for (const level of LEVELS) {
      const seen = new Set(SEEDS.flatMap((seed) => makeParty(level, seededRng(seed)).questions.map((q) => q.kind)))
      expect([...seen].sort()).toEqual(Object.keys(partyLevel(level).kinds).sort())
    }
    expect(new Set(LEVELS.flatMap((level) => Object.keys(partyLevel(level).kinds))).size).toBe(GRAPH_KINDS.length)
  })

  it('says what a star stands for in every hint, where it stands for two', () => {
    for (const seed of SEEDS)
      for (const { hint, kind } of makeParty(10, seededRng(seed)).questions) expect(hint, kind).toContain('2 friends')
  })

  it('has a name for the graphs she makes herself', () => {
    expect(makeParty(8, seededRng(1)).make).toBe('said')
    expect(makeParty(9, seededRng(1)).make).toBe('table')
    for (const make of ['said', 'table'] as const) expect(itemLabel(makeKey(make))).toMatch(/making one/)
  })

  it('reads well with one friend and with many', () => {
    const one = questionsOf('count', ['pizza', 'apple'], [1, 3])
    expect(one[0].done).toBe('Yes! 1 friend likes pizza.')
    expect(one[1].done).toBe('Yes! 3 friends like apples.')
    parties(({ questions }) => {
      for (const { ask, done, hint } of questions)
        expect([ask, done, hint].join(' ')).not.toMatch(/undefined|\b1 friends/)
    })
  })

  it('has a wish and a picture for every food', () => {
    for (const food of Object.keys(FOODS) as (keyof typeof FOODS)[]) {
      expect(emojiUrl(food)).toBeTruthy()
      for (let i = 0; i < WISHES.length; i++)
        expect(wishOf(() => i / WISHES.length, food).toLowerCase()).toContain(foodName(food))
    }
  })
})
