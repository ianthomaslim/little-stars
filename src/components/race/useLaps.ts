/** The race before the question: the lights, some overtaking, and the flag. */
import { useRef, useState } from 'react'
import { GO, type RaceTask } from '../../games/race'
import { calm, useAlive } from '../../lib/hooks'
import { sfx } from '../../lib/sfx'
import type { Say } from '../../lib/task'

const TURN_MS = 860
const FLAG_MS = 1000
const pause = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms))

export type Phase = 'lights' | 'race' | 'flag' | 'still'

export function useLaps({ drivers, laps }: Pick<RaceTask, 'drivers' | 'laps'>) {
  const alive = useAlive()
  /** Who is in which place now: the front one first. */
  const [order, setOrder] = useState<number[]>(() => laps[0] ?? drivers.map((_, i) => i))
  const [phase, setPhase] = useState<Phase>(laps.length > 0 ? 'lights' : 'still')
  const over = useRef(laps.length === 0)

  const race = async (say: Say) => {
    const ready = say(GO)
    await Promise.all([ready, pause(1500)])
    if (!alive()) return
    setPhase('race')
    sfx.zoom()
    // With little movement only the end of the race is shown.
    for (const lap of calm() ? laps.slice(-1) : laps.slice(1)) {
      await pause(TURN_MS)
      if (!alive()) return
      sfx.whirr(true)
      setOrder(lap)
    }
    await pause(TURN_MS)
    if (!alive()) return
    setPhase('flag')
    sfx.whoosh()
    await pause(FLAG_MS)
    if (!alive()) return
    setPhase('still')
    sfx.ding()
    over.current = true
    await pause(350)
  }

  return {
    order,
    setOrder,
    phase,
    /** Nobody answers yet: a tap only sounds the horn. */
    racing: () => !over.current,
    race: laps.length > 0 ? race : undefined,
    look: { lights: 'is-ready', race: 'is-racing', flag: 'is-racing is-coming', still: 'is-still' }[phase],
    flag: phase === 'flag' || phase === 'still',
  }
}
