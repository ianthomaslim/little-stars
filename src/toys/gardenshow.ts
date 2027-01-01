/**
 * What moves for a moment in the garden: a plant that stretches, an animal that does something funny, drops, sparks and
 * hearts. It works on the elements themselves, so that nothing has to be drawn afresh for it. Where less movement is
 * asked for, nothing of this happens and everything is simply there. What grows is React's business, in GardenToy.tsx.
 */
import { calm } from '../lib/hooks'
import type { Spot } from './garden'
import type { Animal } from './gardenguests'

type Frames = readonly string[]

/** With its foot in the ground: it shoots up, sways over and comes to rest. */
const STRETCH: Frames = [
  'scale(1.16, 0.58)',
  'scale(0.84, 1.22)',
  'scale(1.08, 0.92)',
  'scale(0.97, 1.05)',
  'scale(1, 1)',
]
const WIGGLE: Frames = ['none', 'rotate(-7deg)', 'rotate(6deg)', 'rotate(-4deg)', 'rotate(2deg)', 'none']
/** Something was pulled off, and the rest springs back. */
const TWANG: Frames = ['scale(0.95, 1.1)', 'scale(1.05, 0.93) rotate(3deg)', 'rotate(-2deg)', 'none']
const SINK: Frames = ['none', 'scale(1.07, 0.9)', 'none']
const DANCE: Frames = ['none', 'rotate(-5deg)', 'rotate(5deg)', 'rotate(-4deg)', 'rotate(4deg)', 'none']

export type Move = 'stretch' | 'wiggle' | 'twang' | 'sink' | 'dance'
const MOVES: Record<Move, readonly [Frames, number]> = {
  stretch: [STRETCH, 680],
  wiggle: [WIGGLE, 520],
  twang: [TWANG, 420],
  sink: [SINK, 300],
  dance: [DANCE, 1300],
}

/** What each animal does when she taps it. */
const TRICKS: Record<Animal, readonly [Frames, number]> = {
  butterfly: [
    [
      'none',
      'translate(40%, -70%) rotate(20deg)',
      'translate(0, -150%) rotate(-10deg)',
      'translate(-45%, -80%) rotate(-24deg)',
      'none',
    ],
    1500,
  ],
  bee: [
    [
      'none',
      'translate(60%, -50%) rotate(-30deg)',
      'translate(0, -110%) rotate(-180deg)',
      'translate(-60%, -50%) rotate(-300deg)',
      'rotate(-360deg)',
    ],
    1100,
  ],
  ladybird: [['none', 'translateY(-90%) rotate(160deg)', 'translateY(-90%) rotate(300deg)', 'rotate(360deg)'], 1000],
  snail: [['none', 'scale(1.1, 0.86)', 'scale(0.94, 1.08)', 'none'], 500],
  rabbit: [
    [
      'none',
      'translateY(-34%) rotate(-10deg)',
      'none',
      'translateY(-34%) rotate(10deg)',
      'none',
      'translateY(-50%) rotate(180deg)',
      'rotate(360deg)',
    ],
    1900,
  ],
  bird: [['none', 'translate(10%, -60%) rotate(-12deg)', 'none', 'translate(-10%, -60%) rotate(12deg)', 'none'], 1000],
  hedgehog: [['none', 'translateX(70%) rotate(360deg)', 'translateX(70%) rotate(360deg)', 'none'], 1900],
}
/** They hide, or roll up, for a while: a class that the styles know. */
const HIDES: Partial<Record<Animal, number>> = { snail: 1700, hedgehog: 1900 }
export const trickMs = (animal: Animal) => Math.max(TRICKS[animal][1], HIDES[animal] ?? 0)

const play = (element: Element | null | undefined, frames: Frames, ms: number, delay = 0) =>
  element?.animate?.(
    frames.map((transform) => ({ transform })),
    { duration: ms, delay, easing: 'ease-in-out' },
  )

/** No more small things than this in the air at a time. */
const MOST_BITS = 70
/** As long as the soil stays dark where water has fallen. */
const DAMP_MS = 5200

export class GardenShow {
  /** In front of everything, and on the ground: both are empty elements that this fills. */
  private air: HTMLElement | null = null
  private soil: HTMLElement | null = null
  private readonly plants = new Map<number, HTMLElement>()
  private readonly guests = new Map<number, HTMLElement>()
  private dampAt = 0

  readonly holdAir = (element: HTMLElement | null): void => {
    this.air = element
  }
  readonly holdSoil = (element: HTMLElement | null): void => {
    this.soil = element
  }
  readonly holdPlant = (id: number, element: HTMLElement | null): void => {
    if (element) this.plants.set(id, element)
    else this.plants.delete(id)
  }
  readonly holdGuest = (id: number, element: HTMLElement | null): void => {
    if (element) this.guests.set(id, element)
    else this.guests.delete(id)
  }

  move(id: number, move: Move, delay = 0): void {
    if (calm()) return
    const [frames, ms] = MOVES[move]
    play(this.plants.get(id)?.querySelector('.gar-act'), frames, ms, delay)
  }

