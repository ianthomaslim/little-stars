import { describe, expect, it } from 'vitest'
import { emojiUrl } from '../data/emoji'
import { ALIKE, MENDS, nameOf, QUESTIONS, RIDDLES, sentenceOf, WHO } from '../data/post'
import { evenly } from '../lib/adapt'
import { clausesOf } from '../lib/pieces'
import { seededRng } from '../lib/random'
import {
  capitalWhy,
  everythingSaid,
  factOf,
  FORMS,
  leftAfter,
  LEVELS,
  makePostRound,
  nextStep,
  orderWhy,
  piecesOf,
  postLabel,
  ROOM,
  saidOf,
  stampsFor,
  stampsWrong,
  sumSay,
  TELLS,
  whyNot,
  type MendTask,
  type PostTask,
  type StampTask,
  type StreetTask,
  type WriteTask,
} from './post'

const every = Array.from({ length: LEVELS }, (_, i) => i + 1)
const rounds = (level: number, many = 150): PostTask[][] =>
  Array.from({ length: many }, (_, seed) => makePostRound(level, seededRng(seed * 31 + level), evenly))
const streets = (level: number) => rounds(level).flat() as StreetTask[]

describe('a round of post', () => {
  it.each(every)('level %i has five pieces of post, no two alike, of the form it says', (level) => {
    for (const round of rounds(level)) {
      expect(round).toHaveLength(5)
      for (const task of round) expect(task.form).toBe(FORMS[level - 1])
      if (level !== 9) expect(new Set(round.map(({ key }) => key)).size).toBe(5)
    }
  })

  it('has short sentences, and a label for a parent for everything', () => {
    for (const level of every)
      for (const task of rounds(level, 40).flat()) {
        for (const text of saidOf(task)) {
          expect(text).toMatch(/[.!?]$/)
          for (const one of text.split(/(?<=[.!?]) /)) expect(one.split(' ').length, one).toBeLessThanOrEqual(14)
          expect(text).not.toMatch(/undefined|null|NaN/)
        }
        expect(postLabel(task.key.slice('post:'.length))).toMatch(/^Post Office: [^-]{3,}$/)
      }
  })
})

describe('the recordings', () => {
  it('have every part of every sentence, whatever the round', () => {
    const parts = (texts: string[]) => texts.flatMap((text) => clausesOf(text).map(({ words }) => words.join(' ')))
    const known = new Set(
      parts([
        ...everythingSaid(),
        ...Object.values(TELLS).flatMap((one) => (typeof one === 'string' ? [one] : Object.values(one))),
      ]),
    )
    const fixed = (task: PostTask) =>
      [task.say, task.hint].every((text) => parts([text]).every((part) => known.has(part)))
    const missing = new Set(
      every.flatMap((level) =>
        rounds(level, 60)
          .flat()
          .filter(
            (task) =>
              task.form === 'street' && ['name', 'face', 'number', 'looks', 'place', 'letter'].includes(task.kind),
          )
          .flatMap((task) => parts(saidOf(task)).filter((part) => !known.has(part))),
      ),
    )
    // What is left is the same in every round.
    expect(missing.size).toBeLessThan(25)
    expect([...missing].filter((part) => /\d|[A-Z]\w+ .*[A-Z]/.test(part))).toEqual([])
    expect(rounds(4, 5).flat().every(fixed)).toBe(true)
  })
})

