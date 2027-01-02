/** Where the bubbles come from: a long bath full of foam. With every task that is done one more friend gets in. */
import { emojiUrl, type EmojiId } from '../data/emoji'
import '../styles/bath.css'

const BATHERS: readonly EmojiId[] = ['bear', 'pig', 'penguin', 'frog', 'hippo', 'cat', 'panda']
/** Where they sit, in parts of the width: the first in the middle, and then to both sides. */
const SEATS = [0.46, 0.27, 0.65, 0.09, 0.83, 0.36, 0.56]

type Props = {
  /** So many have got in. */
  friends: number
  /** They clap their feet: something was right. */
  glad: boolean
}

export const Bath = ({ friends, glad }: Props) => (
  <div className={`bath ${glad ? 'is-glad' : ''}`} aria-hidden="true">
    <svg viewBox="0 0 60 60" className="bath-tap">
      <path d="M4 60V20Q4 8 16 8H34Q44 8 44 18V26H34V20Q34 18 32 18H18Q14 18 14 22V60Z" fill="#c3ccd9" />
      <path d="M8 58V21Q8 12 17 12H33" stroke="#fff" strokeWidth={3} fill="none" strokeLinecap="round" opacity={0.8} />
      <path d="M17 8V3M11 2H24" stroke="#8fa0b8" strokeWidth={4.5} strokeLinecap="round" />
      <path d="M39 32Q43 38 39 41Q35 38 39 32Z" fill="#7fd0ee" />
    </svg>
    {BATHERS.slice(0, friends).map((id, i) => (
      <span key={id} className="bath-friend" style={{ left: `${SEATS[i] * 100}%` }}>
        <img src={emojiUrl(id)} alt="" draggable={false} style={{ animationDelay: `${i * 90}ms` }} />
      </span>
    ))}
    <svg viewBox="0 0 48 40" className="bath-duck">
      <path
        d="M4 24q-3-5-1-8 4 4 9 4 3 0 5-2-4-4-4-8.5A9 9 0 0 1 31 9q0 4-2.5 7 7 4 6.5 11T22 37Q8 37 4 24z"
        fill="#ffd43b"
      />
      <path d="M12 25q7 4 13-1-1 8-7 8-5 0-6-7z" fill="#f5b301" />
      <path d="M30 7.5q8-1 9 1.5-2 4-9 3z" fill="#ff922b" />
      <circle cx={25.5} cy={7.8} r={1.9} fill="#2b2a4c" />
    </svg>
    <i className="bath-foam is-back" />
    <i className="bath-foam" />
    <i className="bath-tub" />
  </div>
)
