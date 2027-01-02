/** Teddy Doctor: everybody can be made well, with what the star says will help, and nothing she does can go wrong. */
import { describe, expect, it } from 'vitest'
import { pinyinOf } from '../data/chinese'
import { hasClip } from '../lib/clips'
import { seededRng } from '../lib/random'
import {
  BANDS,
  callIn,
  cleanSurgery,
  fillBench,
  helpFor,
  MATTERS,
  MOST_PLASTERS,
  nextVisit,
  openSurgery,
  partAt,
  PARTS,
  PATIENTS,
  sore,
  spotsOf,
  startVisit,
  TOOLS,
  treat,
  WHERE,
  type Surgery,
  type Tool,
  type Visit,
} from './doctor'
import { complaint, DOCTOR_CLIPS, DOCTOR_ENGLISH, HELPS, MINE } from './doctorwords'

/** Everything that can come in at the door. */
const ALL: Visit[] = PATIENTS.flatMap((who) =>
  MATTERS.flatMap((matter) =>
    WHERE[matter]
      .filter((part) => spotsOf(who, part).length > 0)
      .flatMap((part) => ([0, 1] as const).map((side) => startVisit(who, matter, part, side))),
  ),
)
const nameOf = ({ who, matter, part, side }: Visit) => `${who} ${matter} ${part} ${side}`

/** She does what helps, where it hurts, for as long as it takes. */
function mend(visit: Visit): { visit: Visit; tools: Tool[]; touches: number } {
  const tools: Tool[] = []
  let touches = 0
  while (!visit.well && touches < 60) {
    const tool = helpFor(visit)!
    if (tools.at(-1) !== tool) tools.push(tool)
    const [x, y] = visit.matter === 'mud' ? visit.mud[0] : sore(visit)
    visit = treat(visit, tool, x, y, touches > 0).visit
    touches++
  }
  return { visit, tools, touches }
}

describe('somebody who comes to the doctor', () => {
  it('can always be helped, with what the star says', () => {
    for (const visit of ALL) {
      const { visit: after, tools, touches } = mend(visit)
      expect(after.well, nameOf(visit)).toBe(true)
      expect(after.left).toBe(0)
      expect(helpFor(after)).toBe(null)
      expect(tools.length, nameOf(visit)).toBe(HELPS[visit.matter].length)
      expect(touches, nameOf(visit)).toBeLessThanOrEqual(12)
    }
  })

  it('says what hurts, in every language', () => {
    for (const visit of ALL) {
      const words = complaint(visit)
      expect(words.en).toMatch(/[.!]$/)
      expect(words.id).toMatch(/^[A-Z].*[.!]$/)
      expect(words.zh).toMatch(/^[\u4e00-\u9fff].*[。！]$/)
      // One syllable for every character.
      expect(words.sound.match(/[a-z]+\d/g)!.length, words.zh).toBe(
        [...words.zh].filter((c) => /[\u4e00-\u9fff]/.test(c)).length,
      )
      expect(pinyinOf(words.sound)).not.toMatch(/\d/)
    }
  })

  it('never gets worse, whatever she does', () => {
    const rng = seededRng(4)
    for (const first of ALL) {
      let visit = first
      for (let i = 0; i < 60; i++) {
        const tool = TOOLS[Math.floor(rng() * TOOLS.length)]
        const after = treat(visit, tool, rng() * 110 - 5, rng() * 160 - 5, rng() < 0.5).visit
        expect(after.left).toBeLessThanOrEqual(visit.left)
        expect(after.well || !visit.well).toBe(true)
        expect(after.plasters.length).toBeLessThanOrEqual(MOST_PLASTERS)
        expect(after.eaten.length).toBeLessThanOrEqual(6)
        expect(new Set(after.bands).size).toBe(after.bands.length)
        visit = after
      }
    }
  })

  it('is not helped by what has nothing to do with it', () => {
    for (const visit of ALL) {
      const [x, y] = sore(visit)
      for (const tool of TOOLS) {
        if (tool === helpFor(visit)) continue
        const after = treat(visit, tool, x, y).visit
        // Except that a plaster may go on a scratch at once, and a bandage round a bone.
        const quick =
          (visit.matter === 'scratch' && tool === 'plaster') || (visit.matter === 'bone' && tool === 'bandage')
        expect(after.well, `${nameOf(visit)} ${tool}`).toBe(quick)
      }
    }
  })
})

