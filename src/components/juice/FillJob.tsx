/** Cup after cup into the jug until it is full. And how many were they? */
import { useRef, useState, type CSSProperties } from 'react'
import { yes } from '../../games/phrases'
import type { Fill } from '../../games/juice'
import { useLater } from '../../lib/hooks'
import { sfx, unlockAudio } from '../../lib/sfx'
import { useJob, type JobProps } from '../../lib/task'
import { Hand } from '../Hand'
import { Bar, Choices } from './Bar'
import { useChoice } from './useChoice'
import { Vessel } from './Vessel'

/** A cup cannot be emptied faster than this. */
const TIP_MS = 520

export function FillJob({ task, ...round }: JobProps & { task: Fill }) {
  const later = useLater()
  const choice = useChoice()
  const [poured, setPoured] = useState(0)
  const [asking, setAsking] = useState(false)
  const [marked, setMarked] = useState(false)
  const count = useRef({ cups: 0, tipping: false })
  const { now, coaching, say, wait, rest, enjoy, slip, goOn, bar } = useJob(task, round, (speak) => {
    choice.clear()
    if (count.current.cups < task.cups) {
      void speak(task.show, true)
      later(choice.point, 700)
      return
    }
    setMarked(true)
    void speak(`${task.hint} ${task.done}`, true)
    later(choice.point, 2400)
  })

  const pour = () => {
    unlockAudio()
    const c = count.current
    if (now.current.busy || c.tipping || c.cups >= task.cups) return
    c.tipping = true
    c.cups++
    rest()
    setPoured(c.cups)
    sfx.plop()
    void say(String(c.cups), true)
    later(() => (c.tipping = false), TIP_MS)
    if (c.cups < task.cups) {
      if (!now.current.coaching) wait()
      return
    }
    later(() => {
      sfx.chime(9)
      goOn(task.ask)
      setAsking(true)
      void say(task.ask, true).then(() => {
        choice.wake()
        if (now.current.coaching) choice.point()
        else wait()
      })
    }, 1100)
  }
  const pick = (n: number) =>
    choice.answer(
      n,
      task.cups,
      now.current,
      () => {
        setMarked(true)
        enjoy(`${yes(Math.random)} ${task.done}`, 2600)
      },
      () => {
        setMarked(true)
        void slip(`${task.hint} ${task.ask}`)
      },
    )
  const { won, wrong, pointed } = choice

  return (
    <Bar
      bar={bar}
      text={asking ? task.ask : task.text}
      guests={task.guests}
      glad={won}
      look="is-jug"
      tray={
        asking ? (
          <Choices
            asleep={choice.asleep}
            choices={task.choices}
            right={won ? task.cups : null}
            wrong={wrong}
            pointed={pointed && coaching ? task.cups : null}
            onPick={pick}
          />
        ) : (
          // The jug is always as big, so a cup of which it takes three is a big one.
          <button
            className="juice-cup"
            style={{ '--u': `calc(var(--cup) * ${Math.sqrt(5 / task.cups).toFixed(3)})` } as CSSProperties}
            aria-label="Pour a cup"
            onClick={pour}
          >
            <span key={poured} className={poured > 0 ? 'has-tipped' : ''}>
              <Vessel shape="cup" layers={[{ juice: task.juice, fill: 0.9 }]} />
            </span>
            {pointed && coaching && <Hand className="juice-hand" />}
          </button>
        )
      }
    >
      <div className="juice-row">
        <span className={`juice-glass ${won ? 'is-right' : ''}`}>
          <Vessel
            shape="jug"
            layers={[{ juice: task.juice, fill: poured / task.cups }]}
            marks={marked ? { count: task.cups, numbers: won } : undefined}
          />
        </span>
      </div>
    </Bar>
  )
}
