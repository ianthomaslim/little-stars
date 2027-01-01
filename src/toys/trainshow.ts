/**
 * What is seen and heard of the Little Railway while it runs: the train, its smoke, the animals on it, the cows that look
 * up, and the gates that close. It works on the elements themselves, sixty times a second, which would be too much for
 * React. The land and what stands on it are React's business, in TrainToy.tsx.
 */
import { calm } from '../lib/hooks'
import { sfx } from '../lib/sfx'
import { beside, groundAt, HILL, railsAt, SIDES, WATER, type Land, type Spot } from './train'
import { Drive, GAP, SPEEDS, type Pose, type Speed } from './traindrive'
import { carLayer, FUNNEL, hillLayer, platformSide, waitsOn } from './trainlook'
import type { Rider } from './trainpeople'

/** Where the cells are on the screen, in pixels: `w` and `h` is all the land. */
export type Geo = { cell: number; left: number; top: number; w: number; h: number }

/** What the toy wants to know about. */
export type Told = {
  stop: (stations: readonly number[]) => void
  end: (stations: readonly number[]) => void
  by: (station: number) => void
  /** Every new cell, and what it is made of there. */
  step: (over: 'bridge' | 'tunnel' | 'rails') => void
  /** About once a second. */
  tick: () => void
}

/** In milliseconds. */
const HOP_MS = 560
const LOOK_MS = 120
const TICK_MS = 900
const PUFF_MS = 330
const MOST_PUFFS = 14
/** The train is seen from this far away, in cells. */
const SEES = 1.75
const CLOSES = 1.9
/** How big an animal is: in cells. */
export const TALL = 0.96

type Car = {
  element: HTMLElement
  slices: SVGElement[]
  uprights: HTMLElement[]
  turned: number
  layer: number
}
type Person = {
  element: HTMLElement
  rider: Rider
  /** The station or the seat where it is. */
  at: string
  /** Where it was before it hopped, in cells. */
  from: Spot | null
  since: number
  now: Spot
  layer: number
}

const keyOf = ({ station, seat }: Rider) => (seat ? `seat ${seat.wagon} ${seat.at}` : `station ${station}`)

export class TrainShow {
  geo: Geo = { cell: 50, left: 0, top: 0, w: 0, h: 0 }
  drive: Drive | null = null
  /** The engine is in her hand: here, in cells. */
  lifted: Spot | null = null
  private night = false
  private told: Told | null = null
  private paused = false
  private land: Land | null = null
  private stage: HTMLElement | null = null
  private air: HTMLElement | null = null
  private beam: HTMLElement | null = null
  private cars: Car[] = []
  private readonly people = new Map<number, Person>()
  private beasts: { element: HTMLElement; spot: Spot }[] = []
  private gates: { element: HTMLElement; spot: Spot; shut: boolean }[] = []
  private looked = 0
  private ticked = 0
  private puffed = 0

  // ---------------------------------------------------------------- what is there

  /** While she chooses another railway, everything waits. */
  tune(told: Told, paused: boolean): void {
    this.told = told
    this.paused = paused
  }

  /**
   * The land as it is now. The train goes on where it is, if the rails are still there. While she draws the very first
   * ones, it waits on the grass until she is done.
   */
  build(land: Land, wagons: number, fresh: boolean, drawing: boolean): void {
    this.land = land
    const { drive } = this
    if (!drive || fresh) {
      this.drive = new Drive(land, wagons)
      if (drive) [this.drive.going, this.drive.speed] = [drive.going, drive.speed]
      return
    }
    const parked = drive.phase === 'parked'
    if (parked && drawing) return
    if (drive.build(land) || (parked && drive.phase !== 'parked')) {
      this.appear()
      sfx.chime(5)
    }
  }

  /** The train goes, slowly or fast, or stands. */
  steer(how: Speed | 'stop'): void {
    const { drive } = this
    if (!drive) return
    drive.going = how !== 'stop'
    if (how !== 'stop') drive.speed = how
  }

  /** She holds the engine in her hand, or lets go of it: then it goes to the rails that are nearest. */
  lift(spot: Spot): void {
    this.lifted = spot
  }
  drop(): void {
    if (this.lifted) this.drive?.place(this.lifted)
    this.lifted = null
    this.appear()
  }

