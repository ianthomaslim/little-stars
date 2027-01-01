/** One hill in the garden, and whoever comes up out of it. */
import { useRef, useState, type ReactNode } from 'react'
import { PageArt } from '../../books/PageArt'
import { emojiUrl } from '../../data/emoji'
import { pictureOn, type MoleHat } from '../../games/moles'
import { useLater } from '../../lib/hooks'
import { sfx, unlockAudio } from '../../lib/sfx'
import { Hand } from '../Hand'
import { HillBack, HillFront, MoleArt, Paw } from './MoleArt'
import { replay } from './play'

/** Who lives in a hill when there is no mole in it, now and then. */
const GUESTS = ['worm', 'ladybug', 'caterpillar'] as const
const GUEST_MS = 1500

/** What the mole is doing: turning a somersault, shaking its head over a wrong one, or looking on over the edge of its hole. */
export type Doing = 'glad' | 'no' | 'watching' | ''

type Props = {
  /** Which of the hills it is: that says where it stands. */
  at: number
  up: boolean
  /** What stands on the sign, and who holds it. Still known when the mole has gone down: it takes a moment. */
  sign: string | null
  hat: MoleHat
  /** The sign is a picture (see `pictureOn`). */
  picture?: boolean
  doing?: Doing
  /** The hand shows her: this one. */
  hand?: boolean
  /** She may answer now: the moles look as if they are waiting for her. */
  ready?: boolean
  /** True when a mole has been tapped; otherwise the hill itself answers. */
  onTap: (at: number, hill: HTMLElement) => boolean
}

export function Hill({ at, up, sign, hat, picture = false, doing = '', hand = false, ready = false, onTap }: Props) {
  const me = useRef<HTMLButtonElement>(null)
  const later = useLater()
  const [guest, setGuest] = useState<{ id: (typeof GUESTS)[number]; visit: number } | null>(null)
  const taps = useRef(0)

  const tap = () => {
    unlockAudio()
    if (!me.current || onTap(at, me.current)) return
    // Nobody at home: some earth flies up, and every other time somebody else looks out.
    sfx.duck()
    replay(me.current, 'dusty')
    const visit = ++taps.current
    if (up || visit % 2 === 1) return
    setGuest({ id: GUESTS[(at + visit / 2) % GUESTS.length], visit })
    later(() => setGuest((now) => (now?.visit === visit ? null : now)), GUEST_MS)
  }

  let shown: ReactNode = null
  let called = 'Molehill'
  if (sign !== null && picture) {
    const { place, items } = pictureOn(sign)
    shown = <PageArt place={place} items={items} still />
    called = 'Mole with a picture'
  } else if (sign !== null) {
    shown = <span className="moles-word">{sign}</span>
    called = `Mole with the word ${sign}`
  }

  return (
    <button
      ref={me}
      className={`moles-hill at-${at} ${up ? 'up' : ''} ${shown ? '' : 'free'} ${doing} ${picture ? 'pictured' : ''} ${ready ? 'ready' : ''}`}
      aria-label={up ? called : 'Molehill'}
      data-sign={up ? sign : undefined}
      onClick={tap}
    >
      <HillBack />
      <span className="moles-pit">
        {guest && !up && (
          <img key={guest.visit} className="moles-guest" src={emojiUrl(guest.id)} alt="" draggable={false} />
        )}
        <span className="moles-rise">
          <span className="moles-jump">
            <MoleArt hat={hat} awake={(up && !doing) || doing === 'watching'} />
          </span>
        </span>
      </span>
      <HillFront />
      <span className="moles-dust">
        {[0, 1, 2, 3].map((i) => (
          <i key={i} className={`nth-${i}`} />
        ))}
      </span>
      {shown && (
        <span className="moles-sign">
          <span className="moles-board">{shown}</span>
          <Paw side="left" />
          <Paw side="right" />
        </span>
      )}
      <svg viewBox="-50 -50 100 100" className="moles-burst" aria-hidden="true">
        {[0, 60, 120, 180, 240, 300].map((turn) => (
          <path key={turn} d="M0-26v-15" transform={`rotate(${turn})`} />
        ))}
      </svg>
      {hand && <Hand className="moles-hand" />}
    </button>
  )
}
