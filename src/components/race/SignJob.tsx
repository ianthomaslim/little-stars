/** Which sign does this one get? In the later level it has one, and overtakes: which one then? */
import { useRef, useState } from 'react'
import { yes } from '../../games/phrases'
import { PLACES, signOf, wrongSign, type Sign } from '../../games/race'
import { sfx } from '../../lib/sfx'
import { useLater } from '../../lib/hooks'
import { useNap } from '../../lib/talk'
import { useJob, type JobProps } from '../../lib/task'
import { COUNT_MS, NAP_MS } from './jobs'
import { Choices, Lights, Scene } from './Scene'
import { straightSpot } from './spots'
import { Plate, Track, type Seat } from './Track'
import { useLaps } from './useLaps'

const PASS_MS = 900

export function SignJob({ task, ...round }: JobProps & { task: Sign }) {
  const { order, setOrder, phase, race, racing, look, flag } = useLaps(task)
  const later = useLater()
  const { asleep, dozing, sleep, wake } = useNap()
  const [counted, setCounted] = useState(-1)
  const [pointed, setPointed] = useState(false)
  const [wrong, setWrong] = useState<number | null>(null)
  const [won, setWon] = useState(false)
  const moved = useRef(false)
  const passes = task.at !== task.to
  const count = task.drivers.length

  /** It overtakes, or is overtaken, one kart at a time. Tells how long that takes. */
  const pass = (): number => {
    if (!passes || moved.current) return 0
    moved.current = true
    const way = task.to < task.at ? -1 : 1
    const steps = Math.abs(task.to - task.at)
    for (let i = 0; i < steps; i++)
      later(
        () => {
          sfx.whirr(way < 0)
          setOrder((was) => {
            const now = [...was]
            const from = now.indexOf(task.at)
            ;[now[from], now[from + way]] = [now[from + way], now[from]]
            return now
          })
        },
        250 + i * PASS_MS,
      )
    return 250 + steps * PASS_MS
  }

  const { now, coaching, enjoy, slip, settle, bar } = useJob({ ...task, before: race, asked: wake }, round, (say) => {
    void say(task.show, true)
    setWrong(null)
    wake()
    if (passes) {
      later(() => setPointed(true), pass() + 300)
      return
    }
    for (let place = 0; place <= task.at; place++) later(() => setCounted(place), 250 + place * COUNT_MS)
    later(() => setPointed(true), 250 + (task.at + 1) * COUNT_MS)
  })

  const choose = (choice: number) => {
    const s = now.current
    if (s.busy || racing() || dozing() || (s.coaching && choice !== task.to)) return void sfx.tap()
    if (choice !== task.to) {
      setWrong(choice)
      later(() => setWrong((was) => (was === choice ? null : was)), 700)
      sleep(NAP_MS)
      void slip(`${wrongSign(choice)} ${task.hint}`)
      return
    }
    setWon(true)
    setPointed(false)
    settle()
    sfx.pop()
    later(() => enjoy(`${yes(Math.random)} ${task.done}`, 2300), pass())
  }

  const seats: Seat[] = order.map((driver, place) => {
    const it = driver === task.at
    const sign = passes ? (
      <Plate look={won ? 'is-right' : ''}>{signOf(place + 1)}</Plate>
    ) : won ? (
      <Plate look="is-right">{signOf(place + 1)}</Plate>
    ) : (
      <Plate look="is-asked">?</Plate>
    )
    return {
      who: task.drivers[driver],
      spot: straightSpot(place, count),
      className: [
        it && !racing() ? 'is-about' : '',
        it && won ? 'is-glad' : '',
        counted === place && !won ? 'is-lit' : '',
        phase === 'lights' ? 'is-waiting' : '',
      ].join(' '),
      sign: racing() ? null : it ? sign : coaching && counted >= place ? <Plate>{signOf(place + 1)}</Plate> : null,
    }
  })

  return (
    <Scene
      bar={bar}
      text={task.text}
      racing={racing}
      stage={
        <Track
          seats={seats}
          look={passes ? 'is-driving' : look}
          flag={flag && !passes}
          size={count > 5 ? [24, 38] : [26, 40]}
        >
          <Lights phase={phase} />
        </Track>
      }
    >
      <Choices
        look="are-signs"
        asleep={asleep || racing()}
        choices={task.choices}
        label={(place) => <span className="race-board">{signOf(place + 1)}</span>}
        say={(place) => PLACES[place]}
        right={won ? task.to : null}
        wrong={wrong}
        pointed={pointed && coaching ? task.to : null}
        onPick={choose}
      />
    </Scene>
  )
}
