/** The children walk across the road, one behind the other. */
import { useState } from 'react'
import { calm, useLater } from '../../lib/hooks'
import { sfx } from '../../lib/sfx'
import type { Going } from './Street'

export const WALK_MS = 2300
const NEXT_MS = 420

export function useWalk(many: number) {
  const later = useLater()
  const [going, setGoing] = useState<Going[]>(() => Array.from({ length: many }, () => 'wait'))
  const set = (i: number, to: Going) => setGoing((was) => was.map((one, n) => (n === i ? to : one)))
  /** One of them goes; `then` when they are across. */
  const one = (i: number, then: () => void = () => {}) => {
    const ms = calm() ? 500 : WALK_MS
    set(i, 'walk')
    for (let step = 0; step < 5; step++) later(() => sfx.hop(step), (ms * step) / 5)
    later(() => {
      set(i, 'gone')
      then()
    }, ms)
  }
  const all = (then: () => void) => {
    let left = many
    for (let i = 0; i < many; i++) later(() => one(i, () => --left || then()), i * NEXT_MS)
  }
  return { going, one, all, back: () => setGoing((was) => was.map(() => 'wait')) }
}
