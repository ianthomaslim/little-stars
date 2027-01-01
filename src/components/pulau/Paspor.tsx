/**
 * The end of the journey: her passport, a page with all eight islands, and a picture for everything she has found so
 * far. What is still to be found is there as a shadow. Each picture says where it is from when it is tapped.
 */
import { useRef, useState } from 'react'
import {
  HARTA_IDS,
  isWarga,
  KATA_KAPTEN,
  PULAU,
  PULAU_IDS,
  pulauClip,
  pulauOf,
  WARGA_IDS,
  type Muatan,
  type Ucapan,
} from '../../data/nusantara'
import { stampPaspor } from '../../games/paspor'
import { passportSays } from '../../games/pulau'
import { clipsOn, hasClip, loadLines } from '../../lib/clips'
import { useAlive, useLater, useMount } from '../../lib/hooks'
import { sfx, unlockAudio } from '../../lib/sfx'
import { useClips } from '../../lib/talk'
import { Icon } from '../Icon'
import { TopBar } from '../TopBar'
import { MuatanArt } from './MuatanArt'

const ALL: readonly Muatan[] = [...WARGA_IDS, ...HARTA_IDS]
/** One stamp after the other. */
const STAMP_MS = 520
/** Nothing has been tapped for so long: it goes on by itself. */
const QUIET_MS = 20000
const readingMs = (text: string) => 600 + text.length * 36

type Props = { found: readonly Muatan[]; marks: (boolean | null)[]; onHome: () => void; onDone: () => void }

export function Paspor({ found, marks, onHome, onDone }: Props) {
  const [{ all, fresh }] = useState(() => stampPaspor(found))
  /** So many of the new ones are in it already. */
  const [stamped, setStamped] = useState(0)
  const [busy, setBusy] = useState<Muatan | null>(null)
  const [words, setWords] = useState<string>(KATA_KAPTEN.selesai)
  const clips = useClips()
  const later = useLater()
  const alive = useAlive()
  const now = useRef({ turn: 0, quiet: 0, over: false })

  const tell = async (list: readonly Ucapan[]): Promise<boolean> => {
    const mine = ++now.current.turn
    for (const { text } of list) {
      setWords(text)
      const clip = pulauClip(text)
      if (clipsOn() && hasClip(clip)) await clips.tell([clip, 160])
      else await new Promise((resolve) => setTimeout(resolve, readingMs(text)))
      if (!alive() || mine !== now.current.turn) return false
    }
    return true
  }
  const end = () => {
    if (now.current.over) return
    now.current.over = true
    clips.hush()
    onDone()
  }
  const quiet = () => {
    const mine = ++now.current.quiet
    later(() => mine === now.current.quiet && end(), QUIET_MS)
  }

  useMount(() => {
    sfx.win()
    loadLines([
      [...all]
        .flatMap(passportSays)
        .map(({ text }) => pulauClip(text))
        .filter(hasClip),
    ])
    fresh.forEach((_, i) =>
      later(
        () => {
          sfx.thump(0.5)
          setStamped(i + 1)
        },
        900 + i * STAMP_MS,
      ),
    )
    void tell([{ text: KATA_KAPTEN.selesai }, { text: KATA_KAPTEN.paspor }])
    quiet()
  })

  const tap = (what: Muatan) => {
    unlockAudio()
    quiet()
    if (!all.has(what)) return void sfx.tap()
    sfx.pop()
    setBusy(what)
    void tell(passportSays(what)).then((through) => through && setBusy(null))
  }

  return (
    <div className="screen pulau">
      <TopBar
        marks={marks}
        onHome={onHome}
        prompt={words}
        talking={clips.talking}
        onReplay={() => {
          unlockAudio()
          quiet()
          void tell([{ text: KATA_KAPTEN.paspor }])
        }}
      />
      <main className="pulau-paspor">
        <div className="pulau-pages">
          {PULAU_IDS.map((id) => (
            <section key={id} className={`pulau-page at-${id}`}>
              <h2>{PULAU[id].name}</h2>
              <div>
                {ALL.filter((one) => pulauOf(one) === id).map((one) => {
                  const turn = fresh.indexOf(one)
                  const has = all.has(one) && (turn < 0 || turn < stamped)
                  return (
                    <button
                      key={one}
                      className={`pulau-stamp ${has ? 'has' : ''} ${has && turn >= 0 ? 'fresh' : ''} ${busy === one ? 'busy' : ''} ${isWarga(one) ? '' : 'as-thing'}`}
                      onClick={() => tap(one)}
                      aria-label={has ? passportSays(one)[0].text : 'Still to be found'}
                    >
                      <MuatanArt what={one} />
                    </button>
                  )
                })}
              </div>
            </section>
          ))}
        </div>
        <button className="pulau-go" onClick={end} aria-label="Go on">
          <Icon name="next" />
        </button>
      </main>
    </div>
  )
}
