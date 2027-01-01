/**
 * What is seen and heard of the marbles on the wall: this draws them as they move, lets the bells swing and the lamps
 * light up, and sees to it that the cats look after them. It works on the elements themselves, sixty times a second,
 * which would be too much for React. What hangs on the wall is React's business, in MarblesToy.tsx.
 */
import { calm } from '../lib/hooks'
import { sfx } from '../lib/sfx'
import { Run, type Part, type RunEvent } from './marbles'
import { ABOVE, BELOW, noteAt, partIn, SIDE, stepOf, type Spot, type Wall } from './marblewall'
import { MARBLE_SAYS } from './words'

/** Where the cells are on the wall as it is shown, in pixels. */
export type Geo = { cell: number; left: number; top: number; side: number }

export const geoOf = ({ cols, rows }: Wall, { w, h }: { w: number; h: number }): Geo => {
  const cell = Math.min(w / (cols + 2 * SIDE), h / (rows + ABOVE + BELOW))
  const left = (w - cell * cols) / 2
  const spare = h - cell * (rows + ABOVE + BELOW)
  return { cell, left, top: cell * ABOVE + spare * 0.35, side: left / cell }
}

/** A finger that stays on the cloud pours them out, one after the other. */
const POUR_AFTER = 420
const POUR_EVERY = 290
/** A bubble is easy to hit: in cells, from its middle. */
const BUBBLE = 0.55
const MOST_SPRAY = 36
/** The cats and the bird look up so often, and a cat goes to sleep again so long after the last marble. */
const LOOK_MS = 110
const DOZE_MS = 1800

const times = (numbers: readonly number[], frame: (n: number) => string): Keyframe[] =>
  numbers.map((n) => ({ transform: frame(n) }))

export class Show {
  geo: Geo = { cell: 50, left: 0, top: 0, side: SIDE }
  private paused = false
  private remark: (words: string) => void = () => {}
  private wall: Wall | null = null
  private run: Run | null = null
  private stage: HTMLElement | null = null
  private balls: HTMLElement[] = []
  private glasses: (SVGElement | null)[] = []
  /** What can swing or jump of each part on the wall, by its number; a basket has a front as well. */
  private readonly parts = new Map<number, HTMLElement>()
  private readonly fronts = new Map<number, HTMLElement>()
  private readonly angles = new WeakMap<Element, number>()
  /** For every finger on the cloud: where, and when the next one falls. */
  private readonly pours = new Map<number, { x: number; next: number }>()
  private readonly stroked = new Map<number, number>()
  private nest: Spot | null = null
  private flying = 0
  private looked = 0
  private busy = -DOZE_MS
  private noise = { at: 0, many: 0 }

  readonly hold = (id: number, element: HTMLElement | null, front = false): void => {
    const all = front ? this.fronts : this.parts
    if (element) all.set(id, element)
    else all.delete(id)
  }

  /** How to say something by the way; and while she chooses a wall, everything waits. */
  tune(remark: (words: string) => void, paused: boolean): void {
    this.remark = remark
    this.paused = paused
  }

  /** The wall as it hangs there now, without what she has in her hand. */
  arrange(stage: HTMLElement, wall: Wall, geo: Geo): void {
    this.stage = stage
    this.balls = [...stage.querySelectorAll<HTMLElement>('.mar-ball')]
    this.glasses = this.balls.map((ball) => ball.querySelector('svg'))
    // On a wall of another size those that wait have another place.
    if (geo.cell !== this.geo.cell || geo.left !== this.geo.left || geo.top !== this.geo.top)
      for (const ball of this.balls) ball.dataset.is = ''
    this.geo = geo
    this.wall = wall
    const { run } = this
    if (run && run.cols === wall.cols && run.rows === wall.rows && Math.abs(run.side - geo.side) < 1e-6)
      run.build(wall.parts)
    else this.run = new Run(wall.cols, wall.rows, geo.side, wall.parts, Math.random)
    const { nest } = this
    if (!nest) this.perch(false)
    else if (nest.x >= wall.cols || nest.y >= wall.rows || partIn(wall, nest.x, nest.y)) this.perch(true)
    else this.settle(false)
    // So that nothing is seen where it is not.
    if (this.run) this.draw(this.run)
  }

