/**
 * The cars on the road, without a screen: two lanes, and a place in the middle where children cross. Everything is in
 * hundredths of the width of the picture. Cars drive on the left, as in Jakarta and in Singapore: on the near lane they
 * come from the right, and on the far one from the left.
 */
import type { Side, Vehicle } from '../../games/road'

export type Lane = 'near' | 'far'
/** Where a car on this lane comes from. */
export const COMES_FROM: Record<Lane, Side> = { near: 'right', far: 'left' }
export const LANE_FROM: Record<Side, Lane> = { right: 'near', left: 'far' }
export type Car = { id: number; kind: Vehicle; lane: Lane; x: number; v: number }

/** Hundredths of the width, a second. */
const CRUISE = 34
const HURRY = 52
const GAIN = 60
const BRAKE = 120

export class Traffic {
  cars: Car[] = []
  /** The cars on this lane have to stop at the crossing. */
  held: Record<Lane, boolean> = { near: false, far: false }
  private next = 1

  /** How long a car is. */
  long: number
  /** How far the crossing reaches to each side of the middle. */
  half: number

  constructor(long: number, half: number) {
    this.long = long
    this.half = half
  }

  /** The screen was turned: everything has another size. */
  measure(long: number, half: number): void {
    this.long = long
    this.half = half
  }

  /** Where a car begins, and where it is gone. */
  private edge(lane: Lane): number {
    return lane === 'near' ? 100 + this.long * 0.6 : -this.long * 0.6
  }
  /** Where the middle of a car is when it stands at the line. */
  line(lane: Lane): number {
    const away = this.half + this.long / 2 + 1.5
    return lane === 'near' ? 50 + away : 50 - away
  }
  add(kind: Vehicle, lane: Lane, x = this.edge(lane)): Car {
    const car = { id: this.next++, kind, lane, x, v: CRUISE }
    this.cars.push(car)
    return car
  }
  /** Is there room for another one at the edge? */
  roomy(lane: Lane): boolean {
    const from = this.edge(lane)
    return this.cars.every((car) => car.lane !== lane || Math.abs(car.x - from) > this.long * 1.7)
  }
  /** Nothing is on the crossing, and nothing will be: what comes stands, or has to stop. */
  get free(): boolean {
    return this.cars.every((car) => {
      const way = car.lane === 'near' ? car.x - 50 : 50 - car.x
      const past = way < -(this.half + this.long / 2)
      return past || (this.held[car.lane] && way >= this.half + this.long / 2)
    })
  }
  /** Somebody drives over the crossing right now, or is about to. */
  near(kinds?: readonly Vehicle[]): boolean {
    return this.cars.some((car) => {
      const way = car.lane === 'near' ? car.x - 50 : 50 - car.x
      return (!kinds || kinds.includes(car.kind)) && way > -(this.half + this.long / 2)
    })
  }

  step(seconds: number, hurry: readonly Vehicle[] = []): void {
    for (const lane of ['near', 'far'] as const) {
      const way = lane === 'near' ? -1 : 1
      // From the first to the last: each one keeps its distance to the one before it.
      const row = this.cars.filter((car) => car.lane === lane).sort((a, b) => (lane === 'near' ? a.x - b.x : b.x - a.x))
      let ahead = Infinity
      for (const car of row) {
        const line = this.line(lane)
        const toLine = (line - car.x) * way
        const room = Math.min(this.held[lane] && toLine > -1.5 ? toLine : Infinity, ahead)
        const most = hurry.includes(car.kind) ? HURRY : CRUISE
        // As fast as it may be and still come to a stop in the room there is.
        const wish = Math.min(most, Math.sqrt(Math.max(0, 2 * BRAKE * 0.55 * Math.max(0, room))))
        car.v = car.v < wish ? Math.min(wish, car.v + GAIN * seconds) : Math.max(wish, car.v - BRAKE * 1.6 * seconds)
        const by = Math.min(car.v * seconds, Math.max(0, room))
        car.x += by * way
        // The next one may come as near as this.
        const after = row[row.indexOf(car) + 1]
        if (after) ahead = (car.x - after.x) * way - this.long * 1.12
      }
    }
    this.cars = this.cars.filter(({ lane, x }) => (lane === 'near' ? x > -this.long * 0.7 : x < 100 + this.long * 0.7))
  }
}
