/** Three pictures: what comes first, what comes then, and what comes last? */
import { useState } from 'react'
import { picUrl } from '../../data/helpers'
import { LATER, NEXT, type Order } from '../../games/helpers'
import { yes } from '../../games/phrases'
import { useLater } from '../../lib/hooks'
import { sfx } from '../../lib/sfx'
import { useNap } from '../../lib/talk'
import { useJob, type JobProps } from '../../lib/task'
import { Cards } from './Cards'
import { Town } from './Street'

const NAP_MS = 1300

export function OrderJob({ task, ...round }: JobProps & { task: Order }) {
  const { story, cards } = task
  const later = useLater()
  const nap = useNap()
  /** So many lie in their place. */
  const [laid, setLaid] = useState(0)
  const [wrong, setWrong] = useState<number | null>(null)
  const { now, coaching, say, settle, enjoy, slip, goOn, wait, bar } = useJob(
    { ...task, asked: nap.wake },
    round,
    (tell) => {
      void tell(story.parts[laid], true)
      setWrong(null)
      nap.wake()
    },
  )
  const tap = (card: number) => {
    const part = cards[card]
    if (now.current.busy || nap.dozing() || part < laid || (now.current.coaching && part !== laid))
      return void sfx.tap()
    if (part !== laid) {
      setWrong(card)
      later(() => setWrong(null), 700)
      nap.sleep(NAP_MS)
      void slip(`${LATER} ${laid === 0 ? task.say : NEXT}`)
      return
    }
    sfx.plop()
    const next = laid + 1
    setLaid(next)
    if (next === 3) {
      settle()
      void say(story.parts[2], true).then(() => enjoy(`${yes(Math.random)} ${task.done}`, 2200))
      return
    }
    goOn(NEXT)
    wait()
    void say(`${story.parts[laid]} ${NEXT}`, true)
  }
  return (
    <Town
      bar={bar}
      text={laid === 0 ? task.text : NEXT}
      look="is-order"
      tray={
        <Cards
          cards={cards.map((part) => ({ pics: [story.pics[part]], label: story.parts[part] }))}
          asleep={nap.asleep}
          wrong={wrong}
          used={cards.flatMap((part, i) => (part < laid ? [i] : []))}
          pointed={coaching && laid < 3 ? cards.indexOf(laid) : null}
          onPick={tap}
        />
      }
    >
      <ol className="helper-steps">
        {story.pics.map((pic, i) => (
          <li key={i} className={i < laid ? 'is-laid' : i === laid ? 'is-next' : ''}>
            {i < laid ? <img src={picUrl(pic)} alt="" draggable={false} /> : <b>{i + 1}</b>}
          </li>
        ))}
      </ol>
    </Town>
  )
}
