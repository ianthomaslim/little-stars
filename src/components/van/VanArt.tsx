/** The pictures of the ice cream van: the van itself, an ice cream of every flavour, and the lines of a tally. */
import { emojiUrl } from '../../data/emoji'
import { COLORS, type Flavour } from '../../games/van'

/** What lies on top, so that nobody has to go by the colour alone. */
function Topping({ flavour }: { flavour: Flavour }) {
  switch (flavour) {
    case 'strawberry':
      return (
        <>
          <path d="M20 3q7 1 6 7-2 6-6 7-4-1-6-7-1-6 6-7z" fill="#e5383b" />
          <path d="M14 5q6-5 12 0-3 2-6 0-3 2-6 0z" fill="#4caf50" />
        </>
      )
    case 'mango':
      return (
        <>
          <path d="M9 13 16 4l5 6z" fill="#ffe08a" />
          <path d="M19 12 27 3l4 9z" fill="#ffd24d" />
        </>
      )
    case 'mint':
      return (
        <>
          <path d="M20 13Q8 12 10 3q11 0 10 10z" fill="#3a9d5d" />
          <path d="M20 13q12 0 11-9-11-1-11 9z" fill="#4fb873" />
        </>
      )
    case 'chocolate':
      return (
        <>
          <rect x={22} y={1} width={5} height={17} rx={2} fill="#f0c48a" transform="rotate(18 24 10)" />
          <path d="M9 19l5-5 4 5 5-5 5 6 4-5" fill="none" stroke="#fff" strokeWidth={2.2} strokeLinejoin="round" />
        </>
      )
    case 'blueberry':
      return (
        <g fill="#3b4aa8">
          <circle cx={15} cy={10} r={4.2} />
          <circle cx={24} cy={9} r={4.2} />
          <circle cx={20} cy={4.5} r={4.2} />
        </g>
      )
  }
}

export function ConeArt({ flavour }: { flavour: Flavour }) {
  const { scoop, shade } = COLORS[flavour]
  return (
    <svg viewBox="0 0 40 56" className="van-cone" aria-hidden="true">
      <path d="M8 28h24L21.500 54q-1.500 2.500-3 0z" fill="#f2b566" />
      <path d="M12 38 24 28M15 46 31 32M28 38 16 28M25 46 9 32" stroke="#d99a45" strokeWidth={1.5} />
      <path
        d="M6 26a14 14 0 1 1 28 0q1 5-3.500 5-2 3-5 .5-2.500 3-5.500 0-3 3-5.500 0-3 2.500-5-.5Q5 31 6 26z"
        fill={scoop}
      />
      <path d="M6 26q0 5 4 5 2 3 5 .5" fill="none" stroke={shade} strokeWidth={1.6} strokeLinecap="round" />
      <ellipse cx={13} cy={20} rx={2.6} ry={4} fill="#fff" opacity={0.45} transform="rotate(25 13 20)" />
      <Topping flavour={flavour} />
    </svg>
  )
}

/** Lines in bundles of five: the fifth goes across. The first `lit` of them are counted already. */
export function TallyArt({ n, lit = 0 }: { n: number; lit?: number }) {
  return (
    <>
      {Array.from({ length: Math.ceil(n / 5) }, (_, bundle) => (
        <svg key={bundle} viewBox="0 0 60 44" className="van-tally" aria-hidden="true">
          {Array.from({ length: Math.min(5, n - bundle * 5) }, (_, i) => (
            <path
              key={i}
              className={bundle * 5 + i < lit ? 'lit' : ''}
              d={i < 4 ? `M${11 + i * 12} 5q1.500 17-.5 34` : 'M3 33 57 10'}
            />
          ))}
        </svg>
      ))}
    </>
  )
}

/** The van, with a penguin who sells. */
export function VanArt({ wave }: { wave: boolean }) {
  return (
    <svg viewBox="0 0 220 150" className={`van-van ${wave ? 'wave' : ''}`} aria-hidden="true">
      <ellipse cx={108} cy={142} rx={98} ry={6} fill="#2b2a4c" opacity={0.13} />
      {/* The big one on the roof. */}
      <g transform="translate(20 0)">
        <path d="M8 24h24L21.500 46h-3z" fill="#f2b566" />
        <circle cx={20} cy={16} r={13} fill="#ff8fab" />
        <circle cx={20} cy={4.5} r={4} fill="#e5383b" />
      </g>
      <path d="M12 42h134v88H12q-6 0-6-6V48q0-6 6-6z" fill="#fff7ea" />
      <path d="M146 60h34q9 0 13 8l15 27q3 5 3 11v18q0 6-6 6h-59z" fill="#fff7ea" />
      <path d="M6 100h140v30H12q-6 0-6-6zM146 100h65v24q0 6-6 6h-59z" fill="#7bdcc0" />
      <path d="M156 70h22q5 0 8 5l12 21h-42z" fill="#bfe8ff" />
      <path d="M164 70h10l-12 26h-6V84z" fill="#fff" opacity={0.55} />
      <circle cx={205} cy={112} r={5} fill="#ffe08a" />
      {/* The window, and who is in it. */}
      <rect x={34} y={58} width={92} height={42} rx={4} fill="#5b6aa8" />
      <svg x={34} y={58} width={92} height={42}>
        <image className="van-seller" href={emojiUrl('penguin')} x={24} y={1} width={44} height={44} />
      </svg>
      <rect x={28} y={97} width={104} height={8} rx={4} fill="#f2b566" />
      <g>
        {Array.from({ length: 7 }, (_, i) => (
          <path
            key={i}
            d={`M${24 + i * 16} 46h16v15a8 8 0 0 1-16 0z`}
            fill={i % 2 === 0 ? '#ff8fab' : '#fff'}
            stroke="#f3d9de"
            strokeWidth={0.8}
          />
        ))}
      </g>
      {[46, 168].map((x) => (
        <g key={x} transform={`translate(${x} 130)`}>
          <circle r={15} fill="#3c3a5c" />
          <circle r={7} fill="#d9dcec" />
        </g>
      ))}
    </svg>
  )
}
