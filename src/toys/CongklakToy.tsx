/** Congklak: shells, two rows of holes, and somebody to play it with. */
import { useRef, useState } from 'react'
import { TopBar } from '../components/TopBar'
import { useMount } from '../lib/hooks'
import { sfx, unlockAudio } from '../lib/sfx'
import { markGuided, needsGuide } from '../lib/store'
import { useSay } from '../lib/talk'
import { CongklakBoard } from './CongklakBoard'
import {
  choicesOf,
  freshBoard,
  gathered,
  homeOf,
  LITTLE,
  playFrom,
  twinkleFrom,
  WHOLE,
  type Holes,
  type Side,
} from './congklak'
import { Over, TogetherStart } from './TogetherParts'
import type { Party, Seat } from './together'
import type { ToyProps } from './types'
import { useTable, wait } from './useTable'
import { CONGKLAK_SAYS, moreSays, TOGETHER_SAYS, turnSays } from './words'
import '../styles/together.css'

const PARTIES = ['twinkle', 'two'] as const
const TAKE_MS = 620
const DROP_MS = 330
/** A long way round gets quicker as it goes. */
const QUICKEST_MS = 110
const THINK_MS = 900
/** How often what happens is explained, each time she takes the board out. */
const TELL = 2

const SHOWN = [freshBoard(LITTLE), freshBoard(WHOLE)] as const

export function CongklakToy({ onBack }: ToyProps) {
  const { table, choose, seats, sit, leave, begin } = useTable('congklak')
  const { say, talking, caption } = useSay()
  const size = table.big ? WHOLE : LITTLE
  const [board, setBoard] = useState<Holes>(() => freshBoard(size))
  const [turn, setTurn] = useState<Side>(0)
  const [free, setFree] = useState(false)
  const [hand, setHand] = useState<{ at: number; n: number } | null>(null)
  const [lit, setLit] = useState<number | null>(null)
  const [end, setEnd] = useState<{ winner: Seat | null } | null>(null)
  const [guide, setGuide] = useState(() => needsGuide('congklak'))
  const going = useRef<() => boolean>(() => false)
  const party = useRef<Party>('twinkle')
  const first = useRef<Side>(0)
  const told = useRef({ round: 0, on: 0 })
  useMount(() => void say(TOGETHER_SAYS.who))

  const start = (chosen: Party) => {
    party.current = chosen
    const all = sit(chosen)
    going.current = begin()
    const mine = going.current
    const fresh = freshBoard(size)
    setBoard(fresh)
    setHand(null)
    setLit(null)
    setEnd(null)
    const who = first.current
    // Whoever did not begin this time begins the next one.
    first.current = who ? 0 : 1
    setTurn(who)
    setFree(all[who] !== 'twinkle')
    void say(CONGKLAK_SAYS.how).then((through) => {
      if (!mine()) return
      if (all[who] === 'twinkle') void twinkles(all, fresh, mine)
      else if (through && who) void say(turnSays(all[who], all))
    })
  }

  const tell = (what: 'round' | 'on') => {
    if (told.current[what]++ < TELL) void say(CONGKLAK_SAYS[what])
  }

  /** The shells of one hole, dropped one by one, until the turn is over; then whose turn it is. */
  const play = async (all: Seat[], before: Holes, side: Side, from: number, mine: () => boolean) => {
    setFree(false)
    const { steps, board: after, ending } = playFrom(before, side, from)
    for (const [i, step] of steps.entries()) {
      setBoard(step.board)
      setHand(step.hand > 0 ? { at: step.at, n: step.hand } : null)
      setLit(step.at)
      if (step.kind === 'take') {
        sfx.rustle()
        tell(i ? 'on' : 'round')
        await wait(i < 20 ? TAKE_MS : TAKE_MS / 2)
      } else if (step.kind === 'drop') {
        sfx.clink(0.5)
        await wait(Math.max(QUICKEST_MS, DROP_MS - Math.max(0, i - 8) * 9))
      } else {
        sfx.chime(4)
        setLit(homeOf(after, side))
        await say(CONGKLAK_SAYS.caught)
      }
      if (!mine()) return
    }
    setHand(null)
    const next: Side = ending === 'again' ? side : side ? 0 : 1
    if (choicesOf(after, next).length === 0) return over(all, after, mine)
    setTurn(next)
    setLit(null)
    const twinkle = all[next] === 'twinkle'
    setFree(!twinkle)
    const line = ending === 'again' ? (twinkle ? CONGKLAK_SAYS.mine : CONGKLAK_SAYS.again) : turnSays(all[next], all)
    if (ending === 'again') sfx.chime(2)
    if (!twinkle) return void say(line)
    await say(line)
    if (mine()) void twinkles(all, after, mine)
  }

  const twinkles = async (all: Seat[], now: Holes, mine: () => boolean) => {
    const at = twinkleFrom(now, 1, Math.random)
    setHand({ at, n: 0 })
    await wait(THINK_MS)
    if (mine()) void play(all, now, 1, at, mine)
  }

  const over = async (all: Seat[], now: Holes, mine: () => boolean) => {
    setFree(false)
    setLit(null)
    await say(CONGKLAK_SAYS.end)
    if (!mine()) return
    const last = gathered(now)
    sfx.rustle()
    setBoard(last)
    const counts = ([0, 1] as const).map((side) => last[homeOf(last, side)])
    for (const side of [0, 1] as const) {
      setLit(homeOf(last, side))
      await Promise.all([say(String(counts[side])), wait(900)])
      if (!mine()) return
    }
    setLit(null)
    const winner = counts[0] === counts[1] ? null : all[counts[0] > counts[1] ? 0 : 1]
    setEnd({ winner })
    if (winner) sfx.win()
    void say(winner ? moreSays(winner) : CONGKLAK_SAYS.same, true)
  }

  const take = (at: number) => {
    if (!seats || !free) return
    unlockAudio()
    if (guide) {
      markGuided('congklak')
      setGuide(false)
    }
    void play(seats, board, turn, at, going.current)
  }
  const back = () => {
    if (!seats) return onBack()
    unlockAudio()
    sfx.tap()
    leave()
    void say(TOGETHER_SAYS.who)
  }
  const prompt = seats ? CONGKLAK_SAYS.how : TOGETHER_SAYS.who
  const shown = [table.mine, 'twinkle'] as const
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
          parties={PARTIES}
          names={['The small board, with five holes', 'The whole board, with seven holes']}
          boards={[
            <CongklakBoard key="small" board={SHOWN[0]} seats={shown} plain />,
            <CongklakBoard key="whole" board={SHOWN[1]} seats={shown} plain />,
          ]}
          onTable={choose}
          onBegin={start}
        />
      ) : (
        <main className="mate-main">
          <CongklakBoard
            board={board}
            seats={seats}
            turn={end ? null : turn}
            free={free}
            hand={hand}
            lit={lit}
            guide={guide ? 1 : null}
            onTake={take}
          />
          {end && <Over winner={end.winner} onAgain={() => start(party.current)} />}
        </main>
      )}
    </div>
  )
}
