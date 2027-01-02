/** The cinema: the curtain opens, and her film is shown, scene after scene, with the sentences below. */
import { useState } from 'react'
import { emojiUrl } from '../../data/emoji'
import { CINEMA, THE_END, type Shot as ShotOf } from '../../games/film'
import { useAlive, useMount } from '../../lib/hooks'
import { sfx } from '../../lib/sfx'
import { getState, playerName } from '../../lib/store'
import { useSay } from '../../lib/talk'
import { Mascot } from '../Mascot'
import { TopBar } from '../TopBar'
import { Shot } from './Shot'

/** Two rows, the back one first. */
const AUDIENCE = [
  ['mouse', 'pig', 'fox', 'koala', 'dog'],
  ['bear', 'rabbit', 'cat', 'panda'],
] as const
/** Each scene is shown at least so long, and the title before them. */
const SCENE_MS = 2600
const TITLE_MS = 2200
const END_MS = 2400

type Props = {
  film: readonly ShotOf[]
  marks: (boolean | null)[]
  onHome: () => void
  onDone: () => void
}
export function Premiere({ film, marks, onHome, onDone }: Props) {
  const { say, talking, caption } = useSay()
  const alive = useAlive()
  /** -1 is the title, and the one after the last scene is the end. */
  const [at, setAt] = useState(-1)
  useMount(() => {
    const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))
    const show = async () => {
      sfx.chime(0)
      await Promise.all([say(CINEMA, true), wait(TITLE_MS)])
      for (let i = 0; i < film.length; i++) {
        if (!alive()) return
        setAt(i)
        await Promise.all([say(film[i].line, true), wait(SCENE_MS)])
      }
      if (!alive()) return
      setAt(film.length)
      sfx.win()
      await Promise.all([say(THE_END, true), wait(END_MS)])
      if (alive()) onDone()
    }
    void show()
  })
  const end = at >= film.length
  return (
    <div className="screen film is-cinema">
      <TopBar
        prompt={at < 0 ? CINEMA : end ? THE_END : film[at].line}
        marks={marks}
        onHome={onHome}
        caption={caption}
        talking={talking}
      />
      <main className="film-hall">
        <div className="film-screen">
          {at < 0 ? (
            <div className="film-title">
              <i aria-hidden="true" />
              <p>
                A film by <strong>{playerName(getState())}</strong>
              </p>
            </div>
          ) : end ? (
            <div className="film-title is-end">
              <Mascot mood="cheer" className="film-star" />
              <strong>{THE_END}</strong>
            </div>
          ) : (
            <Shot key={at} scene={film[at].scene} />
          )}
          <i className="film-curtain" aria-hidden="true" />
          <i className="film-curtain is-other" aria-hidden="true" />
        </div>
        <div className={`film-audience ${end ? 'is-glad' : ''}`} aria-hidden="true">
          {AUDIENCE.map((row, i) => (
            <p key={i}>
              {row.map((id) => (
                <img key={id} src={emojiUrl(id)} alt="" draggable={false} />
              ))}
            </p>
          ))}
        </div>
      </main>
    </div>
  )
}
