/** At noon everybody sits in the meadow and opens the box. */
import { Figure } from '../../books/Figure'
import type { FoodId } from '../../data/lunch'
import { LUNCH_THANKS } from '../../games/lunch'
import { useAlive, useLater, useMount } from '../../lib/hooks'
import { sfx } from '../../lib/sfx'
import { useSay } from '../../lib/talk'
import { Confetti } from '../Confetti'
import { TopBar } from '../TopBar'
import { Food } from './FoodArt'
import { colours, KIDS } from './kids'

const SHOW_MS = 5600
const MENU: readonly (readonly FoodId[])[] = [
  ['riceball', 'broccoli', 'egg'],
  ['carrot', 'bread', 'cheese'],
  ['noodles', 'tofu', 'grapes'],
  ['banana', 'rice', 'beans'],
  ['bagel', 'tomato', 'fish'],
]

type Props = { marks: (boolean | null)[]; onHome: () => void; onDone: () => void }

export function Picnic({ marks, onHome, onDone }: Props) {
  const { say, talking, caption } = useSay()
  const later = useLater()
  const alive = useAlive()
  useMount(() => {
    const told = say(LUNCH_THANKS, true)
    for (const at of [900, 1250, 1900, 2300, 3100, 3500]) later(sfx.munch, at)
    later(sfx.win, 4000)
    later(() => void told.then(() => alive() && onDone()), SHOW_MS)
  })
  return (
    <div className="screen lunch is-picnic">
      <TopBar
        prompt={LUNCH_THANKS}
        marks={marks}
        onHome={onHome}
        talking={talking}
        caption={caption}
        onReplay={() => void say(LUNCH_THANKS, true)}
      />
      <main className="lunch-main">
        <div className="lunch-meadow" aria-hidden="true">
          <svg viewBox="0 0 400 120" preserveAspectRatio="none" className="lunch-hills">
            <path d="M0 60Q70 20 150 56T310 44T400 56V120H0Z" fill="#a9dc93" />
            <path d="M0 84Q100 58 200 82T400 76V120H0Z" fill="#8fd07a" />
          </svg>
          <div className="lunch-blanket" />
          <div className="lunch-friends">
            {KIDS.map((kid, i) => (
              <span key={kid.who} className="lunch-friend" style={colours(kid)}>
                <Figure who={kid.who} wears={kid.wears} pose="sit" />
                <span className="lunch-small">
                  {MENU[i].map((food) => (
                    <Food key={food} id={food} />
                  ))}
                </span>
              </span>
            ))}
          </div>
        </div>
        <Confetti />
      </main>
    </div>
  )
}
