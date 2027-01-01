/**
 * The end of a round: everybody who was there comes running for a big hug, and the last one lands on top. And somebody
 * has a camera: it becomes a photo.
 */
import { useRef, useState } from 'react'
import { TopBar } from '../components/TopBar'
import { emojiUrl } from '../data/emoji'
import { DONE, HUG } from '../games/friends'
import { useLater, useMount } from '../lib/hooks'
import { sfx } from '../lib/sfx'
import { useSay } from '../lib/talk'
import type { Friend } from './heads'
import { Room } from './Scene'
import { change, stageOf } from './script'
import { Stage } from './Stage'

/** Where they stand, from the middle outwards, so that it is a good heap with few of them, too. */
const PLACES = [
  [40, 90],
  [60, 90],
  [25, 94],
  [75, 94],
  [50, 97],
  [12, 97],
  [88, 97],
] as const
const ALL_HERE_MS = 1900
const ON_TOP_MS = 900
/** How long there is to look at them. */
const HUG_MS = 3400
const PHOTO_MS = 1900

type Props = {
  guests: readonly Friend[]
  marks: (boolean | null)[]
  onHome: () => void
  onDone: () => void
}

export function Hug({ guests, marks, onHome, onDone }: Props) {
  const top = guests.includes('frog') ? 'frog' : guests[guests.length - 1]
  const others = guests.filter((who) => who !== top)
  const { say, caption, talking } = useSay()
  const later = useLater()
  const [stage, setStage] = useState(() => ({
    actors: stageOf(
      [...others.map((who, i) => `${who} ${i % 2 ? 126 : -26} ${PLACES[i][1]} 54`), `${top} 50 -6 48`].join(),
    ),
    beat: 0,
  }))
  const [glad, setGlad] = useState(false)
  const [taken, setTaken] = useState(false)
  const begun = useRef(0)

  const next = (line: string) => setStage(({ actors, beat }) => ({ actors: change(actors, line), beat: beat + 1 }))

  useMount(() => {
    const mine = ++begun.current
    const soon = (fn: () => void, ms: number) => later(() => begun.current === mine && fn(), ms)
    const told = say(HUG, true)
    soon(() => {
      sfx.patter()
      next(others.map((who, i) => `${PLACES[i][0] > 50 ? '<' : '>'}${who}:hug/glad ${PLACES[i][0]}`).join())
    }, 200)
    soon(() => {
      sfx.whee(0.7)
      next(`${top}:sit/glad 50 58 48 fall`)
    }, ALL_HERE_MS)
    const shown = new Promise<void>((resolve) =>
      soon(() => {
        sfx.win()
        setGlad(true)
        next(others.map((who) => `${who} hop`).join())
        void Promise.all([told.then(() => say(DONE, true)), new Promise<void>((rest) => soon(rest, HUG_MS))]).then(() =>
          soon(() => {
            sfx.shutter()
            setTaken(true)
            soon(resolve, PHOTO_MS)
          }, 0),
        )
      }, ALL_HERE_MS + ON_TOP_MS),
    )
    void shown.then(() => begun.current === mine && onDone())
  })

  return (
    <div className="screen friends">
      <TopBar
        prompt={glad ? DONE : HUG}
        marks={marks}
        current={-1}
        onHome={onHome}
        caption={caption}
        talking={talking}
        onReplay={() => sfx.tap()}
        onShowMe={() => sfx.tap()}
      />
      <Room look="friends-hugs">
        <section className={`friends-show ${taken ? 'friends-photo' : ''}`}>
          <Stage place="meadow" actors={stage.actors} beat={stage.beat} />
          {glad && (
            <span className="friends-hearts friends-many" aria-hidden="true">
              {Array.from({ length: 12 }, (_, i) => (
                <img key={i} src={emojiUrl('heart')} alt="" draggable={false} />
              ))}
            </span>
          )}
          {taken && <i className="friends-flash" />}
        </section>
      </Room>
    </div>
  )
}
