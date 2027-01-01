/** Whatever cannot be tried now wiggles when it is tapped. Two names for the same wiggle, so that it starts afresh each time. */
import { useState } from 'react'

export function useWiggle() {
  const [wiggle, setWiggle] = useState({ at: -1, turn: 0 })
  return {
    of: (at: number) => (wiggle.at === at ? `no-${wiggle.turn % 2}` : ''),
    start: (at: number) => setWiggle(({ turn }) => ({ at, turn: turn + 1 })),
  }
}
