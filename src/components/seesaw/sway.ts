/**
 * The seesaw in motion. It knows how heavy each side is, swings the plank,
 * lets it come down on the grass with a bump, and slides the chick about.
 *
 * It moves the elements itself, picture by picture, and only while there is
 * something to be seen: React has nothing to do with it. It is there to be
 * looked at. What happens next in the game goes by its own clock and never
 * waits for this, because a device stops drawing whenever it likes.
 */
import { GROUND, SLIDE, hasSettled, leanFor, slideOn, swingOn, type Moving, type Side } from '../../games/seesaw'
import { calm } from '../../lib/hooks'
import { sfx } from '../../lib/sfx'

/** One step of the reckoning, in seconds: finer than the pictures, so that it is the same on every screen. */
const STEP = 1 / 120
/** Coming down slower than this is not a bump, in degrees a second. */
const SOFT = 24
/** Riding up and down together: how far, and how long for once there and back, in seconds. */
const RIDE = 11
const ROUND = 1.7

/** What it moves. */
export type Parts = {
  root: HTMLElement
  plank: HTMLElement
  chick: HTMLElement
  /** What sits on each side: thrown up a little when the other side comes down. */
  seats: [HTMLElement, HTMLElement]
  dust: [HTMLElement, HTMLElement]
}

/** Plays a movement from the start, also when it is still going. */
export function replay(el: HTMLElement | null | undefined, name: string): void {
  if (!el) return
  delete el.dataset[name]
  // Asking for the size makes the browser notice that it was gone.
  void el.offsetWidth
  el.dataset[name] = ''
}

export class Sway {
  private plank: Moving = { at: 0, speed: 0 }
  private chick: Moving = { at: 0, speed: 0 }
  private heft: [number, number] = [0, 0]
  private parts: Parts | null = null
  private frame = 0
  private before = 0
  private riding: { at: number; long: number } | null = null

  /** The seesaw is on the screen, or gone from it. How it swings is kept, for the next one goes on from there. */
  attach(parts: Parts | null): void {
    this.parts = parts
    if (!parts) {
      this.halt()
      return
    }
    this.draw()
    this.go()
  }

  /** How far it is tipped at the moment, in degrees. */
  tipped = (): number => this.plank.at

  /** The side at this point of the screen, or null when it is nowhere near the seesaw. */
  sideAt(x: number, y: number): Side | null {
    const box = this.parts?.root.getBoundingClientRect()
    if (!box) return null
    // The seesaw stands on the lower edge of its box, and everything is measured in hundredths of the plank.
    const [across, up] = [((x - box.left) / box.width) * 100, ((box.bottom - y) / box.width) * 100]
    if (across < -12 || across > 112 || up < -9 || up > 90) return null
    return across < 50 ? 0 : 1
  }

  /** Something has landed on one side. */
  load(side: Side, heft: number): void {
    this.heft[side] += heft
    sfx.thump(Math.min(1, heft / 20))
    this.push(side, 30 + Math.min(70, heft * 4))
  }

  /** Something has left one side. */
  unload(side: Side, heft: number): void {
    this.heft[side] = Math.max(0, this.heft[side] - heft)
    this.go()
  }

  clear(): void {
    this.heft = [0, 0]
    this.riding = null
    this.go()
  }

  /** A push down on one side. */
  push(side: Side, hard: number): void {
    this.plank.speed += side === 1 ? hard : -hard
    this.go()
  }

  /** Up and down together, for as long as this. */
  ride(ms: number): void {
    this.riding = { at: 0, long: ms / 1000 }
    this.go()
  }

  private get goal(): number {
    return leanFor(this.heft[0], this.heft[1])
  }

  private halt(): void {
    cancelAnimationFrame(this.frame)
    this.frame = 0
  }

  private go(): void {
    if (!this.parts) return
    const [left, right] = this.heft
    const { root } = this.parts
    root.dataset.lean = left + right === 0 ? 'none' : left === right ? 'level' : left > right ? 'left' : 'right'
    if (calm()) this.riding = null
    if (this.riding) root.dataset.riding = ''
    else delete root.dataset.riding
    if (calm()) {
      this.halt()
      this.plank = { at: Math.max(-GROUND, Math.min(GROUND, this.goal)), speed: 0 }
      this.chick = { at: Math.sign(this.goal) * SLIDE, speed: 0 }
      this.draw()
      return
    }
    if (this.frame) return
    this.before = performance.now()
    this.frame = requestAnimationFrame(this.tick)
  }

  private tick = (now: number): void => {
    // After a pause, when the app was away, it goes on from where it was.
    let left = Math.min(0.05, (now - this.before) / 1000)
    this.before = now
    for (; left > 0; left -= STEP) this.step(Math.min(STEP, left))
    this.draw()
    const still = !this.riding && hasSettled(this.plank, this.goal) && Math.abs(this.chick.speed) < 0.4
    this.frame = still ? 0 : requestAnimationFrame(this.tick)
  }

  private step(seconds: number): void {
    slideOn(this.chick, this.plank.at, seconds)
    if (this.riding) {
      this.rideOn(this.riding, seconds)
      return
    }
    const hard = swingOn(this.plank, this.goal, seconds)
    if (hard > SOFT) this.bump(this.plank.at > 0 ? 1 : 0, hard)
  }

  private rideOn(ride: { at: number; long: number }, seconds: number): void {
    const turn = (2 * Math.PI) / ROUND
    const before = Math.sin(ride.at * turn)
    ride.at += seconds
    if (ride.at >= ride.long) {
      this.riding = null
      if (this.parts) delete this.parts.root.dataset.riding
      return
    }
    const now = Math.sin(ride.at * turn)
    // It gets going within half a turn, from wherever it was.
    const far = Math.min(1, ride.at / (ROUND / 2))
    const goal = RIDE * now
    this.plank.speed = (goal - this.plank.at) * (4 + 20 * far)
    this.plank.at += this.plank.speed * seconds
    // Those who are about to go up say so.
    if (before <= 0 && now > 0) sfx.whee(0.35)
    if (before >= 0 && now < 0) sfx.whee(0.8)
  }

  /** One side comes down on the grass: a puff of dust, and those on the other side fly up from their seat. */
  private bump(side: Side, hard: number): void {
    if (!this.parts) return
    const up = this.parts.seats[side === 0 ? 1 : 0]
    sfx.thump(Math.min(1, hard / 130))
    if (hard < 45) return
    replay(this.parts.dust[side], 'puff')
    up.style.setProperty('--toss', String(Math.min(1, hard / 130)))
    replay(up, 'toss')
  }

  private draw(): void {
    if (!this.parts) return
    const { plank, chick } = this.parts
    plank.style.transform = `rotate(${this.plank.at.toFixed(2)}deg)`
    // In hundredths of its own width: the chick is 9 hundredths of the plank wide.
    const lean = Math.max(-14, Math.min(14, this.chick.speed * 0.5))
    chick.style.transform = `translateX(${((this.chick.at / 9) * 100).toFixed(1)}%) rotate(${lean.toFixed(1)}deg)`
  }
}
