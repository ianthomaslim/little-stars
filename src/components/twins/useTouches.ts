/**
 * What touching the pictures does to the things in them: a trick, or a shake of the head, always in both pictures at
 * the same time. And it notices when somebody taps everywhere without looking.
 */
import { useRef, useState } from 'react'
import { thingOf, type Place } from '../../data/twinScenes'
import type { At } from './places'
import { NOISES, type Busy } from './tricks'

/** So many taps in so short a time, and nobody has looked. */
const HASTY = 4
const HASTE_MS = 2600

export function useTouches(place: Place) {
  const [busy, setBusy] = useState<Busy>({})
  const [puff, setPuff] = useState<{ at: At; n: number } | null>(null)
  const now = useRef({ n: 0, taps: [] as number[] })

  const does = (thing: string, what: 'trick' | 'no') => {
    const n = ++now.current.n
    setBusy((old) => ({ ...old, [thing]: { does: what, n } }))
    if (what === 'trick') NOISES[thingOf(place, thing).noise]()
  }
  const puffs = (at: At) => {
    const n = ++now.current.n
    setPuff({ at, n })
  }
  /** One more tap. True when there have been too many of them, too fast. */
  const hasty = (): boolean => {
    const time = performance.now()
    now.current.taps = [...now.current.taps.filter((tap) => time - tap < HASTE_MS), time]
    if (now.current.taps.length < HASTY) return false
    now.current.taps = []
    return true
  }
  /** A tap that was right is not haste. */
  const fine = () => {
    now.current.taps = []
  }
  return { busy, puff, does, puffs, hasty, fine }
}
