import { describe, expect, it } from 'vitest'
import { EMOJI_IDS, emojiName, type EmojiId } from '../data/emoji'
import { GAMES, QUIZ_GAME_IDS, ROUND_LENGTH } from '../data/games'
import { LETTER_PICTURES, numberWord } from '../data/letters'
import { JOINED, PICTURE, SHAPE_PICTURES, SHAPE_THINGS, countedAs } from '../data/shapeThings'
import { BY_LETTERS, firstSound, soundAlike } from '../data/sounds'
import { evenly } from '../lib/adapt'
import { hasClip } from '../lib/clips'
import { seededRng } from '../lib/random'
import { countOf, sceneFor } from '../components/scenes'
import { GENERATORS, makeRound } from './index'
import { mightStart, mistakable } from './ispy'
import { buildDeck, missSay } from './memory'
import { RHYMES, nearlyRhyme } from './moreletters'
import { PLACES, USES, type Belonging } from './moreodd'
import { repeats } from './patterns'
import { visualKey, type Question, type Visual } from './types'

const SEEDS = Array.from({ length: 60 }, (_, i) => i + 1)

/** Many questions made straight from one level (no warm-up from the level below). */
function rounds(game: (typeof QUIZ_GAME_IDS)[number], level: number, voice = true): Question[] {
  return SEEDS.flatMap((seed) => {
    const rng = seededRng(seed)
    const used = new Set<string>()
    let last: string | null = null
    return Array.from({ length: ROUND_LENGTH }, () => {
      const q = GENERATORS[game](level, { rng, voice, weight: evenly, practice: false, used, last })
      used.add(q.topic)
      last = q.topic
      return q
    })
  })
}

/** The levels these games had before the ones that are checked for the length of what they say. */
const OLD_LEVELS: Record<(typeof QUIZ_GAME_IDS)[number], number> = {
  numbers: 11,
  bonds: 6,
  sums: 8,
  compare: 7,
  shapes: 6,
  patterns: 6,
  oddone: 6,
  letters: 8,
}

function groupSize(v: Visual): number {
  return v.kind === 'group' ? v.count : 1
}

describe.each(QUIZ_GAME_IDS)('%s', (game) => {
  const levels = GAMES[game].levels.map((_, i) => i + 1)

  it.each(levels)('level %i builds full rounds of well-formed questions', (level) => {
    for (const seed of SEEDS) {
      expect(makeRound(game, level, { rng: seededRng(seed), voice: true, weight: () => 1 })).toHaveLength(ROUND_LENGTH)
    }
    for (const q of rounds(game, level)) {
      expect(q.choices.length).toBeGreaterThanOrEqual(2)
      expect(q.choices.length).toBeLessThanOrEqual(4)
      expect(q.answer).toBeGreaterThanOrEqual(0)
      expect(q.answer).toBeLessThan(q.choices.length)
      expect(q.text).not.toBe('')
      expect(q.kind).not.toBe('')
      // Every question says what to do, how to work it out, and can show the way.
      for (const spoken of [q.say, q.hint, q.coach.reveal, q.coach.intro ?? 'none', q.correctSay]) {
        expect(spoken).not.toBe('')
        expect(spoken).not.toMatch(/undefined|NaN|null/)
      }
      expect(q.say).toMatch(/tap/i)
      expect(q.coach.reveal).toMatch(/tap/i)
      // Anything counted aloud is really in the picture, is counted once, and has not been crossed out.
      const things = sceneFor(q.aid ?? q.stimulus, false)?.things ?? []
      const counted = [...(q.coach.given ?? []), ...(q.coach.count ?? [])]
      expect(new Set(counted).size).toBe(counted.length)
      for (const i of counted) {
        expect(things[i]).toBeDefined()
        expect(things[i].gone).toBeFalsy()
      }
      // Choice keys are unique, and nothing else looks the same as the right answer.
      expect(new Set(q.choices.map((c) => c.key)).size).toBe(q.choices.length)
      const right = visualKey(q.choices[q.answer].visual)
      expect(q.choices.filter((c) => visualKey(c.visual) === right)).toHaveLength(1)
    }
  })

  it.each(levels)('level %i never asks the same thing twice in a row', (level) => {
    for (const seed of SEEDS) {
      const round = makeRound(game, level, { rng: seededRng(seed), voice: true, weight: () => 1 })
      // Skip the warm-up: it comes from the level below and may share a topic.
      for (let i = 2; i < round.length; i++) expect(round[i].topic).not.toBe(round[i - 1].topic)
    }
  })
})

/** On a small phone the bubble holds about this much in its three lines. */
const BUBBLE = 112

describe('words that are shown', () => {
  it.each(QUIZ_GAME_IDS)('fit in the bubble: %s', (game) => {
    const old = OLD_LEVELS[game]
    for (let level = old + 1; level <= GAMES[game].levels.length; level++) {
      for (const q of rounds(game, level)) {
        for (const shown of [q.text, q.coach.intro ?? '', q.coach.reveal, q.correctSay]) {
          expect(shown.length, shown).toBeLessThanOrEqual(BUBBLE)
        }
        for (const c of q.choices) {
          const why = `${c.wrongSay ?? 'Not quite. Try again.'} ${q.hint}`
          expect(why.length, why).toBeLessThanOrEqual(BUBBLE)
        }
      }
    }
  })
})

describe('letters', () => {
  it('hides the letter when it is meant to be heard, and shows it when there is no voice', () => {
    for (const level of [2, 3, 4, 5]) {
      // The first question of a round is a warm-up from the level below.
      const heard = makeRound('letters', level, { rng: seededRng(7), voice: true, weight: () => 1 }).slice(1)
      for (const q of heard) expect(q.stimulus.kind).toBe('none')
      const silent = makeRound('letters', level, { rng: seededRng(7), voice: false, weight: () => 1 })
      for (const q of silent) expect(q.stimulus.kind).toBe('visual')
    }
  })

  it('offers small letters when asking for a small letter', () => {
    for (const q of rounds('letters', 6)) {
      for (const c of q.choices) expect(visualKey(c.visual)).toMatch(/^g:[a-z]$/)
    }
  })

  it('only uses pictures whose spoken name starts with the letter', () => {
    for (const [letter, pictures] of Object.entries(LETTER_PICTURES)) {
      for (const id of pictures) expect(emojiName(id)[0].toUpperCase()).toBe(letter)
    }
  })

  it('never offers a wrong picture that starts with the same sound', () => {
    for (const q of rounds('letters', 7)) {
      const letter = q.topic.slice(-1)
      const sameSound = letter === 'C' || letter === 'K' || letter === 'Q' ? ['C', 'K', 'Q'] : [letter]
      q.choices.forEach((c, i) => {
        if (i === q.answer || c.visual.kind !== 'emoji') return
        expect(sameSound).not.toContain(emojiName(c.visual.id)[0].toUpperCase())
      })
    }
  })
})

