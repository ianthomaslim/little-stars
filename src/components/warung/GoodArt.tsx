/** What the shop sells: the pictures of the library, and four things drawn for it. */
import { emojiUrl } from '../../data/emoji'
import { aboutGood, type GoodId } from '../../data/warung'

/** A white cracker, all curls: nobody can eat it quietly. */
export function Kerupuk() {
  return (
    <svg className="warung-art" viewBox="0 0 100 100" aria-hidden="true">
      <path
        d="M50 5q13-2 20 6 11 1 14 12 10 7 8 19 4 12-5 20-1 12-13 15-8 10-20 9-13 5-22-4-12 0-16-12Q5 62 8 49 3 37 12 28q1-12 14-15 9-10 24-8Z"
        fill="#e6c98a"
      />
      <path
        d="M50 8q12-1 18 6 10 1 13 11 9 7 7 18 3 10-5 18-1 11-12 13-7 9-19 8-11 4-20-4-11 0-14-11-9-7-6-18-4-11 4-19 1-10 12-13 9-9 22-9Z"
        fill="#fffdf6"
      />
      <g fill="none" stroke="#ecd7a6" strokeWidth={6.5} strokeLinecap="round">
        <path d="M21 34q8-16 26-13 12 5 5 15-9 7-14-1" />
        <path d="M60 18q17 2 18 16-2 13-15 11-9-5-4-13" />
        <path d="M18 48q-2 16 12 20 13 1 13-11-3-10-12-6" />
        <path d="M52 52q12-8 22 2 6 13-7 19-13 2-13-9" />
        <path d="M37 80q9 6 20 3" />
      </g>
      <g fill="none" stroke="#d2b377" strokeWidth={2} strokeLinecap="round">
        <path d="M24 38q7-13 22-12M64 22q10 2 11 12M21 52q0 11 10 13M56 54q9-5 15 2" />
      </g>
    </svg>
  )
}

function Water() {
  return (
    <svg className="warung-art" viewBox="0 0 100 100" aria-hidden="true">
      <rect x={39} y={4} width={22} height={13} rx={4} fill="#2f80ed" />
      <path d="M40 17h20v5q0 5 5 9 6 5 6 13v42q0 9-9 9H38q-9 0-9-9V44q0-8 6-13 5-4 5-9Z" fill="#d4efff" />
      <path d="M32 50h36v35q0 7-7 7H39q-7 0-7-7Z" fill="#8fd3fb" />
      <rect x={29} y={48} width={42} height={24} fill="#2f80ed" />
      <path d="M50 51q8 9 8 13a8 6.500 0 0 1-16 0q0-4 8-13Z" fill="#fff" />
      <path d="M37 32q-3 4-3 11" stroke="#fff" strokeWidth={4} strokeLinecap="round" fill="none" />
    </svg>
  )
}

/** The way it is drunk here: black, in a glass, on a saucer. */
function Coffee() {
  return (
    <svg className="warung-art" viewBox="0 0 100 100" aria-hidden="true">
      <ellipse cx={47} cy={88} rx={40} ry={8} fill="#e6e9f2" />
      <ellipse cx={47} cy={85.5} rx={40} ry={7} fill="#fff" />
      <path d="M66 42h11q11 1 10 13-2 12-17 13h-7" fill="none" stroke="#cfe6f4" strokeWidth={7} strokeLinecap="round" />
      <path d="M22 30h50l-5 50q-1 6-7 6H34q-6 0-7-6Z" fill="#dff1fb" />
      <path d="M25 42h44l-3.500 36q-1 4-5 4h-27q-4 0-5-4Z" fill="#5b3218" />
      <path d="M25 42h44l-.7 7q-21 5-42.600 0Z" fill="#84512c" />
      <path d="M33 50l2 24" stroke="#fff" strokeOpacity={0.45} strokeWidth={4} strokeLinecap="round" />
      <path d="M38 24q-6-6 0-12M52 24q-6-6 0-12" stroke="#cbd0da" strokeWidth={4.5} strokeLinecap="round" fill="none" />
    </svg>
  )
}

function Soap() {
  return (
    <svg className="warung-art" viewBox="0 0 100 100" aria-hidden="true">
      <circle cx={27} cy={26} r={11} fill="#d6f1ff" />
      <circle cx={24} cy={22} r={3.4} fill="#fff" />
      <circle cx={52} cy={15} r={8} fill="#d6f1ff" />
      <circle cx={50} cy={12.5} r={2.4} fill="#fff" />
      <circle cx={74} cy={27} r={10} fill="#d6f1ff" />
      <circle cx={71} cy={23.5} r={3} fill="#fff" />
      <rect x={10} y={43} width={80} height={45} rx={20} fill="#ef7fa6" />
      <rect x={10} y={38} width={80} height={43} rx={20} fill="#ffa9c6" />
      <rect x={20} y={46} width={60} height={27} rx={13} fill="none" stroke="#ef7fa6" strokeWidth={3} />
      <path d="M50 52q3 5 8 3-3 4 0 8-5-2-8 3-3-5-8-3 3-4 0-8 5 2 8-3Z" fill="#fff" />
    </svg>
  )
}

const DRAWN: Partial<Record<GoodId, () => React.ReactNode>> = {
  kerupuk: Kerupuk,
  air: Water,
  kopi: Coffee,
  sabun: Soap,
}

export function GoodArt({ good }: { good: GoodId }) {
  const Drawn = DRAWN[good]
  if (Drawn) return <Drawn />
  return <img className="warung-art" src={emojiUrl(aboutGood(good).emoji!)} alt="" draggable={false} />
}