  /** What has been drawn has its elements now. */
  arrange(stage: HTMLElement, geo: Geo, riders: readonly Rider[], night: boolean): void {
    this.night = night
    this.stage = stage
    this.geo = geo
    this.air = stage.querySelector('.rail-air')
    this.beam = stage.querySelector('.rail-beam')
    this.cars = [...stage.querySelectorAll<HTMLElement>('.rail-car')].map((element) => ({
      element,
      slices: [...element.querySelectorAll<SVGElement>('.rail-slice')],
      uprights: [...element.querySelectorAll<HTMLElement>('.rail-driver, .rail-eye')],
      turned: NaN,
      layer: -1,
    }))
    const spotOf = (id: string | undefined): Spot =>
      this.land?.things.find((thing) => String(thing.id) === id) ?? { x: 0, y: 0 }
    this.beasts = [...stage.querySelectorAll<HTMLElement>('.rail-thing.is-cow, .rail-thing.is-sheep')].map(
      (element) => ({
        element,
        spot: spotOf(element.dataset.thing),
      }),
    )
    const gates = [...stage.querySelectorAll<HTMLElement>('.rail-gate')]
    this.gates = gates.map((element) => ({
      element,
      spot: spotOf(element.dataset.gate),
      shut: element.classList.contains('shut'),
    }))
    this.seat(riders)
    this.draw(performance.now())
  }

  /** Who is where: somebody with another place than before hops there. */
  private seat(riders: readonly Rider[]): void {
    const now = performance.now()
    const gone = new Set(this.people.keys())
    for (const rider of riders) {
      const element = this.stage?.querySelector<HTMLElement>(`[data-rider="${rider.id}"]`)
      if (!element) continue
      gone.delete(rider.id)
      const old = this.people.get(rider.id)
      const at = keyOf(rider)
      const person: Person = old ?? { element, rider, at, from: null, since: 0, now: { x: 0, y: 0 }, layer: -1 }
      if (old && old.at !== at) {
        person.from = { ...old.now }
        person.since = now
      }
      Object.assign(person, { element, rider, at, layer: -1 })
      this.people.set(rider.id, person)
    }
    for (const id of gone) this.people.delete(id)
  }

  // ---------------------------------------------------------------- the time

  /** Draws until it is told to stop. While the app is out of sight the browser asks for no pictures, and all is still. */
  start(): () => void {
    let frame = 0
    let last = 0
    const tick = (now: number) => {
      frame = requestAnimationFrame(tick)
      const seconds = last ? (now - last) / 1000 : 0
      last = now
      const { drive } = this
      if (!drive || this.paused || !this.land) return
      if (!this.lifted) {
        drive.advance(seconds)
        // What is told may change the train, and then there are other events.
        for (const event of [...drive.events]) this.happen(event)
      }
      this.draw(now)
      if (drive.pace > 0.25 && !this.lifted && now - this.puffed > (PUFF_MS * SPEEDS.slow) / drive.pace) {
        this.puffed = now
        this.puff()
      }
      if (now - this.looked > LOOK_MS) {
        this.looked = now
        this.look()
      }
      if (now - this.ticked > TICK_MS) {
        this.ticked = now
        this.told?.tick()
      }
    }
    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }

  private happen(event: Drive['events'][number]): void {
    const { land, told, drive } = this
    if (!land || !drive) return
    switch (event.is) {
      case 'step': {
        const ground = groundAt(land, event)
        sfx.clack(ground === WATER)
        told?.step(ground === WATER ? 'bridge' : ground === HILL ? 'tunnel' : 'rails')
        return
      }
      case 'stop':
        sfx.chime(5)
        told?.stop(event.at)
        return
      case 'end':
        this.wave()
        told?.end(drive.stationsHere())
        return
      case 'turn':
        sfx.spring()
        return
      case 'by':
        told?.by(event.station)
        return
      case 'go':
    }
  }

  // ---------------------------------------------------------------- where everything is on the screen

  private px = ({ x, y }: Spot): [number, number] => {
    const { cell, left, top } = this.geo
    return [left + x * cell, top + y * cell]
  }

  /** Without rails the train stands on the grass and waits for some. */
  private parkedAt(slot: number): Pose {
    const { cols, rows } = this.land!
    return { x: Math.min(cols - 0.6, this.cars.length * GAP - 0.1) - slot * GAP, y: rows - 0.42, angle: 0 }
  }

  /** The place in the train of a wagon, or -1 while it still waits for room. */
  private slotOf(wagon: number): number {
    const { drive } = this
    if (!drive || drive.phase === 'parked') return wagon + 1
    const slot = drive.order.indexOf(wagon)
    return slot >= 0 && slot < drive.out ? slot + 1 : -1
  }

