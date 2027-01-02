/** Everybody is on the set already, and she hands out what they need: her balloon is red, and his is blue. */
import { useState } from 'react'
import { ACTION, having, LISTEN, WHO_GETS, type Give, type Shot as ShotOf } from '../../games/film'
import { yes } from '../../games/phrases'
import { useLater } from '../../lib/hooks'
import { sfx, unlockAudio } from '../../lib/sfx'
import { useJob, type JobProps } from '../../lib/task'
import { Hand } from '../Hand'
import { useChoice } from '../juice/useChoice'
import { Shot } from './Shot'
import { Studio, Take } from './Studio'
import { ThingArt } from './Things'

type Props = JobProps & { task: Give; film: readonly (ShotOf | null)[] }
export function GiveJob({ task, film, ...round }: Props) {
  const choice = useChoice()
  const later = useLater()
  const [given, setGiven] = useState(0)
  const [taking, setTaking] = useState(false)
  const { scene, things, shot } = task
  const next = given < things.length ? things[given] : null
  const { now, coaching, say, settle, enjoy, slip, goOn, wait, bar } = useJob(
    { ...task, asked: choice.wake },
    round,
    (tell) => {
      if (!next) return
      void tell(next.clue, true)
      choice.clear()
      later(choice.point, 900)
    },
  )
  const tap = (i: number) => {
    unlockAudio()
    if (!next || now.current.busy || choice.asleep) return void sfx.tap()
    if (i !== next.to) {
      if (now.current.coaching) return void sfx.tap()
      // Everything is as it was: only she hears once more what it says in the script.
      return void slip(`${LISTEN} ${next.clue}`)
    }
    sfx.pop()
    setGiven(given + 1)
    if (given + 1 < things.length) {
      goOn(`${things[given + 1].clue} ${WHO_GETS}`, true)
      wait()
      void say(`${yes(Math.random)} ${WHO_GETS}`, true)
      return
    }
    settle()
    later(() => {
      setTaking(true)
      sfx.slate()
      enjoy(`${ACTION} ${shot.line}`, 3000)
    }, 700)
  }
  const now_ = {
    ...scene,
    actors: scene.actors.map((one, i) => {
      const mine = things.findIndex(({ to }) => to === i)
      return mine >= 0 && mine < given ? having(one, things[mine].thing) : one
    }),
  }
  return (
    <Studio
      bar={bar}
      text={task.text}
      film={film}
      index={round.index}
      look="is-give"
      tray={
        !taking && (
          <div className="film-box" aria-hidden="true">
            {things.map(
              ({ thing }, i) =>
                i >= given && (
                  <span key={i} className={i === given ? 'is-next' : ''}>
                    <ThingArt thing={thing} />
                  </span>
                ),
            )}
          </div>
        )
      }
    >
      <div className={`film-wide ${choice.asleep ? 'is-asleep' : ''}`}>
        <Shot
          scene={now_}
          onPick={tap}
          names={(i) => `${scene.actors[i].who} ${i + 1}`}
          over={(i) => coaching && choice.pointed && next?.to === i && <Hand className="film-hand" />}
        />
      </div>
      {taking && <Take shot={shot} scene={round.index + 1} />}
    </Studio>
  )
}
