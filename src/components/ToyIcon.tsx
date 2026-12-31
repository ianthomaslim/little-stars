/** The picture of each toy, on the shelf and on the home screen, and the box they all live in. */
import { emojiUrl } from '../data/emoji'
import type { ToyId } from '../data/toys'

/** Little lines all round, like something that bursts open. */
const Burst = ({ x, y, r, colour, n = 10 }: { x: number; y: number; r: number; colour: string; n?: number }) => (
  <g stroke={colour} strokeWidth={r * 0.17} strokeLinecap="round">
    {Array.from({ length: n }, (_, i) => {
      const a = (i / n) * Math.PI * 2
      const [c, s] = [Math.cos(a), Math.sin(a)]
      return <path key={i} d={`M${x + c * r * 0.42} ${y + s * r * 0.42}L${x + c * r} ${y + s * r}`} />
    })}
  </g>
)

export function ToyIcon({ toy }: { toy: ToyId }) {
  switch (toy) {
    case 'fireworks':
      return (
        <svg viewBox="0 0 100 70" className="game-icon" aria-hidden="true">
          <path
            d="M31 70q-3 -20 0 -34M66 70q2 -12 0 -22"
            stroke="#ffe9a8"
            strokeWidth={2.4}
            strokeDasharray="1 5"
            fill="none"
            strokeLinecap="round"
          />
          <Burst x={31} y={24} r={21} colour="#ff8ad4" n={12} />
          <Burst x={31} y={24} r={10} colour="#fff" n={8} />
          <Burst x={68} y={38} r={17} colour="#ffe066" n={10} />
          <Burst x={82} y={14} r={11} colour="#5ff08a" n={9} />
          <circle cx={54} cy={8} r={1.8} fill="#fff" />
          <circle cx={9} cy={52} r={1.8} fill="#fff" />
          <circle cx={92} cy={60} r={1.8} fill="#fff" />
        </svg>
      )
    case 'mirror':
      return (
        <svg viewBox="0 0 100 70" className="game-icon" aria-hidden="true">
          {Array.from({ length: 6 }, (_, i) => (
            <g key={i} transform={`rotate(${i * 60} 50 35)`} fill="none" strokeLinecap="round" strokeWidth={2.6}>
              <path d="M50 35Q38 20 50 5 62 20 50 35" stroke="#ffe066" />
              <path d="M50 24q-6 -5 -3 -11M50 24q6 -5 3 -11" stroke="#5cf0ff" />
              <circle cx={50 + 15.5} cy={35 - 26.8} r={2.6} fill="#fff" stroke="none" />
            </g>
          ))}
          <circle cx={50} cy={35} r={5} fill="#ff8ad4" />
        </svg>
      )
    case 'band':
      return (
        <svg viewBox="0 0 100 70" className="game-icon" aria-hidden="true">
          {['#ff5a5f', '#ffb52e', '#ffe066', '#5fd38a', '#4db4ff', '#b98bff'].map((colour, i) => (
            <rect
              key={colour}
              x={8 + i * 14.2}
              y={36 + i * 1.5}
              width={11.5}
              height={32 - i * 3}
              rx={3.5}
              fill={colour}
            />
          ))}
          <image href={emojiUrl('elephant')} x={6} y={4} width={30} height={30} />
          <image href={emojiUrl('cat')} x={36} y={3} width={28} height={28} />
          <image href={emojiUrl('bird')} x={66} y={5} width={27} height={27} />
        </svg>
      )
    case 'kitchen':
      return (
        <svg viewBox="0 0 100 70" className="game-icon" aria-hidden="true">
          <ellipse cx={50} cy={64} rx={40} ry={5} fill="#fff" />
          <path d="M20 40h60v20q-30 8-60 0z" fill="#ee7a98" />
          <path d="M20 40v9q5 7 10 0t10 0 10 0 10 0 10 0 10 0v-9z" fill="#ff9db5" />
          <ellipse cx={50} cy={40} rx={30} ry={6} fill="#ffb7c9" />
          <path d="M31 24h38v14q-19 6-38 0z" fill="#eed79f" />
          <ellipse cx={50} cy={24} rx={19} ry={4.5} fill="#fff6e0" />
          <image href={emojiUrl('strawberry')} x={41} y={6} width={18} height={18} />
          <image href={emojiUrl('cherries')} x={22} y={28} width={13} height={13} />
          <image href={emojiUrl('kiwi')} x={66} y={29} width={12} height={12} />
        </svg>
      )
  }
}

/** The box itself, open, with some of them looking out. */
export function ToyBoxIcon() {
  return (
    <svg viewBox="0 0 100 70" className="game-icon" aria-hidden="true">
      <path d="M14 26 24 8q26 -7 52 0l10 18z" fill="#c4562f" />
      <path d="M20 26 28 12q22 -5 44 0l8 14z" fill="#8c3a1e" />
      <image href={emojiUrl('teddy')} x={33} y={4} width={34} height={34} />
      <image href={emojiUrl('ball')} x={15} y={14} width={21} height={21} />
      <image href={emojiUrl('kite')} x={64} y={8} width={24} height={24} />
      <path d="M8 28h84l-5 36q-.6 4 -5 4H18q-4.4 0 -5 -4z" fill="#ffc531" />
      <path d="M8 28h84l-1 8H9z" fill="#e0a100" />
      <path d="M50 42l3.5 7.3 8 .9-6 5.5 1.7 7.9-7.2-4-7.2 4 1.7-7.9-6-5.5 8-.9z" fill="#fff" />
    </svg>
  )
}
