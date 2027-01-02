/** She holds the tap, and lets go when it is enough: up to the line, half full, as much as in the other glass. */
import { useRef, useState, type CSSProperties } from 'react'
import { yes } from '../../games/phrases'
import { A_LITTLE_MORE, NEAR, TOO_MUCH, type Pour } from '../../games/juice'
import { useLater, useMount } from '../../lib/hooks'
import { sfx, unlockAudio } from '../../lib/sfx'
import { useNap } from '../../lib/talk'
import { useJob, type JobProps } from '../../lib/task'
import { Hand } from '../Hand'
import { Bar } from './Bar'
import { NAP_MS } from './jobs'
import { PAINT } from './shapes'
import { Vessel } from './Vessel'
import { holdOn } from '../../lib/hold'

/** How often a little more runs in, and how much. A full glass takes about four seconds. */
const TICK_MS = 50
const DROP = 0.0125
/** So much too much, and the tap turns itself off. */
const FAR = 0.06

export function PourJob({ task, ...round }: JobProps & { task: Pour }) {
  const later = useLater()
  const { dozing, sleep, wake } = useNap()
  const [fill, setFill] = useState(0)
  const [pouring, setPouring] = useState(false)
  const [pointed, setPointed] = useState(false)
  const [won, setWon] = useState(false)
  const level = useRef(0)
  const clock = useRef(0)
  const turns = useRef(0)
  const { now, coaching, say, wait, rest, settle, enjoy, slip, bar } = useJob(
    { ...task, asked: wake },
    round,
    (speak) => {
      void speak(task.show, true)
      empty()
      wake()
      later(() => setPointed(true), 500)
    },
  )

  function empty() {
    level.current = 0
    setFill(0)
  }
  function close() {
    window.clearInterval(clock.current)
    clock.current = 0
    setPouring(false)
  }
  useMount(() => close)

  const right = () => {
    close()
    settle()
    setPointed(false)
    setWon(true)
    sfx.ding()
    later(() => enjoy(`${yes(Math.random)} ${task.done}`, 2400), 350)
  }
  const tooMuch = () => {
    close()
    sleep(NAP_MS)
    later(empty, 900)
    void slip(`${TOO_MUCH} ${task.say}`, sfx.splash)
  }

  const open = () => {
    unlockAudio()
    if (now.current.busy || dozing() || clock.current) return
    rest()
    turns.current++
    setPouring(true)
    let ticks = 0
    clock.current = window.setInterval(() => {
      if (ticks++ % 5 === 0) sfx.drop()
      level.current = Math.min(level.current + DROP, 1)
      setFill(level.current)
      // Done together, or up to the brim: it stops by itself.
      if (level.current >= 1 || now.current.coaching) {
        if (level.current >= task.target) right()
      } else if (level.current > task.target + NEAR + FAR) tooMuch()
    }, TICK_MS)
  }
  const letGo = () => {
    if (!clock.current) return
    close()
    const off = level.current - task.target
    if (Math.abs(off) <= NEAR) return right()
    if (off > 0) return tooMuch()
    if (!now.current.coaching) wait()
    const turn = turns.current
    later(() => {
      if (turn === turns.current && !now.current.busy) void say(A_LITTLE_MORE)
    }, 1300)
  }

  return (
    <Bar
      bar={bar}
      text={task.text}
      guests={task.guests}
      glad={won}
      look="is-pour"
      tray={
        <button
          className={`juice-tap ${pouring ? 'is-open' : ''} ${won ? 'is-done' : ''}`}
          style={{ '--juice': PAINT[task.juice][0] } as CSSProperties}
          aria-label="Pour"
          onPointerDown={(e) => {
            holdOn(e.currentTarget, e.pointerId)
            open()
          }}
          onPointerUp={letGo}
          onPointerCancel={letGo}
          onLostPointerCapture={letGo}
          onContextMenu={(e) => e.preventDefault()}
          onKeyDown={(e) => {
            if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) open()
          }}
          onKeyUp={letGo}
          onBlur={letGo}
        >
          <svg viewBox="0 0 60 60" aria-hidden="true">
            <path d="M30 6Q48 28 48 40A18 18 0 0 1 12 40Q12 28 30 6Z" fill="#fff" />
            <path d="M20 40Q20 50 30 51" fill="none" stroke="var(--juice)" strokeWidth={4.5} strokeLinecap="round" />
          </svg>
          {pointed && coaching && !pouring && <Hand className="juice-hand" />}
        </button>
      }
    >
      <div className="juice-row">
        {task.by === 'glass' && (
          <span className="juice-glass is-model">
            <Vessel shape="glass" layers={[{ juice: task.juice, fill: task.target }]} straw={won} />
          </span>
        )}
        <span className={`juice-glass under-tap ${won ? 'is-right' : ''}`}>
          <span className="juice-spout" aria-hidden="true">
            {pouring && <i style={{ background: PAINT[task.juice][0], height: `${83 - fill * 64}%` }} />}
            <b />
          </span>
          <Vessel
            shape="glass"
            live={pouring}
            layers={[{ juice: task.juice, fill }]}
            line={task.by === 'line' || won ? task.target : undefined}
            straw={won}
          />
        </span>
      </div>
    </Bar>
  )
}
