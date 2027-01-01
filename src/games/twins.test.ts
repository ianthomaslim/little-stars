import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { PAINT } from '../components/twins/paints'
import { underGlass, wander } from '../components/twins/places'
import { SceneArt } from '../components/twins/SceneArt'
import { PLACES, SCENES, thingOf, type Box, type Place } from '../data/twinScenes'
import { evenly } from '../lib/adapt'
import { seededRng } from '../lib/random'
import {
  boxesOf,
  boxOf,
  changedSay,
  changesIn,
  differSay,
  everythingSaid,
  FORMS,
  KINDS,
  kindsOf,
  LEVELS,
  looksIn,
  makeTwinsRound,
  nowSay,
  past,
  RECIPES,
  saidOf,
  SIGNS,
  signSay,
  touchedAt,
  toysOf,
  twinsLabel,
  whyNotTwins,
  type Look,
  type Looks,
  type PairTask,
  type SceneTask,
  type SignTask,
  type TwinsTask,
  type Value,
} from './twins'

const every = Array.from({ length: LEVELS }, (_, i) => i + 1)
const rounds = (level: number, many = 120): TwinsTask[][] =>
  Array.from({ length: many }, (_, seed) => makeTwinsRound(level, seededRng(seed * 31 + level), evenly))
const isScene = (task: TwinsTask): task is SceneTask => task.form !== 'pair' && task.form !== 'sign'
const scenes = (level: number) => rounds(level).flat().filter(isScene)
const sceneLevels = every.filter((level) => !['pair', 'sign'].includes(FORMS[level - 1]))
const pairs = rounds(FORMS.indexOf('pair') + 1).flat() as PairTask[]
const signs = rounds(FORMS.indexOf('sign') + 1).flat() as SignTask[]

describe('the places', () => {
  it('have things that can be told apart at a glance: none is smaller than a finger tip on the smallest phone', () => {
    for (const place of PLACES) {
      const { things } = SCENES[place]
      expect(things.length).toBeGreaterThanOrEqual(10)
      expect(things.length).toBeLessThanOrEqual(14)
      for (const thing of things) {
        for (const [x, y, w, h] of [thing.box, thing.big, thing.other?.box].filter((box): box is Box => !!box)) {
          expect(Math.max(w, h), thing.id).toBeGreaterThanOrEqual(40)
          expect(Math.min(w, h), thing.id).toBeGreaterThanOrEqual(30)
          expect(x >= 0 && y >= 0 && x + w <= 300 && y + h <= 200, `${place} ${thing.id}`).toBe(true)
        }
        if (thing.big) expect(thing.big[2] * thing.big[3]).toBeGreaterThan(1.8 * thing.box[2] * thing.box[3])
      }
    }
  })

  it('have room for everything: no thing hides another, wherever it is', () => {
    const lap = ([ax, ay, aw, ah]: Box, [bx, by, bw, bh]: Box) =>
      Math.max(0, Math.min(ax + aw, bx + bw) - Math.max(ax, bx)) *
      Math.max(0, Math.min(ay + ah, by + bh) - Math.max(ay, by))
    for (const place of PLACES) {
      const looks: Look[] = [{}, { spot: 1 }, { size: 1 }]
      const { things } = SCENES[place]
      things.forEach((a, i) =>
        things.slice(i + 1).forEach((b) => {
          if (a.needs === b.id || b.needs === a.id || a.id === 'cloth' || b.id === 'cloth') return
          for (const one of looks)
            for (const two of looks) {
              const [p, q] = [boxOf(a, one), boxOf(b, two)]
              const part = lap(p, q) / Math.min(p[2] * p[3], q[2] * q[3])
              expect(part, `${place}: ${a.id} ${JSON.stringify(one)} and ${b.id} ${JSON.stringify(two)}`).toBeLessThan(
                0.15,
              )
            }
        }),
      )
    }
  })

  it('name every thing differently, and know where everything belongs', () => {
    for (const place of PLACES) {
      const { things, parts, toys } = SCENES[place]
      expect(new Set(things.map(({ id }) => id)).size).toBe(things.length)
      expect(new Set(things.map(({ name }) => name)).size).toBe(things.length)
      for (const { part, needs, a, where, other } of things) {
        expect(parts[part]).toBeDefined()
        if (needs) expect(things.some(({ id }) => id === needs)).toBe(true)
        expect(!!where).toBe(!!a || !!other)
      }
      expect(toys).toHaveLength(5)
      for (const { thing, kind } of toysOf(place)) expect(kindsOf(thing)).toContain(kind)
    }
  })

  it('have something of every kind to find', () => {
    for (const kind of KINDS) {
      const places = PLACES.filter((place) => changesIn(place, [kind]).length > 0)
      expect(places.length, kind).toBeGreaterThanOrEqual(7)
    }
  })
})