describe('the street', () => {
  const levels = every.filter((level) => FORMS[level - 1] === 'street')

  it('has different people in it, and one house that is right', () => {
    for (const level of levels)
      for (const task of streets(level)) {
        expect(new Set(task.houses.map(({ who }) => who)).size).toBe(task.houses.length)
        expect(task.houses[task.answer]).toBeDefined()
        task.houses.forEach((_, at) => at !== task.answer && expect(whyNot(task, at)).toBeTruthy())
      }
  })

  it('has the name once, and at the end a name that begins alike', () => {
    for (const level of [1, 3]) {
      let close = 0
      for (const round of rounds(level) as StreetTask[][]) {
        for (const task of round) expect(task.card).toEqual([nameOf(task.houses[task.answer].who)])
        const names = round[4].houses.map(({ who }) => nameOf(who)[0])
        if (new Set(names).size < names.length) close++
        for (const { houses, answer } of round.slice(0, 3))
          expect(houses.filter(({ who }) => nameOf(who)[0] === nameOf(houses[answer].who)[0])).toHaveLength(1)
      }
      expect(close).toBeGreaterThan(140)
    }
    for (const pair of ALIKE) expect(nameOf(pair[0])[0]).toBe(nameOf(pair[1])[0])
  })

  it('has numbers that go on evenly, with the first one there and the wanted one gone', () => {
    for (const level of [2, 5])
      for (const { houses, answer, card } of streets(level)) {
        const signs = houses.map(({ sign }) => Number(sign))
        const step = signs[1] - signs[0]
        signs.forEach((n, at) => expect(n).toBe(signs[0] + at * step))
        expect(houses[0].lost).toBe(false)
        if (step !== 1 || level === 5) expect(houses[1].lost).toBe(false)
        expect(houses[answer].lost).toBe(true)
        expect(card[0]).toBe(`Number ${signs[answer]}`)
        expect(Math.min(...signs)).toBeGreaterThan(0)
        expect(Math.max(...signs)).toBeLessThanOrEqual(level === 2 ? 10 : 80)
      }
  })

  it('has one house that fits all the clues, and others that fit one of them', () => {
    for (const round of rounds(4) as StreetTask[][])
      round.forEach((task, i) => {
        const { facts = [], houses, answer } = task
        expect(facts).toHaveLength(i < 3 ? 2 : 3)
        expect(leftAfter(task, facts.length)).toEqual([answer])
        // The first clue is not enough, and neither is the second one alone.
        for (const fact of facts.slice(0, 2)) {
          const same = houses.filter((house) => factOf(house, fact) === factOf(houses[answer], fact))
          expect(same.length).toBeGreaterThan(1)
        }
        for (const line of task.card) expect(line).toMatch(/^[a-z0-9 ]+$/)
        houses.forEach((house, at) => {
          if (at !== answer)
            expect(facts.some((fact) => factOf(house, fact) !== factOf(houses[answer], fact))).toBe(true)
        })
      })
  })

  it('has places that are right: counted from a side, between, and next door', () => {
    for (const { houses, answer, place, say, card } of streets(6)) {
      expect(card).toHaveLength(2)
      if (place!.clue === 'nth') {
        const at = place!.side === 'left' ? place!.n : houses.length - 1 - place!.n
        expect(at).toBe(answer)
        expect(say).toContain(['first', 'second', 'third', 'fourth'][place!.n])
      } else {
        // Nobody looks out of the house that is wanted, and there are others like that.
        expect(houses[answer].front).toBe('shut')
        expect(houses.filter(({ front }) => front === 'shut').length).toBeGreaterThan(2)
        if (place!.clue === 'between') expect([place!.a, place!.b]).toEqual([answer - 1, answer + 1])
        else expect(answer - place!.to).toBe(place!.side === 'left' ? -1 : 1)
      }
    }
  })

  it('has a riddle for everybody, and nobody else whom it could be', () => {
    for (const who of WHO) {
      expect(RIDDLES[who].not ?? []).not.toContain(who)
      for (const line of RIDDLES[who].lines) expect(line).toMatch(/^I .+\.$/)
    }
    for (const { houses, answer } of streets(8)) {
      const { who } = houses[answer]
      for (const other of houses) expect(RIDDLES[who].not ?? []).not.toContain(other.who)
    }
  })
})

