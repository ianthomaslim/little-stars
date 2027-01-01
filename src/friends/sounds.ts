/** What is heard of the little scenes: all of it soft, for somebody is talking at the same time. */
import { hiss, play, sfx } from '../lib/sfx'
import { isFriend } from './heads'
import type { Actor } from './script'

/** Blocks of wood that come down one after the other. */
const crash = () =>
  void play(
    [310, 420, 260, 370, 220].map((freq, i) => ({
      freq,
      to: freq * 0.6,
      at: i * 0.07,
      dur: 0.08,
      wave: 'triangle' as const,
      gain: 0.12,
    })),
  )
const splat = () => hiss([{ freq: 700, to: 200, dur: 0.18, gain: 0.12 }])
const glitter = () => [1, 3, 5, 8].forEach((step, i) => void setTimeout(() => sfx.chime(step), i * 90))
const block = () => void play([{ freq: 420, to: 300, dur: 0.07, wave: 'triangle', gain: 0.14 }])

/** What is heard when something turns up, is turned into something else, or moves by itself. */
const NOISES: Partial<Record<string, () => void>> = {
  fallen: crash,
  tower: block,
  hightower: glitter,
  sandheap: sfx.dig,
  castle: glitter,
  splash: sfx.splash,
  puddle: sfx.splash,
  dropped: splat,
  squashed: splat,
  easelspoilt: splat,
  easelrainbow: glitter,
  easelsun: glitter,
  lightning: () => hiss([{ freq: 190, to: 60, dur: 1.1, gain: 0.17 }]),
  rainbow: glitter,
  noise: sfx.toot,
  duck: sfx.quack,
  chick: sfx.cheep,
  hedgehog: () => sfx.squeak(0.9),
  bush: () => hiss([{ freq: 2200, to: 1500, dur: 0.3, gain: 0.06 }]),
  tornbook: () => hiss([{ freq: 1400, to: 3400, dur: 0.28, gain: 0.12 }]),
  drum: () => sfx.thump(0.9),
  dinosaur: () => sfx.squeak(0),
  heart: glitter,
  medal: sfx.star,
  toybox: () => sfx.thump(0.5),
  plane: sfx.whoosh,
  brokencar: crash,
  gift: sfx.peekaboo,
  openbox: sfx.boing,
  cake: glitter,
  swing: () => sfx.whee(0.4),
  captain: () => sfx.pop(),
}

/** What is heard of the way from one picture to the next: at most two things, so that the words can be understood. */
export function soundsOf(was: readonly Actor[], is: readonly Actor[]): void {
  const before = new Map(was.map((actor) => [actor.name, actor]))
  let heard = 0
  let walks = false
  for (const actor of is) {
    if (actor.gone) continue
    const old = before.get(actor.name)
    const friend = isFriend(actor.art)
    const came = !old || old.gone
    if (friend) walks ||= came || Math.abs(old.x - actor.x) > 6
    else if (heard < 2 && (came || old.art !== actor.art || actor.act)) {
      const noise = NOISES[actor.art] ?? (actor.act === 'fly' ? sfx.whoosh : came || actor.act ? sfx.pop : null)
      noise?.()
      if (noise) heard++
    }
  }
  if (heard === 0 && walks) sfx.patter()
}