  trick(id: number, animal: Animal): void {
    const element = this.guests.get(id)?.querySelector('.gar-act')
    const hides = HIDES[animal]
    if (element && hides) {
      element.classList.add('hides')
      setTimeout(() => element.classList.remove('hides'), hides)
    }
    if (calm()) return
    const [frames, ms] = TRICKS[animal]
    play(element, frames, ms)
  }

  /** Comes in from outside the picture, or just appears. */
  readonly arrive = (element: HTMLElement, from: Spot): void => {
    if (calm()) return
    element.animate?.([{ transform: `translate(${from.x}px, ${from.y}px)` }, { transform: element.style.transform }], {
      duration: 1500,
      easing: 'ease-out',
    })
  }

  /** One of these small things is close to the finger: they move, so it is asked where they are now. */
  isNear(selector: string, x: number, y: number, within: Element | null): boolean {
    return [...(within?.querySelectorAll(selector) ?? [])].some((element) => {
      const { left, top, width, height } = element.getBoundingClientRect()
      return Math.hypot(x - left - width / 2, y - top - height / 2) < 26
    })
  }

  /**
   * The animal under the finger, if there is one: where it is at this moment, also in flight. Nothing is too small,
   * because a finger so near to its middle counts: in pixels.
   */
  guestAt(x: number, y: number, near = 23): number | null {
    let best: number | null = null
    let least = 1
    for (const [id, element] of this.guests) {
      const box = element.getBoundingClientRect()
      const far = Math.max(
        Math.abs(x - box.left - box.width / 2) / Math.max(near, box.width / 2),
        Math.abs(y - box.top - box.height / 2) / Math.max(near, box.height / 2),
      )
      if (far < least) {
        best = id
        least = far
      }
    }
    return best
  }

  private bit(kind: string, frames: Keyframe[], ms: number, easing: string, delay = 0): void {
    if (!this.air || calm() || this.air.childElementCount >= MOST_BITS) return
    const bit = document.createElement('i')
    bit.className = kind
    this.air.append(bit)
    const flight = bit.animate?.(frames, { duration: ms, delay, easing, fill: 'both' })
    if (!flight) return bit.remove()
    flight.onfinish = flight.oncancel = () => bit.remove()
  }

  /** Drops from the can down to the ground, or to whatever stands there. */
  drops(from: Spot, to: Spot, many = 3): void {
    for (let i = 0; i < many; i++) {
      const off = (Math.random() - 0.5) * 22
      const x = from.x + off * 0.4
      const end = to.y + (Math.random() - 0.3) * 12
      this.bit(
        'drop',
        [
          { transform: `translate(${x}px, ${from.y}px) scale(0.7)`, opacity: 1 },
          { transform: `translate(${to.x + off}px, ${end}px) scale(1)`, opacity: 1, offset: 0.9 },
          { transform: `translate(${to.x + off}px, ${end}px) scale(1.5, 0.3)`, opacity: 0 },
        ],
        300 + Math.random() * 90,
        'ease-in',
        i * 30,
      )
    }
  }

  /** The soil gets dark there, and dries again. */
  damp({ x, y }: Spot, wide: number): void {
    const now = performance.now()
    if (!this.soil || now - this.dampAt < 260 || this.soil.childElementCount > 14) return
    this.dampAt = now
    const patch = document.createElement('i')
    patch.style.cssText = `left:${x}px;top:${y}px;width:${wide}px;height:${wide * 0.36}px`
    this.soil.append(patch)
    const fade = patch.animate?.(
      [{ opacity: 0 }, { opacity: 1, offset: 0.06 }, { opacity: 0.8, offset: 0.6 }, { opacity: 0 }],
      {
        duration: DAMP_MS,
      },
    )
    if (!fade) return patch.remove()
    fade.onfinish = fade.oncancel = () => patch.remove()
  }

  /** Little stars or hearts that fly up and go out. */
  sparks({ x, y }: Spot, wide: number, many: number, kind: 'spark' | 'heart' | 'crumb' = 'spark'): void {
    for (let i = 0; i < many; i++) {
      const angle = ((i + Math.random() * 0.7) / many) * Math.PI * 2
      const far = wide * (0.6 + Math.random() * 0.6)
      const [dx, dy] = [Math.cos(angle) * far, Math.sin(angle) * far * 0.8 - wide * 0.35]
      const fall = kind === 'crumb' ? wide * 0.9 : -wide * 0.15
      this.bit(
        `${kind} n${i % 4}`,
        [
          { transform: `translate(${x}px, ${y}px) scale(0.2)`, opacity: 1 },
          { transform: `translate(${x + dx}px, ${y + dy}px) scale(1) rotate(40deg)`, opacity: 1, offset: 0.55 },
          { transform: `translate(${x + dx * 1.15}px, ${y + dy + fall}px) scale(0.3) rotate(90deg)`, opacity: 0 },
        ],
        620 + Math.random() * 360,
        'ease-out',
      )
    }
  }

  /** Something that she could use next gives a little hop. */
  nudge(element: Element | null | undefined): void {
    if (calm()) return
    element?.animate?.(
      ['none', 'translateY(-14%) scale(1.1)', 'none'].map((transform) => ({ transform })),
      { duration: 560, iterations: 3, easing: 'ease-in-out' },
    )
  }
}
