/** Where does it come from, and where does it grow? One of three is right. */
import { useState } from 'react'
import {
  fromUrl,
  growsUrl,
  PLACE_NAMES,
  SOURCES,
  sourceUrl,
  type FromId,
  type GrowPlace,
  type GrowsId,
  type SourceId,
} from '../../data/lunch'
import type { MatchTask } from '../../games/lunch'
import { yes } from '../../games/phrases'
import { sfx, unlockAudio } from '../../lib/sfx'
import { useJob, type JobProps } from '../../lib/task'
import { Hand } from '../Hand'
import { TopBar } from '../TopBar'
import { Picture, PlaceArt } from './FoodArt'
import { Kitchen } from './Kitchen'
import { KIDS } from './kids'

type Props = JobProps & { task: MatchTask }

export function MatchJob({ task, ...round }: Props) {
  const { kind, what, choices, right, why } = task
  const [picked, setPicked] = useState<number | null>(null)
  const [wrong, setWrong] = useState<number | null>(null)
  const { now, mood, coaching, settle, enjoy, slip, later, bar } = useJob(
    { ...task, say: task.text },
    round,
    (say) => void say(task.show, true),
  )
  const take = (i: number) => {
    if (now.current.busy) return
    if (i !== right) {
      if (now.current.coaching) return void sfx.tap()
      setWrong(i)
      later(() => setWrong((was) => (was === i ? null : was)), 700)
      return void slip(why[i])
    }
    settle()
    setPicked(i)
    sfx.grow(3)
    later(() => enjoy(`${yes(Math.random)} ${task.done}`), 650)
  }
  const grows = kind === 'grows'
  return (
    <div className={`screen lunch of-${kind}`}>
      <TopBar prompt={task.text} {...bar} />
      <main className="lunch-main">
        <Kitchen kid={KIDS[round.index % KIDS.length]} pose={mood === 'happy' ? 'cheer' : 'stand'}>
          <div className={`lunch-what ${mood === 'happy' ? 'is-happy' : ''}`}>
            <Picture url={grows ? growsUrl(what as GrowsId) : fromUrl(what as FromId)} />
          </div>
        </Kitchen>
        <div className="lunch-table is-three">
          {choices.map((id, i) => (
            <button
              key={id}
              className={`lunch-card ${wrong === i ? 'is-wrong' : ''} ${picked === i ? 'is-right' : ''}`}
              aria-label={grows ? PLACE_NAMES[id as GrowPlace] : SOURCES[id as SourceId].name}
              onClick={() => {
                unlockAudio()
                take(i)
              }}
            >
              {grows ? (
                <PlaceArt place={id as GrowPlace} shows={picked === i ? (what as GrowsId) : undefined} />
              ) : (
                <Picture url={sourceUrl(id as SourceId)} />
              )}
              {coaching && i === right && <Hand className="lunch-points" />}
            </button>
          ))}
        </div>
      </main>
    </div>
  )
}
