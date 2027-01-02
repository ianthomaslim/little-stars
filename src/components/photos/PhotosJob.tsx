/** One photo: read the note, choose who and what and where, and press the button. Or find the note for a photo. */
import { useRef, useState } from 'react'
import type { Spot } from '../../data/photos'
import {
  CHEESE,
  dressed,
  hasOn,
  isRight,
  nextStep,
  PHOTO_SAYS,
  sameWear,
  wearName,
  wrongWords,
  type Made,
  type PhotoTask,
  type Wear,
} from '../../games/photos'
import { useLater } from '../../lib/hooks'
import { sfx, unlockAudio } from '../../lib/sfx'
import { useJob, type JobProps, type Say } from '../../lib/task'
import { Face, ThingArt } from '../../toys/DressArt'
import { CameraArt } from '../../toys/DressBits'
import type { Friend } from '../../toys/dressup'
import { Hand } from '../Hand'
import { TopBar } from '../TopBar'
import { faceOf, wornOf } from './looks'
import { NoteCard } from './NoteCard'
import { Shot, SpotArt } from './Shot'
import { useNoteVoice } from './useNoteVoice'

/** From "Say cheese!" to the flash, and from the flash to the note being read. */
const CHEESE_MS = 850
const LOOK_MS = 900

type Props = JobProps & { task: PhotoTask }

