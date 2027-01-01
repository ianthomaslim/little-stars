/**
 * The money of the warung, drawn for it: each note in the colour it has in real life, with its number large and an
 * animal of Indonesia. The thousands stand out, and the noughts after them are small.
 */
import { isCoin, MONEY, type Money, type Note } from '../../data/warung'

const PAPER: Record<Note, { paper: string; light: string; edge: string; ink: string }> = {
  n1000: { paper: '#cddc5b', light: '#eef5b4', edge: '#94a52c', ink: '#46530c' },
  n2000: { paper: '#c3cad3', light: '#eceff3', edge: '#8793a1', ink: '#3b4654' },
  n5000: { paper: '#eba463', light: '#fde0c0', edge: '#bd7132', ink: '#63310b' },
  n10000: { paper: '#bb9fe6', light: '#ebe0fb', edge: '#8360bd', ink: '#42246f' },
  n20000: { paper: '#6fc98a', light: '#d2f3dc', edge: '#35915a', ink: '#0d4a26' },
}

function Turtle() {
  return (
    <g>
      <path d="M22 26Q4 14 3 30q9 9 21 7ZM58 26Q76 14 77 30q-9 9-21 7Z" fill="#8fae3a" />
      <path d="M25 58q-12 4-13 15 12 1 19-9ZM55 58q12 4 13 15-12 1-19-9Z" fill="#8fae3a" />
      <path d="M40 3c-7 0-10 5-10 10 0 6 4 10 10 10s10-4 10-10c0-5-3-10-10-10Z" fill="#a8c84c" />
      <circle cx={35} cy={10} r={2.2} fill="#2c330c" />
      <circle cx={45} cy={10} r={2.2} fill="#2c330c" />
      <ellipse cx={40} cy={45} rx={22} ry={26} fill="#5f7d22" />
      <path d="M40 27l11 8v14l-11 8-11-8V35Z" fill="#86a638" />
      <path
        d="M40 19v8M51 35l9-4M51 49l9 5M40 57v13M29 49l-9 5M29 35l-9-4"
        stroke="#86a638"
        strokeWidth={3}
        strokeLinecap="round"
      />
    </g>
  )
}

export function Orangutan() {
  return (
    <g>
      <path d="M40 2C18 2 6 18 6 40c0 24 14 36 34 36s34-12 34-36C74 18 62 2 40 2Z" fill="#c4622d" />
      <path d="M33 4q3-6 7-1 5-5 7 1l-3 6h-8Z" fill="#a94f20" />
      <path
        d="M40 17c-9-6-24 0-24 17 0 8 4 12 7 15 0 14 8 22 17 22s17-8 17-22c3-3 7-7 7-15 0-17-15-23-24-17Z"
        fill="#8a6a58"
      />
      <path d="M40 24c-7-4-16-1-16 9 0 6 5 9 9 9h14c4 0 9-3 9-9 0-10-9-13-16-9Z" fill="#c9a48c" />
      <circle cx={32.5} cy={33} r={3.6} fill="#2a1a12" />
      <circle cx={47.5} cy={33} r={3.6} fill="#2a1a12" />
      <circle cx={33.8} cy={31.7} r={1.2} fill="#fff" />
      <circle cx={48.8} cy={31.7} r={1.2} fill="#fff" />
      <ellipse cx={40} cy={54} rx={15} ry={12.5} fill="#dcbda6" />
      <path
        d="M36 47.500q-1 2 1 2.500M44 47.500q1 2-1 2.500"
        stroke="#5a3d2e"
        strokeWidth={2}
        strokeLinecap="round"
        fill="none"
      />
      <path d="M31 56q9 8 18 0" stroke="#5a3d2e" strokeWidth={2.6} strokeLinecap="round" fill="none" />
    </g>
  )
}

export function Komodo() {
  return (
    <g>
      <path d="M4 62q12 8 26 2 8-4 12-14" fill="none" stroke="#7d6a45" strokeWidth={9} strokeLinecap="round" />
      <path d="M24 56q-2-22 16-28 12-4 18-13 5-7 13-4 7 3 6 10l-9 5q-3 18-14 27-14 11-30 3Z" fill="#8f7a50" />
      <path d="M33 58q-3 8-9 12h12q4-6 5-12ZM53 46q4 8 2 16h11q0-10-5-20Z" fill="#7d6a45" />
      <path d="M31 51q3-13 15-16 9-2 15-10-1 15-11 22-9 6-19 4Z" fill="#b7a274" />
      <circle cx={67} cy={15.5} r={2.6} fill="#2d2413" />
      <path d="M77 21q5-1 6 3M77 21q5 1 4 5" stroke="#d9534f" strokeWidth={2} strokeLinecap="round" fill="none" />
      <path
        d="M30 43l2-5 4 2 1-6 5 2 2-6 5 1 2-6 4 0"
        fill="none"
        stroke="#64542f"
        strokeWidth={2.5}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </g>
  )
}

/** The bird of paradise, with its long golden feathers. */
export function Cendrawasih() {
  return (
    <g>
      <path d="M36 34Q18 38 8 74 30 70 42 50Z" fill="#ffd34d" />
      <path d="M38 36Q26 48 24 78 42 66 48 50Z" fill="#ffb92e" />
      <path d="M42 38q-4 18 2 38 12-16 10-32Z" fill="#ffe28a" />
      <path
        d="M16 66Q24 48 36 40M28 70q4-16 13-26"
        stroke="#e39a12"
        strokeWidth={1.8}
        fill="none"
        strokeLinecap="round"
      />
      <path d="M32 40Q26 22 44 14q12-4 18 5 4 12-4 22-9 11-20 8-5-2-6-9Z" fill="#8a4b2a" />
      <path d="M46 12q12-5 18 6 1 7-5 9-13 2-16-5-1-7 3-10Z" fill="#ffd34d" />
      <path d="M47 26q8 6 14-1 1 9-6 11-8-1-8-10Z" fill="#1f9d6a" />
      <path d="M63 17l13 3-12 6Z" fill="#7fb4d8" />
      <circle cx={57} cy={18} r={2.7} fill="#2a1a12" />
    </g>
  )
}