describe('the pictures', () => {
  const drawn = (place: Place, looks: Looks) => {
    const page = renderToStaticMarkup(createElement(SceneArt, { place, looks })).replace(/<\/svg>$/, '')
    // Every thing is a group of its own, and there is nothing between one and the next.
    const parts = page.split(/(?=<g data-thing=)/)
    return new Map(parts.map((part, i) => [i === 0 ? 'behind' : /data-thing="(\w+)"/.exec(part)![1], part]))
  }

  it('differ in what is meant, and in nothing else', () => {
    for (const level of sceneLevels)
      for (const task of scenes(level).slice(0, 60)) {
        const [one, other] = [drawn(task.place, looksIn(task, 'here')), drawn(task.place, looksIn(task, 'there'))]
        const ids = new Set([...one.keys(), ...other.keys()])
        const differ = [...ids].filter((id) => one.get(id) !== other.get(id))
        const meant = task.changes.map(({ thing }) => thing)
        expect(differ.filter((id) => !meant.includes(id))).toEqual([])
        for (const id of meant) expect(differ).toContain(id)
      }
  })

  it('draws every thing in both of its looks', () => {
    for (const place of PLACES)
      for (const { thing, kind } of changesIn(place, KINDS)) {
        const [one, other] = ([0, 1] as const).map((value) =>
          drawn(place, { [thing.id]: { [kind]: value } }).get(thing.id),
        )
        expect(one, thing.id).toMatch(/<(path|image|circle|rect|ellipse)/)
        expect(one, `${thing.id} ${kind}`).not.toBe(other)
      }
  })

  it('have colours that everybody can tell apart, also who does not see red and green', () => {
    // How the three kinds of colour blindness see (Viénot 1999, and for the third Brettel 1997, simplified).
    const EYES = [
      [1, 0, 0, 0, 1, 0, 0, 0, 1],
      [0.11238, 0.88762, 0, 0.11238, 0.88762, 0, 0.00401, -0.00401, 1],
      [0.29275, 0.70725, 0, 0.29275, 0.70725, 0, -0.02234, 0.02234, 1],
      [1.01277, 0.13548, -0.14826, -0.01243, 0.86812, 0.14431, 0.07589, 0.805, 0.11911],
    ]
    const light = (hex: string) => [1, 3, 5].map((at) => (Number.parseInt(hex.slice(at, at + 2), 16) / 255) ** 2.2)
    const lab = ([r, g, b]: number[]) => {
      const f = (t: number) => (t > 0.008856 ? Math.cbrt(t) : 7.787 * t + 16 / 116)
      const x = f((0.4124 * r + 0.3576 * g + 0.1805 * b) / 0.9505)
      const y = f(0.2126 * r + 0.7152 * g + 0.0722 * b)
      const z = f((0.0193 * r + 0.1192 * g + 0.9505 * b) / 1.089)
      return [116 * y - 16, 500 * (x - y), 200 * (y - z)]
    }
    for (const place of PLACES)
      for (const { id, tones } of SCENES[place].things)
        if (tones)
          for (const eye of EYES) {
            const [a, b] = tones.map((tone) => {
              const [r, g, c] = light(PAINT[tone].main)
              return lab([0, 3, 6].map((at) => Math.max(0, eye[at] * r + eye[at + 1] * g + eye[at + 2] * c)))
            })
            expect(Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]), `${place} ${id} ${tones.join()}`).toBeGreaterThan(
              40,
            )
          }
  })
})

describe('the lens', () => {
  it('ends over what is different, and never leaves the picture', () => {
    for (const level of sceneLevels)
      for (const task of scenes(level).slice(0, 40))
        task.changes.forEach((_, at) => {
          const way = wander(task, at)
          for (const [x, y] of way) {
            expect(x).toBeGreaterThanOrEqual(20)
            expect(x).toBeLessThanOrEqual(280)
            expect(y).toBeGreaterThanOrEqual(15)
            expect(y).toBeLessThanOrEqual(185)
          }
          const [x, y] = way[way.length - 1]
          expect(touchedAt(task, x, y, 1)).toEqual({ change: at })
          // Who touches it through the glass means what is under it, also near the edge.
          expect(underGlass([x, y], x, y)).toBe(true)
        })
  })
})

