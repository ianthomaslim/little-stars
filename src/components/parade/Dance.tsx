/** The end of the round: everybody dances to the drums. */
import { useState } from 'react'
import { PARTY, type Look } from '../../games/parade'
import { useAlive, useLater, useMount } from '../../lib/hooks'
import { sfx } from '../../lib/sfx'
import { useSay } from '../../lib/talk'
import { Confetti } from '../Confetti'
import { Mascot } from '../Mascot'
import { MonsterArt } from '../MonsterArt'
import { Street } from './Street'

const DANCE_MS = 4600
/** Two bars: low, high, low-low, high. */
const BEATS = [
  [0, 1],
  [400, 5],
  [800, 1],
  [1000, 1],
  [1200, 5],
] as const

type Props = { looks: readonly Look[]; marks: (boolean | null)[]; onHome: () => void; onDone: () => void }

export function Dance({ looks, marks, onHome, onDone }: Props) {
  const { say, talking, caption } = useSay()
  const later = useLater()
  const alive = useAlive()
  const [has] = useState(() => [{ eyes: 3 }, { horns: 2 }, { spots: 5 }, { eyes: 5 }])
  useMount(() => {
    sfx.win()
    const told = say(PARTY, true)
    for (const bar of [700, 2300]) for (const [at, step] of BEATS) later(() => sfx.tom(step, 0.8), bar + at)
    later(() => void told.then(() => alive() && onDone()), DANCE_MS)
  })
  return (
    <Street
      bar={{ marks, onHome, talking, caption, onReplay: () => void say(PARTY, true) }}
      text={PARTY}
      look="is-dance"
    >
      <div className="parade-party">
        {looks.slice(0, 2).map((look, n) => (
          <span key={n}>
            <MonsterArt look={look} has={has[n]} />
          </span>
        ))}
        <span className="is-star">
          <Mascot mood="cheer" />
        </span>
        {looks.slice(2, 4).map((look, n) => (
          <span key={n + 3}>
            <MonsterArt look={look} has={has[n + 2]} />
          </span>
        ))}
      </div>
      <Confetti />
    </Street>
  )
}
