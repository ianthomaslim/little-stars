/** The end of the day: everybody who has helped drives through the town, and waves. */
import { useState } from 'react'
import type { HelperId } from '../../data/helpers'
import { picUrl } from '../../data/helpers'
import { THANKS } from '../../games/helpers'
import { useAlive, useLater, useMount } from '../../lib/hooks'
import { sfx } from '../../lib/sfx'
import { useSay } from '../../lib/talk'
import { Confetti } from '../Confetti'
import { Mascot } from '../Mascot'
import { Town } from './Street'

const SHOW_MS = 5000

type Props = {
  text?: string
  sent: readonly HelperId[]
  marks: (boolean | null)[]
  onHome: () => void
  onDone: () => void
}

export function Parade({ text = THANKS, sent, marks, onHome, onDone }: Props) {
  const { say, talking, caption } = useSay()
  const later = useLater()
  const alive = useAlive()
  const [up, setUp] = useState(0)
  useMount(() => {
    sfx.win()
    const told = say(text, true)
    sent.forEach((_, i) =>
      later(
        () => {
          setUp(i + 1)
          sfx.hop(i)
        },
        400 + i * 350,
      ),
    )
    later(() => void told.then(() => alive() && onDone()), SHOW_MS)
  })
  return (
    <Town bar={{ marks, onHome, talking, caption, onReplay: () => void say(text, true) }} text={text} look="is-parade">
      <div className="helper-line">
        {sent.map((id, i) => (
          <span key={i} className={i < up ? 'is-up' : ''}>
            <img src={picUrl(`:${id}`)} alt="" draggable={false} />
          </span>
        ))}
        <Mascot mood="cheer" className="helper-star" />
      </div>
      <Confetti />
    </Town>
  )
}
