/**
 * Round the World: she turns the globe, taps a flag, and the plane takes her there. Somebody says hello in their own
 * language, and there is something famous, an animal and something to eat; a photo of it goes into the album.
 *
 * Nothing has to be found and nothing has to be full. Whoever wants an idea where to go can have one.
 */
import { useEffect, useRef, useState } from 'react'
import { Hand } from '../components/Hand'
import { TopBar } from '../components/TopBar'
import { emojiUrl } from '../data/emoji'
import { calm, useLater, useMount } from '../lib/hooks'
import { sfx, unlockAudio } from '../lib/sfx'
import { markGuided, needsGuide } from '../lib/store'
import { useSay } from '../lib/talk'
import { AlbumArt, CameraArt, GlobeIcon } from './GlobeBits'
import { GlobeBall } from './GlobeBall'
import { GlobeScene, Photo, type Thing } from './GlobeScene'
import { albumOf, nextWish, PLACES, type PlaceId } from './globe'
import { GLOBE_SAYS, GLOBE_TALK, offTo } from './globewords'
import { keepToy, loadToy } from './keep'
import type { ToyProps } from './types'
import '../styles/globe.css'

type Stage = 'globe' | 'place' | 'album'
/** So long the photo hangs in the air before it goes into the album. */
const PHOTO_MS = 2200

/** The bell of the big tower: the four notes before the hour, and then the hour. */
const bigBen = (later: (fn: () => void, ms: number) => void) => {
  for (const [i, step] of [2, 1, 0, -3].entries()) later(() => sfx.bell(step), i * 480)
  for (const ms of [2300, 3300]) later(() => sfx.bell(-7), ms)
}

