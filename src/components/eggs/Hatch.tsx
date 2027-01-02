/** All the eggs are sold, but for the one in the nest: it moves, it breaks, and there is a chick. */
import { useState, type CSSProperties } from 'react'
import { emojiUrl } from '../../data/emoji'
import { EGGS_HATCHED, EGGS_THANKS } from '../../games/eggs'
import { useAlive, useLater, useMount } from '../../lib/hooks'
import { sfx } from '../../lib/sfx'
import { useSay } from '../../lib/talk'
import { Confetti } from '../Confetti'
import { TopBar } from '../TopBar'
import { Hen, NestEgg, Shells } from './EggArt'

/** Where the chicks of the rounds before run about: in parts of the width and the height of the floor, and how big. */
const FLOCK = [
  [0.1, 0.9, 1],
  [0.84, 0.94, 1.06],
  [0.5, 0.97, 1.1],
  [0.29, 0.84, 0.86],
  [0.68, 0.82, 0.84],
  [0.05, 0.3, 0.66],
  [0.93, 0.26, 0.64],
  [0.2, 0.12, 0.58],
] as const

type Props = {
  /** So many have hatched before this one. */
  before: number
  marks: (boolean | null)[]
  onHome: () => void
  onDone: () => void
}

export function Hatch({ before, marks, onHome, onDone }: Props) {
  const { say, talking, caption } = useSay()
  const later = useLater()
  const alive = useAlive()
  const [out, setOut] = useState(false)
  const hatch = () => {
    if (!alive()) return
    setOut(true)
    sfx.crackle()
    later(sfx.cheep, 500)
    later(sfx.win, 900)
    later(sfx.cheep, 2100)
    const pause = new Promise<void>((resolve) => later(resolve, 3600))
    void Promise.all([say(EGGS_HATCHED, true), pause]).then(() => alive() && onDone())
  }
  useMount(() => {
    later(() => sfx.knock(), 700)
    later(() => sfx.knock(), 1900)
    void say(EGGS_THANKS, true).then(() => later(hatch, 400))
  })
  const text = out ? EGGS_HATCHED : EGGS_THANKS
  return (
    <div className="screen egg-farm is-hatching">
      <TopBar
        prompt={text}
        marks={marks}
        onHome={onHome}
        talking={talking}
        caption={caption}
        onReplay={() => void say(text, true)}
      />
      <main className="egg-main">
        <div className={`egg-barn ${out ? 'is-out' : ''}`}>
          <div className="egg-wall">
            <i className="egg-window" />
            <div className="egg-perch">
              <Hen look={2} glad={out} />
              <Hen look={1} glad={out} />
            </div>
          </div>
          <div className="egg-table">
            <div className="egg-birth">
              {!out && <NestEgg cracks={5} />}
              {out && <Shells />}
              {out && <img src={emojiUrl('chick')} alt="" className="egg-chick" draggable={false} />}
            </div>
            <Hen look={0} glad={out} />
            {FLOCK.slice(0, before).map(([x, y, size], i) => (
              <img
                key={i}
                src={emojiUrl('chick')}
                alt=""
                className="egg-sibling"
                draggable={false}
                style={
                  {
                    left: `${x * 100}%`,
                    top: `${y * 100}%`,
                    ['--size' as string]: size,
                    animationDelay: `${(i * 0.37) % 1.4}s`,
                  } as CSSProperties
                }
              />
            ))}
          </div>
        </div>
        {out && <Confetti />}
      </main>
    </div>
  )
}
