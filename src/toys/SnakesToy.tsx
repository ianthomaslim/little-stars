/** Snakes and Ladders, for her and whoever is at home, or for her and Twinkle. */
import { useRef, useState } from 'react'
import { TopBar } from '../components/TopBar'
import { calm, useMount } from '../lib/hooks'
import { sfx, unlockAudio } from '../lib/sfx'
import { markGuided, needsGuide } from '../lib/store'
import { useSay } from '../lib/talk'
import { Hand } from '../components/Hand'
import { Dice } from './Dice'
import { SnakeBoard } from './SnakeBoard'
import { hopsFrom, LARGE, lastOf, rideAt, rollOf, SMALL } from './snakes'
import { Over, Seats, TogetherStart } from './TogetherParts'
import type { Party, Seat } from './together'
import type { ToyProps } from './types'
import { useTable, wait } from './useTable'
import { homeSays, SNAKES_SAYS, TOGETHER_SAYS, turnSays } from './words'
import '../styles/together.css'

const ROLL_MS = 750
const HOP_MS = 330
const RIDE_MS = 1100

export function SnakesToy({ onBack }: ToyProps) {
  const { table, choose, seats, sit, leave, begin } = useTable('snakes')
  const { say, talking, caption } = useSay()
  const [at, setAt] = useState<number[]>([])
  const [turn, setTurn] = useState(0)
  const [rolled, setRolled] = useState(5)
  /** What goes on: nobody has rolled yet, the dice rolls, somebody hops, or somebody is home. */
  const [now, setNow] = useState<'wait' | 'roll' | 'hop' | 'home'>('wait')
  const [guide, setGuide] = useState(() => needsGuide('snakes'))
  const going = useRef<() => boolean>(() => false)
  const party = useRef<Party>('twinkle')
  const starts = useRef(0)
  const board = table.big ? LARGE : SMALL
  useMount(() => void say(TOGETHER_SAYS.who))

  const start = (chosen: Party) => {
    party.current = chosen
    const all = sit(chosen)
    going.current = begin()
    setAt(all.map(() => 0))
    setRolled(5)
    const first = starts.current % all.length
    setTurn(first)
    setNow('wait')
    const mine = going.current
    void say(SNAKES_SAYS.how).then((through) => {
      if (!mine()) return
      if (all[first] === 'twinkle')
        void roll(
          all,
          first,
          all.map(() => 0),
          mine,
        )
      else if (through && first > 0) void say(turnSays(all[first], all))
    })
  }

  /** One turn: the dice, the hops, a ladder or a snake, and whose turn it is then. */
  const roll = async (all: Seat[], who: number, from: number[], mine: () => boolean) => {
    const many = rollOf(Math.random)
    setNow('roll')
    sfx.patter()
    await wait(calm() ? 0 : ROLL_MS)
    if (!mine()) return
    setRolled(many)
    sfx.knock()
    await wait(calm() ? 300 : 420)
    if (!mine()) return
    setNow('hop')
    const places = [...from]
    const move = (to: number) => {
      places[who] = to
      setAt([...places])
    }
    for (const [step, square] of hopsFrom(board, from[who], many).entries()) {
      move(square)
      sfx.hop(step)
      // On the small board every square is counted aloud; on the large one that would take too long.
      const spoken = table.big ? wait(HOP_MS) : say(String(square))
      await Promise.all([spoken, wait(HOP_MS)])
      if (!mine()) return
    }
    if (table.big) await say(String(places[who]))
    if (!mine()) return
    const ride = rideAt(board, places[who])
    if (ride) {
      if (ride.kind === 'ladder') sfx.grow(3)
      else sfx.whee(0)
      move(ride.to)
      await Promise.all([say(ride.kind === 'ladder' ? SNAKES_SAYS.up : SNAKES_SAYS.down), wait(RIDE_MS)])
      if (!mine()) return
    }
    if (places[who] === lastOf(board)) {
      setNow('home')
      starts.current++
      sfx.win()
      void say(homeSays(all[who]), true)
      return
    }
    const next = (who + 1) % all.length
    setTurn(next)
    setNow('wait')
    if (all[next] !== 'twinkle') return void say(turnSays(all[next], all))
    await say(turnSays(all[next], all))
    if (mine()) void roll(all, next, places, mine)
  }

  const tap = () => {
    if (!seats || now !== 'wait' || seats[turn] === 'twinkle') return
    unlockAudio()
    if (guide) {
      markGuided('snakes')
      setGuide(false)
    }
    void roll(seats, turn, at, going.current)
  }
  const back = () => {
    if (!seats) return onBack()
    unlockAudio()
    sfx.tap()
    leave()
    void say(TOGETHER_SAYS.who)
  }
  const prompt = seats ? SNAKES_SAYS.how : TOGETHER_SAYS.who
  const hers = seats !== null && now === 'wait' && seats[turn] !== 'twinkle'
  return (
    <div className="screen mates">
      <TopBar
        back
        onHome={back}
        prompt={prompt}
        caption={caption}
        talking={talking}
        onReplay={() => void say(prompt)}
      />
      {!seats ? (
        <TogetherStart
          table={table}
          names={['The small board, to 30', 'The large board, to 100']}
          boards={[<SnakeBoard key="small" board={SMALL} plain />, <SnakeBoard key="large" board={LARGE} plain />]}
          onTable={choose}
          onBegin={start}
        />
      ) : (
        <main className="mate-main">
          <SnakeBoard board={board} seats={seats} at={at} turn={now === 'home' ? null : turn} />
          <div className="mate-side">
            <Seats seats={seats} turn={now === 'home' ? null : turn} />
            {now === 'home' ? (
              <Over winner={seats[turn]} onAgain={() => start(party.current)} />
            ) : (
              <button
                className={`mate-dice ${now === 'roll' ? 'is-rolling' : ''} ${hers ? 'is-hers' : ''}`}
                disabled={!hers}
                aria-label="Roll the dice"
                onClick={tap}
              >
                <Dice n={rolled} />
                {guide && hers && !talking && <Hand className="mate-hand" />}
              </button>
            )}
          </div>
        </main>
      )}
    </div>
  )
}
