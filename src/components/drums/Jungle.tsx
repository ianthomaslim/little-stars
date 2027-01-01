/** The clearing in the jungle: the elephant with its drum, and everybody who has joined the band so far. */
import type { CSSProperties } from 'react'
import { emojiName, emojiUrl, type EmojiId } from '../../data/emoji'
import { Scenery } from '../Scenery'

/** A drum with a skin. `hits` counts the beats on it, so that it shakes each time. */
export function DrumArt({ hits, big = false }: { hits: number; big?: boolean }) {
  return (
    <svg key={hits} className={`drums-drum ${hits > 0 ? 'hit' : ''}`} viewBox="0 0 120 110" aria-hidden="true">
      <path d="M12 26c0 30 8 52 14 72q34 14 68 0c6-20 14-42 14-72z" fill={big ? '#e8590c' : '#b5651d'} />
      <path d="M24 92l2 6q34 14 68 0l2-6q-36 13-72 0z" fill={big ? '#ffd43b' : '#8a4a12'} />
      <g fill="none" stroke={big ? '#ffe8cc' : '#e8c39a'} strokeWidth={4} strokeLinejoin="round">
        <path d="M14 42L30 88L42 47L54 97L64 47L78 92L90 44L96 84L107 40" />
      </g>
      <ellipse cx={60} cy={25} rx={50} ry={17} fill={big ? '#c2410c' : '#8a4a12'} />
      <ellipse className="drums-skin" cx={60} cy={22} rx={46} ry={14.5} fill="#fff3dc" />
      <ellipse cx={60} cy={22} rx={27} ry={7.5} fill="#f2dbb3" />
      {hits > 0 && <ellipse className="drums-ring" cx={60} cy={22} rx={46} ry={14.5} />}
    </svg>
  )
}

type Props = {
  band: readonly EmojiId[]
  /** Counts every hit of the elephant, and every beat all of them play together. */
  hits: number
  all: number
  /** The one who came last hops in. */
  glad?: boolean
  onElephant: () => void
  label: string
  /** At the party each of them answers a tap. */
  onFriend?: (name: string, at: number) => void
}

export function Jungle({ band, hits, all, glad, onElephant, label, onFriend }: Props) {
  return (
    <div className={`drums-jungle ${glad ? 'glad' : ''}`}>
      <div className="drums-scenery">
        <Scenery place="jungle" />
      </div>
      <button className="drums-elephant" onClick={onElephant} aria-label={label}>
        <img
          key={hits + all}
          className={hits + all > 0 ? 'bob' : ''}
          src={emojiUrl('elephant')}
          alt=""
          draggable={false}
        />
        <DrumArt hits={hits + all} />
      </button>
      <div className="drums-band">
        {band.map((friend, i) => {
          const look = (
            <img key={all} className={all > 0 ? 'bob' : ''} src={emojiUrl(friend)} alt="" draggable={false} />
          )
          const style = { '--i': i } as CSSProperties
          return onFriend ? (
            <button
              key={friend}
              style={style}
              onClick={() => onFriend(emojiName(friend), i)}
              aria-label={emojiName(friend)}
            >
              {look}
            </button>
          ) : (
            <span key={friend} style={style}>
              {look}
            </span>
          )
        })}
      </div>
    </div>
  )
}