describe('letters: first letter of a picture', () => {
  it('asks for the letter the picture starts with, and offers no letter with the same sound', () => {
    for (const q of rounds('letters', 8)) {
      if (q.stimulus.kind !== 'visual' || q.stimulus.visual.kind !== 'emoji') throw new Error('expected a picture')
      const letter = emojiName(q.stimulus.visual.id)[0].toUpperCase()
      expect(q.choices[q.answer].key).toBe(letter)
      const sameSound = ['C', 'K', 'Q'].includes(letter) ? ['C', 'K', 'Q'] : [letter]
      q.choices.forEach((c, i) => {
        if (i !== q.answer) expect(sameSound).not.toContain(c.key)
      })
    }
  })
})

describe('numbers', () => {
  it('counts within the range for each level', () => {
    const limits: [number, number, number][] = [
      [1, 1, 5],
      [2, 3, 10],
      [7, 11, 20],
    ]
    for (const [level, min, max] of limits) {
      for (const q of rounds('numbers', level)) {
        if (q.stimulus.kind !== 'count') throw new Error('expected a counting question')
        expect(q.stimulus.count).toBeGreaterThanOrEqual(min)
        expect(q.stimulus.count).toBeLessThanOrEqual(max)
        expect(q.choices[q.answer].key).toBe(String(q.stimulus.count))
        // Counting aloud ends on the answer.
        expect((q.coach.given?.length ?? 0) + (q.coach.count?.length ?? 0)).toBe(q.stimulus.count)
      }
    }
  })

  it('never offers a number already showing in a "what comes next" row', () => {
    for (const q of rounds('numbers', 4)) {
      if (q.stimulus.kind !== 'sequence') throw new Error('expected a sequence')
      const shown = q.stimulus.items.filter((v) => v !== null).map((v) => visualKey(v))
      for (const c of q.choices) expect(shown).not.toContain(visualKey(c.visual))
      const numbers = shown.map((k) => Number(k.slice(2)))
      expect(q.choices[q.answer].key).toBe(String(numbers[numbers.length - 1] + 1))
    }
  })

  it('gets one more and one less right', () => {
    for (const q of rounds('numbers', 5)) {
      if (q.stimulus.kind === 'sum') {
        expect(q.stimulus.b).toBe(1)
        expect(q.choices[q.answer].key).toBe(String(q.stimulus.a + 1))
        expect(q.coach.count).toHaveLength(q.stimulus.a + 1)
      } else if (q.stimulus.kind === 'takeaway') {
        expect(q.stimulus.gone).toBe(1)
        expect(q.choices[q.answer].key).toBe(String(q.stimulus.total - 1))
        expect(q.coach.count).toHaveLength(q.stimulus.total - 1)
      } else {
        throw new Error('expected pictures to count')
      }
    }
  })

  it('picks the animal standing in the place that was asked for', () => {
    const places = ['first', 'second', 'third', 'fourth', 'fifth']
    for (const q of rounds('numbers', 6)) {
      if (q.stimulus.kind !== 'queue') throw new Error('expected a line of animals')
      const line = q.stimulus.items
      expect(new Set(line).size).toBe(line.length)
      const word = /Who is (\w+) in line/.exec(q.say)?.[1] ?? ''
      const index = word === 'last' ? line.length - 1 : places.indexOf(word)
      expect(index).toBeGreaterThanOrEqual(0)
      expect(q.choices[q.answer].key).toBe(line[index])
      // Every choice is one of the animals in the line.
      for (const c of q.choices) expect(line).toContain(c.key)
    }
  })

  it('hides the number when it is meant to be heard', () => {
    for (const level of [3, 8]) {
      for (const q of makeRound('numbers', level, { rng: seededRng(3), voice: true, weight: () => 1 }).slice(1)) {
        expect(q.stimulus.kind).toBe('none')
        expect(q.text).not.toMatch(/\d/)
      }
    }
  })

  it('leaves one gap in a row of numbers that count on or count back by one', () => {
    for (const q of rounds('numbers', 9)) {
      if (q.stimulus.kind !== 'sequence') throw new Error('expected a sequence')
      const row = q.stimulus.items.map((v) => Number(v ? visualKey(v).slice(2) : q.choices[q.answer].key))
      const step = row[1] - row[0]
      expect(Math.abs(step)).toBe(1)
      row.forEach((n, i) => {
        expect(n).toBe(row[0] + i * step)
        expect(n).toBeGreaterThanOrEqual(1)
        expect(n).toBeLessThanOrEqual(20)
      })
      expect(q.stimulus.items.filter((v) => v === null)).toHaveLength(1)
      // No wrong answer is already in the row.
      q.choices.forEach((c, i) => {
        if (i !== q.answer) expect(row).not.toContain(Number(c.key))
      })
    }
  })

  it('makes the teens from ten and some more', () => {
    for (const q of rounds('numbers', 10)) {
      if (q.stimulus.kind !== 'equation') throw new Error('expected a number sentence')
      expect(q.stimulus.a).toBe(10)
      expect(q.choices[q.answer].key).toBe(String(10 + q.stimulus.b))
      expect(q.coach.given).toHaveLength(10)
      expect(q.coach.count).toHaveLength(q.stimulus.b)
    }
  })

  it('counts in tens up to 100', () => {
    for (const q of rounds('numbers', 11)) {
      const right = Number(q.choices[q.answer].key)
      expect(right % 10).toBe(0)
      expect(right).toBeLessThanOrEqual(100)
      if (q.stimulus.kind === 'sequence') {
        const shown = q.stimulus.items.filter((v) => v !== null).map((v) => Number(visualKey(v).slice(2)))
        expect(shown).toEqual([right - 30, right - 20, right - 10])
        for (const c of q.choices) expect(shown).not.toContain(Number(c.key))
      }
    }
  })
})

