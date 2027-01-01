/** A recipe: so many cups of this and so many of that. Then it is stirred, and has a colour of its own. */
import { useRef, useState } from 'react'
import { emojiUrl, type EmojiId } from '../../data/emoji'
import { yes } from '../../games/phrases'
import type { Juice, Mix } from '../../games/juice'
import { useLater } from '../../lib/hooks'
import { sfx, unlockAudio } from '../../lib/sfx'
import { useNap } from '../../lib/talk'
import { useJob, type JobProps } from '../../lib/task'
import { Hand } from '../Hand'
import { Bar, Choices } from './Bar'
import { NAP_MS } from './jobs'
import { useChoice } from './useChoice'
import { Vessel } from './Vessel'

const FRUIT: Record<Juice, EmojiId> = {
  ...{ mango: 'mango', strawberry: 'strawberry', blueberry: 'blueberries' },
  ...{ kiwi: 'kiwi', orange: 'orange', grape: 'grapes' },
} as Record<Juice, EmojiId>
/** As many cups as the jug could take. */
const SIZE = 8

export function MixJob({ task, ...round }: JobProps & { task: Mix }) {
  const later = useLater()
  const pouring = useNap()
  const choice = useChoice()
  const [first, second] = task.recipe
  const sum = first.cups + second.cups
  /** Which juice was poured in, one cup after the other: 0 and 1. */
  const [cups, setCups] = useState<number[]>([])
  const [scene, setScene] = useState<'pour' | 'mixed' | 'ask'>('pour')
  const now2 = useRef<number[]>([])
  const left = (which: number) => task.recipe[which].cups - now2.current.filter((one) => one === which).length
  const { now, coaching, say, wait, rest, enjoy, slip, goOn, bar } = useJob(
    { ...task, asked: pouring.wake },
    round,
    (speak) => {
      choice.clear()
      pouring.wake()
      if (now2.current.length < sum) {
        void speak(task.show, true)
        later(choice.point, 900)
        return
      }
      void speak(task.done, true)
      later(choice.point, 900)
    },
  )

  const pour = (which: number) => {
    unlockAudio()
    const s = now.current
    if (s.busy || pouring.dozing() || now2.current.length >= sum) return
    if (left(which) === 0) {
      if (s.coaching) return void sfx.tap()
      pouring.sleep(NAP_MS)
      void slip(`${task.enough[which]} ${task.hint}`)
      return
    }
    rest()
    now2.current = [...now2.current, which]
    setCups(now2.current)
    sfx.plop()
    if (now2.current.length < sum) {
      if (!s.coaching) wait()
      return
    }
    later(() => {
      setScene('mixed')
      sfx.awaken()
      void say(task.colour, true).then(() => {
        goOn(task.ask)
        setScene('ask')
        void say(task.ask, true).then(() => {
          choice.wake()
          if (now.current.coaching) choice.point()
          else wait()
        })
      })
    }, 900)
  }
  const pick = (n: number) =>
    choice.answer(
      n,
      sum,
      now.current,
      () => enjoy(`${yes(Math.random)} ${task.done}`, 2600),
      () => void slip(`${task.hint} ${task.ask}`),
    )
  const { won, wrong, pointed } = choice
  const wanted = task.recipe.findIndex(({ cups: n }, i) => n > cups.filter((one) => one === i).length)

  return (
    <Bar
      bar={bar}
      text={scene === 'ask' ? task.ask : task.text}
      guests={task.guests}
      glad={won}
      look="is-jug is-mix"
      tray={
        scene === 'ask' ? (
          <Choices
            asleep={choice.asleep}
            choices={task.choices}
            right={won ? sum : null}
            wrong={wrong}
            pointed={pointed && coaching ? sum : null}
            onPick={pick}
          />
        ) : (
          <div className={`juice-choices ${pouring.asleep ? 'is-asleep' : ''}`}>
            {task.recipe.map(({ juice }, i) => (
              <button key={juice} className="juice-choice is-juice" aria-label={juice} onClick={() => pour(i)}>
                <img src={emojiUrl(FRUIT[juice])} alt="" draggable={false} />
                <Vessel shape="cup" layers={[{ juice, fill: 0.9 }]} />
                {pointed && coaching && i === wanted && <Hand className="juice-hand" />}
              </button>
            ))}
          </div>
        )
      }
    >
      <div className="juice-recipe" aria-hidden="true">
        {task.recipe.map(({ juice, cups: n }) => (
          <span key={juice}>
            <b>{n}</b>
            <Vessel shape="cup" layers={[{ juice, fill: 0.9 }]} />
            <img src={emojiUrl(FRUIT[juice])} alt="" draggable={false} />
          </span>
        ))}
      </div>
      <div className="juice-row">
        <span className={`juice-glass ${scene !== 'pour' ? 'is-stirred' : ''} ${won ? 'is-right' : ''}`}>
          <Vessel
            shape="jug"
            layers={
              scene === 'pour'
                ? cups.length > 0
                  ? cups.map((which) => ({ juice: task.recipe[which].juice, fill: 1 / SIZE }))
                  : [{ juice: first.juice, fill: 0 }]
                : [{ juice: task.into, fill: sum / SIZE }]
            }
            marks={{ count: SIZE, numbers: won }}
            straw={won}
          />
        </span>
      </div>
    </Bar>
  )
}
