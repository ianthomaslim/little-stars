/** Who sails along, each sitting or standing in a square of 100: animals that live on one of the islands. */
import { emojiUrl, type EmojiId } from '../../data/emoji'
import type { WargaId } from '../../data/nusantara'
import { Cendrawasih, Komodo, Orangutan } from '../warung/MoneyArt'

const DARK = '#2b1d14'

function Eyes({ x = 9, y, r = 3.4, at = 50 }: { x?: number; y: number; r?: number; at?: number }) {
  return (
    <>
      {[at - x, at + x].map((cx) => (
        <g key={cx}>
          <circle cx={cx} cy={y} r={r} fill={DARK} />
          <circle cx={cx + r * 0.32} cy={y - r * 0.36} r={r * 0.34} fill="#fff" />
        </g>
      ))}
    </>
  )
}

/** The proboscis monkey: nobody has a longer nose. */
function Bekantan() {
  return (
    <g strokeLinecap="round">
      <path d="M72 82q20-2 20-24 0-12-8-16" fill="none" stroke="#cfc6bb" strokeWidth={7} />
      <path d="M34 92q-10 0-12-6M66 92q10 0 12-6" stroke="#bdb2a5" strokeWidth={9} fill="none" />
      <ellipse cx={50} cy={72} rx={24} ry={24} fill="#c77a43" />
      <ellipse cx={50} cy={77} rx={16.5} ry={18} fill="#f3dfc4" />
      <path d="M29 62q-9 10-3 20M71 62q9 10 3 20" stroke="#bdb2a5" strokeWidth={8} fill="none" />
      <circle cx={27.5} cy={37} r={5.5} fill="#e6a47c" />
      <circle cx={72.5} cy={37} r={5.5} fill="#e6a47c" />
      <path d="M50 6C32 6 26 20 27 34c1 16 10 25 23 25s22-9 23-25C74 20 68 6 50 6Z" fill="#b25a2a" />
      <path d="M50 21c-12-6-19 3-18 13 1 12 8 21 18 21s17-9 18-21c1-10-6-19-18-13Z" fill="#f2bd97" />
      <Eyes y={31} />
      <path d="M33 48q17 16 34 0" stroke="#8d4a2b" strokeWidth={2.6} fill="none" />
      <path d="M46 29q-10 13-8 23 3 10 12 10t12-10q2-10-8-23-4-3-8 0Z" fill="#e5946b" />
      <path d="M46 56v1.500M54 56v1.500" stroke="#8d4a2b" strokeWidth={2.8} />
      <path d="M47 32q-5 8-5 16" stroke="#f7c9aa" strokeWidth={3} fill="none" />
    </g>
  )
}

/** The tarsier, with eyes as big as its belly. */
function Tarsius() {
  return (
    <g strokeLinecap="round">
      <path d="M62 84q24 6 26-16 1-14-4-22" fill="none" stroke="#a8835c" strokeWidth={4} />
      <path d="M84 48q-5-8 0-15 6 5 4 14Z" fill="#7d5c3c" />
      <path d="M36 78q-16 2-14 14h18M64 78q16 2 14 14H60" fill="#b08a62" />
      <ellipse cx={50} cy={74} rx={17} ry={20} fill="#b9946b" />
      <ellipse cx={50} cy={79} rx={11} ry={14} fill="#ead9bd" />
      <path d="M16 12q-10 12-2 26l16-4ZM84 12q10 12 2 26l-16-4Z" fill="#a8835c" />
      <path d="M17 18q-5 9 0 17l9-4ZM83 18q5 9 0 17l-9-4Z" fill="#e8b79c" />
      <path d="M50 8C26 8 12 20 12 36s16 25 38 25 38-9 38-25S74 8 50 8Z" fill="#b9946b" />
      <circle cx={33} cy={35} r={17} fill="#f2e6cf" />
      <circle cx={67} cy={35} r={17} fill="#f2e6cf" />
      <circle cx={33} cy={35} r={14} fill="#e58a1f" />
      <circle cx={67} cy={35} r={14} fill="#e58a1f" />
      <circle cx={34.5} cy={35} r={7.5} fill={DARK} />
      <circle cx={65.5} cy={35} r={7.5} fill={DARK} />
      <circle cx={37.5} cy={31.5} r={2.6} fill="#fff" />
      <circle cx={68.5} cy={31.5} r={2.6} fill="#fff" />
      <path d="M50 42l-4 6h8Z" fill="#8d6340" />
      <path d="M43 52q7 5 14 0" stroke="#8d6340" strokeWidth={2.4} fill="none" />
      <path d="M36 70q-8 4-6 12M64 70q8 4 6 12" stroke="#a8835c" strokeWidth={6} fill="none" />
      <path d="M28 83l-3 4M31 84l-1 5M35 83l2 4M72 83l3 4M69 84l1 5M65 83l-2 4" stroke="#8d6340" strokeWidth={2.6} />
    </g>
  )
}