/** What the coach's counting comes to: a stick of ten counts for ten. */
function countedTo(q: Question): string {
  return countOf(sceneFor(q.aid ?? q.stimulus, false), [...(q.coach.given ?? []), ...(q.coach.count ?? [])])
}

const answerOf = (q: Question) => Number(q.choices[q.answer].key)

describe('numbers to 100', () => {
  it('shows a number as tens and ones, and counts them to the answer', () => {
    for (const q of rounds('numbers', 12)) {
      if (q.stimulus.kind !== 'blocks') throw new Error('expected sticks and cubes')
      const { n } = q.stimulus
      expect(n).toBeGreaterThan(20)
      expect(n).toBeLessThan(50)
      expect(answerOf(q)).toBe(n)
      expect(countedTo(q)).toBe(String(n))
      expect(q.choices).toHaveLength(4)
    }
  })

  it('hides a number to 100 when it is heard, and offers the digits the other way round', () => {
    for (const q of rounds('numbers', 13)) {
      const n = answerOf(q)
      expect(q.stimulus.kind).toBe('listen')
      expect(q.text).not.toMatch(/\d/)
      expect(q.say).toContain(` ${n}.`)
      if (n % 10 !== Math.floor(n / 10)) {
        expect(q.choices.map((c) => Number(c.key))).toContain((n % 10) * 10 + Math.floor(n / 10))
      }
    }
    for (const q of rounds('numbers', 13, false)) expect(q.stimulus.kind).toBe('visual')
  })

  it('leaves one gap in a row of numbers to 100, and counts along the hundred square', () => {
    const past = new Set<string>()
    for (const q of rounds('numbers', 15)) {
      if (q.stimulus.kind !== 'hundred') throw new Error('expected a row')
      const { row, missing } = q.stimulus
      const step = row[1] - row[0]
      expect(Math.abs(step)).toBe(1)
      row.forEach((n, i) => expect(n).toBe(row[0] + i * step))
      expect(Math.min(...row)).toBeGreaterThan(20)
      expect(Math.max(...row)).toBeLessThanOrEqual(100)
      expect(answerOf(q)).toBe(missing)
      q.choices.forEach((c, i) => {
        if (i !== q.answer) expect(row).not.toContain(Number(c.key))
      })
      const things = sceneFor(q.aid!, false)!.things
      expect(q.coach.count!.map((i) => Number(things[i].says))).toEqual(row)
      past.add(q.itemKey)
    }
    expect([...past].sort()).toEqual(['hop:-1', 'hop:1', 'hop:back-past-ten', 'hop:past-ten'])
  })

  it('works out ten or one more and less', () => {
    for (const q of rounds('numbers', 16)) {
      const [, size, word, n] = /What is (10|1) (more|less) than (\d+)\?/.exec(q.say)!
      const result = Number(n) + Number(size) * (word === 'more' ? 1 : -1)
      expect(answerOf(q)).toBe(result)
      expect(countedTo(q)).toBe(String(result))
      expect(result).toBeGreaterThanOrEqual(10)
      expect(result).toBeLessThanOrEqual(100)
    }
  })

  it('reads number words, and does not say the word before it is found', () => {
    const met = new Set<number>()
    for (const level of [14, 17]) {
      for (const q of rounds('numbers', level)) {
        if (q.stimulus.kind !== 'word') throw new Error('expected a word')
        const n = answerOf(q)
        met.add(n)
        expect(numberWord(n)).toBe(q.stimulus.text)
        expect(level === 14 ? n <= 10 : n > 10).toBe(true)
        for (const spoken of [q.text, q.say, q.hint]) {
          expect(spoken.toLowerCase()).not.toMatch(new RegExp(`\\b(${q.stimulus.text}|${n})\\b`))
        }
        expect(q.choices).toHaveLength(4)
      }
    }
    expect(met.size).toBe(28)
  })
})

describe('shapes, looked at more closely', () => {
  it('never offers another shape that would be right as well', () => {
    for (const q of rounds('shapes', 9)) {
      const shapeOf = (key: string) => SHAPE_THINGS.find((t) => t.name === key)!.shape
      const right = shapeOf(q.choices[q.answer].key)
      expect(q.text).toContain(right)
      const others = q.choices.filter((_, i) => i !== q.answer).map((c) => shapeOf(c.key))
      expect(others).not.toContain(right)
      expect(new Set(others).size).toBe(others.length)
      // A square is a rectangle too.
      if (right === 'rectangle') expect(others).not.toContain('square')
    }
  })

  it('finds a shape again that is turned, and never by its colour', () => {
    for (const q of rounds('shapes', 8)) {
      if (q.stimulus.kind !== 'visual' || q.stimulus.visual.kind !== 'shape') throw new Error('expected a shape')
      const { shape, color } = q.stimulus.visual
      const looks = q.choices.map(({ visual }) => {
        if (visual.kind !== 'shape') throw new Error('expected a shape')
        return visual
      })
      expect(looks.filter((v) => v.shape === shape)).toEqual([looks[q.answer]])
      expect(looks[q.answer].color).not.toBe(color)
      expect(looks[q.answer].turn).toBeGreaterThan(0)
      expect(looks.some((v) => v.color === color)).toBe(true)
      // On its point a square is called a diamond here.
      expect(looks.map((v) => v.shape)).not.toContain('square')
    }
  })

  it('counts every shape of the kind in the picture', () => {
    for (const picture of SHAPE_PICTURES) {
      for (const n of [0, 1, 2]) {
        const parts = picture.draw(n)
        for (const what of picture.asks) {
          const count = parts.filter((p) => countedAs(p) === what).length
          expect(count, `${picture.name} ${what}`).toBeGreaterThanOrEqual(2)
          expect(count, `${picture.name} ${what}`).toBeLessThanOrEqual(7)
        }
        for (const p of parts) {
          // Nothing is so nearly a square that it could be counted as one.
          if (p.shape === 'bar' && p.w !== p.h && picture.asks.includes('square')) {
            expect(Math.max(p.w, p.h) / Math.min(p.w, p.h), picture.name).toBeGreaterThan(1.4)
          }
          expect(p.x).toBeGreaterThanOrEqual(0)
          expect(p.y).toBeGreaterThanOrEqual(0)
          expect(p.x + p.w).toBeLessThanOrEqual(PICTURE.width)
          expect(p.y + p.h).toBeLessThanOrEqual(PICTURE.height)
        }
      }
    }
    for (const q of rounds('shapes', 10)) expect(countedTo(q)).toBe(q.choices[q.answer].key)
  })

  it('pushes two shapes together into one', () => {
    for (const joined of JOINED) {
      const [one, two] = joined.parts.map(({ part }) => part)
      // Together they fill the new shape: the boxes are the same, or lie side by side.
      const w = Math.max(one.x + one.w, two.x + two.w) - Math.min(one.x, two.x)
      const h = Math.max(one.y + one.h, two.y + two.h) - Math.min(one.y, two.y)
      if (joined.makes === 'square' || joined.makes === 'circle') expect(w).toBe(h)
      if (joined.makes === 'rectangle') expect(w).toBe(h * 2)
    }
  })
})

