import { describe, expect, it } from 'vitest'
import { emojiUrl } from '../data/emoji'
import { LOOKS } from '../books/people'
import { seededRng } from '../lib/random'
import { emptyLand, withThing, type Land, type Place } from './train'
import { Drive } from './traindrive'
import { cleanKept, landOf, WAGONS, type Wagon } from './trainlands'
import {
  exchange,
  freeSeats,
  newcomer,
  PASSENGERS,
  passed,
  seatsOf,
  settled,
  stationsOf,
  unhooked,
  wantsStop,
  type Rider,
} from './trainpeople'
import { PLACE_NAMES, THANKS, TRAIN_CLIPS, TRAIN_ENGLISH, WISHES } from './trainwords'

const withStations = (...places: Place[]): Land =>
  places.reduce((land, kind, i) => withThing(land, kind, { x: i, y: 2 })!.land, emptyLand({ cols: 9, rows: 6 }))
const idOf = (land: Land, place: Place) => land.things.find(({ kind }) => kind === place)!.id
const WAGONS2: Wagon[] = ['coach', 'apples']
const OUT = [0, 1]

describe('the passengers', () => {
  it('all have a body of their own', () => {
    for (const who of PASSENGERS) {
      expect(LOOKS[who]).toBeDefined()
      expect(emojiUrl(who)).toBeTruthy()
    }
  })

  it('want to go to a station that is there, or else to one that could be built', () => {
    const land = withStations('zoo', 'beach', 'home')
    for (let seed = 1; seed < 60; seed++) {
      const rng = seededRng(seed)
      expect(['beach', 'home']).toContain(newcomer([], land, idOf(land, 'zoo'), rng)!.to)
      const alone = withStations('zoo')
      expect(newcomer([], alone, idOf(alone, 'zoo'), rng)!.to).not.toBe('zoo')
    }
    const first = newcomer([], land, idOf(land, 'zoo'), seededRng(1))!
    expect(newcomer([first], land, first.station!, seededRng(2))).toBeNull()
    const second = newcomer([first], land, idOf(land, 'beach'), seededRng(1))!
    expect(second.who).not.toBe(first.who)
    expect(second.id).not.toBe(first.id)
  })

  it('get on, ride, and get off where they wanted to go', () => {
    const land = withStations('zoo', 'beach', 'home')
    const waiting: Rider = { id: 1, who: 'fox', to: 'beach', station: idOf(land, 'zoo'), rode: 0 }
    expect(wantsStop([waiting], land, WAGONS2, OUT, idOf(land, 'zoo'))).toBe(true)
    expect(wantsStop([waiting], land, [], [], idOf(land, 'zoo'))).toBe(false)
    expect(wantsStop([waiting], land, WAGONS2, OUT, idOf(land, 'home'))).toBe(false)
    const { riders, on } = exchange([waiting], land, WAGONS2, OUT, idOf(land, 'zoo'))
    expect(on).toHaveLength(1)
    expect(riders[0]).toMatchObject({ seat: { wagon: 0, at: 0 }, to: 'beach' })
    expect(riders[0].station).toBeUndefined()
    expect(wantsStop(riders, land, WAGONS2, OUT, idOf(land, 'home'))).toBe(false)
    const there = exchange(passed(riders), land, WAGONS2, OUT, idOf(land, 'beach'))
    expect(there.off).toMatchObject([{ done: 'here', station: idOf(land, 'beach') }])
    expect(there.riders[0].seat).toBeUndefined()
    // It does not get on again.
    expect(wantsStop(there.riders, land, WAGONS2, OUT, idOf(land, 'beach'))).toBe(false)
  })

  it('enjoy the ride where their place is not there, and get off in the end', () => {
    const land = withStations('zoo')
    const zoo = idOf(land, 'zoo')
    let riders: Rider[] = [{ id: 1, who: 'fox', to: 'beach', seat: { wagon: 0, at: 1 }, rode: 0 }]
    let rounds = 0
    while (!wantsStop((riders = passed(riders)), land, WAGONS2, OUT, zoo)) rounds++
    expect(rounds).toBeGreaterThan(0)
    expect(rounds).toBeLessThan(4)
    expect(exchange(riders, land, WAGONS2, OUT, zoo).off).toMatchObject([{ done: 'fun' }])
  })

  it('have a seat each, and keep one when the train changes', () => {
    expect(freeSeats([], [...WAGONS], [0, 1, 2, 3, 4])).toHaveLength(WAGONS.reduce((all, one) => all + seatsOf(one), 0))
    const land = withStations('zoo', 'beach')
    const riders: Rider[] = [
      { id: 1, who: 'fox', to: 'beach', seat: { wagon: 0, at: 0 }, rode: 0 },
      { id: 2, who: 'cat', to: 'beach', seat: { wagon: 0, at: 1 }, rode: 0 },
      { id: 3, who: 'pig', to: 'zoo', seat: { wagon: 1, at: 0 }, rode: 0 },
      { id: 4, who: 'dog', to: 'zoo', station: idOf(land, 'beach'), rode: 0 },
    ]
    const after = settled(unhooked(riders, 0), land, ['apples', 'logs'])
    const seats = after.flatMap(({ seat }) => (seat ? [`${seat.wagon} ${seat.at}`] : []))
    expect(seats.sort()).toEqual(['0 0', '1 0'])
    expect(after.find(({ who }) => who === 'pig')?.seat).toEqual({ wagon: 0, at: 0 })
    // Without the station nobody waits there.
    expect(settled(riders, withStations('zoo'), WAGONS2).map(({ who }) => who)).toEqual(['fox', 'cat', 'pig'])
  })

  it('travel all day, on every railway', () => {
    for (const id of ['ring', 'eight', 'river'] as const)
      for (const size of [
        { cols: 6, rows: 10 },
        { cols: 11, rows: 6 },
      ]) {
        const rng = seededRng(7)
        const land = landOf(cleanKept(null), id, size)
        const drive = new Drive(land, 2)
        let riders: Rider[] = []
        let here = 0
        let fun = 0
        drive.ask((station) => wantsStop(riders, land, WAGONS2, drive.order.slice(0, drive.out), station))
        for (let t = 0; t < 240; t += 1 / 20) {
          if (Math.abs(t % 2) < 0.04)
            for (const { id: station } of stationsOf(land)) {
              const somebody = newcomer(riders, land, station, rng)
              if (somebody) riders.push(somebody)
            }
          drive.advance(1 / 20)
          for (const event of drive.events) {
            if (event.is === 'by') riders = passed(riders)
            for (const station of event.is === 'stop' ? event.at : []) {
              const now = exchange(riders, land, WAGONS2, drive.order.slice(0, drive.out), station)
              expect(now.off.length + now.on.length).toBeGreaterThan(0)
              here += now.off.filter(({ done }) => done === 'here').length
              fun += now.off.filter(({ done }) => done === 'fun').length
              riders = now.riders.filter(({ done }) => !done)
            }
          }
        }
        expect(here, id).toBeGreaterThan(3)
        expect(fun, id).toBeLessThan(here)
      }
  })
})

describe('what they say', () => {
  it('has a sentence and a name for every place, in three languages', () => {
    const many = new Set(TRAIN_CLIPS.map(({ clip }) => clip))
    expect(many.size).toBe(TRAIN_CLIPS.length)
    for (const tongue of ['id', 'zh']) expect(TRAIN_CLIPS.filter((one) => one.tongue === tongue)).toHaveLength(25)
    expect(new Set(TRAIN_ENGLISH).size).toBe(25)
    for (const list of [PLACE_NAMES, WISHES, THANKS])
      for (const { zh, sound } of Object.values(list)) {
        // One syllable with its tone for every character.
        expect(sound.match(/[a-z]+\d/g)).toHaveLength(zh.match(/[\u4e00-\u9fff]/g)!.length)
        for (const word of sound.split(' ')) expect(word).toMatch(/^([a-z]+[1-5](\/2)?)+$/)
      }
  })
})