export function PhotosJob({ task, ...round }: Props) {
  const { kind, note, notes, right, whos, racks, spots } = task
  const caption = kind === 'caption'
  const later = useLater()
  const voice = useNoteVoice(note)
  const [made, setMade] = useState<Made>(task.start)
  const [yellow, setYellow] = useState<readonly number[]>([])
  const [taken, setTaken] = useState(caption)
  const [asking, setAsking] = useState(false)
  const [wrong, setWrong] = useState<number | null>(null)
  const s = useRef({ made: task.start })
  const { now, mood, coaching, say, settle, enjoy, slip, rest, wait, bar } = useJob(
    { ...task, say: task.text },
    round,
    together,
  )
  const happy = mood === 'happy'

  /** It is read to her, and then the hand shows what to tap. */
  function together(say: Say) {
    void voice.follow()
    void say(note.text).then((current) => current && say(caption ? PHOTO_SAYS.this : PHOTO_SAYS.show, true))
  }

  const change = (next: Made, sound: () => unknown) => {
    s.current.made = next
    setMade(next)
    sound()
    wait()
  }
  /** While it is done together only the next thing answers. */
  const allowed = (is: (step: ReturnType<typeof nextStep>) => boolean): boolean => {
    unlockAudio()
    if (now.current.busy) return false
    if (!now.current.coaching || is(nextStep(task, s.current.made))) return true
    sfx.tap()
    return false
  }

  const choose = (who: Friend) => {
    if (!allowed((step) => step.row === 'who' && step.who === who)) return
    setAsking(false)
    change({ ...s.current.made, who: [who] }, () => sfx.hop(round.index))
  }
  const wear = (person: number, one: Wear) => {
    if (!allowed((step) => step.row === 'wear' && step.person === person && sameWear(step.wear, one))) return
    if (!s.current.made.who[person]) return first()
    const off = hasOn(s.current.made, person, one)
    change(dressed(s.current.made, person, one), off ? sfx.flip : sfx.zip)
  }
  const go = (spot: Spot) => {
    if (!allowed((step) => step.row === 'spot' && step.spot === spot)) return
    change({ ...s.current.made, spot: s.current.made.spot === spot ? null : spot }, sfx.swish)
  }
  /** Nobody is there yet to be photographed. */
  function first() {
    sfx.boop()
    setAsking(true)
    void say(PHOTO_SAYS.first, true)
    wait()
  }

  const praise = () => {
    void voice.follow()
    enjoy(note.text)
  }
  const shoot = () => {
    if (!allowed((step) => step.row === 'shoot')) return
    const shot = s.current.made
    if (shot.who.includes(null)) return first()
    rest()
    voice.quiet()
    if (isRight(note, shot)) {
      settle()
      setYellow([])
      void say(CHEESE[round.index % CHEESE.length], true)
      later(() => {
        sfx.shutter()
        setTaken(true)
      }, CHEESE_MS)
      return void later(praise, CHEESE_MS + LOOK_MS)
    }
    const words = wrongWords(note, shot)
    setYellow(words)
    void slip(words.length === 0 ? PHOTO_SAYS.many : words.length === 1 ? PHOTO_SAYS.word : PHOTO_SAYS.words)
  }

  const pick = (i: number) => {
    unlockAudio()
    if (now.current.busy || wrong === i) return
    if (i !== right) {
      if (now.current.coaching) return void sfx.tap()
      setWrong(i)
      const words = wrongWords(notes[i], s.current.made)
      setYellow(words)
      return void slip(words.length === 1 ? PHOTO_SAYS.word : PHOTO_SAYS.words)
    }
    settle()
    setWrong(null)
    setYellow([])
    sfx.pop()
    later(praise, 300)
  }

  const next = coaching ? nextStep(task, made) : null
  const points = <Hand className="photos-points" />
  return (
    <div className={`screen photos of-${kind}`}>
      <TopBar prompt={task.text} {...bar} />
      <main className="photos-main">
        {!caption && (
          <NoteCard
            note={note}
            lit={voice.lit}
            yellow={yellow}
            onWord={(word) => {
              unlockAudio()
              if (now.current.busy) return
              wait()
              void voice.hear(word)
            }}
          />
        )}
        <div className={`photos-view ${taken ? 'is-taken' : ''} ${happy ? 'is-happy' : ''}`}>
          <div className="photos-frame">
            <Shot
              made={made}
              room={racks}
              paper={round.index}
              mood={happy || (taken && !caption) ? 'glad' : mood === 'no' ? 'wow' : 'calm'}
              cheers={happy}
            />
            {!taken && <i className="photos-finder" aria-hidden="true" />}
          </div>
          {taken && !caption && <i className="photos-flash" aria-hidden="true" />}
        </div>
        {caption ? (
          <div className="photos-notes">
            {notes.map((one, i) => (
              <button
                key={one.text}
                className={`photos-choice ${wrong === i ? 'is-wrong' : ''} ${happy && i === right ? 'is-right' : ''}`}
                onClick={() => pick(i)}
              >
                <span>
                  {one.words.map(({ text }, at) => (
                    <span
                      key={at}
                      className={`photos-read ${wrong === i && yellow.includes(at) ? 'is-yellow' : ''} ${
                        i === right && voice.lit?.word === at ? 'is-lit' : ''
                      }`}
                    >
                      {text}
                    </span>
                  ))}
                </span>
                {coaching && i === right && points}
              </button>
            ))}
          </div>
        ) : (
          <div className={`photos-tray ${taken ? 'is-over' : ''}`}>
            {whos.length > 0 && (
              <div className={`photos-row ${asking ? 'is-asking' : ''}`}>
                {whos.map((who) => (
                  <button
                    key={who}
                    className="photos-tile"
                    aria-label={who}
                    aria-pressed={made.who[0] === who}
                    onClick={() => choose(who)}
                  >
                    <Face who={who} {...faceOf(who)} />
                    {next?.row === 'who' && next.who === who && points}
                  </button>
                ))}
              </div>
            )}
            {racks.map((rack, person) => (
              <div key={person} className="photos-row">
                {racks.length > 1 && (
                  <span className="photos-whose">
                    <Face who={note.people[person].who} {...faceOf(note.people[person].who)} />
                  </span>
                )}
                {rack.map((one) => (
                  <button
                    key={wearName(one)}
                    className="photos-tile"
                    aria-label={wearName(one)}
                    aria-pressed={hasOn(made, person, one)}
                    onClick={() => wear(person, one)}
                  >
                    <ThingArt one={wornOf(one)} />
                    {next?.row === 'wear' && next.person === person && sameWear(next.wear, one) && points}
                  </button>
                ))}
              </div>
            ))}
            {spots.length > 0 && (
              <div className="photos-row">
                {spots.map((spot) => (
                  <button
                    key={spot}
                    className="photos-tile is-spot"
                    aria-label={spot}
                    aria-pressed={made.spot === spot}
                    onClick={() => go(spot)}
                  >
                    <SpotArt spot={spot} />
                    {next?.row === 'spot' && next.spot === spot && points}
                  </button>
                ))}
              </div>
            )}
          </div>
        )}
        {!caption && (
          <button
            className={`photos-button ${taken ? 'is-over' : ''}`}
            disabled={taken}
            onClick={shoot}
            aria-label="Take the photo"
          >
            <CameraArt />
            {next?.row === 'shoot' && points}
          </button>
        )}
      </main>
    </div>
  )
}