describe('comparing', () => {
  const numbersOf = (q: Question) => q.choices.map((c) => Number(c.key))

  it('asks for the biggest or smallest of three two-digit numbers, often with the same tens', () => {
    let same = 0
    const all = rounds('compare', 8)
    for (const q of all) {
      const values = numbersOf(q)
      expect(new Set(values).size).toBe(3)
      for (const n of values) expect(n).toBeGreaterThan(9)
      expect(answerOf(q)).toBe(q.text.includes('biggest') ? Math.max(...values) : Math.min(...values))
      for (const c of q.choices) expect(c.aid).toBeDefined()
      const tens = values.map((n) => Math.floor(n / 10))
      if (tens.filter((t) => t === Math.floor(answerOf(q) / 10)).length > 1) same++
    }
    expect(same).toBeGreaterThan(all.length / 3)
  })

  it('has one number that is more than, less than or between, and never the number itself', () => {
    for (const q of rounds('compare', 9)) {
      if (q.stimulus.kind !== 'line') throw new Error('expected a number line')
      const { marks, from, to, answer } = q.stimulus
      const fits = (n: number) =>
        q.kind === 'than-more'
          ? n > marks[0]
          : q.kind === 'than-less'
            ? n < marks[0]
            : n > Math.min(...marks) && n < Math.max(...marks)
      const values = numbersOf(q)
      expect(values.filter(fits)).toEqual([answerOf(q)])
      expect(answer).toBe(answerOf(q))
      for (const n of [...values, ...marks]) {
        expect(n).toBeGreaterThan(from)
        expect(n).toBeLessThan(to)
      }
      for (const n of values) expect(marks).not.toContain(n)
    }
  })

  it('cannot be answered from one end only when things do not start together', () => {
    for (const q of rounds('compare', 10)) {
      const sizes = q.choices.map((c) => Number(c.key.split('-')[1]))
      const most = !q.text.includes('shortest')
      expect(sizes[q.answer]).toBe(most ? Math.max(...sizes) : Math.min(...sizes))
      // How far each one reaches: to the right when it lies down, up when it stands.
      const reach = q.choices.map(({ visual }) => {
        if (visual.kind !== 'drawing') throw new Error('expected a drawing')
        const things = visual.parts.filter((p) => p.fill !== 'brown' && p.fill !== '#d9c4a3')
        return q.lay === 'rows'
          ? Math.max(...things.map((p) => p.x + p.w))
          : visual.height - Math.min(...things.map((p) => p.y))
      })
      const others = reach.filter((_, i) => i !== q.answer)
      expect(others.some((r) => (most ? r > reach[q.answer] : r < reach[q.answer]))).toBe(true)
      for (const c of q.choices) {
        for (const visual of [c.visual, c.aid]) {
          if (visual?.kind !== 'drawing') throw new Error('expected a drawing')
          for (const p of visual.parts) {
            expect(p.x).toBeGreaterThanOrEqual(0)
            expect(p.y).toBeGreaterThanOrEqual(0)
            expect(p.x + p.w).toBeLessThanOrEqual(visual.width)
            expect(p.y + p.h).toBeLessThanOrEqual(visual.height)
          }
        }
      }
    }
  })

  it('measures in blocks', () => {
    for (const q of rounds('compare', 11)) {
      if (q.stimulus.kind !== 'bar' || q.aid?.kind !== 'bar') throw new Error('expected blocks')
      const [, by, word] = q.text.match(/is (\d) blocks? (longer|shorter)/) ?? []
      expect(q.aid.change).toBe(word === 'longer' ? Number(by) : -Number(by))
      const right = q.stimulus.n + q.aid.change
      expect(q.choices[q.answer].key).toBe(`blocks-${right}`)
      expect(countedTo(q)).toBe(String(right))
      for (const c of q.choices) expect(Number(c.key.slice(7))).toBeGreaterThan(0)
    }
  })
})

