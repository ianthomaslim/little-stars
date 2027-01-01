/**
 * Who waits at the stations of the Little Railway, who gets on and who gets off. Nobody is ever in a hurry: where the
 * place they want to go to is not there, they enjoy the ride and get off somewhere else.
 */
import { pick, type Rng } from '../lib/random'
import type { Who } from '../books/people'
import { isPlace, PLACES, type Land, type Place, type Thing } from './train'
import type { Wagon } from './trainlands'

/** Who takes the train. The bear is its driver. */
export const PASSENGERS = [
  'rabbit',
  'fox',
  'pig',
  'cat',
  'panda',
  'frog',
  'dog',
  'mouse',
  'monkey',
  'cow',
  'lion',
  'tiger',
] as const satisfies readonly Who[]
export type Passenger = (typeof PASSENGERS)[number]

export type Seat = { wagon: number; at: number }
export type Rider = {
  id: number
  who: Passenger
  to: Place
  /** Waiting at a station or just off the train there, by the number of the station... */
  station?: number
  /** ...or on the train. */
  seat?: Seat
  /** It has arrived, waves and goes its way. */
  done?: 'here' | 'fun'
  /** So many stations it has come by on its ride. */
  rode: number
}

/** In the coach there are two seats; everywhere else there is room for one, on top of the apples for example. */
export const seatsOf = (wagon: Wagon) => (wagon === 'coach' ? 2 : 1)

export const stationsOf = ({ things }: Land) =>
  things.filter((thing): thing is Thing & { kind: Place } => isPlace(thing.kind))

/** Somebody new comes to a station, if nobody is there and somebody is at home. */
export function newcomer(riders: readonly Rider[], land: Land, station: number, rng: Rng): Rider | null {
  const here = stationsOf(land).find(({ id }) => id === station)
  if (!here || riders.some((rider) => rider.station === station)) return null
  const free = PASSENGERS.filter((who) => !riders.some((rider) => rider.who === who))
  if (free.length === 0) return null
  const others = stationsOf(land).filter(({ id }) => id !== station)
  // With no other station, to a place that she could build.
  const places = others.length > 0 ? others.map(({ kind }) => kind) : PLACES.filter((place) => place !== here.kind)
  const wanted = (place: Place) => riders.filter(({ to, done }) => to === place && !done).length
  const least = Math.min(...places.map(wanted))
  return {
    id: riders.reduce((most, { id }) => Math.max(most, id), 0) + 1,
    who: pick(rng, free),
    to: pick(
      rng,
      places.filter((place) => wanted(place) === least),
    ),
    station,
    rode: 0,
  }
}

/** The seats on the wagons that are out on the rails, from the engine on. */
export function freeSeats(riders: readonly Rider[], wagons: readonly Wagon[], out: readonly number[]): Seat[] {
  return out.flatMap((wagon) =>
    wagons[wagon] === undefined
      ? []
      : Array.from({ length: seatsOf(wagons[wagon]) }, (_, at) => ({ wagon, at })).filter(
          (seat) => !riders.some((rider) => rider.seat?.wagon === wagon && rider.seat.at === seat.at),
        ),
  )
}

/** They want to get off here: it is their place, or they have been riding round for long enough. */
function getsOff({ seat, to, rode }: Rider, land: Land, station: Thing): boolean {
  if (!seat) return false
  if (station.kind === to) return true
  const stations = stationsOf(land)
  return rode > (stations.some(({ kind }) => kind === to) ? 2 * stations.length + 1 : 1)
}

const waitsAt = (rider: Rider, station: number) => rider.station === station && !rider.done

export function wantsStop(
  riders: readonly Rider[],
  land: Land,
  wagons: readonly Wagon[],
  out: readonly number[],
  station: number,
): boolean {
  const here = land.things.find(({ id }) => id === station)
  if (!here) return false
  return (
    riders.some((rider) => getsOff(rider, land, here) && out.includes(rider.seat!.wagon)) ||
    (riders.some((rider) => waitsAt(rider, station)) && freeSeats(riders, wagons, out).length > 0)
  )
}

/** The train stands at a station: some get off first, and then the one who waits gets on, in the coach if there is room. */
export function exchange(
  riders: readonly Rider[],
  land: Land,
  wagons: readonly Wagon[],
  out: readonly number[],
  station: number,
): { riders: Rider[]; off: Rider[]; on: Rider[] } {
  const here = land.things.find(({ id }) => id === station)
  if (!here) return { riders: [...riders], off: [], on: [] }
  const off: Rider[] = []
  const on: Rider[] = []
  const after = riders.map((rider) => {
    if (!getsOff(rider, land, here) || !out.includes(rider.seat!.wagon)) return rider
    const { seat: _, ...rest } = rider
    const gone: Rider = { ...rest, station, done: here.kind === rider.to ? 'here' : 'fun' }
    off.push(gone)
    return gone
  })
  const next = after.map((rider) => {
    if (!waitsAt(rider, station)) return rider
    const seats = freeSeats([...after, ...on], wagons, out)
    const seat = seats.find(({ wagon }) => wagons[wagon] === 'coach') ?? seats[0]
    if (!seat) return rider
    const { station: __, ...rest } = rider
    const aboard: Rider = { ...rest, seat, rode: 0 }
    on.push(aboard)
    return aboard
  })
  return { riders: next, off, on }
}

/** The train has come by one more station. */
export const passed = (riders: readonly Rider[]): Rider[] =>
  riders.map((rider) => (rider.seat ? { ...rider, rode: rider.rode + 1 } : rider))

/** The train or the land has changed: whoever has lost the seat takes another one, and goes home if there is none. */
export function settled(riders: readonly Rider[], land: Land, wagons: readonly Wagon[]): Rider[] {
  const stations = new Set(stationsOf(land).map(({ id }) => id))
  const all = wagons.map((_, n) => n)
  const kept: Rider[] = []
  const homeless: Rider[] = []
  for (const rider of riders) {
    const { seat, station } = rider
    if (seat ? seat.at < (wagons[seat.wagon] ? seatsOf(wagons[seat.wagon]) : 0) : stations.has(station!))
      kept.push(rider)
    else if (seat) homeless.push(rider)
  }
  for (const rider of homeless) {
    const [seat] = freeSeats(kept, wagons, all)
    if (seat) kept.push({ ...rider, seat })
  }
  return kept.sort((a, b) => a.id - b.id)
}

/** One wagon is taken off: whoever sat on it needs another seat, and the numbers of the wagons behind it move up. */
export const unhooked = (riders: readonly Rider[], wagon: number): Rider[] =>
  riders.map((rider) =>
    !rider.seat || rider.seat.wagon < wagon
      ? rider
      : {
          ...rider,
          seat: rider.seat.wagon === wagon ? { wagon: -1, at: 9 } : { ...rider.seat, wagon: rider.seat.wagon - 1 },
        },
  )
