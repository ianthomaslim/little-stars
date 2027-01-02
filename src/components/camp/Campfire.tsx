/** The end of the day: everybody sits around the fire. */
import { useState } from 'react'
import type { EmojiId } from '../../data/emoji'
import { FIRE } from '../../games/camp'
import { useAlive, useLater, useMount } from '../../lib/hooks'
import { sample } from '../../lib/random'
import { sfx } from '../../lib/sfx'
import { useSay } from '../../lib/talk'
import { Confetti } from '../Confetti'
import { Mascot } from '../Mascot'
import { Camp, Thing } from './Camp'

const CAMPERS = ['bear', 'fox', 'panda', 'rabbit', 'mouse', 'koala', 'frog', 'hedgehog', 'owl'] as const satisfies readonly EmojiId[] // prettier-ignore
const STAY_MS = 4600

export function Campfire({
  marks,
  onHome,
  onDone,
}: {
  marks: (boolean | null)[]
  onHome: () => void
  onDone: () => void
}) {
  const { say, talking, caption } = useSay()
  const later = useLater()
  const alive = useAlive()
  const [campers] = useState(() => sample(Math.random, CAMPERS, 4))
  useMount(() => {
    sfx.win()
    const told = say(FIRE, true)
    for (const at of [600, 1500, 2400, 3300]) later(sfx.crackle, at)
    later(() => void told.then(() => alive() && onDone()), STAY_MS)
  })
  return (
    <Camp
      bar={{ marks, onHome, talking, caption, onReplay: () => void say(FIRE, true) }}
      text={FIRE}
      look="is-fire"
      weather="night"
    >
      <div className="camp-circle">
        {campers.slice(0, 2).map((id) => (
          <span key={id}>
            <Thing id={id} />
          </span>
        ))}
        <span className="is-star">
          <Mascot mood="cheer" />
        </span>
        {campers.slice(2).map((id) => (
          <span key={id}>
            <Thing id={id} />
          </span>
        ))}
      </div>
      <svg viewBox="0 0 200 150" className="camp-bonfire" aria-hidden="true">
        <ellipse cx={100} cy={136} rx={92} ry={13} fill="rgba(255, 190, 80, 0.35)" />
        <g className="camp-flames">
          <path d="M100 132C40 116 54 64 84 34C82 56 96 58 100 8C140 40 158 112 100 132Z" fill="#ff8a1f" />
          <path d="M102 132C66 120 72 86 92 62C92 78 104 78 106 50C132 74 138 120 102 132Z" fill="#ffb41f" />
          <path d="M102 132C84 124 86 104 98 90C100 98 106 98 108 84C122 98 120 126 102 132Z" fill="#ffe98a" />
        </g>
        <path d="M44 138L156 118M44 118L156 138" stroke="#7a4a24" strokeWidth={15} strokeLinecap="round" />
        <path d="M44 138L60 135M156 138L140 135" stroke="#a9713a" strokeWidth={15} strokeLinecap="round" />
      </svg>
      <Confetti />
    </Camp>
  )
}
