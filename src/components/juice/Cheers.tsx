/** The end of the round: juice for everybody, and for Twinkle too. */
import { useState } from 'react'
import { CHEERS, JUICES } from '../../games/juice'
import type { EmojiId } from '../../data/emoji'
import { useAlive, useLater, useMount } from '../../lib/hooks'
import { sfx } from '../../lib/sfx'
import { useSay } from '../../lib/talk'
import { Confetti } from '../Confetti'
import { Mascot } from '../Mascot'
import { Bar, Guest } from './Bar'
import { Vessel } from './Vessel'

const CHEERS_MS = 4600

type Props = { guests: EmojiId[]; marks: (boolean | null)[]; onHome: () => void; onDone: () => void }

export function Cheers({ guests, marks, onHome, onDone }: Props) {
  const { say, talking, caption } = useSay()
  const later = useLater()
  const alive = useAlive()
  const [sips, setSips] = useState(0)
  useMount(() => {
    sfx.win()
    const told = say(CHEERS, true)
    for (const n of [1, 2, 3])
      later(
        () => {
          setSips(n)
          sfx.bubble()
        },
        900 + n * 750,
      )
    later(() => void told.then(() => alive() && onDone()), CHEERS_MS)
  })
  const [left, right] = guests
  return (
    <Bar
      bar={{ marks, onHome, talking, caption, onReplay: () => void say(CHEERS, true) }}
      text={CHEERS}
      look="is-cheers"
    >
      <div className="juice-party">
        {[left, null, right].map((who, i) => (
          <span key={i} className="party-place">
            {who ? (
              <Guest who={who} />
            ) : (
              <span className="juice-guest guest-star">
                <Mascot mood="cheer" />
                <i />
              </span>
            )}
            <Vessel shape="glass" straw layers={[{ juice: JUICES[i], fill: 0.95 - sips * 0.26 }]} />
          </span>
        ))}
      </div>
      <Confetti />
    </Bar>
  )
}