describe('number bonds', () => {
  it('asks for the number that completes the bond', () => {
    for (const level of [1, 2, 3, 4, 5, 6]) {
      for (const q of rounds('bonds', level)) {
        if (q.stimulus.kind !== 'bond') throw new Error('expected a number bond')
        const { a, b, missing } = q.stimulus
        expect(a).toBeGreaterThanOrEqual(1)
        expect(b).toBeGreaterThanOrEqual(1)
        expect(a + b).toBeLessThanOrEqual(10)
        const right = missing === 'whole' ? a + b : missing === 'a' ? a : b
        expect(q.choices[q.answer].key).toBe(String(right))
        // Counting aloud ends on the answer.
        if (q.coach.count) expect(q.coach.count).toHaveLength(right)
      }
    }
  })

  it('shows counters until the last level, and makes ten on level 5', () => {
    for (const q of rounds('bonds', 5)) {
      if (q.stimulus.kind !== 'bond') throw new Error('expected a number bond')
      expect(q.stimulus.a + q.stimulus.b).toBe(10)
      expect(q.stimulus.counters).toBe('first')
      expect(q.stimulus.missing).toBe('b')
    }
    for (const q of rounds('bonds', 6)) {
      if (q.stimulus.kind !== 'bond') throw new Error('expected a number bond')
      expect(q.stimulus.counters).toBe('none')
    }
  })

  it('goes on to 20 with two ten frames, no part above ten', () => {
    for (const level of [7, 8]) {
      for (const q of rounds('bonds', level)) {
        if (q.stimulus.kind !== 'bond') throw new Error('expected a number bond')
        const { a, b, missing } = q.stimulus
        expect(a + b).toBeGreaterThan(10)
        expect(a + b).toBeLessThanOrEqual(20)
        expect(Math.max(a, b)).toBeLessThanOrEqual(10)
        expect(answerOf(q)).toBe(missing === 'whole' ? a + b : missing === 'a' ? a : b)
        // Counting what the walk-through counts gives the answer.
        expect(Number(countedTo(q))).toBe(answerOf(q))
        expect(q.stimulus.counters).toBe(level === 7 ? 'both' : 'none')
        expect(Boolean(q.aid)).toBe(level === 8)
      }
    }
  })

  it('has bonds of tens, those of 100 most of all', () => {
    const wholes = rounds('bonds', 9).map((q) => {
      if (q.stimulus.kind !== 'bond' || q.stimulus.missing === 'whole') throw new Error('expected a missing part')
      const { a, b, missing } = q.stimulus
      for (const n of [a, b]) expect(n % 10).toBe(0)
      expect(answerOf(q)).toBe(missing === 'a' ? a : b)
      expect(Number(countedTo(q))).toBe(answerOf(q))
      for (const c of q.choices) expect(Number(c.key) % 10).toBe(0)
      return a + b
    })
    expect(Math.max(...wholes)).toBe(100)
    expect(wholes.filter((w) => w === 100).length).toBeGreaterThan(wholes.length / 4)
  })

  it('makes adding and taking away out of one bond', () => {
    for (const q of rounds('bonds', 10)) {
      if (q.stimulus.kind !== 'family') throw new Error('expected a family of facts')
      const { a, b, tokens } = q.stimulus
      expect(a).not.toBe(b)
      expect(holds(tokens)).toBe(true)
      expect([a, b, a + b].map(String)).toContain(String(answerOf(q)))
      expect(Number(countedTo(q))).toBe(answerOf(q))
      // The other numbers of the bond are there to choose from.
      for (const n of [a, b, a + b]) expect(q.choices.map((c) => c.key)).toContain(String(n))
    }
  })
})

describe('add and take away', () => {
  it('adds pictures correctly and stays within the total for the level', () => {
    for (const [level, max] of [
      [1, 5],
      [2, 10],
    ]) {
      for (const q of rounds('sums', level)) {
        if (q.stimulus.kind !== 'sum') throw new Error('expected an adding question')
        const total = q.stimulus.a + q.stimulus.b
        expect(total).toBeLessThanOrEqual(max)
        expect(q.choices[q.answer].key).toBe(String(total))
        expect(q.coach.count).toHaveLength(total)
      }
    }
  })

  it('takes pictures away correctly, always leaving at least one', () => {
    for (const [level, max] of [
      [3, 5],
      [4, 10],
    ]) {
      for (const q of rounds('sums', level)) {
        if (q.stimulus.kind !== 'takeaway') throw new Error('expected a taking-away question')
        const left = q.stimulus.total - q.stimulus.gone
        expect(q.stimulus.total).toBeLessThanOrEqual(max)
        expect(left).toBeGreaterThanOrEqual(1)
        expect(q.choices[q.answer].key).toBe(String(left))
        expect(q.coach.count).toHaveLength(left)
      }
    }
  })

  it('works out number sentences, with counters only where the level says so', () => {
    const levels: [number, boolean, number][] = [
      [5, true, 10],
      [6, true, 10],
      [7, false, 10],
      [8, true, 18],
      [9, true, 9],
    ]
    for (const [level, counters, max] of levels) {
      for (const q of rounds('sums', level)) {
        if (q.stimulus.kind !== 'equation') throw new Error('expected a number sentence')
        const { a, b, op } = q.stimulus
        const result = op === '+' ? a + b : a - b
        expect(result).toBeGreaterThanOrEqual(1)
        expect(result).toBeLessThanOrEqual(max)
        expect(q.stimulus.counters).toBe(counters)
        expect(q.choices[q.answer].key).toBe(String(result))
        expect(q.text).toContain(`${a} ${op === '+' ? '+' : '−'} ${b}`)
        if (counters) expect((q.coach.given?.length ?? 0) + (q.coach.count?.length ?? 0)).toBe(result)
      }
    }
  })
})

/** Works out a number sentence such as 4 + 5 = 9 or 6 + 4 + 3 = 13. */
function holds(tokens: string[]): boolean {
  let value = Number(tokens[0])
  let i = 1
  for (; tokens[i] !== '='; i += 2) value += Number(tokens[i + 1]) * (tokens[i] === '+' ? 1 : -1)
  return value === Number(tokens[i + 1])
}

describe('number sentences with the picture held back', () => {
  const ALL: [game: 'sums' | 'numbers', level: number][] = [
    ['sums', 10],
    ['sums', 11],
    ['sums', 12],
    ['sums', 13],
    ['sums', 14],
    ['numbers', 16],
  ]

  it.each(ALL)('%s level %i has one right answer, and the picture counts to it', (game, level) => {
    for (const q of rounds(game, level)) {
      if (q.stimulus.kind !== 'sentence' || q.aid?.kind !== 'sentence') throw new Error('expected a number sentence')
      const { tokens, gap } = q.stimulus
      expect(q.stimulus.under).toBeUndefined()
      expect(holds(tokens)).toBe(true)
      expect(q.choices[q.answer].key).toBe(tokens[gap])
      q.choices.forEach((c, i) => {
        expect(holds(tokens.map((t, at) => (at === gap ? c.key : t)))).toBe(i === q.answer)
        expect(Number(c.key)).toBeGreaterThan(0)
      })
      expect(countedTo(q)).toBe(tokens[gap])
      // The question can be read from the screen, with the gap in the same place.
      if (game === 'sums') {
        expect(q.text).toBe(tokens.map((t, at) => (at === gap ? '?' : t)).join(' '))
        expect(q.coach.reveal).toContain(`Tap the number ${tokens[gap]}.`)
      }
    }
  })

  it('never goes past a ten when ones are added or taken away', () => {
    for (const q of rounds('sums', 12)) {
      if (q.stimulus.kind !== 'sentence') throw new Error('expected a number sentence')
      const [n, , , , result] = q.stimulus.tokens.map(Number)
      expect(Math.floor(result / 10)).toBe(Math.floor(n / 10))
      expect(result % 10).not.toBe(0)
    }
    for (const q of rounds('sums', 13)) {
      if (q.stimulus.kind !== 'sentence') throw new Error('expected a number sentence')
      const [n, , , , result] = q.stimulus.tokens.map(Number)
      expect(result % 10).toBe(n % 10)
      expect(result).toBeGreaterThan(10)
      expect(result).toBeLessThan(100)
    }
  })

  it('takes away past ten, and leaves less than ten', () => {
    for (const q of rounds('sums', 9)) {
      if (q.stimulus.kind !== 'equation') throw new Error('expected a number sentence')
      expect(q.stimulus.a).toBeGreaterThan(10)
      expect(answerOf(q)).toBeLessThan(10)
    }
  })

  it('asks for a number in every place, and adds three numbers with and without a ten', () => {
    expect(new Set(rounds('sums', 10).map((q) => q.itemKey)).size).toBe(4)
    expect(new Set(rounds('sums', 11).map((q) => q.itemKey)).size).toBe(2)
    for (const q of rounds('sums', 11)) {
      if (q.itemKey === 'three:ten') expect(q.hint).toMatch(/^\d and \d make 10\./)
    }
  })
})

