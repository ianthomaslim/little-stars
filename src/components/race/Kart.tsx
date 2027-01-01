/** An animal in its go-kart, seen from the side. It drives to the right. */
import { emojiUrl, type EmojiId } from '../../data/emoji'
import { PAINTS } from './paints'

const SPOKES = [0, 60, 120]
function Wheel({ x, y, r }: { x: number; y: number; r: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <g className="kart-wheel">
        <circle r={r} fill="#33384A" />
        <circle r={r * 0.56} fill="#E9EDF5" />
        {SPOKES.map((turn) => (
          <path
            key={turn}
            d={`M${-r * 0.5} 0H${r * 0.5}`}
            transform={`rotate(${turn})`}
            stroke="#8D96AC"
            strokeWidth={r * 0.17}
          />
        ))}
        <circle r={r * 0.18} fill="#5B6378" />
      </g>
    </g>
  )
}

/** `who`: an animal, or null for whatever is put in from outside. */
export function KartArt({ who, body, dark }: { who: EmojiId | null; body?: string; dark?: string }) {
  const paint = who ? PAINTS[who] : undefined
  const [main, shade] = [body ?? paint?.[0] ?? '#FFC531', dark ?? paint?.[1] ?? '#D99100']
  return (
    <svg viewBox="0 0 110 92" className="kart-art" aria-hidden="true">
      <ellipse cx={55} cy={87} rx={50} ry={4.5} fill="#1E2233" opacity={0.18} />
      <g className="kart-body">
        {/* the seat and the wing behind it */}
        <path d="M17 62L9 40" stroke={shade} strokeWidth={4} strokeLinecap="round" />
        <rect x={0} y={33} width={21} height={8} rx={4} fill={main} stroke={shade} strokeWidth={2} />
        <path d="M27 72Q20 46 29 40Q36 38 38 50L42 72Z" fill="#3E4358" />
        {who && <image className="kart-head" href={emojiUrl(who)} x={27} y={6} width={48} height={48} />}
        {/* the wheel she steers with */}
        <path d="M78 62L70 46" stroke="#3E4358" strokeWidth={3} />
        <path d="M65 50L75 42" stroke="#33384A" strokeWidth={4.5} strokeLinecap="round" />
        <path
          d="M7 76V60Q7 54 14 54H30Q36 54 39 58Q43 62 50 62H62Q69 62 73 57Q76 53 84 55Q101 59 107 70Q109 78 100 78H12Q7 78 7 76Z"
          fill={main}
          stroke={shade}
          strokeWidth={2.5}
          strokeLinejoin="round"
        />
        <path
          d="M44 70H98Q103 70 104 73"
          fill="none"
          stroke="#fff"
          strokeWidth={3.4}
          strokeLinecap="round"
          opacity={0.85}
        />
        <circle cx={101} cy={66} r={3.2} fill="#FFF6BF" stroke={shade} strokeWidth={1.2} />
      </g>
      <Wheel x={25} y={76} r={13.5} />
      <Wheel x={86} y={78} r={11.5} />
    </svg>
  )
}
