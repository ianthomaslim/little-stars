/** Which building is it? Where somebody works, or the house that was told. A tap on it, and off goes the car. */
import { useState } from 'react'
import { PLACES } from '../../data/helpers'
import type { Drive, House, Work } from '../../games/helpers'
import { yes } from '../../games/phrases'
import { unlockAudio } from '../../lib/sfx'
import { useJob, type JobProps } from '../../lib/task'
import { Hand } from '../Hand'
import { useChoice } from '../juice/useChoice'
import { BigTree, HouseArt, PlaceArt } from './Buildings'
import { Car, Person, Town, Waiting } from './Street'
import { useDrive } from './useDrive'
import { spotOf } from './where'

const nameOf = ({ color, tall, pet, number }: House): string =>
  `${tall ? 'tall ' : ''}${color} house${pet ? ` with a ${pet}` : ''}${number === null ? '' : `, number ${number}`}`

export function GoJob({ task, ...round }: JobProps & { task: Work | Drive }) {
  const choice = useChoice()
  const tree = task.kind === 'drive' ? task.tree : null
  const { spot, out, later, drive } = useDrive()
  const [going, setGoing] = useState(false)
  const { now, coaching, settle, enjoy, slip, bar } = useJob({ ...task, asked: choice.wake }, round, (say) => {
    void say(task.show, true)
    choice.clear()
    later(choice.point, 1500)
  })
  const { right, sent } = task
  const there = spotOf(right, tree)
  const tap = (i: number) => {
    unlockAudio()
    choice.answer(
      i,
      right,
      now.current,
      () => {
        settle()
        setGoing(true)
        drive(sent, there, () => enjoy(`${yes(Math.random)} ${task.done}`, 2800))
      },
      () => void slip(task.kind === 'work' ? task.why[i] : task.why),
    )
  }
  // What stands between what can only be seen in one row.
  const inLine = task.kind === 'drive' && task.clue === 'between'
  const shown =
    task.kind === 'work'
      ? task.places.map((id) => ({ name: PLACES[id].name, art: <PlaceArt id={id} /> }))
      : task.houses.map((house) => ({
          name: nameOf(house),
          art: <HouseArt house={house} floors={inLine ? 3 : undefined} />,
        }))
  return (
    <Town
      bar={bar}
      text={task.text}
      look={`is-go ${inLine ? 'is-line' : 'is-block'}`}
      tray={<Waiting who={sent} gone={going} />}
    >
      <div className={`helper-row ${choice.asleep ? 'is-asleep' : ''} ${tree ? `has-tree-${tree}` : ''}`}>
        {shown.map(({ name, art }, i) => (
          <button
            key={i}
            className={`helper-house ${choice.won ? (i === right ? 'is-right' : 'is-left') : ''} ${choice.wrong === i ? 'is-wrong' : ''}`}
            onClick={() => tap(i)}
            aria-label={name}
            aria-disabled={choice.asleep}
          >
            {art}
            {choice.pointed && coaching && i === right && <Hand className="helper-hand" />}
          </button>
        ))}
        {tree && (
          <span className={`helper-tree is-${tree}`}>
            <BigTree />
          </span>
        )}
      </div>
      {going && <Car who={sent} spot={spot} />}
      {out && <Person who={sent} spot={there} />}
    </Town>
  )
}