describe('patterns', () => {
  it('has one gap, and the right answer continues the repeat', () => {
    for (const level of [1, 2, 3, 4, 5, 6]) {
      for (const q of rounds('patterns', level)) {
        if (q.stimulus.kind !== 'sequence') throw new Error('expected a sequence')
        const items = q.stimulus.items
        expect(items.filter((v) => v === null)).toHaveLength(1)
        expect(items.length).toBeLessThanOrEqual(7)
        const filled = items.map((v) => visualKey(v ?? q.choices[q.answer].visual))
        expect(repeats(filled)).toBe(true)
        // And no other choice may also complete a valid pattern.
        q.choices.forEach((c, i) => {
          if (i === q.answer) return
          expect(repeats(items.map((v) => visualKey(v ?? c.visual)))).toBe(false)
        })
      }
    }
  })
})

describe('letters at work', () => {
  it('asks for the next letter, and shows more of the alphabet when she needs help', () => {
    for (const q of rounds('letters', 9)) {
      const right = q.choices[q.answer].key
      for (const row of [q.stimulus, q.aid]) {
        if (row?.kind !== 'sequence') throw new Error('expected a row')
        const letters = row.items.map((v) => (v?.kind === 'glyph' ? v.text : right)).join('')
        expect('abcdefghijklmnopqrstuvwxyz').toContain(letters)
      }
    }
  })

  it('has short words with every sound recorded, and one letter that fits', () => {
    for (const level of [10, 11]) {
      for (const q of rounds('letters', level)) {
        const word = level === 10 ? q.aid : q.stimulus
        if (word?.kind !== 'spelled') throw new Error('expected a word')
        const name = emojiName(word.picture)
        expect(word.letters.join('')).toBe(name)
        expect(q.choices[q.answer].key).toBe(name[word.gap])
        for (const part of q.sounds ?? []) if (typeof part === 'string') expect(hasClip(part), part).toBe(true)
        expect(q.sounds?.length).toBeGreaterThan(4)
        if (level === 10) {
          expect(word.gap).toBe(name.length - 1)
          // No other letter could be heard at the end.
          const sound = (l: string) => BY_LETTERS[l]?.sound ?? l
          q.choices.forEach(
            (c, i) => i !== q.answer && expect(soundAlike(sound(c.key), sound(name.at(-1)!))).toBe(false),
          )
        } else {
          expect('aeiou').toContain(name[word.gap])
          expect([...name].filter((l) => 'aeiou'.includes(l))).toHaveLength(1)
        }
      }
    }
  })

  it('has one picture that rhymes, and none that nearly does', () => {
    const endOf = (id: string) => RHYMES.find((f) => (f.words as string[]).includes(id))!.end
    for (const { end, words } of RHYMES) for (const id of words) expect(emojiName(id).endsWith(end), id).toBe(true)
    for (const q of rounds('letters', 12)) {
      if (q.stimulus.kind !== 'visual' || q.stimulus.visual.kind !== 'emoji') throw new Error('expected a picture')
      const end = endOf(q.stimulus.visual.id)
      expect(q.choices.map((c) => c.key)).not.toContain(q.stimulus.visual.id)
      q.choices.forEach((c, i) => {
        expect(endOf(c.key) === end).toBe(i === q.answer)
        if (i !== q.answer) expect(nearlyRhyme(endOf(c.key), end)).toBe(false)
        // Every name is said, so nothing hangs on what a picture is called.
        expect(q.say).toContain(emojiName(c.key as EmojiId))
      })
    }
  })
})