  private poseOf(slot: number): Pose & { high: number } {
    const { drive } = this
    if (this.lifted) return { ...this.lifted, angle: 0, high: 0.25 }
    if (!drive || drive.phase === 'parked') return { ...this.parkedAt(slot), high: 0 }
    return drive.pose(slot)
  }

  /** In a tunnel, and just before and behind it, it is behind the hill, and so is whoever rides on it. */
  private layerOf({ x, y }: Spot): number {
    const { land } = this
    if (!land) return 0
    const here = { x: Math.floor(x), y: Math.floor(y) }
    if (groundAt(land, here) === HILL) return hillLayer(here.y) - 3
    const layer = carLayer(y)
    for (const side of SIDES) {
      const next = beside(here, side)
      if (groundAt(land, next) !== HILL || railsAt(land, next) === 0) continue
      const far = [y - here.y, here.x + 1 - x, here.y + 1 - y, x - here.x][side]
      if (far < 0.42) return Math.min(layer, hillLayer(next.y) - 3)
    }
    return layer
  }

  private draw(now: number): void {
    const { drive, cars, land } = this
    const { cell } = this.geo
    if (!drive || !land) return
    cars.forEach((car, n) => {
      const slot = n === 0 ? 0 : this.slotOf(n - 1)
      const waits = slot < 0 || (!!this.lifted && n > 0)
      car.element.classList.toggle('waits', waits)
      if (waits) return
      const { x, y, angle, high } = this.poseOf(slot)
      const [left, top] = this.px({ x, y })
      car.element.style.transform = `translate(${left.toFixed(1)}px, ${(top - high * cell).toFixed(1)}px)`
      const layer = high > 0 ? 190 : this.layerOf({ x, y })
      if (layer !== car.layer) {
        car.layer = layer
        car.element.style.zIndex = String(layer)
      }
      // Half a degree is not to be seen.
      const degrees = Math.round((angle * 360) / Math.PI) / 2
      if (degrees !== car.turned) {
        car.turned = degrees
        for (const slice of car.slices) slice.style.transform = `rotate(${degrees}deg)`
        if (n === 0) this.face(car, angle)
      }
    })
    for (const person of this.people.values()) this.place(person, now)
    if (this.night) this.shine()
  }

  /** The eyes of the engine and its driver stand upright, wherever it turns. */
  private face({ uprights }: Car, angle: number): void {
    const { cell } = this.geo
    const [cos, sin] = [Math.cos(angle), Math.sin(angle)]
    const put = (one: HTMLElement | undefined, along: number, across: number, high: number) => {
      if (one)
        one.style.transform = `translate(${((along * cos - across * sin) * cell).toFixed(1)}px, ${((along * sin + across * cos - high) * cell).toFixed(1)}px)`
    }
    const [driver, ...eyes] = uprights
    put(driver, -0.19, 0, 0.14)
    // Driving away from her, he sits in front of the boiler.
    if (driver) driver.style.zIndex = sin < -0.25 ? '4' : '1'
    eyes.forEach((eye, i) => put(eye, 0.3, i ? 0.1 : -0.1, 0.32))
    for (const eye of eyes) {
      const pupil = eye.querySelector<SVGElement>('.rail-pupil')
      if (pupil) pupil.style.transform = `translate(${(cos * 3).toFixed(1)}px, ${(sin * 3).toFixed(1)}px)`
    }
  }

  /** Where the feet of somebody are. */
  private feetOf({ rider }: Person): (Spot & { layer: number; hidden?: boolean }) | null {
    const { land, drive } = this
    if (!land || !drive) return null
    const { seat, station } = rider
    if (seat) {
      const slot = this.slotOf(seat.wagon)
      if (slot < 0 || this.lifted) return { x: 0, y: 0, layer: 0, hidden: true }
      const pose = this.poseOf(slot)
      const coach = this.cars[seat.wagon + 1]?.element.classList.contains('coach')
      const along = coach ? (seat.at ? -0.17 : 0.17) : 0
      const [dx, dy] = [Math.cos(pose.angle) * along, Math.sin(pose.angle) * along]
      const layer = this.layerOf(pose)
      return { x: pose.x + dx, y: pose.y + dy + (coach ? 0.08 : 0), layer: layer + (dy > 0.01 ? 2 : 1) }
    }
    const here = land.things.find(({ id }) => id === station)
    if (!here) return null
    const on = waitsOn(platformSide(land, here))
    return { x: here.x + on.x, y: here.y + on.y, layer: carLayer(here.y + on.y) }
  }

