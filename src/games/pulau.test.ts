import { describe, expect, it } from 'vitest'
import { curveOf, harbourAt, START, wayTo, type Harbour } from '../data/laut'
import {
  HARTA_IDS,
  inside,
  isWarga,
  PULAU,
  PULAU_CLIPS,
  PULAU_IDS,
  pulauAt,
  pulauClip,
  pulauOf,
  TUAN_RUMAH,
  WARGA_IDS,
  type PulauId,
} from '../data/nusantara'
import { seededRng } from '../lib/random'
import { COURSES, KINDS, LEVELS, makePulauRound, offCourse, passportSays, spokenIn, startOf } from './pulau'

const levels = Array.from({ length: LEVELS }, (_, i) => i + 1)
const seeds = Array.from({ length: 40 }, (_, i) => i + 1)
const rounds = (level: number) => seeds.map((seed) => makePulauRound(level, seededRng(seed)))

describe('the map', () => {
  it('has a tap on the sign of an island, and one in its harbour, meant for that island', () => {
    for (const id of PULAU_IDS) {
      expect(pulauAt(...PULAU[id].sign), `the sign of ${id}`).toBe(id)
      expect(pulauAt(...PULAU[id].dock), `the harbour of ${id}`).toBe(id)
    }
  })

  it('has nothing to tap far out at sea', () => {
    expect(pulauAt(97, -8)).toBeNull()
    expect(pulauAt(139, 5)).toBeNull()
  })

  const harbours: Harbour[] = [START, ...PULAU_IDS]
  it.each(harbours)('has a way by sea from %s to every island, and never over land', (from) => {
    for (const to of PULAU_IDS) {
      if (to === from) continue
      const way = wayTo(from, to)
      expect(way[0]).toEqual(harbourAt(from))
      expect(way.at(-1)).toEqual(PULAU[to].dock)
      for (const { at } of curveOf(way, 0.2))
        for (const id of PULAU_IDS)
          for (const ring of [...PULAU[id].land, ...(PULAU[id].pale ?? [])])
            expect(inside(at[0], at[1], ring), `${from} to ${to}: over ${id} at ${at.join(', ')}`).toBe(false)
    }
  })

  it('goes along a way from its beginning to its end', () => {
    const curve = curveOf(wayTo('sumatra', 'papua'))
    expect(curve[0].along).toBe(0)
    expect(curve.at(-1)!.along).toBe(1)
    curve.forEach((one, i) => i > 0 && expect(one.along).toBeGreaterThan(curve[i - 1].along))
  })
})

describe('the compass', () => {
  it('has courses in all four directions, and never two islands that could both be meant', () => {
    expect(new Set(COURSES.map(({ arah }) => arah)).size).toBe(4)
    for (const { from, arah, to, open } of COURSES) {
      expect(offCourse(from, arah, to)).toBeLessThan(40)
      for (const id of open) if (id !== to) expect(offCourse(from, arah, id)).toBeGreaterThan(50)
    }
  })

  it('goes on from where the last voyage has ended', () => {
    for (const round of rounds(KINDS.indexOf('arah') + 1)) {
      let here = startOf(round)
      expect(here).not.toBeNull()
      for (const { arah, to, open } of round) {
        expect(offCourse(here!, arah!, to[0])).toBeLessThan(40)
        expect(open).not.toContain(here)
        here = to[0]
      }
      expect(new Set(round.map(({ arah }) => arah)).size).toBeGreaterThanOrEqual(3)
    }
  })
})

describe('a round', () => {
  it.each(levels)('of level %i can be sailed', (level) => {
    for (const round of rounds(level)) {
      expect(round).toHaveLength(5)
      let here: PulauId | null = startOf(round)
      for (const voyage of round) {
        expect(voyage.cargo).toHaveLength(voyage.to.length)
        for (const [leg, id] of voyage.to.entries()) {
          expect(id, 'it is there already').not.toBe(here)
          expect(voyage.open).toContain(id)
          expect(pulauOf(voyage.cargo[leg])).toBe(id)
          here = id
        }
        expect(voyage.open.length).toBeGreaterThanOrEqual(2)
      }
    }
  })

  it('has every island sooner or later, and everything that there is to find', () => {
    const all = rounds(3).flat()
    expect(new Set(all.flatMap(({ to }) => to)).size).toBe(PULAU_IDS.length)
    const cargo = new Set(levels.flatMap((level) => rounds(level).flatMap((round) => round.flatMap((v) => v.cargo))))
    expect(cargo.size).toBe(WARGA_IDS.length + HARTA_IDS.length)
  })

  it('finds what is not in the passport yet', () => {
    const known = new Set<string>([...WARGA_IDS, ...HARTA_IDS].filter((id) => id !== 'kecak'))
    const found = seeds.flatMap((seed) =>
      makePulauRound(3, seededRng(seed), undefined, known).filter(({ to }) => to[0] === 'bali'),
    )
    expect(found.length).toBeGreaterThan(0)
    expect(found[0].cargo).toEqual(['kecak'])
  })

  it('never says where something is from when that is the question', () => {
    for (const voyage of rounds(KINDS.indexOf('asal') + 1).flat()) {
      const name = PULAU[voyage.to[0]].name
      const one = voyage.cargo[0]
      // "Aku harimau sumatra": it is in the name of some animals, and that is how they are remembered.
      if (!isWarga(one)) for (const { text } of voyage.asks) expect(text).not.toContain(name)
    }
  })

  it('has everything recorded that is said', () => {
    const clips = new Set(PULAU_CLIPS.map(({ clip }) => clip))
    expect(clips.size).toBe(PULAU_CLIPS.length)
    for (const level of levels)
      for (const voyage of rounds(level).flat())
        for (const { text } of spokenIn(voyage)) expect(clips, text).toContain(pulauClip(text))
    for (const one of [...WARGA_IDS, ...HARTA_IDS])
      for (const { text } of passportSays(one)) expect(clips, text).toContain(pulauClip(text))
  })

  it('has somebody at home on every island', () => {
    for (const id of PULAU_IDS) expect(pulauOf(TUAN_RUMAH[id])).toBe(id)
  })
})
