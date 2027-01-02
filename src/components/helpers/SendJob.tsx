/** Two at once: who goes to which house? She taps somebody, and then the house. */
import { useState } from 'react'
import { HELPERS } from '../../data/helpers'
import { AGAIN, AND_THEN, type Send } from '../../games/helpers'
import { yes } from '../../games/phrases'
import { useLater } from '../../lib/hooks'
import { sfx, unlockAudio } from '../../lib/sfx'
import { useNap } from '../../lib/talk'
import { useJob, type JobProps } from '../../lib/task'
import { Hand } from '../Hand'
import { HouseArt } from './Buildings'
import { Cards } from './Cards'
import { driveMs, driveNoise } from './noises'
import { Car, Town } from './Street'
import { before, spotOf } from './where'

const NAP_MS = 1400

export function SendJob({ task, ...round }: JobProps & { task: Send }) {
  const { helpers, houses, goes } = task
  const later = useLater()
  const nap = useNap()
  /** Who is picked, by place in the tray. */
  const [picked, setPicked] = useState<number | null>(null)
  const [there, setThere] = useState<readonly number[]>([])
  const [moved, setMoved] = useState<readonly number[]>([])
  const [wrong, setWrong] = useState<{ card?: number; house?: number } | null>(null)
  const [done, setDone] = useState(false)
  const { now, coaching, say, settle, enjoy, slip, bar } = useJob({ ...task, asked: nap.wake }, round, (say) => {
    void say(task.show, true)
    setPicked(null)
    setWrong(null)
    nap.wake()
  })
  const open = goes.map((_, i) => i).filter((i) => !there.includes(i))
  const wanted = open[0] as number | undefined
  const free = () => !now.current.busy && !nap.dozing()

  const no = (what: { card?: number; house?: number }) => {
    setWrong(what)
    later(() => setWrong(null), 700)
    nap.sleep(NAP_MS)
    void slip(`${AGAIN} ${task.say}`)
  }

  const pickHelper = (card: number) => {
    unlockAudio()
    const going = goes.findIndex(({ helper }) => helper === helpers[card])
    if (!free() || there.includes(going)) return void sfx.tap()
    if (now.current.coaching && going !== wanted) return void sfx.tap()
    if (going < 0) return no({ card })
    sfx.pop()
    setPicked(card)
  }

  const sendTo = (house: number) => {
    unlockAudio()
    if (!free() || picked === null) return void sfx.tap()
    const going = goes.findIndex(({ helper }) => helper === helpers[picked])
    if (goes[going].house !== house) {
      if (now.current.coaching) return void sfx.tap()
      setPicked(null)
      return no({ house })
    }
    const all = [...there, going]
    setThere(all)
    setPicked(null)
    driveNoise(goes[going].helper, later)
    later(() => setMoved((was) => [...was, going]), 40)
    if (all.length < goes.length) {
      later(() => void (now.current.busy || say(AND_THEN, true)), driveMs())
      return
    }
    settle()
    setDone(true)
    later(() => enjoy(`${yes(Math.random)} ${task.done}`, 2800), driveMs() + 300)
  }

  const pointCard = coaching && !done && picked === null && wanted !== undefined
  const pointHouse = coaching && !done && picked !== null && wanted !== undefined
  return (
    <Town
      bar={bar}
      text={task.text}
      look="is-go is-send is-block"
      tray={
        <Cards
          look="is-small"
          cards={helpers.map((id) => ({ pics: [`:${id}`], word: HELPERS[id].word, label: HELPERS[id].name }))}
          asleep={nap.asleep}
          lit={picked}
          wrong={wrong?.card}
          used={helpers.flatMap((id, i) => (there.some((one) => goes[one].helper === id) ? [i] : []))}
          pointed={pointCard ? helpers.indexOf(goes[wanted].helper) : null}
          onPick={pickHelper}
        />
      }
    >
      <div className={`helper-row ${picked === null ? 'is-waiting' : ''}`}>
        {houses.map((house, i) => (
          <button
            key={i}
            className={`helper-house ${there.some((one) => goes[one].house === i) ? 'is-right' : ''} ${wrong?.house === i ? 'is-wrong' : ''}`}
            onClick={() => sendTo(i)}
            aria-label={`${house.color} house`}
          >
            <HouseArt house={house} />
            {pointHouse && goes[wanted].house === i && <Hand className="helper-hand" />}
          </button>
        ))}
      </div>
      {goes.map(
        ({ helper, house }, i) =>
          there.includes(i) && (
            <Car key={i} who={helper} spot={moved.includes(i) ? spotOf(house) : before(spotOf(house))} />
          ),
      )}
    </Town>
  )
}