describe('patterns that change by a rule', () => {
  const count = (v: Visual) => {
    if (v.kind !== 'group') throw new Error('expected a group')
    return v.count
  }

  it('grows or shrinks by the same number each time', () => {
    for (const q of rounds('patterns', 7)) {
      if (q.stimulus.kind !== 'sequence') throw new Error('expected a row')
      const row = q.stimulus.items.map((v) => count(v ?? q.choices[q.answer].visual))
      const steps = row.slice(1).map((n, i) => n - row[i])
      expect(new Set(steps).size).toBe(1)
      expect(Math.min(...row)).toBeGreaterThan(0)
      expect(Math.max(...row)).toBeLessThan(10)
      // The rule is written under the row only when she needs help.
      expect(q.stimulus.notes?.shown).toBeFalsy()
      expect(q.aid?.kind === 'sequence' && q.aid.notes?.shown).toBe(true)
    }
  })

  it('turns an arrow a quarter each time, always the same way', () => {
    for (const q of rounds('patterns', 8)) {
      if (q.stimulus.kind !== 'sequence') throw new Error('expected a row')
      const ways = q.stimulus.items.map((v) => {
        const visual = v ?? q.choices[q.answer].visual
        if (visual.kind !== 'drawing') throw new Error('expected an arrow')
        return visual.parts[0].turn!
      })
      const steps = ways.slice(1).map((n, i) => (n - ways[i] + 360) % 360)
      expect(new Set(steps).size).toBe(1)
      expect([90, 270]).toContain(steps[0])
      // Once round is always seen.
      expect(new Set(ways.slice(0, -1)).size).toBe(4)
    }
  })

  it('counts in steps, with one number that fits', () => {
    const steps = new Set<number>()
    for (const q of rounds('patterns', 9)) {
      if (q.stimulus.kind !== 'sequence') throw new Error('expected a row')
      const row = (n: string) =>
        q.stimulus.kind === 'sequence' && q.stimulus.items.map((v) => Number(v?.kind === 'glyph' ? v.text : n))
      const even = (n: string) => {
        const numbers = row(n) || []
        return new Set(numbers.slice(1).map((x, i) => x - numbers[i])).size === 1
      }
      expect(q.choices.filter((c) => even(c.key)).map((c) => c.key)).toEqual([q.choices[q.answer].key])
      const [a, b] = row(q.choices[q.answer].key) || []
      steps.add(b - a)
    }
    expect([...steps].sort((a, b) => a - b)).toEqual([-10, -2, -1, 2, 5, 10])
  })

  it('has one thing for the empty box that fits its row and its column', () => {
    for (const level of [10, 11]) {
      for (const q of rounds('patterns', level)) {
        if (q.stimulus.kind !== 'grid') throw new Error('expected boxes')
        const { cols, items } = q.stimulus
        expect(items).toHaveLength(cols * cols)
        const gap = items.indexOf(null)
        const inner = (v: Visual) => {
          const s = v.kind === 'group' ? v.item : v
          if (s.kind !== 'shape') throw new Error('expected a shape')
          return s
        }
        const across = (v: Visual) => `${inner(v).color} ${inner(v).scale} ${v.kind === 'group' ? v.count : 1}`
        const others = items.flatMap((v, i) => (v && i !== gap ? [{ v, i }] : []))
        const rowMate = others.find(({ i }) => Math.floor(i / cols) === Math.floor(gap / cols))!.v
        const colMate = others.find(({ i }) => i % cols === gap % cols)!.v
        const fits = q.choices.filter(
          ({ visual }) => inner(visual).shape === inner(rowMate).shape && across(visual) === across(colMate),
        )
        expect(fits).toEqual([q.choices[q.answer]])
        // Nothing is given away by being the only one: no two boxes are the same, and none is the answer.
        const seen = others.map(({ v }) => visualKey(v))
        expect(new Set(seen).size).toBe(seen.length)
        expect(seen).not.toContain(visualKey(q.choices[q.answer].visual))
      }
    }
  })
})

describe('compare', () => {
  it('picks the biggest or the smallest of three sizes', () => {
    for (const q of rounds('compare', 1)) {
      const scales = q.choices.map((c) => (c.visual.kind === 'sized' ? c.visual.scale : 0))
      expect(new Set(scales).size).toBe(3)
      expect(scales[q.answer]).toBe(/biggest/.test(q.say) ? Math.max(...scales) : Math.min(...scales))
    }
  })

  it('picks the group that matches the word', () => {
    for (const level of [2, 3]) {
      for (const q of rounds('compare', level)) {
        const sizes = q.choices.map((c) => groupSize(c.visual))
        const right = sizes[q.answer]
        const wantsLarge = /more|most/.test(q.say)
        expect(right).toBe(wantsLarge ? Math.max(...sizes) : Math.min(...sizes))
        expect(new Set(sizes).size).toBe(sizes.length)
        expect(Math.max(...sizes)).toBeLessThanOrEqual(10)
      }
    }
  })

  it('finds the group with the same number as the one shown', () => {
    for (const q of rounds('compare', 4)) {
      if (q.stimulus.kind !== 'count') throw new Error('expected something to count')
      const sizes = q.choices.map((c) => groupSize(c.visual))
      expect(sizes[q.answer]).toBe(q.stimulus.count)
      expect(new Set(sizes).size).toBe(sizes.length)
    }
  })

  it('picks the right numeral', () => {
    for (const level of [5, 6, 7]) {
      for (const q of rounds('compare', level)) {
        const values = q.choices.map((c) => Number(c.key))
        expect(new Set(values).size).toBe(values.length)
        expect(values[q.answer]).toBe(/bigg/.test(q.say) ? Math.max(...values) : Math.min(...values))
      }
    }
  })
})

describe('shapes', () => {
  it('offers only one shape with the number of sides asked for', () => {
    const sides: Record<string, number> = {
      triangle: 3,
      square: 4,
      rectangle: 4,
      diamond: 4,
      hexagon: 6,
      circle: 0,
      oval: 0,
    }
    const words: Record<string, number> = { three: 3, four: 4, six: 6 }
    for (const q of rounds('shapes', 6)) {
      const asked = /no corners/.test(q.say) ? 0 : words[/with (\w+) sides/.exec(q.say)?.[1] ?? '']
      expect(asked).toBeDefined()
      const matching = q.choices.filter((c) => sides[c.key] === asked)
      expect(matching).toHaveLength(1)
      expect(q.choices[q.answer].key).toBe(matching[0].key)
    }
  })
})

describe('odd one out', () => {
  it('has three groups with the same number and one with a different number', () => {
    for (const q of rounds('oddone', 6)) {
      const sizes = q.choices.map((c) => groupSize(c.visual))
      const odd = sizes[q.answer]
      const others = sizes.filter((_, i) => i !== q.answer)
      expect(new Set(others).size).toBe(1)
      expect(others[0]).not.toBe(odd)
      expect(Math.max(...sizes)).toBeLessThanOrEqual(6)
      expect(Math.min(...sizes)).toBeGreaterThanOrEqual(1)
    }
  })
})