/** The anoa: a buffalo no bigger than a goat, with white socks. */
function Anoa() {
  return (
    <g strokeLinecap="round" strokeLinejoin="round">
      <path d="M84 50q9 4 7 18" stroke="#4a3528" strokeWidth={3.5} fill="none" />
      <path d="M91 66q4 6 0 10-4-4 0-10Z" fill="#2f2119" />
      <path d="M40 66v22M52 70v18M70 70v18M80 64v24" stroke="#4a3528" strokeWidth={8} />
      <path d="M40 80v6M52 80v6M70 80v6M80 80v6" stroke="#f2e9db" strokeWidth={8} strokeLinecap="butt" />
      <path d="M40 90v1M52 90v1M70 90v1M80 90v1" stroke="#2f2119" strokeWidth={8} />
      <path d="M30 50q2-12 20-11h24q14 1 14 16 0 18-18 20H46q-16-2-16-25Z" fill="#5b4232" />
      <path d="M23 24Q18 10 27 2q1 12 6 20ZM45 24Q50 10 41 2q-1 12-6 20Z" fill="#cdbb9f" />
      <path d="M17 29Q5 25 3 33q8 7 16 3ZM51 29q12-4 14 4-8 7-16 3Z" fill="#4a3528" />
      <path d="M34 18q-18 0-17 18 2 24 17 28 15-4 17-28 1-18-17-18Z" fill="#5b4232" />
      <path d="M34 46q-11 0-10 10 3 9 10 9t10-9q1-10-10-10Z" fill="#3d2b20" />
      <path d="M22 43q3 3 5 2M46 43q-3 3-5 2" stroke="#f2e9db" strokeWidth={4} />
      <Eyes y={34} x={8} r={3.2} at={34} />
      <path d="M30 54v1.500M38 54v1.500" stroke="#8b6b56" strokeWidth={3} />
      <path d="M30 60q4 2 8 0" stroke="#8b6b56" strokeWidth={2.2} fill="none" />
      <path d="M30 76q7 5 14 0" stroke="#f2e9db" strokeWidth={0} fill="none" />
    </g>
  )
}

/** The Bali starling: snow-white, with blue round its eyes. */
function Jalak() {
  return (
    <g strokeLinecap="round" strokeLinejoin="round">
      <path d="M46 78v13M56 77v14M40 92h10M51 92h10" stroke="#8fa0ad" strokeWidth={3.6} fill="none" />
      <path d="M70 62l24 18-4 8-28-12Z" fill="#fff" />
      <path d="M84 72l10 8-4 8-12-5Z" fill="#26292e" />
      <path d="M26 52q0-22 22-24 22 2 30 26 2 20-20 27-28 2-32-29Z" fill="#fff" />
      <path d="M44 50q16-6 34 8l8 14q-22 6-36-4-7-8-6-18Z" fill="#e9eef2" />
      <path d="M74 62l12 10q-9 3-17 1Z" fill="#26292e" />
      <path d="M36 14q16-16 34-10-6 4-8 8 6 0 9 4-10 2-14 12Z" fill="#fff" />
      <path d="M42 13q10-8 20-7M45 18q9-6 17-4" stroke="#d5dde3" strokeWidth={2} fill="none" />
      <path d="M38 12q-18 0-19 18 1 18 18 20 20-1 20-20-1-17-19-18Z" fill="#fff" />
      <path d="M26 24q8-9 22-1 2 8-6 11-12 2-16-10Z" fill="#3b8fdc" />
      <circle cx={37} cy={26} r={4.4} fill={DARK} />
      <circle cx={38.5} cy={24.4} r={1.4} fill="#fff" />
      <path d="M21 27L4 32q8 7 19 5Z" fill="#a7b0a0" />
      <path d="M5 32l15 1" stroke="#7d8777" strokeWidth={1.8} />
      <path d="M8 31.500l-4 .5 5 3Z" fill="#e2b13c" />
      <path d="M34 62q8 8 18 8" stroke="#dbe2e7" strokeWidth={2.4} fill="none" />
    </g>
  )
}

