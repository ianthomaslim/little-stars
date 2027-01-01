import { describe, expect, it } from 'vitest'
import { clothsFor } from '../data/hideCloths'
import { COVER, GROUND, SAID, reachOf, thing, type Rect, type ThingId } from '../data/hideThings'
import { seededRng } from '../lib/random'
import { hideSays, hideTaskSays } from '../said/play'
import {
  COUNT_ALONG,
  LEFT_HELP,
  ORDER,
  SCENE_IDS,
  SHELVES,
  TASKS,
  bodyOf,
  dancers,
  heightOf,
  makeHideRound,
  tapOf,
  wrongPut,
  wrongSeek,
  wrongTell,
  type HideTask,
  type PutTask,
  type SeekTask,
  type Spot,
  type Stand,
  type TellTask,
} from './hide'

const SEEDS = Array.from({ length: 80 }, (_, i) => i + 1)
const LEVELS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]
const rounds = (level: number) => SEEDS.map((seed) => makeHideRound(level, seededRng(seed)))
const tasks = (level: number) => rounds(level).flat()
const all = LEVELS.flatMap(tasks)

const rectOf = (spot: Spot): Rect => [spot.x - spot.w / 2, spot.y - heightOf(spot), spot.x + spot.w / 2, spot.y]
const area = ([left, top, right, bottom]: Rect) => Math.max(0, right - left) * Math.max(0, bottom - top)
const shared = (a: Rect, b: Rect) =>
  area([Math.max(a[0], b[0]), Math.max(a[1], b[1]), Math.min(a[2], b[2]), Math.min(a[3], b[3])])

describe('every round', () => {
  it.each(LEVELS)('level %i has five questions in one place, with one right answer each', (level) => {
    for (const round of rounds(level)) {
      expect(round).toHaveLength(TASKS)
      expect(new Set(round.map((task) => task.scene)).size).toBe(1)
      for (const task of round) {
        const phrases = task.spots.map((spot) => spot.phrase)
        if (task.kind === 'put') {
          // Three different toys, each to a place of its own.
          expect(new Set(task.toys.map((toy) => toy.name)).size).toBe(task.toys.length)
          expect(new Set(task.toys.map((toy) => toy.to)).size).toBe(task.toys.length)
          for (const toy of task.toys) expect(phrases.filter((phrase) => phrase === phrases[toy.to])).toHaveLength(1)
        } else {
          expect(phrases[task.right]).toBeDefined()
          expect(phrases.filter((phrase) => phrase === phrases[task.right])).toHaveLength(1)
        }
      }
    }
  })

  it('asks something else each time, as far as it can', () => {
    for (const level of LEVELS) {
      const asked = (task: HideTask) =>
        task.kind === 'tell' ? task.done : `${task.say} ${task.kind === 'read' ? task.sign : ''}`
      const same = rounds(level).map((round) => TASKS - new Set(round.map(asked)).size)
      expect(Math.max(...same), `level ${level}`).toBeLessThanOrEqual(1)
    }
  })

  it('goes to every place', () => {
    for (const level of LEVELS) expect(new Set(tasks(level).map((task) => task.scene)).size).toBe(SCENE_IDS.length)
  })

  it('hides somebody else each time where anybody can hide', () => {
    for (const level of [5, 6, 7])
      for (const round of rounds(level))
        expect(new Set(round.map((task) => (task.kind === 'seek' ? task.friend : ''))).size).toBe(TASKS)
  })
})

/** What covers who is behind a thing, where that is less than all of it: a trunk, a house below its roof, a slope. */
const WALLS: Partial<Record<ThingId, Rect>> = {
  tree: [42, 50, 60, 88],
  barn: [13, 40, 87, 88],
  hut: [18, 36, 82, 88],
  tent: [25, 30, 75, 88],
}

/** The same, as it stands in the picture. */
function wallsOf(stand: Stand): Rect {
  const [left, top, right, bottom] = WALLS[stand.thing] ?? thing(stand.thing).body
  const x = (at: number) => 50 + stand.dx + stand.scale * (stand.flip ? 50 - at : at - 50)
  const y = (at: number) => GROUND + stand.scale * (at - GROUND)
  return [Math.min(x(left), x(right)), y(top), Math.max(x(left), x(right)), y(bottom)]
}