describe('what is said', () => {
  const say = (place: Place, id: string, kind: Parameters<typeof differSay>[1]['kind'], here: Value = 0) =>
    differSay(thingOf(place, id), { kind, here, there: here === 0 ? 1 : 0 })

  it('says a difference in one good sentence', () => {
    expect(say('kitchen', 'cat', 'spot')).toBe('Here the cat is on the chair, and there it is under the chair.')
    expect(say('kitchen', 'cake', 'gone')).toBe('Here I see a cake on the table, and there it is gone.')
    expect(say('kitchen', 'cake', 'gone', 1)).toBe('Here the cake is gone, and there it is on the table.')
    expect(say('kitchen', 'curtains', 'tone')).toBe('Here the curtains are yellow, and there they are purple.')
    expect(say('kitchen', 'apples', 'count', 1)).toBe('Here I count 4 apples, and there I count 3.')
    expect(say('beach', 'boat', 'way')).toBe('Here the boat sails to the left, and there it sails to the right.')
    expect(say('beach', 'ball', 'size')).toBe('Here the ball is small, and there it is big.')
    expect(say('bedroom', 'bedlamp', 'state', 1)).toBe('Here the lamp is off, and there it is on.')
  })

  it('says what was before, and what is now', () => {
    const cat = thingOf('kitchen', 'cat')
    expect(changedSay(cat, { kind: 'spot', here: 0, there: 1 })).toBe(
      'Before, the cat was on the chair. Now it is under the chair.',
    )
    expect(changedSay(cat, { kind: 'gone', here: 1, there: 0 })).toBe(
      'Before, there was no cat. Now there is a cat on the chair.',
    )
    expect(nowSay(cat, 'state', 0)).toBe('Now the cat has a hat.')
    expect(past('sails to the left')).toBe('sailed to the left')
  })

  it('knows the past of everything that is said', () => {
    for (const level of every) for (const text of everythingSaid(level)) expect(text).not.toMatch(/undefined|null/)
  })

  it('is short, and not too much to record', () => {
    const all = new Set(
      every.flatMap((level) => [...everythingSaid(level), ...rounds(level, 200).flat().flatMap(saidOf)]),
    )
    for (const text of all) {
      expect(text).toMatch(/^[A-Z\d].*[.!?]$/)
      for (const part of text.split(/[.!?,] ?/)) expect(part.split(' ').length, text).toBeLessThanOrEqual(12)
    }
    expect(all.size).toBeLessThanOrEqual(600)
  })
})

describe('a round', () => {
  it('has so many jobs, each about something else', () => {
    for (const level of every)
      for (const round of rounds(level)) {
        const form = FORMS[level - 1]
        expect(round).toHaveLength(form === 'gone3' || form === 'five' ? 3 : 5)
        expect(new Set(round.map(({ key }) => key)).size).toBe(round.length)
        for (const { key } of round) expect(twinsLabel(key.slice('twins:'.length))).not.toMatch(/undefined/)
      }
  })

  it('has as many differences as it says, and nothing else differs', () => {
    for (const level of sceneLevels) {
      for (const task of scenes(level)) {
        const { many, kinds } = RECIPES[task.form]
        expect(task.changes).toHaveLength(many)
        expect(new Set(task.changes.map(({ thing }) => thing)).size).toBe(many)
        for (const { thing, kind, here, there } of task.changes) {
          expect(kinds).toContain(kind)
          expect(here).not.toBe(there)
          expect(thing in task.looks).toBe(true)
        }
        const [one, other] = [looksIn(task, 'here'), looksIn(task, 'there')]
        expect(Object.keys(one)).toEqual(Object.keys(other))
        const differ = Object.keys(one).filter((id) => JSON.stringify(one[id]) !== JSON.stringify(other[id]))
        expect([...differ].sort()).toEqual(task.changes.map(({ thing }) => thing).sort())
        for (const id of differ) {
          const { kind } = task.changes.find(({ thing }) => thing === id)!
          for (const each of KINDS) if (each !== kind) expect(one[id][each]).toBe(other[id][each])
        }
      }
    }
  })

  it('shows more and more things, and never one without what it needs', () => {
    const many = (level: number) => Object.keys(scenes(level)[0].looks).length
    expect(many(1)).toBeLessThan(many(3))
    expect(many(3)).toBeLessThan(many(7))
    for (const level of sceneLevels)
      for (const { place, looks, changes } of scenes(level))
        for (const id of Object.keys(looks)) {
          const { needs } = thingOf(place, id)
          if (!needs) continue
          expect(needs in looks).toBe(true)
          expect(looks[needs].state ?? 0).toBe(0)
          expect(changes.filter(({ thing }) => thing === id || thing === needs).length).toBeLessThan(2)
        }
  })

  it('begins with one that is missing in the second picture', () => {
    for (const { changes } of scenes(1)) expect(changes[0]).toMatchObject({ kind: 'gone', here: 0, there: 1 })
    for (const { changes } of scenes(2)) expect(new Set(changes.map(({ here }) => here)).size).toBe(2)
  })

  it('has five differences of at least four kinds', () => {
    for (const { changes } of scenes(7)) expect(new Set(changes.map(({ kind }) => kind)).size).toBeGreaterThanOrEqual(4)
  })

  it('shows what has changed: there is always something to touch', () => {
    for (const { changes } of scenes(FORMS.indexOf('before') + 1))
      for (const { kind, there } of changes) if (kind === 'gone') expect(there).toBe(0)
  })
})

