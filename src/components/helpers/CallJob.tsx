/** Somebody rings and tells what is wrong: who can help? Or a riddle: who am I? */
import { useState } from 'react'
import { HELPERS, HOUSE_COLORS, type HelperId } from '../../data/helpers'
import { yes } from '../../games/phrases'
import type { Call, House } from '../../games/helpers'
import { useMount } from '../../lib/hooks'
import { useJob, type JobProps } from '../../lib/task'
import { useChoice } from '../juice/useChoice'
import { HouseArt } from './Buildings'
import { Cards } from './Cards'
import { ring } from './noises'
import { Bubble, Car, Person, Town } from './Street'
import { useDrive } from './useDrive'

/** Where the car stops, and where the helper gets out: beside the house of who has rung, and never before the window. */
const STOP = { at: 83, narrow: 76 }
const OUT = { at: 65, narrow: 19 }
const house = (n: number, tall = false): House => ({
  color: HOUSE_COLORS[n % HOUSE_COLORS.length],
  tall,
  pet: null,
  number: null,
})

export function CallJob({ task, ...round }: JobProps & { task: Call }) {
  const choice = useChoice()
  const { spot, out, later, drive } = useDrive()
  const [going, setGoing] = useState<HelperId | null>(null)
  const { now, coaching, settle, enjoy, slip, bar } = useJob({ ...task, asked: choice.wake }, round, (say) => {
    void say(task.show, true)
    choice.clear()
    later(choice.point, 900)
  })
  const { trouble, how, choices, right } = task
  useMount(() => {
    if (trouble) ring(later)
  })
  const tap = (i: number) =>
    choice.answer(
      i,
      right,
      now.current,
      () => {
        settle()
        setGoing(task.sent)
        drive(task.sent, STOP, () => enjoy(`${yes(Math.random)} ${task.done}`, 3200))
      },
      () => void slip(task.why[i]),
    )
  const n = round.index * 2
  return (
    <Town
      bar={bar}
      text={task.text}
      look="is-call"
      tray={
        <Cards
          cards={choices.map((id) => ({
            pics: how === 'words' ? undefined : [`:${id}`],
            word: HELPERS[id].word,
            label: HELPERS[id].name,
          }))}
          asleep={choice.asleep}
          right={choice.won ? right : null}
          wrong={choice.wrong}
          pointed={choice.pointed && coaching ? right : null}
          onPick={tap}
        />
      }
    >
      <div className="helper-row">
        <span className="helper-house is-far">
          <HouseArt house={house(n + 1, true)} />
        </span>
        <span className={`helper-house is-home ${out ? 'is-glad' : ''}`}>
          <HouseArt house={house(n)} who={trouble?.who ?? 'question'} />
        </span>
        <span className="helper-house is-far">
          <HouseArt house={house(n + 3)} />
        </span>
      </div>
      <Bubble pics={trouble ? (out ? trouble.after : trouble.pics) : ['question']} good={out} />
      {going && <Car who={going} spot={spot} />}
      {going && out && <Person who={going} spot={OUT} />}
    </Town>
  )
}
