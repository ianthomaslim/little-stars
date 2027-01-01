/** The end of the round: everybody has got something, and the machine laughs. */
import { useState } from 'react'
import type { EmojiId } from '../../data/emoji'
import { PARTY, type SnackTask } from '../../games/snacks'
import { useAlive, useLater, useMount } from '../../lib/hooks'
import { sfx } from '../../lib/sfx'
import { useSay } from '../../lib/talk'
import { Confetti } from '../Confetti'
import { Mascot } from '../Mascot'
import { Machine, Shelf } from './Machine'
import { Customer, Room } from './Room'

const PARTY_MS = 4300

type Props = {
  guests: readonly EmojiId[]
  tasks: readonly SnackTask[]
  marks: (boolean | null)[]
  onHome: () => void
  onDone: () => void
}

export function Party({ guests, tasks, marks, onHome, onDone }: Props) {
  const { say, talking, caption } = useSay()
  const later = useLater()
  const alive = useAlive()
  const [bites, setBites] = useState(0)
  useMount(() => {
    sfx.win()
    const told = say(PARTY, true)
    for (const n of [1, 2, 3])
      later(
        () => {
          setBites(n)
          sfx.munch()
        },
        700 + n * 800,
      )
    later(() => void told.then(() => alive() && onDone()), PARTY_MS)
  })
  const food = [...new Set(tasks.map(({ snack }) => snack))]
  return (
    <Room bar={{ marks, onHome, talking, caption, onReplay: () => void say(PARTY, true) }} text={PARTY} look="is-party">
      <Machine glad sign="★">
        {food.slice(0, 4).map((one) => (
          <Shelf key={one} snack={one} look="is-wanted" />
        ))}
      </Machine>
      <div className="snack-crowd" data-bites={bites}>
        <Customer who={guests[0]} eats={food[0]} />
        <span className="snack-guest is-star">
          <Mascot mood="cheer" />
        </span>
        <Customer who={guests[1]} eats={food[1] ?? food[0]} />
      </div>
      <Confetti />
    </Room>
  )
}
