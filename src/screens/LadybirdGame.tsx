/**
 * Ladybird Path: put arrows in a row and tap go. The ladybird does what the
 * arrows say. When that ends at a stone she sees which arrow it was, changes
 * it and tries again. On the first level it walks at every tap.
 */
import { useRef, useState } from 'react'
import { GardenBoard, MoveCard } from '../components/GardenBoard'
import { Hand } from '../components/Hand'
import { TopBar } from '../components/TopBar'
import {
  GARDENS,
  TURN,
  follow,
  helpWith,
  lostSay,
  makeGardenRound,
  nearer,
  next,
  same,
  type Cell,
  type Garden,
  type Move,
  type Way,
} from '../games/ladybird'
import { yes } from '../games/phrases'
import { useLater, useMount } from '../lib/hooks'
import { buzz, sfx, unlockAudio } from '../lib/sfx'
import { getState, itemWeight, markGuided, needsGuide, outcomeFor, recordItem, type RoundResult } from '../lib/store'
import { useIdle, useNap, useSay } from '../lib/talk'
import '../styles/ladybird.css'

type Props = {
  onFinish: (result: RoundResult) => void
  onHome: () => void
}

const IDLE_MS = [14000, 14000]
const STEP_MS = 420
/** How long it is to be seen where a plan went wrong. */
const LOST_MS = 1500
/** This many plans that went wrong in a round, and it was only trying: no stars for that. */
const WILD = 12

/** The angle to turn to, the short way round from where it looks now. */
function turnTo(from: number, way: Way): number {
  const by = (((TURN[way] - from) % 360) + 540) % 360
  return from + by - 180
}

