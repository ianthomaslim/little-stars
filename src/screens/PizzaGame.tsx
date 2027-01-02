/**
 * Pizza Chef: five guests, one after the other, and what each of them wants is a half, a quarter or three quarters of
 * something. At the end they all sit around one big pizza.
 */
import { useRef, useState, type CSSProperties } from 'react'
import { PizzaArt } from '../components/pizza/PizzaArt'
import { PizzaJob } from '../components/pizza/PizzaJob'
import { TopBar } from '../components/TopBar'
import { emojiName, emojiUrl, type EmojiId } from '../data/emoji'
import { TELLS, guestsOf, makePizzaRound } from '../games/pizza'
import type { Cuts } from '../games/pizzacuts'
import { useAlive, useLater, useMount } from '../lib/hooks'
import { sfx, unlockAudio } from '../lib/sfx'
import { getState, itemWeight, type RoundResult } from '../lib/store'
import { useSay } from '../lib/talk'
import { useJobs } from '../lib/task'
import '../styles/pizza.css'

type Props = {
  onFinish: (result: RoundResult) => void
  onHome: () => void
}

export function PizzaGame({ onFinish, onHome }: Props) {
  const [round] = useState(() => makePizzaRound(getState().games.pizza.level, Math.random, itemWeight))
  const [result, setResult] = useState<RoundResult | null>(null)
  const jobs = useJobs(round.length, onHome, setResult)
  if (!result) return <PizzaJob key={jobs.index} task={round[jobs.index]} {...jobs} />
  return (
    <Feast
      guests={guestsOf(round)}
      marks={jobs.marks}
      onHome={() => onFinish(result)}
      onDone={() => onFinish(result)}
    />
  )
}

/** Time to feed them before the round is over. */
const FEAST_MS = 6500
/** In eight pieces. */
const EIGHT: Cuts = [0, 45, 90, 135].map((turn) => ({ turn, off: 0 }))

type FeastProps = {
  guests: EmojiId[]
  marks: (boolean | null)[]
  onHome: () => void
  onDone: () => void
}

/** They all sit around one big pizza, and whoever she taps takes a piece. */
function Feast({ guests, marks, onHome, onDone }: FeastProps) {
  const [eaten, setEaten] = useState(0)
  const [bites, setBites] = useState(() => guests.map(() => 0))
  const { say, talking, caption } = useSay()
  const later = useLater()
  const alive = useAlive()
  const told = useRef<Promise<boolean> | null>(null)
  const tell = () => {
    told.current = say(TELLS.party, true)
  }
  const bite = (at: number) => {
    setEaten((n) => n + 1)
    setBites((was) => was.map((n, i) => (i === at ? n + 1 : n)))
    sfx.munch()
  }
  useMount(() => {
    sfx.win()
    tell()
    // They begin by themselves: one after the other.
    guests.forEach((_, i) => later(() => bite(i), 2200 + i * 620))
    later(() => void Promise.resolve(told.current).then(() => alive() && onDone()), FEAST_MS)
  })
  return (
    <div className="screen pizza">
      <TopBar
        marks={marks}
        onHome={onHome}
        talking={talking}
        caption={caption}
        prompt={TELLS.party}
        onReplay={() => {
          unlockAudio()
          tell()
        }}
      />
      <main className="pizza-room feast">
        <div className="pizza-table">
          <PizzaArt cuts={EIGHT} baked gone={Array.from({ length: 8 }, (_, i) => i < eaten)} apart={3} />
          {guests.map((guest, i) => {
            const turn = (Math.PI * 2 * i) / guests.length - Math.PI / 2
            return (
              <button
                key={guest}
                className="pizza-eater"
                style={{ '--x': Math.cos(turn).toFixed(3), '--y': Math.sin(turn).toFixed(3) } as CSSProperties}
                onClick={() => {
                  unlockAudio()
                  bite(i)
                }}
                aria-label={emojiName(guest)}
              >
                <img
                  key={bites[i]}
                  className={bites[i] > 0 ? 'hop' : ''}
                  src={emojiUrl(guest)}
                  alt=""
                  draggable={false}
                />
              </button>
            )
          })}
        </div>
      </main>
    </div>
  )
}