function Hornbill() {
  return (
    <g>
      <path d="M8 78Q8 46 30 40l20 2q10 18 2 36Z" fill="#2c3136" />
      <path d="M8 78q2-10 6-17l9 17Z" fill="#f4f1e6" />
      <path d="M26 44Q20 16 42 14q16 0 17 15 0 14-12 18-10 3-21-3Z" fill="#f4ecd2" />
      <path d="M28 40Q20 22 34 15q-8 14 2 30Z" fill="#8a4526" />
      <path d="M50 24q18-5 28 14-15-1-27 2-5-8-1-16Z" fill="#ffc531" />
      <path d="M51 31q13-1 25 6" stroke="#d98a12" strokeWidth={2.2} fill="none" strokeLinecap="round" />
      <path d="M36 15q8-12 28-9-2 8-6 14-4 5-10 5-9-2-12-10Z" fill="#f0593e" />
      <path d="M43 13q7-5 16-4" stroke="#ff9a7c" strokeWidth={2.4} fill="none" strokeLinecap="round" />
      <circle cx={43} cy={27} r={3.4} fill="#2a1a12" />
      <circle cx={44.2} cy={25.8} r={1.1} fill="#fff" />
      <path d="M22 52q8 12 24 12" stroke="#4b535a" strokeWidth={3} fill="none" strokeLinecap="round" />
    </g>
  )
}

const ANIMALS: Record<Note, () => React.ReactNode> = {
  n1000: Turtle,
  n2000: Orangutan,
  n5000: Komodo,
  n10000: Cendrawasih,
  n20000: Hornbill,
}

function NoteArt({ note }: { note: Note }) {
  const { paper, light, edge, ink } = PAPER[note]
  const Animal = ANIMALS[note]
  const thousands = MONEY[note] / 1000
  const [big, small] = thousands < 10 ? [62, 31] : [51, 27]
  return (
    <svg className="warung-art" viewBox="0 0 204 100" aria-hidden="true">
      <rect x={1} y={4} width={202} height={95} rx={12} fill="#00000026" />
      <rect x={2} y={1} width={200} height={94} rx={11} fill={edge} />
      <rect x={6} y={5} width={192} height={86} rx={8} fill={paper} />
      <path d="M6 74q15-12 30 0t30 0 30 0 30 0 30 0 30 0 12-5V83q0 8-8 8H14q-8 0-8-8Z" fill={light} opacity={0.55} />
      <path d="M12 12h56" stroke={light} strokeWidth={4} strokeLinecap="round" strokeDasharray="0.1 9" />
      <ellipse cx={159} cy={48} rx={36} ry={39} fill={light} />
      <svg x={126} y={13} width={66} height={70} viewBox="0 0 82 82">
        <Animal />
      </svg>
      <text x={thousands < 10 ? 18 : 12} y={67} fill={ink} className="warung-number" fontWeight={700} fontSize={big}>
        {thousands}
        <tspan fontSize={small}>.000</tspan>
      </text>
    </svg>
  )
}

/** The small one is of brass, with a flower; the large one is of silver, with a palm. */
function CoinArt({ coin }: { coin: 'c500' | 'c1000' }) {
  const half = coin === 'c500'
  const [edge, metal, light, ink] = half
    ? ['#a9781c', '#f2c14b', '#ffe190', '#5c3d05']
    : ['#7f8b9b', '#d5dce5', '#f5f8fb', '#35404e']
  return (
    <svg className="warung-art" viewBox="0 0 100 100" aria-hidden="true">
      <circle cx={50} cy={53} r={half ? 42 : 46} fill="#00000026" />
      <circle cx={50} cy={50} r={half ? 42 : 46} fill={edge} />
      <circle cx={50} cy={48.5} r={half ? 39 : 43} fill={metal} />
      <circle cx={50} cy={48.5} r={half ? 32 : 36} fill={light} />
      {half ? (
        <g transform="translate(50 29)">
          {[0, 72, 144, 216, 288].map((turn) => (
            <ellipse
              key={turn}
              cx={0}
              cy={-6}
              rx={3.8}
              ry={6}
              fill="#fff"
              stroke="#e0a92f"
              strokeWidth={1}
              transform={`rotate(${turn})`}
            />
          ))}
          <circle r={2.6} fill="#f0a81e" />
        </g>
      ) : (
        <g fill="none" strokeLinecap="round" transform="translate(0 -5)">
          <path d="M50 42q-2-9 1-17" stroke="#8a6a45" strokeWidth={3.5} />
          <path d="M51 25q-9-7-16 1M51 25q9-7 16 1M51 25q-8 0-11 9M51 25q8 0 11 9" stroke="#3f9a5a" strokeWidth={3.6} />
        </g>
      )}
      <text
        x={50}
        y={half ? 68 : 72}
        textAnchor="middle"
        fill={ink}
        className="warung-number"
        fontWeight={700}
        fontSize={half ? 33 : 43}
      >
        {half ? '500' : '1'}
        {!half && <tspan fontSize={23}>.000</tspan>}
      </text>
    </svg>
  )
}

export function MoneyArt({ money }: { money: Money }) {
  return isCoin(money) ? <CoinArt coin={money} /> : <NoteArt note={money} />
}
