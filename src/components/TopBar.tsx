/** The bar at the top of every game: home, what to do (tap to hear it again), "show me", and progress. */
import type { ReactNode } from 'react'
import { Hand } from './Hand'
import { Icon, Star } from './Icon'
import { Mascot } from './Mascot'
import { Ride } from './Ride'
import { RideScene } from './RideScene'
import type { RideId } from '../data/rides'

/** Words with Chinese in them are set in the Chinese font, and so is how it is said: no other font here has every tone mark. */
const CHINESE = /[\u4e00-\u9fffāáǎàēěèīíǐìōóǒòūúǔùǖǘǚǜ]/

/** A sentence that starts with the name of something, "whale starts with W", is written with a capital. A letter alone stays as it is. */
const asWritten = (text: string) =>
  text.replace(/(^|[a-z][.!?] )([a-z])(?=[a-z])/g, (_, before: string, first: string) => before + first.toUpperCase())

/** A hint with more letters than this is written smaller, so that all of it is there to read on the smallest phone too. */
const LONG = 78

type Props = {
  onHome: () => void
  /** On a page within a game: the first button leads back into the game, and not home. */
  back?: boolean
  /** The instruction shown in the bubble. Tapping it says it again. */
  prompt?: string
  /** Shown in place of the instruction while a hint or an explanation is being said. */
  caption?: string | null
  onReplay?: () => void
  /** True while the voice is speaking: the speaker button ripples. */
  talking?: boolean
  /** Shows the way to the answer. Left out where there is nothing to show. */
  onShowMe?: () => void
  /** One entry per step of the round: true = right first time, false = needed help, null = still to come. */
  marks?: (boolean | null)[]
  /** Which step is in play (gets a ring). */
  current?: number
  /** Something to fill, in place of the row of stars. */
  ride?: RideId
  children?: ReactNode
}

export function TopBar({
  onHome,
  back,
  prompt,
  caption,
  onReplay,
  talking,
  onShowMe,
  marks,
  current,
  ride,
  children,
}: Props) {
  // Some hard ones in a row of stars: a wave of the hand says that help is there.
  const inviting = (marks?.filter((mark) => mark === false).length ?? 0) >= 2
  return (
    <header className={`topbar ${onShowMe ? 'with-help' : ''}`}>
      <button className="round-btn" onClick={onHome} aria-label={back ? 'Back' : 'Home'}>
        <Icon name={back ? 'back' : 'home'} />
      </button>
      {marks && ride && (
        <RideScene id={ride}>
          <Ride ride={ride} marks={marks} current={current} />
        </RideScene>
      )}
      {marks && !ride && (
        <div className="marks" role="img" aria-label={`Question ${(current ?? 0) + 1} of ${marks.length}`}>
          {marks.map((mark, i) => (
            <Star
              key={i}
              on={mark !== null}
              className={`${mark === false ? 'star-pale' : ''} ${i === current ? 'star-current' : ''}`}
            />
          ))}
        </div>
      )}
      {children}
      {prompt !== undefined && (
        <button className="prompt" onClick={onReplay} aria-label={`${prompt}. Tap to hear it again.`}>
          <Mascot className="prompt-mascot" />
          <span
            className={`prompt-text ${caption ? 'prompt-caption' : ''} ${caption && caption.length > LONG ? 'long' : ''} ${CHINESE.test(caption || prompt) ? 'kai' : ''}`}
          >
            {asWritten(caption || prompt)}
          </span>
          <span className={`prompt-speaker ${talking ? 'talking' : ''}`}>
            <Icon name="speaker" />
          </span>
        </button>
      )}
      {onShowMe && (
        <button
          className={`round-btn show-me ${inviting ? 'inviting' : ''}`}
          onClick={onShowMe}
          aria-label="Show me how"
        >
          <Hand />
        </button>
      )}
    </header>
  )
}