describe('the parts of the body', () => {
  it('are where they are looked for', () => {
    for (const who of PATIENTS)
      for (const part of PARTS)
        for (const [x, y] of spotsOf(who, part)) {
          expect(partAt(who, x, y), `${who} ${part}`).toBe(part)
          expect(x).toBeGreaterThan(8)
          expect(x).toBeLessThan(92)
          expect(y).toBeGreaterThan(3)
          expect(y).toBeLessThan(150)
        }
  })

  it('are not beside somebody', () => {
    for (const who of PATIENTS) {
      expect(partAt(who, -10, 80)).toBe(null)
      expect(partAt(who, 97, 125)).toBe(null)
      expect(treat(startVisit(who, 'scratch', 'knee'), 'plaster', -10, 80).did).toBe('nothing')
    }
  })

  it('all have a word, and every one hurts somebody', () => {
    const sick = new Set(ALL.map(({ part }) => part))
    expect([...sick].sort()).toEqual([...PARTS].sort())
    expect(Object.keys(MINE).sort()).toEqual([...PARTS].sort())
  })
})

describe('a day at the surgery', () => {
  it('begins with the teddy and his knee', () => {
    const { visit } = openSurgery(seededRng(1))
    expect([visit.who, visit.matter, visit.part]).toEqual(['bear', 'scratch', 'knee'])
  })

  it('brings somebody else with something else each time', () => {
    const rng = seededRng(9)
    let room = openSurgery(rng)
    const seen = new Set<string>()
    for (let i = 0; i < 120; i++) {
      const next = callIn(rng, room)
      expect(next.visit.who).toBe(room.bench[0])
      expect(next.visit.matter).not.toBe(room.visit.matter)
      expect(next.bench).toHaveLength(3)
      expect(new Set([...next.bench, next.visit.who]).size).toBe(4)
      seen.add(next.visit.matter)
      room = next
    }
    expect(seen.size).toBe(MATTERS.length)
    expect(callIn(rng, room, room.bench[2]).visit.who).toBe(room.bench[2])
  })

  it('has a full bench', () => {
    const rng = seededRng(2)
    for (const who of PATIENTS) expect(fillBench(rng, [...PATIENTS], who)).not.toContain(who)
    expect(nextVisit(rng, [{ who: 'bear', matter: 'hot' }]).who).not.toBe('bear')
  })
})

describe('what is kept', () => {
  it('comes back as it was', () => {
    const rng = seededRng(3)
    let room: Surgery = openSurgery(rng)
    for (let i = 0; i < 40; i++) {
      room = callIn(rng, { ...room, tongue: i % 2 ? 'zh' : 'id' })
      for (let n = 0; n < 9; n++)
        room = {
          ...room,
          visit: treat(room.visit, TOOLS[Math.floor(rng() * TOOLS.length)], rng() * 100, rng() * 150).visit,
        }
      const back = cleanSurgery(JSON.parse(JSON.stringify(room)), rng)
      expect({ ...back, visit: { ...back.visit, bands: [] } }).toEqual({ ...room, visit: { ...room.visit, bands: [] } })
      expect([...back.visit.bands].sort()).toEqual([...room.visit.bands].sort())
    }
  })

  it('may be anything at all', () => {
    const rng = seededRng(5)
    for (const odd of [
      null,
      7,
      'bear',
      [],
      {},
      { visit: { who: 'lion', matter: 'hot', part: 'head' } },
      { visit: { who: 'bear', matter: 'hot', part: 'knee' } },
      { visit: { who: 'frog', matter: 'bump', part: 'ear' } },
      {
        visit: { who: 'cat', matter: 'mud', part: 'tummy', mud: [], plasters: [{}, null, { x: 900 }], bands: ['leg'] },
        bench: ['cat', 3],
      },
    ]) {
      const { visit, bench } = cleanSurgery(odd, rng)
      expect(PATIENTS).toContain(visit.who)
      expect(WHERE[visit.matter]).toContain(visit.part)
      expect(visit.plasters).toEqual([])
      expect(visit.bands.every((band) => BANDS.includes(band))).toBe(true)
      expect(bench).toHaveLength(3)
      expect(bench).not.toContain(visit.who)
    }
  })
})

describe('the words', () => {
  it('have a recording of their own each', () => {
    const names = DOCTOR_CLIPS.map(({ clip }) => clip)
    expect(names.filter((name) => !hasClip(name))).toEqual([])
    expect(new Set(names).size).toBe(names.length)
    expect(names.every((name) => /^(d-[a-z]+|z-([a-z]+[1-5])+)$/.test(name))).toBe(true)
    expect(DOCTOR_ENGLISH.every((text) => text.length <= 42)).toBe(true)
  })
})