  /** Draws until it is told to stop. While the app is out of sight the browser asks for no pictures, and all is still. */
  start(): () => void {
    let frame = 0
    let last = 0
    const tick = (now: number) => {
      frame = requestAnimationFrame(tick)
      const seconds = last ? (now - last) / 1000 : 0
      last = now
      if (!this.run || this.paused) return
      for (const pour of this.pours.values())
        if (now >= pour.next) {
          pour.next = now + POUR_EVERY
          this.drop(pour.x)
        }
      this.run.advance(seconds)
      for (let i = 0; i < this.run.happened; i++) this.happen(this.run, this.run.events[i])
      this.draw(this.run)
      if (now - this.looked < LOOK_MS) return
      this.looked = now
      this.look(this.run, now)
    }
    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }

  // ---------------------------------------------------------------- what she does

  get running(): number {
    return this.run?.running ?? 0
  }

  drop(x: number): void {
    // Every place on the cloud has its tone.
    if (this.run?.drop(x) && this.loud(4)) sfx.hop(4 + Math.round(((x + 1) / (this.run.cols + 2)) * 7))
  }

  /** A finger comes down on the cloud, moves along it, and goes away. */
  pour(finger: number, x: number): void {
    this.pours.set(finger, { x, next: performance.now() + POUR_AFTER })
    this.drop(x)
  }
  follow(finger: number, x: number): void {
    const pour = this.pours.get(finger)
    if (pour) pour.x = x
  }
  stop(finger: number): void {
    this.pours.delete(finger)
  }

  /** True when there is a bubble to burst at this place. */
  burst({ x, y }: Spot): boolean {
    const bubble = this.run?.marbles.find((one) => one.is === 'bubble' && Math.hypot(one.x - x, one.y - y) < BUBBLE)
    if (!bubble) return false
    this.run!.burst(bubble.id)
    this.spray(bubble.x, bubble.y, 'skin', 8)
    sfx.pop()
    return true
  }

  /** She taps something that hangs there, and it does what it does. Ramps are turned: that is not done here. */
  play(part: Part): void {
    const { id, kind, pair } = part
    switch (kind) {
      case 'bell':
        return this.ring(part, Math.random() - 0.5, 9)
      case 'drum':
        return this.beat(part, 1)
      case 'windmill':
      case 'seesaw':
        this.run?.touch(id)
        sfx.tock(0.7)
        return
      case 'tunnel':
        for (const end of this.wall?.parts ?? []) if (end.pair === pair) this.squash(end.id, -0.9)
        sfx.whirr(true)
        return
      case 'cat':
        this.stroked.set(id, performance.now() + 2200)
        this.squash(id, 0.6)
        sfx.purr()
        return
      default:
        this.squash(id, 0.9)
        sfx.tock(0.8)
    }
  }

  /** No, there is no room to turn. */
  shake(id: number): void {
    this.act(
      id,
      times([0, 1, -1, 1, 0], (n) => `rotate(${n * 4}deg)`),
      300,
    )
  }

  /** The bird, the duck and the water answer too, and every peg has its note. False if there is something else there. */
  poke({ x, y }: Spot, duck: boolean): boolean {
    const { wall, nest } = this
    if (!wall) return false
    if (nest && Math.hypot(x - nest.x - 0.5, y - nest.y - 0.5) < 0.5) {
      sfx.cheep()
      this.perch(true)
      return true
    }
    if (duck || y > wall.rows + 0.2) {
      if (duck) sfx.quack()
      else {
        sfx.plop()
        this.spray(x, wall.rows + 0.3, 'drop', 5)
      }
      this.rock()
      return true
    }
    return false
  }
  pluck({ x, y }: Spot): void {
    const [cx, cy] = [Math.floor(x), Math.floor(y)]
    this.spray(cx + 0.5, cy + 0.5, 'skin', 6)
    sfx.chime(stepOf(noteAt(cx, cy)))
  }

  /** Here is where they come from. */
  beckon(): void {
    if (calm()) return
    this.stage?.querySelector('.mar-cloud')?.animate?.(
      times([0, 1, -1, 1, 0], (n) => `translateX(${n * 0.35}rem)`),
      { duration: 700, easing: 'ease-in-out' },
    )
  }

  // ---------------------------------------------------------------- what the marbles do