describe('the picture', () => {
  /** What the words say must be what is to be seen. */
  const shows = (task: HideTask, spot: Spot) => {
    const stand = task.stands[spot.at]
    if (!stand) return
    const cover = rectOf(spot)
    const body = wallsOf(stand)
    const foot = (thing(stand.thing).foot ?? [thing(stand.thing).body[0], thing(stand.thing).body[2]]).map(
      (x) => 50 + stand.dx + stand.scale * (stand.flip ? 50 - x : x - 50),
    )
    const name = `${spot.phrase} in the ${task.scene}: ${JSON.stringify(stand)}`
    const inside = shared(cover, body) / area(cover)
    switch (spot.word) {
      case 'next': {
        const gap = Math.max(Math.min(...foot) - cover[2], cover[0] - Math.max(...foot))
        expect(gap, name).toBeGreaterThanOrEqual(5)
        expect(gap, name).toBeLessThanOrEqual(12)
        expect(cover[3], name).toBeCloseTo(GROUND)
        break
      }
      case 'behind':
        // Partly covered, never wholly, and further away than the thing.
        expect(inside, name).toBeGreaterThan(0.15)
        expect(inside, name).toBeLessThan(0.8)
        expect(cover[3], name).toBeLessThan(body[3] - 3)
        break
      case 'front':
        // Nearer than the thing, and over a part of it.
        expect(cover[3], name).toBeGreaterThan(body[3] + 3)
        expect(inside, name).toBeGreaterThan(0.3)
        expect(shared(cover, body) / area(body), name).toBeLessThan(0.7)
        break
      case 'above':
        expect(body[1] - cover[3], name).toBeGreaterThanOrEqual(8)
        break
      case 'below':
        expect(cover[3], name).toBeGreaterThan(body[1] + 40)
        break
      case 'on':
        // It touches: the feet are on the thing, and the rest is above.
        expect(cover[3], name).toBeGreaterThan(body[1])
        expect(cover[3], name).toBeLessThan(body[3])
        break
      case 'under':
        expect(cover[1], name).toBeGreaterThan(body[1])
        expect(cover[3], name).toBeGreaterThanOrEqual(GROUND)
        break
      case 'in':
        // The lower part is in it, and the rest looks out over the rim.
        expect(inside, name).toBeGreaterThan(0.28)
        expect(cover[0], name).toBeGreaterThanOrEqual(body[0])
        expect(cover[2], name).toBeLessThanOrEqual(body[2])
        break
    }
  }

  it.each(LEVELS)('level %i shows what the words say', (level) => {
    for (const task of tasks(level)) for (const spot of task.spots) shows(task, spot)
  })

  it('has room for a finger at every place, and no two of them overlap', () => {
    for (const task of all) {
      if (task.kind === 'tell' || task.layout === 'shelves') continue
      for (const [i, a] of task.spots.entries()) {
        const [left, top, right, bottom] = tapOf(a)
        expect(right - left).toBeGreaterThanOrEqual(28)
        expect(bottom - top).toBeGreaterThanOrEqual(28)
        for (const b of task.spots.slice(i + 1)) {
          if (a.at !== b.at || (a.word === 'between') !== (b.word === 'between')) continue
          expect(shared(tapOf(a), tapOf(b)), `${a.phrase} and ${b.phrase}`).toBe(0)
        }
      }
    }
  })

  it('stays inside its quarter, except for who peeps out or is next to something', () => {
    for (const task of all)
      for (const stand of task.stands) {
        if (!stand) continue
        const [left, , right] = bodyOf(stand)
        expect(left, JSON.stringify(stand)).toBeGreaterThanOrEqual(-1)
        expect(right, JSON.stringify(stand)).toBeLessThanOrEqual(101)
      }
  })

  it('never has the same words for two places, and never two words for one', () => {
    for (const task of all) {
      if (task.layout === 'shelves') continue
      const at = (word: string) => task.spots.filter((spot) => spot.word === word)
      // Above the bed would be below the window, and between two things is next to both.
      expect(at('below').length === 0 || at('on').length === 0).toBe(true)
      expect(at('between').length === 0 || at('next').length === 0).toBe(true)
      if (task.kind === 'tell' && ['behind', 'next'].includes(task.spots[task.right].word))
        expect(at('behind').length + at('next').length).toBe(1)
    }
  })
})

const seeking = (level: number) => tasks(level).filter((task): task is SeekTask => 'finds' in task)
const putting = (level: number) => tasks(level).filter((task): task is PutTask => task.kind === 'put')
const telling = (level: number) => tasks(level).filter((task): task is TellTask => task.kind === 'tell')

