/** Something is missing at the camp. She tries a material, and sees what comes of it. */
import { useRef, useState } from 'react'
import { STUFF_NAMES, type Stuff } from '../../data/camp'
import { yes } from '../../games/phrases'
import type { Trial } from '../../games/camp'
import { useLater } from '../../lib/hooks'
import { sfx } from '../../lib/sfx'
import { useJob, type JobProps } from '../../lib/task'
import { useChoice } from '../juice/useChoice'
import { Camp, Cards } from './Camp'
import { SwatchArt } from './Stages'
import { TrialArt } from './TrialArt'

/** So long does she look at what happens before anybody says a word. */
const TRY_MS = 900

const SOUNDS: Record<Trial['trial'], { good: () => unknown; bad: () => unknown }> = {
  roof: { good: sfx.rain, bad: sfx.drop },
  window: { good: sfx.chuckle.bind(null, 2), bad: sfx.knock },
  bridge: { good: sfx.trot, bad: sfx.splash },
  pot: { good: sfx.bubbles, bad: sfx.puff },
  blanket: { good: sfx.snore, bad: sfx.chatter },
}

export function TrialJob({ task, ...round }: JobProps & { task: Trial }) {
  const { stuff, right, trial } = task
  const later = useLater()
  const choice = useChoice()
  const [tried, setTried] = useState<Stuff | null>(null)
  const trying = useRef(false)
  const { now, coaching, settle, enjoy, slip, rest, bar } = useJob({ ...task, asked: choice.wake }, round, (say) => {
    choice.clear()
    setTried(null)
    void say(task.show, true)
    later(choice.point, 700)
  })
  const pick = (n: number) => {
    if (trying.current) return
    choice.answer(
      n,
      stuff.indexOf(right),
      now.current,
      () => {
        settle()
        setTried(right)
        sfx.plop()
        later(() => SOUNDS[trial].good(), 400)
        later(() => enjoy(`${yes(Math.random)} ${task.done}`, 3200), TRY_MS + 500)
      },
      () => {
        trying.current = true
        rest()
        setTried(stuff[n])
        sfx.plop()
        later(() => {
          trying.current = false
          void slip(task.no[stuff[n]]!, SOUNDS[trial].bad)
        }, TRY_MS)
      },
    )
  }
  return (
    <Camp
      bar={bar}
      text={task.text}
      look="is-trial"
      weather={trial === 'roof' ? 'rain' : trial === 'blanket' ? 'night' : 'fine'}
      tray={
        <Cards
          cards={stuff.map((one) => ({ art: <SwatchArt stuff={one} />, label: STUFF_NAMES[one], named: true }))}
          asleep={choice.asleep}
          right={choice.won ? stuff.indexOf(right) : null}
          wrong={choice.wrong}
          pointed={choice.pointed && coaching ? stuff.indexOf(right) : null}
          onPick={pick}
        />
      }
    >
      <TrialArt trial={trial} stuff={tried} good={tried === right} />
    </Camp>
  )
}
