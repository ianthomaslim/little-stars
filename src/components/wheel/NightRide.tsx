/** It is dark, all the lights are on, and everybody rides once more. */
import { useState } from 'react'
import { CABINS, WHEEL_THANKS, type Guest } from '../../games/wheel'
import { calm, useAlive, useLater, useMount } from '../../lib/hooks'
import { sfx } from '../../lib/sfx'
import { useSay } from '../../lib/talk'
import { Confetti } from '../Confetti'
import { TopBar } from '../TopBar'
import { Fair } from './Fair'
import { Wheel } from './Wheel'

const SHOW_MS = 6400
const TURN_MS = 900
/** A little waltz, as it comes out of the box beside the wheel. */
const WALTZ = [5, 8, 8, 6, 8, 8, 5, 7, 7, 3, 5, 5, 4, 6, 8, 7, 5, 6, 8].map((step, i) => ({
  ms: i * 300,
  step: step + 7,
}))

type Props = { guests: readonly Guest[]; marks: (boolean | null)[]; onHome: () => void; onDone: () => void }

export function NightRide({ guests, marks, onHome, onDone }: Props) {
  const { say, talking, caption } = useSay()
  const later = useLater()
  const alive = useAlive()
  const [turn, setTurn] = useState(0)
  useMount(() => {
    const told = say(WHEEL_THANKS, true)
    const quiet = sfx.marimba(WALTZ)
    const turning = calm() ? undefined : setInterval(() => setTurn((was) => was + 1), TURN_MS)
    requestAnimationFrame(() => calm() || setTurn(1))
    later(sfx.win, 5600)
    later(() => void told.then(() => alive() && onDone()), SHOW_MS)
    return () => {
      quiet()
      clearInterval(turning)
    }
  })
  const wheel = (
    <Wheel
      cabins={Array.from({ length: CABINS }, (_, n) => ({
        riders: [guests[(n * 2) % guests.length], guests[(n * 2 + 1) % guests.length]],
        lit: true,
      }))}
      turn={turn}
      ms={TURN_MS}
    />
  )
  return (
    <div className="screen fair is-night">
      <TopBar
        prompt={WHEEL_THANKS}
        marks={marks}
        onHome={onHome}
        talking={talking}
        caption={caption}
        onReplay={() => void say(WHEEL_THANKS, true)}
      />
      <main className="fair-main">
        <Fair
          late={5}
          wheel={wheel}
          front={
            <div className="fair-lake" aria-hidden="true">
              {wheel}
            </div>
          }
        />
        <Confetti />
      </main>
    </div>
  )
}