describe('looking somewhere', () => {
  it('always finds something, and only one place has the friend', () => {
    for (const level of [1, 2, 4, 5, 6, 7, 10])
      for (const task of seeking(level)) {
        expect(task.finds).toHaveLength(task.spots.length)
        task.finds.forEach((find, i) => expect(find === null).toBe(i === task.right))
        // The friend itself never comes out of a wrong place.
        expect(task.finds).not.toContain(task.friend)
      }
  })

  it('starts with few places and ends with more', () => {
    for (const level of [1, 2, 3, 5])
      for (const round of rounds(level)) {
        expect(round[0].spots.length, `level ${level}`).toBeLessThanOrEqual(4)
        expect(round[TASKS - 1].spots.length, `level ${level}`).toBeGreaterThanOrEqual(round[0].spots.length)
      }
    const most = (level: number) => Math.max(...tasks(level).map((task) => task.spots.length))
    expect(most(7)).toBeGreaterThan(most(1))
  })

  it('cannot be found by the thing alone, or by the little word alone', () => {
    for (const level of [1, 2]) {
      const both = seeking(level).map(({ spots, right }) => ({
        thing: spots.some((spot, i) => i !== right && spot.at === spots[right].at),
        word: spots.some((spot, i) => i !== right && spot.word === spots[right].word),
      }))
      // Not every place has a neighbour that can be tapped apart, but nearly all have.
      expect(both.filter((one) => one.word).length / both.length).toBeGreaterThan(0.9)
      expect(both.filter((one) => one.thing).length / both.length).toBeGreaterThan(0.45)
    }
  })

  it('says where she looked, and then where to look', () => {
    for (const task of all.filter((one): one is SeekTask => 'finds' in one))
      task.spots.forEach((spot, i) => {
        if (i === task.right) return
        const why = wrongSeek(task, i)
        expect(why).toMatch(/^That is /)
        expect(why).toContain(spot.phrase)
        expect(why.endsWith(task.sign ?? task.text)).toBe(true)
        expect(spot.phrase).not.toBe(task.spots[task.right].phrase)
      })
  })
})

describe('the harder words', () => {
  it('has a big one and a small one, or two colours, and says which', () => {
    for (const task of seeking(5)) {
      const { stands, spots, right } = task
      const about = stands[spots[right].at]!
      const twin = stands.find((stand) => stand !== about && stand?.thing === about.thing)!
      expect(spots[right].phrase).toContain(` ${about.which} ${thing(about.thing).name}`)
      if (about.tone) expect(twin.tone).not.toBe(about.tone)
      else {
        const [big, small] = about.which === 'big' ? [about, twin] : [twin, about]
        expect(small.scale / big.scale).toBeLessThan(0.7)
      }
      // The same place at the other one is always there as well.
      expect(spots.some((spot, i) => i !== right && stands[spot.at] === twin && spot.word === spots[right].word)).toBe(
        true,
      )
    }
  })

  it('has no cloth in a colour that is asked for', () => {
    for (const { scene, stands } of seeking(5)) {
      const cloths = clothsFor(scene, stands)
      expect(cloths.length).toBeGreaterThanOrEqual(3)
      for (const { tone } of cloths) if (tone) expect(stands.map((stand) => stand?.tone)).not.toContain(tone)
    }
    for (const { scene, stands } of seeking(1)) expect(clothsFor(scene, stands)).toHaveLength(6)
  })

  it('has the left one on the left and the right one on the right', () => {
    for (const task of seeking(6)) {
      task.stands.forEach((stand, at) => expect(stand!.side).toBe(at % 2 === 0 ? 'left' : 'right'))
      const spot = task.spots[task.right]
      expect(spot.phrase).toMatch(spot.at % 2 === 0 ? / on the left$/ : / on the right$/)
      expect(task.help[0]).toBe(LEFT_HELP)
    }
  })

  it('counts aloud up to the right one', () => {
    const counted = seeking(7).filter((task) => task.help[0] === COUNT_ALONG)
    expect(new Set(counted.map((task) => task.spots[task.right].at % 4)).size).toBe(4)
    for (const task of counted)
      expect(hideTaskSays(task)).toEqual(expect.arrayContaining(['First.', 'Second.', 'Third.', 'Last.']))
  })

  it('counts from the left, and the top shelf is the highest', () => {
    for (const task of seeking(7)) {
      const { spots, right, stands, text } = task
      const { at } = spots[right]
      const shelf = SHELVES[Math.floor(at / 4)]
      if (stands.every((stand) => !stand)) {
        expect(text).toBe(`Look on the ${shelf} shelf.`)
        expect(spots.map((spot) => Math.floor(spot.at / 4))).toEqual([0, 1, 2])
        continue
      }
      expect(text).toContain(`the ${ORDER[at % 4]} ${thing(stands[at]!.thing).name} from the left`)
      // Where every shelf has the same things on it, the shelf is said too.
      const alike = stands.filter((stand) => stand!.thing === stands[at]!.thing).length
      expect(alike === 4 || text.includes(`on the ${shelf} shelf`)).toBe(true)
    }
    const last = rounds(7).map((round) => round[TASKS - 1].text)
    expect(last.every((text) => /shelf\. Look in/.test(text))).toBe(true)
  })

  it('has room for every handle on a shelf', () => {
    // On a phone, one of the four columns of a shelf is 65 wide.
    for (const { stands, scene } of seeking(7))
      for (const stand of stands) {
        if (!stand) continue
        const ends = reachOf(stand.thing, scene === 'kitchen', true).map((x) => 50 + stand.dx + stand.scale * (x - 50))
        expect(ends[0], stand.thing).toBeGreaterThan(50 - 65 / 2)
        expect(ends[1], stand.thing).toBeLessThan(50 + 65 / 2)
      }
  })

  it('is between two things that stand side by side', () => {
    for (const task of seeking(4)) {
      const spot = task.spots[task.right]
      if (spot.word !== 'between') continue
      const [a, b] = [task.stands[spot.at]!, task.stands[spot.at + 1]!]
      expect(spot.phrase).toBe(`between the ${thing(a.thing).name} and the ${thing(b.thing).name}`)
      expect(spot.at % 2).toBe(0)
      expect(task.spots.filter((one) => one.word === 'between').length).toBeGreaterThan(1)
      // No handle gets in the way of whoever is there, or sticks out of the picture on the other side.
      const ends = ({ thing: id, scale, dx }: Stand) =>
        reachOf(id, task.scene === 'kitchen').map((x) => 50 + dx + scale * (x - 50))
      expect(ends(a)[0], spot.phrase).toBeGreaterThanOrEqual(0)
      expect(ends(a)[1], spot.phrase).toBeLessThan(100 - COVER.w / 2 - 5)
      expect(ends(b)[0], spot.phrase).toBeGreaterThan(COVER.w / 2 + 5)
      expect(ends(b)[1], spot.phrase).toBeLessThanOrEqual(100)
    }
  })
})

