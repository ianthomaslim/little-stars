/** The dragon of the dragon dance: a head and a tail, and between them a piece for every friend who joins in. */
import { emojiUrl, type EmojiId } from '../data/emoji'

/** Who carries which piece, from the head back. */
const DANCING: EmojiId[] = ['rabbit', 'panda', 'cat', 'pig', 'dog', 'monkey']

function Head() {
  return (
    <svg className="dragon-head" viewBox="0 0 150 126" aria-hidden="true">
      {/* The mane, then the horns, then the face over them. */}
      <path
        d="M46 20 24 12l5 17L6 33l15 14L2 60l18 8L8 86l21-1-4 18 24-9z"
        fill="#2FA36B"
        stroke="#1F7F50"
        strokeWidth={2.5}
        strokeLinejoin="round"
      />
      <path
        d="M62 32C58 18 46 14 38 3M52 17q-9-3-18 3M86 28C86 16 78 10 76 1M83 13q8-1 12-8"
        fill="none"
        stroke="#F6C453"
        strokeWidth={6.5}
        strokeLinecap="round"
      />
      <path
        d="M68 102l2 22 12-14 8 16 9-16 11 11-1-20z"
        fill="#fff"
        stroke="#E8D9B8"
        strokeWidth={2}
        strokeLinejoin="round"
      />
      <path d="M56 82c12 16 56 20 70 0-2 24-26 30-44 28-16-2-26-12-26-28z" fill="#B9281F" />
      <path d="M78 70l52-1c-2 16-16 24-34 24-12 0-19-9-18-23z" fill="#7A1512" />
      <ellipse cx={104} cy={86} rx={15} ry={6.5} fill="#FF8FA3" />
      <path
        d="M34 62c-3-26 18-38 42-36 15 1 24 9 29 18 11-4 27-2 31 10 3 10-4 18-14 18l-42 3C74 94 38 92 34 62z"
        fill="#E0382B"
      />
      <path d="M88 74l5 10 6-11zM102 73l5 10 6-11zM116 72l4 9 6-10z" fill="#fff" />
      <circle cx={127} cy={51} r={8.5} fill="#F6C453" />
      <circle cx={130} cy={52} r={2.8} fill="#7A1512" />
      <circle cx={80} cy={49} r={12.5} fill="#fff" />
      <circle cx={84} cy={50} r={6.5} fill="#2b2a4c" />
      <circle cx={86.5} cy={47.5} r={2} fill="#fff" />
      <path d="M62 40c6-13 25-14 34-3" fill="none" stroke="#F6C453" strokeWidth={6} strokeLinecap="round" />
      <circle cx={54} cy={68} r={7.5} fill="#FF7B6B" />
      <path
        d="M131 63c14 3 18 16 10 27M124 40c5-13 20-8 22-20"
        fill="none"
        stroke="#F6C453"
        strokeWidth={3.6}
        strokeLinecap="round"
      />
    </svg>
  )
}

function Piece({ fill }: { fill: string }) {
  return (
    <svg className="dragon-piece" viewBox="0 0 60 60" aria-hidden="true">
      <path d="M8 16 14 2l9 11 8-12 8 12 8-11 6 14z" fill="#2FA36B" />
      <rect x={-4} y={12} width={68} height={42} rx={17} fill={fill} />
      <path
        d="M4 26q7 9 14 0 7 9 14 0 7 9 14 0 7 9 12 0M11 37q7 9 14 0 7 9 14 0 7 9 14 0"
        fill="none"
        stroke="#F6C453"
        strokeWidth={3}
        strokeLinecap="round"
      />
      <path d="M2 47q28 11 56 0v4q-28 9-56 0z" fill="#FFF3CF" />
    </svg>
  )
}

function Tail() {
  return (
    <svg className="dragon-piece" viewBox="0 0 60 60" aria-hidden="true">
      <path d="M22 36C14 24 10 12 0 10c4 8 2 12 4 18-4 0-4 6-4 10 4 0 4 4 2 12 10 0 14-6 20-14z" fill="#2FA36B" />
      <path d="M64 12C44 12 28 20 14 33c10 14 30 21 50 21z" fill="#E0382B" />
      <path
        d="M30 32q6 8 12 0M44 27q6 8 12 0M44 40q6 8 12 0"
        fill="none"
        stroke="#F6C453"
        strokeWidth={3}
        strokeLinecap="round"
      />
    </svg>
  )
}

/** The friend under a piece, holding it up. */
function Friend({ id }: { id: EmojiId }) {
  return (
    <>
      <span className="dragon-pole" />
      <img src={emojiUrl(id)} alt="" draggable={false} />
    </>
  )
}

/** It fills the width it is given: the more dancers, the smaller each of them. */
export function Dragon({ dancers, dancing }: { dancers: number; dancing: boolean }) {
  return (
    <div
      className={`dragon ${dancing ? 'dancing' : ''}`}
      style={{ ['--pieces' as string]: dancers + 3.1 }}
      role="img"
      aria-label={`A dragon with ${dancers + 1} dancers`}
    >
      <div className="dragon-part" style={{ ['--i' as string]: dancers + 1 }}>
        <Tail />
      </div>
      {/* The newest piece joins at the tail end, so the friends already there keep their places. */}
      {Array.from({ length: dancers }, (_, i) => dancers - 1 - i).map((i) => (
        <div key={i} className="dragon-part joined" style={{ ['--i' as string]: i + 1 }}>
          <Piece fill={i % 2 === 0 ? '#EE5A3A' : '#E0382B'} />
          <Friend id={DANCING[i % DANCING.length]} />
        </div>
      ))}
      <div className="dragon-part front" style={{ ['--i' as string]: 0 }}>
        <Head />
        <Friend id="tiger" />
      </div>
    </div>
  )
}