  private draw(run: Run): void {
    const { cell, left, top } = this.geo
    for (const { id, is, x, y, angle } of run.marbles) {
      const ball = this.balls[id]
      if (!ball || (is === 'wait' && ball.dataset.is === 'wait')) continue
      if (ball.dataset.is !== is) ball.dataset.is = is
      ball.style.transform = `translate(${(left + x * cell).toFixed(1)}px, ${(top + y * cell).toFixed(1)}px)`
      const glass = this.glasses[id]
      if (glass) glass.style.transform = `rotate(${angle.toFixed(2)}rad)`
    }
    for (const { kind, part, angle } of run.bodies) {
      if (kind !== 'windmill' && kind !== 'seesaw') continue
      const turning = this.parts.get(part.id)?.querySelector<SVGElement>('.mar-sails, .mar-bar')
      if (!turning || this.angles.get(turning) === angle) continue
      this.angles.set(turning, angle)
      turning.style.transform = `rotate(${angle.toFixed(3)}rad)`
    }
  }

  private happen(run: Run, { is, marble, part: id, force }: RunEvent): void {
    const part = this.wall?.parts.find((one) => one.id === id)
    const { x, y } = run.marbles[marble]
    const hard = Math.min(1, force / 9)
    switch (is) {
      case 'ring':
        if (part) this.ring(part, force)
        return
      case 'drum':
        if (part) this.beat(part, hard)
        return
      case 'boing':
        this.squash(id, 1.6)
        if (this.loud(3)) sfx.spring()
        return
      case 'knock':
        if (this.loud(2)) sfx.tock(hard)
        return
      case 'whirl':
        if (this.loud(2)) sfx.tock(0.3)
        return
      case 'tip':
        if (this.loud(3)) sfx.tock(0.7)
        return
      case 'click':
        if (this.loud(2)) sfx.clink(hard)
        return
      case 'in':
        this.squash(id, 0.8)
        if (this.loud(3)) sfx.whirr(false)
        return
      case 'out':
        this.squash(id, -0.8)
        if (this.loud(3)) sfx.whirr(true)
        this.remark(MARBLE_SAYS.out)
        return
      case 'basket':
        this.squash(id, 1.1)
        this.spray(x, y - 0.3, 'star', 5)
        if (this.loud(3)) sfx.chime(5)
        this.remark(MARBLE_SAYS.basket)
        return
      case 'cat':
        this.squash(id, 0.7)
        if (this.loud(1)) sfx.purr()
        this.remark(MARBLE_SAYS.cat)
        return
      case 'plop':
        this.spray(x, y - 0.1, 'drop', 5)
        this.rock()
        if (this.loud(3)) sfx.plop()
        return
      case 'home':
        this.spray(x, y, 'skin', 6)
    }
  }

  /** Who is near whom: the cats look after the marbles, the bird flies off, and the lamps light up. */
  private look(run: Run, now: number): void {
    const many = run.running
    if (many > 0) this.busy = now
    this.stage?.classList.toggle('lit', many >= 3)
    if (many >= 3) this.remark(MARBLE_SAYS.many)
    for (const { part, kind, cx, cy } of run.bodies) {
      const cat = kind === 'cat' && this.parts.get(part.id)
      if (!cat) continue
      let near = Infinity
      let [dx, dy] = [0, 0]
      for (const { is, x, y } of run.marbles) {
        const far = Math.hypot(x - cx, y - cy)
        if (is === 'wait' || is === 'bath' || far >= near) continue
        near = far
        dx = (x - cx) / Math.max(far, 0.5)
        dy = (y - cy) / Math.max(far, 0.5)
      }
      const awake = near < Infinity || now - this.busy < DOZE_MS || now < (this.stroked.get(part.id) ?? 0)
      cat.classList.toggle('awake', awake)
      if (near === Infinity) continue
      cat.style.setProperty('--lx', `${(dx * 3.2).toFixed(1)}px`)
      cat.style.setProperty('--ly', `${(dy * 3.2).toFixed(1)}px`)
    }
    const { nest } = this
    if (!nest || now < this.flying) return
    for (const { is, x, y } of run.marbles)
      if (is === 'free' && Math.hypot(x - nest.x - 0.5, y - nest.y - 0.5) < 0.9) {
        if (this.loud(1)) sfx.cheep()
        this.perch(true)
        return
      }
  }

  // ---------------------------------------------------------------- how it looks and sounds

  /** Never more than a few sounds at once; the bells have room when the others have none any more. */
  private loud(most: number): boolean {
    const now = performance.now()
    const { noise } = this
    noise.many = Math.max(0, noise.many - (now - noise.at) / 50)
    noise.at = now
    if (noise.many > most) return false
    noise.many++
    return true
  }

