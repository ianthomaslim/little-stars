/** The ladybird wants to sit on the elbow, or on the part that drinks the water. She taps the place, and it flies there. */
import { useState, type CSSProperties } from 'react'
import { FIGURES } from '../../data/camp'
import { yes } from '../../games/phrases'
import type { Point } from '../../games/camp'
import { useLater } from '../../lib/hooks'
import { sfx, unlockAudio } from '../../lib/sfx'
import { useJob, type JobProps } from '../../lib/task'
import { Hand } from '../Hand'
import { useChoice } from '../juice/useChoice'
import { Camp, Thing } from './Camp'
import { FigureArt } from './Figures'

const FLIGHT_MS = 650

export function PointJob({ task, ...round }: JobProps & { task: Point }) {
  const { box, spots } = FIGURES[task.figure]
  const later = useLater()
  const choice = useChoice()
  const [sits, setSits] = useState<readonly [x: number, y: number] | null>(null)
  const { now, mood, coaching, settle, enjoy, slip, bar } = useJob({ ...task, asked: choice.wake }, round, (say) => {
    choice.clear()
    void say(task.show, true)
    later(choice.point, 700)
  })
  const right = task.spots.indexOf(task.right)
  const tap = (n: number, at: readonly [x: number, y: number]) =>
    choice.answer(
      n,
      right,
      now.current,
      () => {
        settle()
        setSits(at)
        sfx.flutter()
        later(() => {
          if (task.figure === 'child') sfx.giggle()
          enjoy(`${yes(Math.random)} ${task.done}`)
        }, FLIGHT_MS)
      },
      () => {
        setSits(at)
        void slip(task.no[task.spots[n]], sfx.flutter)
      },
    )
  const style = ([x, y]: readonly [number, number]) =>
    ({ '--x': `${(x / box[0]) * 100}%`, '--y': `${(y / box[1]) * 100}%` }) as CSSProperties
  return (
    <Camp bar={bar} text={task.text} look="is-point" weather={task.figure === 'fish' ? 'water' : 'fine'}>
      <div
        className={`camp-figure of-${task.figure} ${mood === 'happy' ? 'is-happy' : ''} ${choice.asleep ? 'is-asleep' : ''}`}
        style={{ '--w': box[0], '--h': box[1] } as CSSProperties}
      >
        <FigureArt figure={task.figure} box={box} />
        {task.spots.map((id, n) =>
          spots[id].at.map((at, twin) => (
            <button
              key={`${id} ${twin}`}
              className={`camp-spot ${choice.won && n === right ? 'is-right' : ''} ${choice.won && n !== right ? 'is-left' : ''} ${choice.wrong === n ? 'is-wrong' : ''}`}
              style={style(at)}
              aria-label={spots[id].name}
              aria-disabled={choice.asleep}
              onClick={() => {
                unlockAudio()
                tap(n, at)
              }}
            >
              {choice.pointed && coaching && n === right && twin === 0 && <Hand className="camp-hand" />}
            </button>
          )),
        )}
        <span className={`camp-ladybird ${sits ? 'is-there' : ''}`} style={sits ? style(sits) : undefined}>
          <Thing id="ladybug" />
        </span>
      </div>
      {task.event && (
        <span className="camp-event">
          <Thing id={task.event} />
        </span>
      )}
    </Camp>
  )
}
