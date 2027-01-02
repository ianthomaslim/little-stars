/** The end of the round: everything that came out of the machine stands on a shelf, with its word. */
import { useState } from 'react'
import { picUrl } from '../../data/mixer'
import { ALL_MADE, type MixTask } from '../../games/mixer'
import { useAlive, useLater, useMount } from '../../lib/hooks'
import { sfx } from '../../lib/sfx'
import { useSay } from '../../lib/talk'
import { Confetti } from '../Confetti'
import { Mascot } from '../Mascot'
import { Room } from './Room'

const SHOW_MS = 4600

type Props = { made: readonly MixTask['made'][]; marks: (boolean | null)[]; onHome: () => void; onDone: () => void }

export function Shelf({ made, marks, onHome, onDone }: Props) {
  const { say, talking, caption } = useSay()
  const later = useLater()
  const alive = useAlive()
  const [up, setUp] = useState(0)
  useMount(() => {
    sfx.win()
    const told = say(ALL_MADE, true)
    made.forEach((_, i) =>
      later(
        () => {
          setUp(i + 1)
          sfx.chime(i)
        },
        500 + i * 380,
      ),
    )
    later(() => void told.then(() => alive() && onDone()), SHOW_MS)
  })
  return (
    <Room
      bar={{ marks, onHome, talking, caption, onReplay: () => void say(ALL_MADE, true) }}
      text={ALL_MADE}
      look="is-shelf"
    >
      <div className="mixer-shelf">
        {made.map(({ pic, word }, i) => (
          <figure key={i} className={i < up ? 'is-up' : ''}>
            <img src={picUrl(pic)} alt="" draggable={false} />
            <figcaption>{word}</figcaption>
          </figure>
        ))}
        <Mascot mood="cheer" className="mixer-star" />
      </div>
      <Confetti />
    </Room>
  )
}
