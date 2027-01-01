/**
 * Who is heavier? She puts the two of them on herself, or says first which
 * one she thinks it is, and the seesaw shows it. When she has found the right
 * one, the heavy one jumps and the light one flies.
 */
import { useRef, useState } from 'react'
import { emojiName } from '../../data/emoji'
import { yes } from '../../games/phrases'
import { FIND_OUT, across, type Duel, type Side } from '../../games/seesaw'
import { calm, useMount } from '../../lib/hooks'
import { sfx } from '../../lib/sfx'
import { useNap } from '../../lib/talk'
import { useJob } from '../../lib/task'
import { FLY_MS, bobOf, spotOf, type Spot } from './flight'
import { NAP_MS, SEE_MS, sized, tickle, useLeaving, type JobOf } from './jobs'
import { Critter } from './Loads'
import { Piece } from './Piece'
import { Pointer, Scene } from './Scene'
import { Seesaw } from './Seesaw'
import { replay } from './sway'

/** Nobody puts them on: then they cannot wait any longer. The first one gets on after this, and the other one later. */
const IMPATIENT_MS = [7000, 4200]
const BOTH: Side[] = [0, 1]

type Place = { side: Side; from: Spot | null }

export function DuelJob({ task, sway, ...rest }: JobOf<Duel>) {
  const { leaving, round } = useLeaving(rest, sway)
  /** Where each of the two sits. Null while it waits on the grass. */
  const [places, setPlaces] = useState<(Place | null)[]>([null, null])
  const [guess, setGuess] = useState<Side | null>(null)
  const [shown, setShown] = useState(false)
  const [won, setWon] = useState(false)
  const { dozing, sleep, wake } = useNap()
  const run = useRef({ places, guess, both: false })
  const waiting = useRef<(HTMLElement | null)[]>([])
  const riding = useRef<(HTMLElement | null)[]>([])

  const { now, coaching, say, wait, later, enjoy, slip, goOn, bar } = useJob(
    { ...task, asked: task.guess ? wake : undefined },
    round,
    () => {
      if (run.current.both) reveal()
      else if (task.guess && run.current.guess === null) getOn()
      // Otherwise the hand shows which of them to put on, and `bothOn` goes on from there.
    },
  )

  useMount(() => {
    sway.clear()
    if (!task.guess) later(() => hopOn(0), IMPATIENT_MS[0])
  })

  function hopOn(i: Side, side: Side = i, from: Spot | null = spotOf(waiting.current[i])) {
    const r = run.current
    if (r.places[i]) return
    const other = r.places[across(i)]
    const at = other ? across(other.side) : side
    r.places = r.places.map((place, k) => (k === i ? { side: at, from } : place))
    setPlaces(r.places)
    sfx.hop(i * 2)
    later(() => sway.load(at, task.pair[i].heft), FLY_MS)
    if (r.places.every(Boolean)) later(bothOn, FLY_MS + SEE_MS)
    else if (!task.guess) later(() => hopOn(across(i)), IMPATIENT_MS[1])
  }

  /** One after the other, by themselves. */
  function getOn() {
    hopOn(0)
    later(() => hopOn(1), 700)
  }

  function bothOn() {
    const { guess } = run.current
    run.current.both = true
    if (now.current.coaching) reveal()
    else if (!task.guess) {
      goOn(task.hint)
      void say(task.question).then(wake)
      wait()
    } else if (guess === task.right) win()
    else {
      // Not what she thought. The seesaw shows it, and she says it once more.
      goOn(task.question)
      wrong(guess!)
    }
  }

  function wrong(i: Side) {
    replay(bobOf(riding.current[i]), 'no')
    sleep(NAP_MS)
    void slip(task.why)
  }

  function reveal() {
    setShown(true)
    wake()
    void say(task.show, true)
  }

  function win() {
    setShown(false)
    setWon(true)
    enjoy(`${yes(Math.random)} ${task.done}`, 3300)
    if (!calm()) catapult()
  }

  /** The heavy one jumps, and when it comes down again the light one flies through the air. */
  function catapult() {
    const heavy: Side = task.pair[0].heft > task.pair[1].heft ? 0 : 1
    const [down, up] = [heavy, across(heavy)].map((i) => run.current.places[i]!.side)
    replay(bobOf(riding.current[heavy]), 'jump')
    sfx.hop(0)
    later(() => sway.unload(down, task.pair[heavy].heft), 130)
    later(() => {
      sway.load(down, task.pair[heavy].heft)
      sway.push(down, 90)
      replay(bobOf(riding.current[across(heavy)]), 'fling')
      sfx.fling()
      sfx.whee(0.7)
    }, 720)
    later(() => {
      sway.push(up, 40)
      sfx.thump(0.1)
    }, 1800)
  }

  const tapWaiting = (i: Side, el: HTMLElement) => {
    const s = now.current
    const r = run.current
    if (!task.guess) {
      if (!s.busy) hopOn(i)
      return
    }
    if (s.busy || s.coaching || r.guess !== null || dozing()) {
      tickle(el, task.pair[i], sway, null)
      return
    }
    r.guess = i
    setGuess(i)
    sfx.pop()
    void say(FIND_OUT, true)
    later(getOn, 500)
  }

  const tapRiding = (i: Side, el: HTMLElement) => {
    const s = now.current
    const right = i === task.right
    if (s.busy || !run.current.both || dozing() || (s.coaching && !right)) {
      tickle(el, task.pair[i], sway, run.current.places[i]!.side)
      return
    }
    if (right) win()
    else wrong(i)
  }

  const flag = (i: Side) => guess === i && <span className="seesaw-flag" />
  /** Who is to be put on next, when it is done together. */
  const next = coaching && !task.guess ? BOTH.find((i) => !places[i]) : undefined

  const seat = (side: Side) => {
    const i = BOTH.find((k) => places[k]?.side === side)
    if (i === undefined) return null
    const pointed = shown && i === task.right
    return (
      <Piece
        key={i}
        label={emojiName(task.pair[i].id)}
        from={places[i]!.from}
        tipped={sway.tipped}
        className={pointed ? 'lit' : ''}
        style={sized(task.pair[i].size)}
        hold={(el) => {
          riding.current[i] = el
        }}
        onTap={(el) => tapRiding(i, el)}
        over={
          <>
            {flag(i)}
            {pointed && <Pointer />}
          </>
        }
      >
        <Critter id={task.pair[i].id} />
      </Piece>
    )
  }

  return (
    <Scene bar={bar} text={task.text} look={`pair ${leaving ? 'leaving' : ''} ${won ? 'won' : ''}`}>
      <Seesaw sway={sway} seats={[seat(0), seat(1)]} glad={won} />
      {BOTH.map((i) => (
        <div key={i} className={`seesaw-front seesaw-wait ${i === 0 ? 'left' : 'right'}`}>
          {!places[i] && (
            <Piece
              label={emojiName(task.pair[i].id)}
              className="arriving"
              style={sized(task.pair[i].size)}
              hold={(el) => {
                waiting.current[i] = el
              }}
              onTap={(el) => tapWaiting(i, el)}
              onDrop={
                task.guess
                  ? undefined
                  : (at) => {
                      const side = sway.sideAt(at.x, at.y)
                      if (side !== null && !now.current.busy) hopOn(i, side, at)
                    }
              }
              over={
                <>
                  {flag(i)}
                  {next === i && <Pointer />}
                </>
              }
            >
              <Critter id={task.pair[i].id} />
            </Piece>
          )}
        </div>
      ))}
    </Scene>
  )
}