export function LadybirdGame({ onFinish, onHome }: Props) {
  const [round] = useState<Garden[]>(() => makeGardenRound(getState().games.ladybird.level, Math.random, itemWeight))
  const [index, setIndex] = useState(0)
  const [plan, setPlan] = useState<(Move | null)[]>([])
  const [at, setAt] = useState<Cell>(round[0].start)
  const [turn, setTurn] = useState(0)
  const [got, setGot] = useState<number[]>([])
  const [mood, setMood] = useState<'waiting' | 'walking' | 'bumped' | 'there'>('waiting')
  /** The card being walked, and the one it went wrong at. */
  const [card, setCard] = useState<number | null>(null)
  const [wrong, setWrong] = useState<number | null>(null)
  const [marks, setMarks] = useState<(boolean | null)[]>(() => Array.from({ length: GARDENS }, () => null))
  const [glow, setGlow] = useState(false)
  const [guiding, setGuiding] = useState(false)
  const { say, talking, caption } = useSay()
  const { asleep, dozing, sleep, wake } = useNap()
  const { watch, rest } = useIdle()
  const later = useLater()

  const now = useRef({
    /** The plan with the mistake in it was walked to see where it leads. */
    looked: false,
    index: 0,
    plan: [] as (Move | null)[],
    at: round[0].start,
    turn: 0,
    clean: true,
    firstTime: false,
    misses: 0,
    wrong: 0,
    busy: true,
    done: false,
    marks: Array.from({ length: GARDENS }, () => null) as (boolean | null)[],
  })

  const garden = () => round[now.current.index]
  const guideOf = (one: Garden) => `ladybird-${one.kind}`

  const face = (way: Way) => {
    const s = now.current
    s.turn = turnTo(s.turn, way)
    setTurn(s.turn)
  }

  const wait = (stage = 0) => {
    watch(
      () => {
        const s = now.current
        if (s.done || s.busy) return
        if (stage >= 1) {
          if (!s.firstTime) s.clean = false
          setGlow(true)
        }
        void say(stage >= 1 ? garden().hint : garden().say)
        wait(stage + 1)
      },
      IDLE_MS[Math.min(stage, IDLE_MS.length - 1)],
    )
  }

  const start = (i: number) => {
    const s = now.current
    const one = round[i]
    s.index = i
    s.looked = false
    s.plan = one.given ? [...one.given] : Array.from({ length: one.places }, () => null)
    s.at = one.start
    s.clean = true
    s.misses = 0
    s.busy = false
    s.firstTime = needsGuide(guideOf(one))
    setIndex(i)
    setPlan(s.plan)
    setAt(one.start)
    s.turn = 0
    setTurn(0)
    setGot([])
    setMood('waiting')
    setCard(null)
    setWrong(null)
    setGlow(false)
    setGuiding(s.firstTime)
    sleep(Infinity)
    void say(one.say).then(() => {
      if (!s.done && s.index === i && !s.busy) wake()
    })
    wait()
  }

  useMount(() => start(0))

  const finish = () => {
    const s = now.current
    s.done = true
    rest()
    const clean = s.marks.filter(Boolean).length
    const wild = s.wrong >= WILD
    onFinish({
      asked: GARDENS,
      firstTry: clean,
      stars: wild ? 0 : clean,
      wild,
      outcome: outcomeFor(GARDENS, clean),
      earned: !wild && clean * 5 >= GARDENS * 3,
    })
  }

  const there = () => {
    const s = now.current
    const one = garden()
    s.busy = true
    rest()
    sleep(Infinity)
    setGlow(false)
    setGuiding(false)
    setCard(null)
    setMood('there')
    s.marks = s.marks.map((m, i) => (i === s.index ? s.clean || s.firstTime : m))
    setMarks(s.marks)
    if (s.firstTime) markGuided(guideOf(one))
    else recordItem(one.key, !s.clean)
    sfx.correct()
    buzz()
    const seen = new Promise<void>((resolve) => later(resolve, 1500))
    void Promise.all([say(`${yes(Math.random)} That is the way to the flower.`, true), seen]).then(() =>
      s.index + 1 < round.length ? start(s.index + 1) : finish(),
    )
  }

  /** A plan went wrong, or a step on the first level did. */
  const lost = (words: string, back: () => void) => {
    const s = now.current
    const one = garden()
    // To see where the plan with the mistake in it leads is a good way to begin: that does not count.
    // Once: walking it again and again leads nowhere.
    const looking = !s.looked && one.given?.every((move, i) => move === s.plan[i]) === true && s.misses === 0
    s.looked = true
    if (!looking) {
      s.misses++
      s.wrong++
      if (!s.firstTime) s.clean = false
    }
    setMood('bumped')
    sfx.knock()
    const stuck = s.misses >= 2
    void say(stuck ? `${words} ${one.hint}` : words, true)
    later(() => {
      if (garden() !== one) return
      s.busy = false
      back()
      setMood('waiting')
      if (stuck) setGlow(true)
      wait(stuck ? 1 : 0)
    }, LOST_MS)
  }

  /** The first level: it walks at every tap. */
  const walk = (way: Way) => {
    const s = now.current
    const one = garden()
    face(way)
    if (!nearer(one, s.at, way)) {
      s.busy = true
      lost(`That is ${way}.`, () => {})
      return
    }
    s.at = next(s.at, way)
    setAt(s.at)
    sfx.hop(Math.abs(s.at.x - one.start.x) + Math.abs(s.at.y - one.start.y))
    if (same(s.at, one.flower)) {
      s.busy = true
      later(there, STEP_MS)
      return
    }
    void say(`${way}.`)
    wait()
  }

  const put = (move: Move) => {
    const s = now.current
    if (s.done || s.busy || dozing()) return
    unlockAudio()
    if (garden().kind === 'walk') {
      walk(move.way)
      return
    }
    const place = s.plan.indexOf(null)
    if (place < 0) {
      sfx.tap()
      return
    }
    s.plan = s.plan.map((was, i) => (i === place ? move : was))
    setPlan(s.plan)
    setWrong(null)
    sfx.pop()
    void say(move.steps > 1 ? `${move.way}, ${move.steps}.` : `${move.way}.`)
    wait()
  }

  const takeOut = (place: number) => {
    const s = now.current
    if (s.done || s.busy || dozing() || s.plan[place] === null) return
    unlockAudio()
    s.plan = s.plan.map((was, i) => (i === place ? null : was))
    setPlan(s.plan)
    setWrong(null)
    sfx.flip()
    wait()
  }

  const go = () => {
    const s = now.current
    if (s.done || s.busy || dozing()) return
    const moves = s.plan.filter((move) => move !== null)
    if (moves.length === 0) return
    unlockAudio()
    const one = garden()
    const placeOf = s.plan.flatMap((move, i) => (move ? [i] : []))
    s.busy = true
    rest()
    setWrong(null)
    setGlow(false)
    setMood('walking')
    const trip = follow(one, moves)
    trip.cells.forEach((cell, i) =>
      later(
        () => {
          face(moves[trip.by[i]].way)
          setCard(placeOf[trip.by[i]])
          setAt(cell)
          sfx.hop(i)
          const leaf = one.leaves.findIndex((other) => same(other, cell))
          if (leaf >= 0) {
            setGot((had) => (had.includes(leaf) ? had : [...had, leaf]))
            sfx.star()
          }
        },
        200 + i * STEP_MS,
      ),
    )
    later(
      () => {
        if (trip.end === 'there') {
          there()
          return
        }
        // The card it did not get past.
        const stopped =
          (trip.by.at(-1) ?? -1) + (trip.end === 'stone' || trip.end === 'edge' ? stepsOver(moves, trip) : 0)
        if (trip.end === 'stone' || trip.end === 'edge') {
          face(moves[stopped].way)
          setWrong(placeOf[stopped])
        }
        setCard(null)
        lost(lostSay(one, trip), () => {
          setAt(one.start)
          setGot([])
          s.turn = turnTo(s.turn, 'up')
          setTurn(s.turn)
        })
      },
      200 + trip.cells.length * STEP_MS,
    )
  }

  const replay = () => {
    const s = now.current
    if (s.done || s.busy) return
    unlockAudio()
    void say(garden().say).then(() => {
      if (!s.busy && !s.done) wake()
    })
    wait()
  }

  const showMe = () => {
    const s = now.current
    if (s.done || s.busy) return
    unlockAudio()
    if (!s.firstTime) s.clean = false
    wake()
    setGlow(true)
    void say(garden().hint, true)
    wait(1)
  }

  const current = round[index]
  const helping = (glow || guiding) && !asleep && mood === 'waiting'
  const place = plan.indexOf(null)
  // What to tap next: the card that leads nowhere, the next card of the way, or go.
  const help = helpWith(current, plan)
  const nextMove = current.kind === 'walk' ? current.way[0] : help.wrong === null && place >= 0 ? help.way[place] : null
  const lights = (move: Move) => helping && nextMove?.way === move.way && nextMove?.steps === move.steps
  const readyToGo = place < 0 && plan.length > 0
  const numbered = current.kind === 'times'

  return (
    <div className="screen garden">
      <TopBar
        onHome={onHome}
        prompt={current.text}
        caption={caption}
        onReplay={replay}
        talking={talking}
        onShowMe={showMe}
        marks={marks}
        current={Math.min(index, GARDENS - 1)}
      />
      <main className="garden-body">
        <div className="garden-view" key={index}>
          <GardenBoard
            garden={current}
            at={at}
            turn={turn}
            got={got}
            mood={mood}
            shown={helping ? help.way : []}
            nth={index}
          />
        </div>
        <div className={`garden-tools ${asleep ? 'asleep' : ''}`}>
          {current.kind !== 'walk' && (
            <div className="plan-row">
              <ol className="plan" aria-label="The plan">
                {plan.map((move, i) => (
                  <li key={i}>
                    <button
                      className={`plan-card ${move ? 'full' : ''} ${i === place ? 'next' : ''} ${card === i ? 'walked' : ''} ${wrong === i ? 'wrong' : ''} ${helping && help.wrong === i ? 'lit' : ''}`}
                      onClick={() => takeOut(i)}
                      disabled={!move}
                      aria-label={move ? `${move.way}. Tap to take it out.` : 'Empty'}
                    >
                      {move && <MoveCard move={move} asWord={current.kind === 'words'} numbered={numbered} />}
                      {guiding && helping && help.wrong === i && <Hand className="garden-hand" />}
                    </button>
                  </li>
                ))}
              </ol>
              <button
                className={`go ${readyToGo ? 'ready' : ''}`}
                onClick={go}
                disabled={plan.every((move) => !move)}
                aria-label="Go"
              >
                Go
                {guiding && helping && readyToGo && help.wrong === null && <Hand className="garden-hand" />}
              </button>
            </div>
          )}
          <div className={`moves of-${current.cards.length} ${current.kind === 'words' ? 'in-words' : ''}`}>
            {current.cards.map((move) => (
              <button
                key={`${index}-${move.way}${move.steps}`}
                className={`move ${lights(move) ? 'lit' : ''}`}
                onClick={() => put(move)}
                aria-label={numbered ? `${move.way}, ${move.steps}` : move.way}
              >
                <MoveCard move={move} asWord={current.kind === 'words'} numbered={numbered} />
                {guiding && lights(move) && <Hand className="garden-hand" />}
              </button>
            ))}
          </div>
        </div>
      </main>
    </div>
  )
}

/** Whether the step that was not possible belongs to the next card: 1 if the last card was walked to its end. */
function stepsOver(moves: readonly Move[], trip: { by: number[] }): number {
  const last = trip.by.at(-1)
  if (last === undefined) return 1
  return trip.by.filter((i) => i === last).length === moves[last].steps ? 1 : 0
}