  private place(person: Person, now: number): void {
    const { element, rider } = person
    const feet = this.feetOf(person)
    if (!feet) return
    element.classList.toggle('hidden', !!feet.hidden)
    if (feet.hidden) return
    let { x, y } = feet
    let high = 0
    const t = person.from ? (now - person.since) / HOP_MS : 1
    if (person.from && t < 1 && !calm()) {
      x = person.from.x + (x - person.from.x) * t
      y = person.from.y + (y - person.from.y) * t
      high = Math.sin(Math.PI * t) * 0.75
    } else person.from = null
    person.now = { x, y }
    element.classList.toggle('sits', !!rider.seat && !person.from)
    const [left, top] = this.px({ x, y: y - high })
    element.style.transform = `translate(${left.toFixed(1)}px, ${top.toFixed(1)}px)`
    const layer = person.from ? 180 : feet.layer
    if (layer === person.layer) return
    person.layer = layer
    element.style.zIndex = String(layer)
  }

  // ---------------------------------------------------------------- what she touches

  /** The number of the car at this place, the engine being 0. */
  carAt({ x, y }: Spot): number | undefined {
    const near = Math.max(0.46, 23 / this.geo.cell)
    let best: number | undefined
    let least = near
    this.cars.forEach((_, n) => {
      const slot = n === 0 ? 0 : this.slotOf(n - 1)
      if (slot < 0) return
      const pose = this.poseOf(slot)
      // The cars stand up a little from the rails.
      const far = Math.hypot(pose.x - x, pose.y - 0.14 - y)
      if (far >= least) return
      least = far
      best = n
    })
    return best
  }

  /** Somebody at a station, by the number. */
  riderAt({ x, y }: Spot): number | undefined {
    for (const { rider, now } of this.people.values()) {
      if (rider.seat || Math.abs(now.x - x) > 0.32 || now.y - y < -0.05 || now.y - y > TALL) continue
      return rider.id
    }
    return undefined
  }

  /** What she has tapped jumps for joy. */
  bounce(selector: string, much = 1): void {
    if (calm()) return
    this.stage?.querySelector(selector)?.animate?.(
      [0, 1, -0.5, 0.2, 0].map((n) => ({
        transform: `scale(${1 - 0.08 * n * much}, ${1 + 0.13 * n * much}) rotate(${n * 3 * much}deg)`,
      })),
      { duration: 420, easing: 'ease-out' },
    )
  }
  jump(selector: string): void {
    if (calm()) return
    this.stage
      ?.querySelector(selector)
      ?.animate?.(
        [
          { transform: 'scale(1.08, 0.9)' },
          { transform: 'translateY(-22%) scale(0.96, 1.06)', offset: 0.45 },
          { transform: 'scale(1.06, 0.92)', offset: 0.85 },
          { transform: 'none' },
        ],
        { duration: 430, easing: 'ease-out' },
      )
  }

  /** The train is somewhere else all of a sudden: each car pops up. */
  appear(): void {
    if (calm()) return
    this.cars.forEach(({ element }, n) =>
      element.firstElementChild?.animate?.(
        [{ transform: 'scale(0)' }, { transform: 'scale(1.15)', offset: 0.7 }, { transform: 'none' }],
        { duration: 380, delay: n * 70, easing: 'ease-out', fill: 'backwards' },
      ),
    )
  }

  /** The driver lifts his paw. Meanwhile he is in front of the boiler, or it would not be seen. */
  wave(): void {
    const driver = this.stage?.querySelector<HTMLElement>('.rail-driver')
    const paw = driver?.querySelector('.rail-paw')
    if (!driver || !paw || calm() || !('animate' in paw)) return
    driver.style.zIndex = '4'
    const up = (turn: number) => ({ opacity: 1, transform: `rotate(${turn}deg)` })
    const waving = paw.animate([{ opacity: 0, transform: 'translateY(40%)' }, up(0), up(22), up(-10), up(22), up(-10), up(0), { opacity: 0 }], { duration: 1300, easing: 'ease-in-out' }) // prettier-ignore
    // The next picture puts him back to where he belongs.
    waving.onfinish = waving.oncancel = () => {
      if (this.cars[0]) this.cars[0].turned = NaN
    }
  }

  // ---------------------------------------------------------------- what goes on around it

