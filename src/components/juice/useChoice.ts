/** Three answers below the picture: one is right, a wrong one shakes its head, and everything rests for a moment. */
import { useState } from 'react'
import { useLater } from '../../lib/hooks'
import { sfx } from '../../lib/sfx'
import { useNap } from '../../lib/talk'
import { NAP_MS } from './jobs'

export function useChoice() {
  const nap = useNap()
  const later = useLater()
  const [pointed, setPointed] = useState(false)
  const [wrong, setWrong] = useState<number | null>(null)
  const [won, setWon] = useState(false)
  return {
    asleep: nap.asleep,
    wake: nap.wake,
    won,
    wrong,
    pointed,
    point: () => setPointed(true),
    /** Done together: no old mistake is left on the screen. */
    clear: () => {
      setWrong(null)
      nap.wake()
    },
    /** What a tap on an answer does. `onRight` and `onWrong` go on from there. */
    answer: (
      choice: number,
      right: number,
      s: { busy: boolean; coaching: boolean },
      onRight: () => void,
      onWrong: () => void,
    ) => {
      if (s.busy || nap.dozing() || (s.coaching && choice !== right)) return void sfx.tap()
      if (choice === right) {
        setWon(true)
        setPointed(false)
        onRight()
        return
      }
      setWrong(choice)
      later(() => setWrong((was) => (was === choice ? null : was)), 700)
      nap.sleep(NAP_MS)
      onWrong()
    },
  }
}