/** The cockatoo of the Moluccas, pink as a prawn cracker, with its crest up. */
function Kakatua() {
  return (
    <g strokeLinecap="round" strokeLinejoin="round">
      <path d="M44 82v8M58 82v8M38 91h11M53 91h11" stroke="#7c8288" strokeWidth={4} fill="none" />
      <path d="M62 74l20 16-16 3-12-12Z" fill="#f6cdbf" />
      <path d="M40 22Q22 14 26 0q8 2 12 8Q40-2 50 0q-2 8 2 12 8-8 16-4-4 10-16 16Z" fill="#f4775c" />
      <path d="M42 20Q32 12 33 5q6 4 10 12ZM48 18q-2-9 1-14 3 6 3 13Z" fill="#ffb19c" />
      <path d="M50 16c-16 0-22 12-21 24-6 8-6 44 21 46 28-1 27-36 22-46 0-14-6-24-22-24Z" fill="#fbe0d7" />
      <path d="M66 46q18 14 8 36-12 2-16-12-1-14 8-24Z" fill="#f6cdbf" />
      <path d="M67 56q6 8 4 18M62 62q3 7 3 12" stroke="#e9b2a0" strokeWidth={2.4} fill="none" />
      <circle cx={53} cy={33} r={7} fill="#fff" />
      <circle cx={53} cy={33} r={4.2} fill={DARK} />
      <circle cx={54.5} cy={31.4} r={1.4} fill="#fff" />
      <path d="M38 30q-16-2-20 10 0 9 7 13 1-7 7-7l7-2Z" fill="#3a3d42" />
      <path d="M32 46q5 1 4 8-6 0-7-4Z" fill="#54585e" />
      <ellipse cx={45} cy={46} rx={5} ry={3.6} fill="#f9b9a6" />
      <path d="M36 62q8 6 16 2M38 72q7 5 14 2" stroke="#f0c5b6" strokeWidth={2.4} fill="none" />
    </g>
  )
}

/** The tree kangaroo of Papua: up on its branch, and its long tail hangs down. */
function Kanguru() {
  return (
    <g strokeLinecap="round" strokeLinejoin="round">
      <path d="M70 66q22 0 20 20-1 8-6 12" fill="none" stroke="#d69a4c" strokeWidth={8} />
      <path d="M0 80q44-9 100-2v8q-54-7-100 2Z" fill="#8a5a34" />
      <path d="M16 78q-6-11-15-10 2 10 12 13ZM22 84q-9 1-11 10 9 1 14-8Z" fill="#57a95b" />
      <ellipse cx={52} cy={61} rx={22} ry={22} fill="#a55827" />
      <ellipse cx={50} cy={64} rx={13.5} ry={17} fill="#f3cf8d" />
      <path d="M34 54q-11 8-8 20M68 54q11 8 8 20" stroke="#8d4a20" strokeWidth={7} fill="none" />
      <path d="M24 76l-2 5M28 77l0 5M74 76l-1 5M78 76l2 5" stroke="#3b2416" strokeWidth={2.6} />
      <path d="M36 77q-10 1-11 8h20q1-6-9-8ZM66 77q10 1 11 8H57q-1-6 9-8Z" fill="#7d4320" />
      <path d="M37 18Q28 8 34 0q9 3 11 13ZM63 18Q72 8 66 0q-9 3-11 13Z" fill="#a55827" />
      <path d="M38 14q-4-6-2-10 4 3 5 8ZM62 14q4-6 2-10-4 3-5 8Z" fill="#f0b79b" />
      <path d="M50 8c-14 0-19 9-17 19 2 9 8 21 17 21s15-12 17-21C69 17 64 8 50 8Z" fill="#a55827" />
      <path d="M50 9q-5 12-4 20h8q1-8-4-20Z" fill="#c77a43" />
      <path d="M50 28c-7 0-10 5-9 11 1 7 5 11 9 11s8-4 9-11c1-6-2-11-9-11Z" fill="#f6dcc0" />
      <Eyes y={25} x={10} r={3.6} />
      <path d="M45.500 37q4.500-3 9 0-1 4.500-4.500 4.500t-4.500-4.500Z" fill="#3b2416" />
      <path d="M50 42v1.500q-3 3.500-6 1M50 43.500q3 3.500 6 1" stroke="#8d4a20" strokeWidth={2} fill="none" />
    </g>
  )
}

const DRAWN: Partial<Record<WargaId, () => React.ReactNode>> = {
  bekantan: Bekantan,
  tarsius: Tarsius,
  anoa: Anoa,
  jalak: Jalak,
  kakatua: Kakatua,
  kanguru: Kanguru,
}
/** Drawn for the notes of the warung, in a smaller square. */
const ON_NOTES: Partial<Record<WargaId, () => React.ReactNode>> = {
  orangutan: Orangutan,
  komodo: Komodo,
  cenderawasih: Cendrawasih,
}
const PICTURE: Partial<Record<WargaId, EmojiId>> = { harimau: 'tiger', gajah: 'elephant', badak: 'rhino' }

export function WargaArt({ who }: { who: WargaId }) {
  const picture = PICTURE[who]
  if (picture) return <img className="pulau-art" src={emojiUrl(picture)} alt="" draggable={false} />
  const Own = DRAWN[who]
  const Note = ON_NOTES[who]
  return (
    <svg className="pulau-art" viewBox={Own ? '0 0 100 100' : '-3 -4 92 88'} aria-hidden="true">
      {Own ? <Own /> : Note ? <Note /> : null}
    </svg>
  )
}