export function GlobeToy({ onBack }: ToyProps) {
  const [stage, setStage] = useState<Stage>('globe')
  const [here, setHere] = useState<PlaceId>('indonesia')
  const [to, setTo] = useState<PlaceId | null>(null)
  const [{ photos }, setAlbum] = useState(() => albumOf(loadToy('globe')))
  const [wish, setWish] = useState<PlaceId | null>(null)
  const [on, setOn] = useState<{ thing: Thing; turn: number } | null>(null)
  const [shot, setShot] = useState(0)
  const [open, setOpen] = useState<PlaceId | null>(null)
  const [guide, setGuide] = useState(() => needsGuide('globe'))
  const { say, talking, caption } = useSay()
  const later = useLater()
  const now = useRef({ stage, turn: 0, last: null as PlaceId | null })
  useEffect(() => {
    now.current.stage = stage
  })
  useMount(() => void say(GLOBE_SAYS.how))

  const guided = () => {
    if (!guide) return
    markGuided('globe')
    setGuide(false)
  }
  const fly = (id: PlaceId) => {
    unlockAudio()
    if (to) return
    guided()
    // The flag of where she is: she looks around there once more.
    if (id === here && stage === 'globe') return arrive(id)
    sfx.whoosh()
    later(() => sfx.zoom(), 350)
    setTo(id)
    void say(offTo(id), true)
  }
  const arrive = (id: PlaceId) => {
    const wished = wish === id
    setHere(id)
    setTo(null)
    setWish(null)
    setOn(null)
    setStage('place')
    sfx.boing()
    void say(`${wished ? `${GLOBE_SAYS.here} ` : ''}${GLOBE_TALK[id].hello}`, true)
  }
  const leave = (words: string = GLOBE_SAYS.back) => {
    unlockAudio()
    sfx.tap()
    setOn(null)
    setOpen(null)
    setShot(0)
    setStage('globe')
    void say(words)
  }
  const tap = (thing: Thing) => {
    unlockAudio()
    const turn = ++now.current.turn
    setOn({ thing, turn })
    if (thing === 'food') sfx.munch()
    else if (thing === 'animal') sfx.hop(2)
    else if (thing === 'hello') sfx.pop()
    else if (here === 'britain') bigBen(later)
    else if (here === 'france') {
      for (const [i, step] of [4, 7, 9, 7, 11].entries()) later(() => sfx.tinkle(step), i * 260)
    } else if (here === 'australia') {
      for (const [i, step] of [0, 2, 4, 7].entries()) later(() => sfx.chime(step), i * 170)
    } else if (here === 'brazil') sfx.whirr(true)
    else sfx.star()
    void say(GLOBE_TALK[here][thing], true)
  }
  const snap = () => {
    unlockAudio()
    if (shot) return
    sfx.shutter()
    setOn(null)
    setShot(1)
    later(() => setShot(2), calm() ? 50 : 350)
    void say(GLOBE_SAYS.click, true)
    const next = { photos: photos.includes(here) ? photos : [...photos, here] }
    setAlbum(next)
    keepToy('globe', next)
    later(() => {
      setShot(0)
      if (now.current.stage === 'place') sfx.plop()
    }, PHOTO_MS)
  }
  const idea = () => {
    unlockAudio()
    sfx.tap()
    guided()
    const next = nextWish(Math.random, here, photos, now.current.last)
    now.current.last = next
    setWish(next)
    void say(GLOBE_TALK[next].wish, true)
  }
  const album = () => {
    unlockAudio()
    sfx.flip()
    guided()
    setWish(null)
    setStage('album')
    void say(photos.length ? GLOBE_SAYS.album : GLOBE_SAYS.empty)
  }
  const look = (id: PlaceId) => {
    unlockAudio()
    sfx.pop()
    setOpen(id)
    void say(GLOBE_TALK[id].photo, true)
  }

  const back = () => (stage === 'globe' ? onBack() : leave())
  const prompt =
    stage === 'place'
      ? PLACES[here].title
      : stage === 'album'
        ? photos.length
          ? GLOBE_SAYS.album
          : GLOBE_SAYS.empty
        : to
          ? offTo(to)
          : wish
            ? GLOBE_TALK[wish].wish
            : GLOBE_SAYS.how
  const again = () => {
    unlockAudio()
    void say(stage === 'place' ? GLOBE_TALK[here][on?.thing ?? 'hello'] : open ? GLOBE_TALK[open].photo : prompt)
  }

  return (
    <div className={`screen globe is-${stage}`}>
      <TopBar back onHome={back} prompt={prompt} caption={caption} talking={talking} onReplay={again} />
      <main className="globe-main">
        {stage === 'globe' && (
          <GlobeBall
            here={here}
            to={to}
            photos={photos}
            wish={wish}
            guide={guide}
            onPick={fly}
            onThere={() => to && arrive(to)}
            onTurn={guided}
          />
        )}
        {stage === 'place' && (
          <>
            <GlobeScene key={here} id={here} on={on?.thing ?? null} turn={on?.turn ?? 0} onTap={tap} />
            {shot === 1 && <i className="globe-flash" aria-hidden="true" />}
            {shot === 2 && (
              <span className="globe-fresh">
                <Photo id={here} />
              </span>
            )}
          </>
        )}
        {stage === 'album' && (
          <div className="globe-album">
            {photos.map((id) => (
              <button
                key={id}
                className={open === id ? 'is-open' : ''}
                onClick={() => look(id)}
                aria-label={PLACES[id].title}
              >
                <Photo id={id} />
              </button>
            ))}
            {photos.length === 0 && (
              <span className="globe-none">
                <CameraArt />
              </span>
            )}
          </div>
        )}
      </main>
      <div className="globe-tools">
        {stage === 'globe' ? (
          <>
            <button className="globe-btn" onClick={idea} disabled={!!to} aria-label="Where shall we go?">
              <img src={emojiUrl('bulb')} alt="" draggable={false} />
            </button>
            <button className="globe-btn" onClick={album} disabled={!!to} aria-label="The album">
              <AlbumArt />
            </button>
          </>
        ) : (
          <>
            {stage === 'place' && (
              <button className="globe-btn is-camera" onClick={snap} aria-label="Take a photo">
                <CameraArt />
                {photos.length === 0 && shot === 0 && on && <Hand className="globe-point" />}
              </button>
            )}
            <button className="globe-btn" onClick={() => leave()} aria-label="Back to the globe">
              <GlobeIcon />
            </button>
          </>
        )}
      </div>
    </div>
  )
}