describe('the stamps', () => {
  const tasks = rounds(7).flat() as StampTask[]

  it('can always be paid for, with room for it on the parcel', () => {
    for (const task of tasks) {
      const way = stampsFor(task)
      expect(stampsWrong(task, way)).toBeNull()
      expect(way.length).toBeLessThanOrEqual(ROOM)
      for (const stamp of way) expect(task.sheet).toContain(stamp)
    }
  })

  it('says what is wrong', () => {
    const plain = tasks.find(({ cost, only }) => cost === 8 && !only)!
    expect(stampsWrong(plain, [])).toBe(TELLS.none)
    expect(stampsWrong(plain, [5, 2])).toBe('5, 2. That makes 7. It costs 8.')
    expect(stampsWrong(plain, [5, 2, 1])).toBeNull()
    expect(stampsWrong(plain, [2, 2, 2, 2])).toBeNull()
    const two = tasks.find(({ cost, only }) => cost === 8 && only === 2)!
    expect(stampsWrong(two, [5, 3])).toBeNull()
    expect(stampsWrong(two, [5, 2, 1])).toBe('That makes 8. But use only 2 stamps.')
    expect(sumSay([5])).toBe('5. That is 5.')
  })

  it('can be helped on from wherever she is', () => {
    const rng = seededRng(7)
    for (const task of tasks.slice(0, 200)) {
      const stuck = Array.from(
        { length: Math.floor(rng() * ROOM) },
        () => task.sheet[Math.floor(rng() * task.sheet.length)],
      )
      let steps = 0
      for (let step = nextStep(task, stuck); step.do !== 'post'; step = nextStep(task, stuck)) {
        if (step.do === 'stick') stuck.push(step.stamp)
        else stuck.splice(step.at, 1)
        expect(stuck.length).toBeLessThanOrEqual(ROOM)
        expect(++steps).toBeLessThan(30)
      }
      expect(stampsWrong(task, stuck)).toBeNull()
    }
  })

  it('gets harder: under 10 first, then just two stamps, then over 10', () => {
    for (const round of rounds(7) as StampTask[][]) {
      expect(round.map(({ only }) => only)).toEqual([null, null, 2, 2, null])
      expect(round[4].cost).toBeGreaterThan(10)
    }
  })
})

describe('the letters to mend', () => {
  const tasks = rounds(9).flat() as MendTask[]

  it('say what they should, with a capital letter first, in names and in I, and nowhere else', () => {
    for (const { words, mended, caps, mark } of tasks) {
      expect(MENDS.map(({ text }) => text)).toContain(mended.join(' ') + mark)
      expect(caps[0]).toBe(0)
      mended.forEach((word, at) => {
        const name = WHO.some((who) => nameOf(who) === word)
        expect(caps.includes(at), word).toBe(at === 0 || name || word === 'I')
        expect(words[at]).toBe(word.toLowerCase())
      })
    }
  })

  it('tell why', () => {
    const task = tasks.find(({ mended }) => mended[0] === 'Is')!
    expect(capitalWhy(task, 0)).toMatch(/sentence/)
    expect(capitalWhy(task, 1)).toMatch(/name/)
    expect(capitalWhy(task, 2)).toMatch(/right/)
  })

  it('ask as well as tell, and have every kind in a round', () => {
    for (const round of rounds(9) as MendTask[][]) {
      expect(new Set(round.map(({ mark }) => mark)).size).toBe(2)
      expect(new Set(round.map(({ key }) => key)).size).toBe(4)
      expect(new Set(round.map(({ mended }) => mended.join(' '))).size).toBe(5)
    }
  })
})

describe('the postcards', () => {
  it('ask somebody new each time, and the sentences get longer', () => {
    for (const round of rounds(10) as WriteTask[][]) {
      expect(new Set(round.map(({ to }) => to)).size).toBe(5)
      const long = round.map(({ question }) => question.frame.split(' ').length)
      expect(long).toEqual([...long].sort((a, b) => a - b))
      for (const { answers } of round) expect(new Set(answers.map(({ word }) => word)).size).toBe(4)
    }
  })

  it('make a good sentence of every answer, with a picture for it', () => {
    for (const question of QUESTIONS) {
      expect(question.answers.length).toBeGreaterThanOrEqual(4)
      for (const answer of question.answers) {
        const pieces = piecesOf(question, answer)
        expect(pieces[0]).toBe('I')
        expect(pieces[pieces.length - 1]).toBe('.')
        expect(new Set(pieces).size, pieces.join(' ')).toBe(pieces.length - (question.id === 'go' ? 1 : 0))
        expect(sentenceOf(question, answer)).not.toMatch(/ a [aeiou]/)
        expect(emojiUrl(answer.pic)).toBeTruthy()
      }
    }
  })

  it('say what to think of when the words are in no order', () => {
    const wanted = ['I', 'like', 'cake', '.']
    expect(orderWhy(['I', '.', 'like', 'cake'], wanted)).toBe(TELLS.stop)
    expect(orderWhy(['like', 'I', 'cake', '.'], wanted)).toBe(TELLS.capital)
    expect(orderWhy(['I', 'cake', 'like', '.'], wanted)).toBe(TELLS.order)
  })
})
