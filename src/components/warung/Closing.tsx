/**
 * The end of the day: the painted shutter comes half down, and everybody who was in the shop today sits on the bench
 * in front of it with a cracker. They eat when they are tapped.
 */
import { useRef, useState } from 'react'
import { clipOf, SAYS, type Guest, type Spoken } from '../../data/warung'
import { TELLS } from '../../games/warung'
import { useAlive, useLater, useMount } from '../../lib/hooks'
import { sfx, unlockAudio } from '../../lib/sfx'
import { useClips, useSay } from '../../lib/talk'
import { TopBar } from '../TopBar'
import { Kerupuk } from './GoodArt'
import { noises } from './noises'
import { BuBebek, CatOnRice, GuestArt } from './People'
import { Awning, Lamps, Night, Shutter } from './Things'

/** So many bites, and the cracker is gone. */
const BITES = 3
/** Nobody has touched anything for so long: it is over. */
const QUIET_MS = 9000
const BYE_MS = 2400

type Props = { guests: readonly Guest[]; marks: (boolean | null)[]; onHome: () => void; onDone: () => void }

export function Closing({ guests, marks, onHome, onDone }: Props) {
  const [bites, setBites] = useState(() => guests.map(() => 0))
  const [bye, setBye] = useState(false)
  const talk = useSay()
  const clips = useClips()
  const later = useLater()
  const alive = useAlive()
  const now = useRef({ bites, quiet: 0, over: false })

  const tell = ({ text }: Spoken) => clips.tell([clipOf(text)])
  const end = () => {
    const s = now.current
    if (s.over || !alive()) return
    s.over = true
    setBye(true)
    sfx.giggle()
    void tell(SAYS.besok)
    later(onDone, BYE_MS)
  }
  const quiet = () => {
    const mine = ++now.current.quiet
    later(() => mine === now.current.quiet && end(), QUIET_MS)
  }
  const invite = () => {
    clips.hush()
    void talk.say(TELLS.closing, true)
    quiet()
  }

  useMount(() => {
    sfx.win()
    later(noises.shutter, 300)
    quiet()
    void tell(SAYS.tutup).then((through) => {
      if (through && !now.current.over && now.current.bites.every((n) => n === 0)) invite()
    })
  })

  const bite = (at: number) => {
    unlockAudio()
    const s = now.current
    if (s.over) return
    noises.crunch()
    if (s.bites[at] >= BITES) return
    s.bites = s.bites.map((n, i) => (i === at ? n + 1 : n))
    setBites(s.bites)
    quiet()
    if (s.bites[at] >= BITES) later(() => sfx.chime(s.bites.filter((n) => n >= BITES).length), 250)
    // The first bite is so loud that it has to be said.
    if (s.bites.reduce((a, b) => a + b, 0) === 1) void tell(SAYS.kriuk)
    if (s.bites.every((n) => n >= BITES)) later(end, 900)
  }

  return (
    <div className="screen warung">
      <TopBar
        marks={marks}
        onHome={onHome}
        talking={talk.talking || clips.talking}
        caption={talk.caption}
        prompt={TELLS.closing}
        onReplay={() => {
          unlockAudio()
          if (!now.current.over) invite()
        }}
      />
      <main className={`warung-room is-closing ${bye ? 'bye' : ''}`}>
        <Night />
        <div className="warung-front">
          <span className="warung-inside" aria-hidden="true">
            <BuBebek mood="happy" />
          </span>
          <Shutter />
          <span className="warung-shut" aria-hidden="true">
            TUTUP
          </span>
          <span className="warung-ledge" aria-hidden="true" />
          <Awning />
          <Lamps lit={bye ? guests.length : bites.filter((n) => n >= BITES).length} />
        </div>
        <span className="warung-doze" aria-hidden="true">
          <CatOnRice />
        </span>
        <div className="warung-bench">
          {guests.map((who, at) => (
            <button
              key={who}
              className={`warung-friend ${bites[at] > 0 ? 'eats' : ''}`}
              onClick={() => bite(at)}
              aria-label={`The ${who} has a cracker`}
            >
              <span key={bites[at]} className={`warung-munch ${bites[at] > 0 ? 'warung-goes' : ''}`}>
                <GuestArt who={who} />
              </span>
              <span className={`warung-snack bites-${bites[at]}`}>
                <Kerupuk />
              </span>
            </button>
          ))}
        </div>
      </main>
    </div>
  )
}
