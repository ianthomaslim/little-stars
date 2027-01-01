/** Monsters that all have the same number of something. They come to the drum, stand in a row, or wait behind the curtain. */
import { useRef, useState } from 'react'
import { yes } from '../../games/phrases'
import { DRUM, type Curtain, type Hidden, type March, type Row } from '../../games/parade'
import { useLater } from '../../lib/hooks'
import { sfx, unlockAudio } from '../../lib/sfx'
import { useJob, type JobProps } from '../../lib/task'
import { useChoice } from '../juice/useChoice'
import { Hand } from '../Hand'
import { MonsterArt } from '../MonsterArt'
import { Crowd, DrumArt, Numbers, Street } from './Street'

/** One after the other, about as fast as they are counted aloud. */
const COUNT_MS = 620
/** So long does one march in. */
const MARCH_MS = 650

export function MonsterJob({ task, ...round }: JobProps & { task: March | Row | Curtain | Hidden }) {
  const { kind, looks, part, each, right } = task
  const many = looks.length
  const later = useLater()
  const choice = useChoice()
  const [there, setThere] = useState(kind === 'march' ? 0 : many)
  const [asking, setAsking] = useState(kind !== 'march')
  const [open, setOpen] = useState(kind === 'march' || kind === 'row')
  const [sums, setSums] = useState(0)
  const march = useRef({ there, coming: false })

  /** They are counted aloud, one after the other, and the sum stands over each. */
  const count = (after = 300) => {
    setSums(0)
    for (let n = 1; n <= many; n++) later(() => setSums((was) => Math.max(was, n)), after + n * COUNT_MS)
  }
  const { now, coaching, say, wait, rest, settle, enjoy, slip, goOn, bar } = useJob(
    { ...task, asked: kind === 'march' ? undefined : choice.wake },
    round,
    (speak) => {
      choice.clear()
      if (march.current.there < many) {
        void speak(DRUM, true)
        later(choice.point, 500)
        return
      }
      setOpen(true)
      void speak(task.show, true)
      count(900)
      later(choice.point, 1400 + many * COUNT_MS)
    },
  )
  const ask = kind === 'march' ? task.ask : task.say

  const beat = () => {
    unlockAudio()
    const m = march.current
    if (now.current.busy || m.coming || m.there >= many) return
    m.coming = true
    m.there++
    rest()
    setThere(m.there)
    setSums(m.there)
    sfx.tom(3, 1)
    later(() => sfx.tom(6, 0.7), 160)
    later(() => void say(String(m.there * each), true), 260)
    later(() => (m.coming = false), MARCH_MS)
    if (m.there < many) {
      if (!now.current.coaching) wait()
      return
    }
    later(() => {
      setSums(0)
      goOn(ask)
      setAsking(true)
      void say(ask, true).then(() => {
        choice.wake()
        if (now.current.coaching) choice.point()
        else wait()
      })
    }, 1500)
  }
  const pick = (n: number) =>
    choice.answer(
      n,
      right,
      now.current,
      () => {
        settle()
        // Behind the curtain are as many as she said: there they are, and they can be counted.
        setOpen(true)
        setSums(0)
        const step = Math.min(COUNT_MS, 2600 / many) * 0.55
        for (let i = 1; i <= many; i++)
          later(
            () => {
              setSums(i)
              sfx.hop(i)
            },
            350 + i * step,
          )
        later(() => enjoy(`${yes(Math.random)} ${task.done}`, 2500), 700 + many * step)
      },
      () => {
        setOpen(true)
        setSums(many)
        void slip(kind === 'march' ? `${task.hint}` : task.hint)
      },
    )
  const { won, wrong, pointed } = choice
  return (
    <Street
      bar={bar}
      text={kind === 'march' && asking ? task.ask : task.text}
      look={`is-${kind}`}
      tray={
        asking ? (
          <Numbers
            asleep={choice.asleep}
            choices={task.choices}
            right={won ? right : null}
            wrong={wrong}
            pointed={pointed && coaching ? right : null}
            onPick={pick}
          />
        ) : (
          <button className="parade-drum" onClick={beat} aria-label={DRUM}>
            <span key={there} className={there > 0 ? 'is-beaten' : ''}>
              <DrumArt />
            </span>
            {pointed && coaching && <Hand className="parade-hand" />}
          </button>
        )
      }
    >
      <Crowd
        looks={looks}
        part={part}
        each={each}
        there={there}
        sums={sums}
        asked={!won && !coaching && asking}
        dance={won}
        counting={asking && !won}
      />
      {(kind === 'curtain' || kind === 'hidden') && (
        <div className={`parade-curtain ${open ? 'is-open' : ''}`} aria-hidden="true">
          <i />
          <i />
          {kind === 'curtain' ? (
            <b className="parade-sign">{won ? `${task.sign} = ${right}` : task.sign}</b>
          ) : (
            <span className="parade-sign is-clue">
              <MonsterArt look={looks[0]} has={{ [part]: each }} />
              <b>
                {task.total}
                <small>{part}</small>
              </b>
            </span>
          )}
        </div>
      )}
    </Street>
  )
}