describe('touching the picture', () => {
  it('finds a difference at any of its places, and a little beside it', () => {
    for (const level of sceneLevels)
      for (const task of scenes(level))
        task.changes.forEach((_, change) =>
          boxesOf(task, change).forEach(([x, y, w, h]) => {
            expect(touchedAt(task, x + w / 2, y + h / 2, 8)).toEqual({ change })
          }),
        )
  })

  it('says what else was touched, and nothing where nothing is', () => {
    const task = scenes(1)[0]
    const other = Object.keys(task.looks).find((id) => id !== task.changes[0].thing)!
    const [x, y, w, h] = boxOf(thingOf(task.place, other), task.looks[other])
    expect(touchedAt(task, x + w / 2, y + h / 2, 8)).toEqual({ thing: other })
    expect(touchedAt(task, -50, -50, 8)).toBeNull()
  })
})

describe('twins', () => {
  it('has exactly two that are the same among six', () => {
    for (const { cards, answers } of pairs) {
      expect(cards).toHaveLength(6)
      const same = cards.flatMap((a, i) =>
        cards.slice(i + 1).flatMap((b, j) => (JSON.stringify(a) === JSON.stringify(b) ? [[i, i + 1 + j]] : [])),
      )
      expect(same).toEqual([answers])
    }
  })

  it('has others that differ from the twins in one or two things', () => {
    for (const { cards, answers } of pairs) {
      const twin = cards[answers[0]] as Record<string, unknown>
      cards.forEach((card, i) => {
        if (answers.includes(i)) return
        const differ = Object.entries(card).filter(([part, value]) => twin[part] !== value).length
        expect(differ).toBeGreaterThanOrEqual(1)
        expect(differ).toBeLessThanOrEqual(2)
      })
    }
  })

  it('says for any two that are not twins what is different', () => {
    for (const task of pairs.slice(0, 200))
      for (let a = 0; a < 6; a++)
        for (let b = a + 1; b < 6; b++)
          if (!(task.answers[0] === a && task.answers[1] === b)) expect(whyNotTwins(task, a, b)).not.toMatch(/twins!/)
  })
})

describe('letters and words', () => {
  it('differ in one place only, and there by the two that are easily mixed up', () => {
    for (const { here, there, at, key, of } of signs) {
      expect(here).toHaveLength(of === 'letters' ? 4 : 3)
      here.forEach((one, i) => expect(one === there[i]).toBe(i !== at))
      const two = SIGNS[key.split('-')[1] as keyof typeof SIGNS].two as readonly string[]
      expect([here[at], there[at]].sort()).toEqual([...two].sort())
    }
  })

  it('says both of them', () => {
    const task = { of: 'letters', here: ['a', 'b'], there: ['a', 'd'], at: 1 } as SignTask
    expect(signSay(task)).toBe('Here is the letter B, and there is the letter D.')
    expect(signSay({ ...task, of: 'words', here: ['cat'], there: ['cot'], at: 0 })).toBe(
      'Here it says cat, and there it says cot.',
    )
  })
})