  private ring(part: Part, way: number, most = 6): void {
    const side = way < 0 ? 1 : -1
    this.act(
      part.id,
      times([0, 20, -15, 10, -6, 3, 0], (n) => `rotate(${n * side}deg)`),
      900,
    )
    if (this.loud(most)) sfx.tinkle(stepOf(noteAt(part.x, part.y)))
  }

  private beat(part: Part, hard: number): void {
    this.squash(part.id, 0.8)
    if (this.loud(4)) sfx.tom(stepOf(noteAt(part.x, part.y) % 5), hard)
  }

  private act(id: number, frames: Keyframe[], ms: number): void {
    if (calm()) return
    for (const all of [this.parts, this.fronts])
      all.get(id)?.animate?.(frames, { duration: ms, easing: 'cubic-bezier(0.3, 0, 0.4, 1)' })
  }

  private squash(id: number, much = 1): void {
    this.act(
      id,
      times([0, 1, -0.5, 0.2, 0], (n) => `scale(${1 + 0.07 * n * much}, ${1 - 0.14 * n * much})`),
      340,
    )
  }

  /** The duck in the bath feels the waves. */
  private rock(): void {
    if (calm()) return
    this.stage?.querySelector('.mar-duck > svg')?.animate?.(
      times([0, -14, 10, -6, 3, 0], (n) => `rotate(${n}deg) translateY(${Math.abs(n) * -0.5}%)`),
      { duration: 1100, easing: 'ease-in-out' },
    )
  }

  /** Drops, stars or the skin of a bubble fly off from a place on the wall. */
  private spray(x: number, y: number, what: 'drop' | 'star' | 'skin', many: number): void {
    const air = this.stage?.querySelector<HTMLElement>('.mar-air')
    if (!air || calm() || !('animate' in air)) return
    const { cell, left, top } = this.geo
    for (let i = 0; i < many && air.childElementCount < MOST_SPRAY; i++) {
      const bit = document.createElement('i')
      bit.className = what
      bit.style.left = `${left + x * cell}px`
      bit.style.top = `${top + y * cell}px`
      air.append(bit)
      // Drops go up and fall, the rest flies off all round.
      const way = what === 'drop' ? -Math.PI * (0.2 + (0.6 * (i + Math.random())) / many) : (i * Math.PI * 2) / many
      const far = cell * (what === 'skin' ? 0.42 : 0.5 + Math.random() * 0.35)
      const [dx, dy] = [Math.cos(way) * far, Math.sin(way) * far]
      const end = what === 'drop' ? cell * 0.15 : dy * 1.25
      const fly = bit.animate(
        [
          { transform: 'scale(0.5)', opacity: 1 },
          { transform: `translate(${dx * 0.8}px, ${dy}px)`, opacity: 1, offset: 0.5 },
          { transform: `translate(${dx * 1.2}px, ${end}px) scale(0.3)`, opacity: 0 },
        ],
        { duration: what === 'skin' ? 260 : 520, easing: 'ease-out', fill: 'both' },
      )
      fly.onfinish = fly.oncancel = () => bit.remove()
    }
  }

  // ---------------------------------------------------------------- the bird

  /** It looks for a peg where nothing hangs, not too near; and when there is none, it sits on the cloud. */
  private perch(flies: boolean): void {
    const { wall, nest } = this
    if (!wall) return
    const pegs: Spot[] = []
    for (let y = 1; y < wall.rows; y++)
      for (let x = 0; x < wall.cols; x++)
        if (!partIn(wall, x, y) && !(nest && Math.hypot(x - nest.x, y - nest.y) < 2)) pegs.push({ x, y })
    const to = pegs[Math.floor(Math.random() * pegs.length)] ?? { x: wall.cols - 1, y: -1 }
    this.stage?.querySelector('.mar-bird')?.classList.toggle('left', !!nest && to.x < nest.x)
    this.nest = to
    this.settle(flies && !calm())
  }

  private settle(flies: boolean): void {
    const bird = this.stage?.querySelector<HTMLElement>('.mar-bird')
    if (!bird || !this.nest) return
    const { cell, left, top } = this.geo
    if (flies) bird.classList.add('flies')
    else if (performance.now() > this.flying) bird.classList.remove('flies')
    bird.style.transform = `translate(${left + (this.nest.x + 0.5) * cell}px, ${top + (this.nest.y + 0.5) * cell}px)`
    if (!flies) return
    this.flying = performance.now() + 750
    bird.addEventListener('transitionend', () => bird.classList.remove('flies'), { once: true })
  }
}