describe('odd one out by an idea', () => {
  const GROUPS: [string, Record<string, Belonging>][] = [
    ['uses', USES],
    ['places', PLACES],
  ]

  it.each(GROUPS)('has no odd one that belongs after all: %s', (_, groups) => {
    for (const { items, odd } of Object.values(groups)) {
      expect(new Set(items).size).toBeGreaterThanOrEqual(3)
      expect(new Set(odd).size).toBeGreaterThanOrEqual(3)
      expect(items.filter((id) => odd.includes(id))).toEqual([])
    }
  })

  it.each([
    [7, USES],
    [8, PLACES],
  ] as [number, Record<string, Belonging>][])(
    'level %i says what to think of and has one that is not in the group',
    (level, groups) => {
      for (const q of rounds('oddone', level)) {
        const { items, odd, ask } = groups[q.itemKey.split(':')[1]]
        expect(q.say).toContain(ask)
        expect(q.choices).toHaveLength(4)
        q.choices.forEach((c, i) => {
          expect((i === q.answer ? odd : items).includes(c.key as EmojiId)).toBe(true)
        })
        expect(q.coach.reveal).toContain(`Tap the ${emojiName(q.choices[q.answer].key as EmojiId)}`)
      }
    },
  )

  /** What a drawing of a number adds up to: its dots or blocks, its sum, or the fingers of a hand. */
  function shown(v: Visual): number {
    if (v.kind !== 'drawing') return NaN
    const sum = v.parts.find((part) => part.shape === 'text')?.text
    if (sum) return sum.split(' + ').reduce((total, part) => total + Number(part), 0)
    if (v.parts.some((part) => part.picture === 'hand')) return 5
    const coloured = v.parts.filter((part) => part.shape === 'bar' && part.fill !== '#ffffff')
    return coloured.length || v.parts.filter((part) => part.shape === 'circle').length
  }

  it('shows a number in three ways, and one that is one more or one less', () => {
    for (const q of rounds('oddone', 9)) {
      const n = Number(q.itemKey.split(':')[1])
      expect(q.text).toContain(String(n))
      const values = q.choices.map((c) => shown(c.visual))
      values.forEach((value, i) => {
        if (i === q.answer) expect(Math.abs(value - n)).toBe(1)
        else expect(value).toBe(n)
        expect(value).toBeLessThanOrEqual(10)
        // The frame that comes with the hint shows the same number.
        const aid = q.choices[i].aid
        const dots = aid?.kind === 'drawing' ? aid.parts.filter((part) => part.fill === 'green').length : NaN
        expect(dots).toBe(value)
      })
      // Every choice looks different.
      expect(new Set(q.choices.map((c) => visualKey(c.visual))).size).toBe(4)
    }
  })

  it('has three words with the same first sound, and one that starts with quite another', () => {
    const keys = new Set<string>()
    for (const q of rounds('oddone', 10)) {
      keys.add(q.itemKey)
      const ids = q.choices.map((c) => c.key as EmojiId)
      const sound = q.itemKey.split(':')[1]
      ids.forEach((id, i) => {
        if (i === q.answer) {
          expect(soundAlike(firstSound(id), sound)).toBe(false)
          expect(mightStart(id, sound)).toBe(false)
        } else {
          expect(firstSound(id)).toBe(sound)
          expect(emojiName(id).slice(0, sound.length)).toBe(sound === 'k' ? 'c' : sound)
        }
        // All of them are named, and can be heard.
        expect(q.say).toContain(emojiName(id))
      })
      expect(ids.some((a) => ids.some((b) => mistakable(a, b)))).toBe(false)
      for (const clip of q.sounds ?? []) if (typeof clip === 'string') expect(hasClip(clip), clip).toBe(true)
    }
    expect(keys.size).toBeGreaterThanOrEqual(14)
  })
})

describe('memory', () => {
  it('deals pairs for every level', () => {
    for (const level of GAMES.memory.levels.map((_, i) => i + 1)) {
      for (const seed of SEEDS.slice(0, 10)) {
        const deck = buildDeck(level, seededRng(seed))
        const byPair = new Map<string, number>()
        for (const card of deck) byPair.set(card.pair, (byPair.get(card.pair) ?? 0) + 1)
        expect([...byPair.values()].every((n) => n === 2)).toBe(true)
        expect([6, 8, 12, 16]).toContain(deck.length)
      }
    }
  })

  it('has one card and no more that goes with each, on the levels with numbers', () => {
    for (const seed of SEEDS) {
      for (const [level, whole] of [
        [7, 10],
        [10, 20],
      ]) {
        const deck = buildDeck(level, seededRng(seed))
        deck.forEach((card, i) => {
          const fits = deck.filter((other, j) => j !== i && other.value! + card.value! === whole)
          expect(fits.map((other) => other.pair)).toEqual([card.pair])
        })
      }
      const sums = buildDeck(9, seededRng(seed))
      const worth = (text: string) => {
        const [a, sign, b] = text.split(' ')
        return sign === undefined ? Number(a) : sign === '+' ? Number(a) + Number(b) : Number(a) - Number(b)
      }
      const text = (card: (typeof sums)[number]) => (card.visual.kind === 'glyph' ? card.visual.text : '')
      expect(new Set(sums.map((card) => worth(text(card)))).size).toBe(6)
      for (const card of sums) expect(card.pair).toBe(`sum-${worth(text(card))}`)
      const clocks = buildDeck(11, seededRng(seed))
      expect(new Set(clocks.map((card) => card.say)).size).toBe(6)
      expect(clocks.filter((card) => card.visual.kind === 'clock')).toHaveLength(6)
    }
  })

  it('says why two cards do not belong together, without the answer', () => {
    const deck = buildDeck(9, seededRng(2))
    const sum = deck.find((card) => card.sum)!
    const other = deck.find((card) => card.sum === false && card.pair !== sum.pair)!
    expect(missSay('sums', other, sum)).toBe(`${sum.say} is not ${other.say}.`)
    const [a, b] = buildDeck(10, seededRng(2)).filter((card, _, all) => card.pair !== all[0].pair || card === all[0])
    expect(missSay('make-twenty', a, b)).toBe(`${a.value} and ${b.value} make ${a.value! + b.value!}. Not twenty.`)
  })

  it('pairs numbers that make ten on level 7', () => {
    const deck = buildDeck(7, seededRng(1))
    const sums = new Map<string, number>()
    for (const card of deck) sums.set(card.pair, (sums.get(card.pair) ?? 0) + (card.value ?? NaN))
    expect([...sums.values()].every((n) => n === 10)).toBe(true)
  })
})

describe('picture library', () => {
  it('has art for every named picture, and a name for every piece of art', () => {
    const files = Object.keys(import.meta.glob('../assets/emoji/*.svg')).map((path) =>
      path.slice(path.lastIndexOf('/') + 1, -4),
    )
    expect(files.sort()).toEqual([...EMOJI_IDS].sort())
  })
})