describe('putting away and telling', () => {
  it('has room for every toy, and says what is still in the wrong place', () => {
    for (const level of [3, 9])
      for (const task of putting(level)) {
        expect(task.toys).toHaveLength(level === 3 ? 1 : 3)
        expect(task.spots.length).toBeGreaterThan(task.toys.length)
        const wrong = task.spots.findIndex((_, i) => i !== task.toys[0].to)
        expect(wrongPut(task, 0, wrong)).toBe(
          `That is ${task.spots[wrong].phrase}. Put the ${task.toys[0].name} ${task.spots[task.toys[0].to].phrase}.`,
        )
        for (const toy of task.toys) expect(task.say).toContain(`Put the ${toy.name} ${task.spots[toy.to].phrase}.`)
      }
  })

  it('offers three different words, and only one of them fits', () => {
    for (const task of telling(8)) {
      expect(new Set(task.spots.map((spot) => spot.word)).size).toBe(3)
      expect(`Yes! ${task.sentence[0]} ${SAID[task.spots[task.right].word]} ${task.sentence[1]}`).toBe(task.done)
      expect(wrongTell(task, (task.right + 1) % 3)).toMatch(/^That is .*\. Nobody is here\.$/)
    }
    expect(new Set(telling(8).map((task) => task.right)).size).toBe(3)
    for (const { spots, right, stands } of telling(8)) {
      const [word, words] = [spots[right].word, spots.map((spot) => spot.word)]
      // Nobody can sit on a box that is open, and whoever stands in front hides who is in.
      if (stands[0]!.thing === 'box' && word === 'in') expect(words).not.toContain('on')
      if (word === 'front') expect(words).not.toContain('in')
    }
  })

  it('lets everybody come to the party', () => {
    for (const level of LEVELS)
      for (const round of rounds(level)) {
        const guests = dancers(round)
        expect(new Set(guests).size).toBe(TASKS)
        for (const task of round) if (task.kind !== 'put' && level !== 8) expect(guests).toContain(task.friend)
      }
  })
})

describe('what is said', () => {
  const sentences = (text: string) => (text.match(/[^.!?]+[.!?]*/g) ?? []).map((one) => one.trim())
  const heard = new Set(LEVELS.flatMap(hideSays).flatMap(sentences))

  it('is not more than can be recorded', () => {
    expect(heard.size).toBeLessThanOrEqual(700)
  })

  it('leaves nothing out, whatever the round', () => {
    for (const level of LEVELS) {
      const known = new Set(hideSays(level).flatMap(sentences))
      for (const task of tasks(level))
        for (const text of hideTaskSays(task).flatMap(sentences)) expect(known.has(text), text).toBe(true)
    }
  })

  it('is short and in good English', () => {
    for (const text of heard) {
      expect(text.split(' ').length, text).toBeLessThanOrEqual(12)
      expect(text).not.toMatch(/undefined|null|  |\bthe the\b|\ba [aeiou]|\ban (?!L\b)[^aeiou]/i)
      // Whole sentences, except for the names of the toys and the words to choose from.
      if (/[.!?]$/.test(text)) expect(text).toMatch(/^[A-Z0-9]/)
      else expect(text.split(' ').length, text).toBeLessThanOrEqual(3)
    }
  })
})
