/** In the grown-ups' area: saving a copy of the progress, and bringing one back. */
import { useState, type ChangeEvent } from 'react'
import {
  asides,
  bringBack,
  canPassOn,
  changeBack,
  dayOf,
  fileNameFor,
  inWords,
  momentOf,
  readCopy,
  saveCopy,
  type Copy,
  type Unreadable,
  type Way,
} from '../lib/backup'
import { deviceKind } from '../lib/install'
import { copyDue, getState, roundsAtRisk, roundsPlayed, useStore } from '../lib/store'

const CANNOT: Record<Unreadable, string> = {
  other: 'That is not a copy from Little Stars. Look for a file called "little-stars" with a date after it.',
  damaged: 'This copy is damaged, so it cannot be used. Nothing here has changed. Try another copy.',
  newer:
    'This copy was made by a newer version of the app. Connect to the internet, close Little Stars, open it again, and then choose the file once more.',
}
/** A copy is some tens of kilobytes. Anything this big is another kind of file. */
const TOO_BIG = 5_000_000

type Told = { good: boolean; text: string }

export function KeepCopy() {
  const copied = useStore((s) => s.copied)
  const games = useStore((s) => s.games)
  const [told, setTold] = useState<Told | null>(null)
  /** A copy that has been chosen, and waits for a yes. */
  const [chosen, setChosen] = useState<Copy | null>(null)
  const [before, setBefore] = useState(asides)
  const device = deviceKind()
  // A computer has its folders; a phone has its share sheet.
  const way: Way = device !== 'computer' && canPassOn() ? 'share' : 'download'

  const save = getState()
  const here = roundsPlayed({ ...save, games })
  const newer = roundsAtRisk(save)

  const keep = async (by: Way) => {
    const at = Date.now()
    setTold(null)
    if (!(await saveCopy(by, at))) return
    const name = fileNameFor(at)
    setTold({
      good: true,
      text:
        by === 'share'
          ? `Done. The file is called ${name}. Keep it: it is what brings the progress back.`
          : `${name} is with the downloads on this device. Send it to yourself or put it on a cloud drive, so that it is not only here.`,
    })
  }

  const choose = async (event: ChangeEvent<HTMLInputElement>) => {
    const input = event.currentTarget
    const file = input.files?.[0]
    setTold(null)
    setChosen(null)
    if (!file) return
    let copy: Copy | Unreadable
    try {
      copy = file.size > TOO_BIG ? 'other' : readCopy(await file.text())
    } catch {
      copy = 'damaged'
    }
    // So that choosing the same file again is noticed.
    input.value = ''
    if (typeof copy === 'string') setTold({ good: false, text: CANNOT[copy] })
    else setChosen(copy)
  }

  const use = (copy: Copy) => {
    setChosen(null)
    if (!bringBack(copy, Date.now())) {
      setTold({
        good: false,
        text: 'There is no room on this device to put what is here now aside, so nothing has changed. Make some room, and then choose the file once more.',
      })
      return
    }
    setBefore(asides())
    setTold({ good: true, text: `The progress of ${dayOf(copy.at)} is back: ${inWords(copy.save)}.` })
  }

  const goBack = (to: Copy) => {
    changeBack(to, Date.now())
    setChosen(null)
    setBefore(asides())
    setTold({ good: true, text: `Changed back: ${inWords(getState())}.` })
  }

  return (
    <section className="panel keep-copy">
      <h2>Keep a copy</h2>
      <p className="hint">
        Levels, stars and stickers are kept only on this device. If it is lost or broken, or the browser is cleared,
        they are gone. So save a copy now and then, and keep it somewhere else: in your email, a chat with yourself or a
        cloud drive.
      </p>
      <p className={`summary ${copyDue(save) ? 'due' : ''}`}>
        {copied.at === 0
          ? here === 0
            ? 'Nothing to copy yet.'
            : `No copy yet. ${here === 1 ? '1 round is' : `${here} rounds are`} only on this device.`
          : `Last copy: ${dayOf(copied.at)}. ${newer === 0 ? 'Nothing new since then.' : `${newer} ${newer === 1 ? 'round' : 'rounds'} since then.`}`}
      </p>
      <div className="confirm">
        <button className="text-btn strong" disabled={here === 0} onClick={() => void keep(way)}>
          Save a copy
        </button>
        {way === 'share' && device === 'android' && (
          <button className="text-btn" disabled={here === 0} onClick={() => void keep('download')}>
            Save to downloads
          </button>
        )}
      </div>

      {chosen ? (
        <div className="confirm copy-chosen" role="group" aria-label="Use this copy?">
          <dl>
            <dt>The copy, {dayOf(chosen.at)}</dt>
            <dd>{inWords(chosen.save)}</dd>
            <dt>This device now</dt>
            <dd>{here === 0 ? 'Nothing played yet' : inWords(save)}</dd>
          </dl>
          {here > roundsPlayed(chosen.save) && (
            <p className="hint warn">
              This device is further on than the copy. Using the copy goes back to what it was then.
            </p>
          )}
          <button className="text-btn strong" onClick={() => use(chosen)}>
            Use the copy
          </button>
          <button className="text-btn" onClick={() => setChosen(null)}>
            Cancel
          </button>
        </div>
      ) : (
        <label className="text-btn file-btn">
          Bring back a copy…
          <input
            type="file"
            // Elsewhere a file that came through a chat can be greyed out when its kind is asked for.
            accept={device === 'ios' ? '.txt,text/plain' : undefined}
            onChange={(event) => void choose(event)}
          />
        </label>
      )}

      {told && (
        <p className={told.good ? 'copy-told' : 'hint warn'} role="status">
          {told.text}
        </p>
      )}
      {before.length > 0 && !chosen && (
        <ul className="put-aside" aria-label="Put aside when a copy was used or the progress was cleared">
          {before.map((one) => (
            <li key={one.at}>
              <span className="hint">
                Put aside on {momentOf(one.at)}: {inWords(one.save)}
              </span>
              <button className="text-btn" onClick={() => goBack(one)}>
                Change back
              </button>
            </li>
          ))}
        </ul>
      )}
      <p className="hint">
        {device === 'ios'
          ? 'For a new device, open Little Stars there and choose the file here. On an iPhone or iPad, the app on the home screen and the page in Safari each keep their own progress: to move it across, save a copy in one and bring it back in the other.'
          : 'For a new device, open Little Stars there and choose the file here.'}{' '}
        The copy holds levels, stars, stickers, sticker scenes and settings, and a name you typed. Paintings, films and
        what was made in the toy box are not in it: they stay on this device. To keep a painting, open it on the wall
        and save the picture.
      </p>
    </section>
  )
}
