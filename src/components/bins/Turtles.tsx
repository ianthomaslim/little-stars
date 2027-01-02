/** The beach is clean, and little turtles run over the sand to the sea. */
import { BIN_IDS } from '../../data/rubbish'
import { BINS_THANKS } from '../../games/bins'
import { useAlive, useLater, useMount } from '../../lib/hooks'
import { sfx } from '../../lib/sfx'
import { useSay } from '../../lib/talk'
import { Confetti } from '../Confetti'
import { TopBar } from '../TopBar'
import { Beach } from './Beach'
import { Bin } from './Bin'
import { rowsOf } from './places'

const SHOW_MS = 6200
/** Where they start, and how long each of them takes. */
const RUNNERS = [
  [0.16, 0, 3.6],
  [0.34, 0.5, 3.2],
  [0.5, 0.2, 4],
  [0.66, 0.8, 3.1],
  [0.84, 0.3, 3.7],
  [0.26, 1.5, 3],
  [0.74, 1.7, 2.9],
] as const

/** A small turtle from above, on its way up. */
const Turtle = () => (
  <svg viewBox="0 0 64 64" aria-hidden="true">
    <g fill="#6fb968">
      <path d="M20 24C10 20 4 24 3 33C8 31 14 32 19 33Z" />
      <path d="M44 24C54 20 60 24 61 33C56 31 50 32 45 33Z" />
      <path d="M21 46C15 48 13 53 14 58C19 57 23 54 26 50Z" />
      <path d="M43 46C49 48 51 53 50 58C45 57 41 54 38 50Z" />
    </g>
    <path d="M30 54H34L32 61Z" fill="#6fb968" />
    <ellipse cx={32} cy={12} rx={8.5} ry={9.5} fill="#7cc674" />
    <circle cx={27} cy={9} r={2} fill="#2d2a4a" />
    <circle cx={37} cy={9} r={2} fill="#2d2a4a" />
    <path
      d="M32 17C43 17 49 26 49 37S41 55 32 55S15 48 15 37S21 17 32 17Z"
      fill="#3f8a50"
      stroke="#2f6d3e"
      strokeWidth={1.6}
    />
    <path d="M32 27L40 32V42L32 47L24 42V32Z" fill="#61ad5d" />
    <path
      d="M32 18V27M40 32L47 28M40 42L46 47M32 47V54M24 42L18 47M24 32L17 28"
      stroke="#61ad5d"
      strokeWidth={2.2}
      strokeLinecap="round"
    />
  </svg>
)

type Props = { marks: (boolean | null)[]; onHome: () => void; onDone: () => void }

export function Turtles({ marks, onHome, onDone }: Props) {
  const { say, talking, caption } = useSay()
  const later = useLater()
  const alive = useAlive()
  useMount(() => {
    const told = say(BINS_THANKS, true)
    sfx.patter()
    later(sfx.patter, 1300)
    later(sfx.splash, 3000)
    later(sfx.splash, 3900)
    later(sfx.win, 4300)
    later(() => void told.then(() => alive() && onDone()), SHOW_MS)
  })
  return (
    <div className="screen bins is-clean">
      <TopBar
        prompt={BINS_THANKS}
        marks={marks}
        onHome={onHome}
        talking={talking}
        caption={caption}
        onReplay={() => void say(BINS_THANKS, true)}
      />
      <main className="bins-main">
        <Beach back={5}>
          {RUNNERS.map(([x, wait, takes], i) => (
            <span
              key={i}
              className="bins-turtle"
              style={{ left: `${x * 100}%`, animationDelay: `${wait}s`, animationDuration: `${takes}s` }}
            >
              <Turtle />
            </span>
          ))}
          <div className="bins-row" style={rowsOf(3)}>
            {BIN_IDS.slice(0, 3).map((bin) => (
              <span key={bin} className="bins-eater">
                <Bin bin={bin} face="glad" />
              </span>
            ))}
          </div>
        </Beach>
        <Confetti />
      </main>
    </div>
  )
}