  /** Who sees the train, and which gates it comes to. */
  private look(): void {
    const { land, drive } = this
    if (!land || !drive) return
    const slots = drive.phase === 'parked' || this.lifted ? [] : Array.from({ length: drive.out + 1 }, (_, n) => n)
    const train = slots.map((slot) => drive.pose(slot))
    const farFrom = ({ x, y }: Spot) =>
      train.reduce((least, pose) => Math.min(least, Math.hypot(pose.x - x - 0.5, pose.y - y - 0.5)), Infinity)
    for (const { element, spot } of this.beasts) {
      const near = farFrom(spot) < SEES
      element.classList.toggle('looks', near)
      if (near && train[0]) element.classList.toggle('turned', train[0].x > spot.x + 0.6)
    }
    for (const gate of this.gates) {
      const shut = farFrom(gate.spot) < (gate.shut ? 1 : CLOSES / 1.35)
      if (shut === gate.shut) continue
      gate.shut = shut
      gate.element.classList.toggle('shut', shut)
      if (shut) sfx.chime(3)
      else sfx.tock(0.4)
    }
    this.light()
  }

  /** The lamp of the engine at night. It is seen through the dark, so it lies above it. */
  private light(): void {
    const { beam, drive } = this
    if (!beam || !drive) return
    beam.style.opacity = drive.phase === 'parked' || this.lifted || this.hidden() ? '0' : ''
  }
  private shine(): void {
    const { beam } = this
    if (!beam || !this.drive) return
    const { x, y, angle } = this.poseOf(0)
    const [left, top] = this.px({ x: x + Math.cos(angle) * 0.36, y: y + Math.sin(angle) * 0.36 - 0.1 })
    beam.style.transform = `translate(${left.toFixed(1)}px, ${top.toFixed(1)}px) rotate(${angle.toFixed(3)}rad)`
  }

  /** True while the engine is in a tunnel. */
  private hidden(): boolean {
    const { land } = this
    const { x, y } = this.poseOf(0)
    return !!land && groundAt(land, { x: Math.floor(x), y: Math.floor(y) }) === HILL
  }

  private puff(): void {
    const { air } = this
    if (!air || calm() || this.hidden() || air.childElementCount >= MOST_PUFFS || !('animate' in air)) return
    const { x, y, angle, high } = this.poseOf(0)
    const [left, top] = this.px({
      x: x + Math.cos(angle) * FUNNEL.along,
      y: y + Math.sin(angle) * FUNNEL.along - FUNNEL.high - high,
    })
    const { cell } = this.geo
    const cloud = document.createElement('i')
    air.append(cloud)
    const at = (dx: number, dy: number, size: number) =>
      `translate(${(left + dx * cell).toFixed(1)}px, ${(top + dy * cell).toFixed(1)}px) scale(${size})`
    const drift = (Math.random() - 0.5) * 0.3
    const fly = cloud.animate(
      [
        { transform: at(0, 0, 0.35), opacity: 0.95 },
        { transform: at(drift * 0.5, -0.3, 0.8), opacity: 0.9, offset: 0.4 },
        { transform: at(drift, -0.75, 1.25), opacity: 0 },
      ],
      { duration: 1500, easing: 'ease-out', fill: 'both' },
    )
    fly.onfinish = fly.oncancel = () => cloud.remove()
  }

  /** Little things fly up where she taps: grass, drops, petals. */
  spray({ x, y }: Spot, what: 'grass' | 'drop' | 'petal', many = 6): void {
    const { air } = this
    if (!air || calm() || !('animate' in air)) return
    const { cell } = this.geo
    const [left, top] = this.px({ x, y })
    for (let i = 0; i < many && air.childElementCount < 40; i++) {
      const bit = document.createElement('i')
      bit.className = what
      air.append(bit)
      const way = -Math.PI * (0.15 + (0.7 * (i + Math.random())) / many)
      const far = cell * (0.35 + Math.random() * 0.25)
      const [dx, dy] = [Math.cos(way) * far, Math.sin(way) * far]
      const at = (px: number, py: number, size: number, turn: number) =>
        `translate(${(left + px).toFixed(1)}px, ${(top + py).toFixed(1)}px) scale(${size}) rotate(${turn}deg)`
      const fly = bit.animate(
        [
          { transform: at(0, 0, 0.5, 0), opacity: 1 },
          { transform: at(dx * 0.8, dy, 1, 120), opacity: 1, offset: 0.5 },
          { transform: at(dx * 1.2, cell * 0.12, 0.6, 260), opacity: 0 },
        ],
        { duration: 560, easing: 'ease-out', fill: 'both' },
      )
      fly.onfinish = fly.oncancel = () => bit.remove()
    }
  }
}
