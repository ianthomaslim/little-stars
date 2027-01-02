/** What does the bird see from above, the frog from the front, the mouse from the side? Then it is turned, to look. */
import { useState } from 'react'
import { yes } from '../../games/phrases'
import { highest, type From, type Look } from '../../games/castle'
import type { EmojiId } from '../../data/emoji'
import { useLater } from '../../lib/hooks'
import { sfx } from '../../lib/sfx'
import { useJob, type JobProps } from '../../lib/task'
import { useChoice } from '../juice/useChoice'
import { Blocks, SightArt } from './Blocks'
import { CORNER, VIEWS } from './view'
import { Cards, Watcher, Yard } from './Yard'

const WHO: Record<From, EmojiId> = { top: 'bird', front: 'frog', side: 'mouse' }
const NOISE: Record<From, () => unknown> = { top: sfx.tweet, front: sfx.ribbit, side: () => sfx.squeak(1) }

export function LookJob({ task, ...round }: JobProps & { task: Look }) {
  const { plan, from, choices, right } = task
  const choice = useChoice()
  const later = useLater()
  const [turned, setTurned] = useState(false)
  const turn = () => {
    setTurned(true)
    sfx.whoosh()
  }
  const { now, mood, coaching, settle, enjoy, slip, bar } = useJob({ ...task, asked: choice.wake }, round, (say) => {
    void say(task.show, true)
    choice.clear()
    turn()
    later(choice.point, 2000)
  })
  const tap = (i: number) =>
    choice.answer(
      i,
      right,
      now.current,
      () => {
        settle()
        if (!turned) turn()
        later(NOISE[from], 900)
        later(() => enjoy(`${yes(Math.random)} ${task.done}`, 2600), turned ? 300 : 1400)
      },
      () => void slip(task.why),
    )
  return (
    <Yard
      bar={bar}
      text={task.text}
      look={`is-look is-from-${from}`}
      parts={round.index + (mood === 'happy' ? 1 : 0)}
      happy={mood === 'happy'}
      tray={
        <Cards
          look="is-sights"
          cards={choices}
          labelOf={(_, i) => `Picture ${i + 1}`}
          render={(sight) => <SightArt sight={sight} from={from} />}
          asleep={choice.asleep}
          right={choice.won ? right : null}
          wrong={choice.wrong}
          pointed={choice.pointed && coaching ? right : null}
          onPick={tap}
        />
      }
    >
      <div className="castle-site">
        <div className="castle-place">
          <Blocks plan={plan} high={Math.max(2, highest(plan))} look={turned ? VIEWS[from] : CORNER}>
            <Watcher who={WHO[from]} className={`is-${from} ${turned ? 'is-gone' : ''}`} />
          </Blocks>
        </div>
      </div>
    </Yard>
  )
}
