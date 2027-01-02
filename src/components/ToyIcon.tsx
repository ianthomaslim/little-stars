/** The picture of each toy, on the shelf and on the home screen, and the box they all live in. */
import { emojiUrl } from '../data/emoji'
import type { ToyId } from '../data/toys'
import { PetParts } from '../toys/PetArt'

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
    case 'dinos':
      return <DinoIcon />
    case 'space':
      return <SpaceIcon />
    case 'globe':
      return <TripIcon />
    case 'pet':
      return <PetIcon />
    case 'weather':
      return <WeatherIcon />
    case 'snakes':
      return <SnakesIcon />
    case 'rows':
      return <RowsIcon />
    case 'pots':
      return <PotsIcon />
    case 'batik':
      return <BatikIcon />
    case 'paper':
      return <PaperIcon />
    case 'cards':
      return <CardsIcon />
    case 'flip':
      return <FlipIcon />
    case 'snow':
      return <SnowIcon />
    case 'hunt':
      return <HuntIcon />
    case 'mixups':
      return <MixupsIcon />
    case 'congklak':
      return <CongklakIcon />
    case 'garden':
      return (
        <svg viewBox="0 0 100 70" className="game-icon" aria-hidden="true">
          <circle cx={84} cy={14} r={9} fill="#ffd64a" />
          <path d="M4 70C10 52 34 50 50 52C70 50 92 52 96 70Z" fill="#8a5734" />
          <path d="M14 60C34 54 66 54 86 60" stroke="#b98558" strokeWidth={2.4} strokeLinecap="round" fill="none" />
          <g stroke="#9fe07e" strokeWidth={3.4} strokeLinecap="round" fill="none">
            <path d="M50 57C51 46 49 38 50 28M24 60V42M77 60V46" />
          </g>
          <g fill="#9fe07e">
            <path d="M50 48C55 40 63 41 66 45C61 50 55 51 50 48ZM50 44C45 36 38 37 35 41C39 46 45 47 50 44ZM24 54C28 48 34 49 36 52C32 56 28 57 24 54ZM77 56C73 50 67 51 65 54C69 58 73 59 77 56Z" />
          </g>
          {Array.from({ length: 12 }, (_, i) => (
            <ellipse
              key={i}
              cx={50}
              cy={9.4}
              rx={3.6}
              ry={7}
              fill={i % 2 ? '#ffb41f' : '#ffd84d'}
              transform={`rotate(${i * 30} 50 20)`}
            />
          ))}
          <circle cx={50} cy={20} r={6.6} fill="#7c4a22" />
          <path d="M15 30C19 33 21 33 24 27C27 33 29 33 33 30C34 40 30 45 24 45C18 45 14 40 15 30Z" fill="#ff7fa6" />
          <path d="M70 41C70 36 84 36 84 41C84 47 79 52 77 53C75 52 70 47 70 41Z" fill="#f0405a" />
          <path d="M70 39Q77 33 84 39Q77 43 70 39Z" fill="#6fca55" />
          <path d="M74 44h0M80 44h0M77 48h0" stroke="#ffe08a" strokeWidth={1.6} strokeLinecap="round" />
        </svg>
      )
    case 'theatre':
      return (
        <svg viewBox="0 0 100 70" className="game-icon" aria-hidden="true">
          <path d="M0 0H100V70H0Z" fill="#9bdcfb" />
          <path d="M0 48Q26 38 52 47T100 44V70H0Z" fill="#7ccb6b" />
          <circle cx={71} cy={16} r={6} fill="#ffe066" />
          <image href={emojiUrl('rabbit')} x={25} y={24} width={26} height={26} />
          <path d="M31 48h14l4 16H27z" fill="#4b8dff" />
          <image href={emojiUrl('bear')} x={51} y={25} width={26} height={26} />
          <path d="M57 49h14l4 16H53z" fill="#f0555b" />
          <path d="M0 0H22Q20 36 4 70H0Z" fill="#c22f47" />
          <path d="M100 0H78Q80 36 96 70H100Z" fill="#c22f47" />
          <path
            d="M8 0Q9 34 2 62M15 0Q15 30 7 58M92 0Q91 34 98 62M85 0Q85 30 93 58"
            stroke="#8f1a31"
            strokeWidth={2}
            fill="none"
          />
          <path
            d="M0 0H100V7Q93.8 15 87.5 7 81.3 15 75 7 68.8 15 62.5 7 56.3 15 50 7 43.8 15 37.5 7 31.3 15 25 7 18.8 15 12.5 7 6.3 15 0 7Z"
            fill="#a83246"
          />
          <path d="M0 64H100V70H0Z" fill="#b0702a" />
        </svg>
      )
    case 'blocks':
      return (
        <svg viewBox="0 0 100 70" className="game-icon" aria-hidden="true">
          <path d="M33 38l15 8v15l-15 8l-15 -8v-15z" fill="#ffd43b" />
          <path d="M33 38l15 8l-15 8l-15 -8z" fill="#ffe488" />
          <path d="M33 54l15 -8v15l-15 8z" fill="#dba915" />
          <path d="M67 38l15 8v15l-15 8l-15 -8v-15z" fill="#4fbf6b" />
          <path d="M67 38l15 8l-15 8l-15 -8z" fill="#8edba0" />
          <path d="M67 54l15 -8v15l-15 8z" fill="#369a51" />
          <path d="M50 30l15 8v15l-15 8l-15 -8v-15z" fill="#3f8ef0" />
          <path d="M50 30l15 8l-15 8l-15 -8z" fill="#86b9f8" />
          <path d="M50 47l15 -8v15l-15 8z" fill="#2a6cc4" />
          <path d="M50 15l15 8v15l-15 8l-15 -8v-15z" fill="#f6f3ec" />
          <path d="M50 15l15 8l-15 8l-15 -8z" fill="#ffffff" />
          <path d="M50 31l15 -8v15l-15 8z" fill="#d5cfe0" />
          <path d="M50 -2L68 24L50 33L32 24Z" fill="#f2555a" />
          <path d="M50 -2L68 24L50 33Z" fill="#c93a42" />
        </svg>
      )
    case 'sand':
      return (
        <svg viewBox="0 0 100 70" className="game-icon" aria-hidden="true">
          <circle cx={82} cy={15} r={9} fill="#ffe066" />
          <path d="M0 52Q22 40 44 50T100 46V70H0Z" fill="#f7d488" />
          <path d="M0 61Q26 51 52 60T100 56V70H0Z" fill="#ff8fb3" />
          <path d="M0 68Q30 61 60 67T100 65V70H0Z" fill="#7cc4ff" />
          <path d="M28 47V27" stroke="#5fc46d" strokeWidth={3} strokeLinecap="round" />
          <path d="M28 40Q20 39 18 32Q27 31 28 40ZM28 36Q35 34 37 27Q28 28 28 36Z" fill="#5fc46d" />
          {Array.from({ length: 8 }, (_, i) => (
            <ellipse key={i} cx={28} cy={12} rx={3.1} ry={5.4} fill="#fff" transform={`rotate(${i * 45} 28 20)`} />
          ))}
          <circle cx={28} cy={20} r={4.6} fill="#ffc62e" />
          <path d="M60 0L57 44L66 45L63 0Z" fill="#ffe9a8" />
          <path d="M44 50Q58 38 64 38T84 48Z" fill="#ffe9a8" />
          <image href={emojiUrl('duck')} x={70} y={27} width={22} height={22} />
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
    case 'sing':
      return (
        <svg viewBox="0 0 100 70" className="game-icon" aria-hidden="true">
          <circle cx={50} cy={37} r={31} fill="#2b2a4c" />
          <g fill="none" stroke="#fff" opacity={0.25}>
            <circle cx={50} cy={37} r={26} />
            <circle cx={50} cy={37} r={21} />
            <circle cx={50} cy={37} r={16} />
          </g>
          <circle cx={50} cy={37} r={11} fill="#ffc62e" />
          <circle cx={50} cy={37} r={2.4} fill="#2b2a4c" />
          <path d="M78 46V20l15 -4v25" stroke="#ff6f9c" strokeWidth={4} fill="none" strokeLinejoin="round" />
          <ellipse cx={73.5} cy={46} rx={6} ry={4.6} fill="#ff6f9c" />
          <ellipse cx={88.5} cy={41} rx={6} ry={4.6} fill="#ff6f9c" />
          <path d="M17 34V12" stroke="#43b86a" strokeWidth={4} strokeLinecap="round" />
          <path d="M17 12q10 2 9 12" stroke="#43b86a" strokeWidth={4} fill="none" strokeLinecap="round" />
          <ellipse cx={12.5} cy={35} rx={6} ry={4.6} fill="#43b86a" />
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
    case 'house':
      return (
        <svg viewBox="0 0 100 70" className="game-icon" aria-hidden="true">
          <path d="M0 62q50 -9 100 0v8H0z" fill="#7cc46a" />
          <path d="M66 4h9v14h-9z" fill="#8e4a45" />
          <path d="M10 30L46 3q4 -3 8 0L90 30q3 4 -2 4H12q-5 0 -2 -4z" fill="#fff" />
          <path d="M15 30L47 7q3 -2 6 0L85 30z" fill="#ffd95e" />
          <rect x={17} y={33} width={32} height={32} fill="#bfe6fb" />
          <rect x={51} y={33} width={32} height={32} fill="#ffd3e0" />
          <path d="M50 33v32M17 33h66M17 65h66M17 33v32M83 33v32" stroke="#fff" strokeWidth={3} strokeLinecap="round" />
          <rect x={56} y={53} width={22} height={9} rx={3} fill="#9c80df" />
          <image href={emojiUrl('rabbit')} x={22} y={41} width={22} height={22} />
          <image href={emojiUrl('bear')} x={57} y={37} width={20} height={20} />
        </svg>
      )
    case 'author':
      return (
        <svg viewBox="0 0 100 70" className="game-icon" aria-hidden="true">
          <path d="M50 16Q34 6 10 10v48q24 -4 40 6 16 -10 40 -6V10Q66 6 50 16z" fill="#fff" />
          <path d="M50 16v48" stroke="#e3d4de" strokeWidth={2.5} />
          <image href={emojiUrl('bear')} x={16} y={18} width={28} height={28} />
          <g fill="none" strokeWidth={4} strokeLinecap="round">
            <path d="M58 24h22" stroke="#e8394a" />
            <path d="M58 34h16" stroke="#2f9e57" />
            <path d="M58 44h10" stroke="#8b55c8" />
          </g>
          <image href={emojiUrl('pencil')} x={64} y={30} width={34} height={34} />
        </svg>
      )
    case 'copycat':
      return (
        <svg viewBox="0 0 100 70" className="game-icon" aria-hidden="true">
          <path d="M6 12q0-8 8-8h26q8 0 8 8v12q0 8-8 8H26l-9 9 1-9h-4q-8 0-8-8z" fill="#fff" />
          <path
            d="M15 18h4M23 13v10M30 10v16M37 15v6"
            stroke="#c9562f"
            strokeWidth={4}
            strokeLinecap="round"
            fill="none"
          />
          <image href={emojiUrl('parrot')} x={42} y={12} width={54} height={54} />
        </svg>
      )
    case 'dance':
      return (
        <svg viewBox="0 0 100 70" className="game-icon" aria-hidden="true">
          <path d="M50 -4 84 70H16z" fill="#fff" opacity={0.25} />
          <g fill="none" stroke="#ffcf3f" strokeWidth={6} strokeLinecap="round" strokeLinejoin="round">
            <path d="M40 40 26 32 22 18M60 40 74 32 80 20" />
            <path d="M45 54 36 60 40 68M55 54 64 62 74 58" stroke="#ff86c0" strokeWidth={7} />
          </g>
          <path d="M39 38Q50 34 61 38L64 56Q50 62 36 56z" fill="#f0555b" />
          <image href={emojiUrl('rabbit')} x={31} y={1} width={38} height={38} />
          <g fill="#fff">
            <ellipse cx={12} cy={50} rx={5} ry={4} />
            <path d="M15 50V34l9 3v4l-6 -2v11z" />
            <ellipse cx={86} cy={48} rx={4.4} ry={3.5} />
            <path d="M88.500 48V33h3v15z" />
          </g>
        </svg>
      )
    case 'dressup':
      return (
        <svg viewBox="0 0 100 70" className="game-icon" aria-hidden="true">
          <path d="M6 12H94" stroke="#ffe3a6" strokeWidth={4.5} strokeLinecap="round" />
          <g fill="none" stroke="#fff" strokeWidth={2.6} strokeLinecap="round" strokeLinejoin="round">
            <path d="M50 21v-5q0 -6 5 -6M22 23v-7q0 -6 5 -6M78 23v-7q0 -6 5 -6" />
          </g>
          <path d="M12 30 22 22 32 30 29 37 27.500 35V52H16.500V35L15 37z" fill="#54c6a0" />
          <path
            d="M22 36l1.900 3.900 4.200 .6 -3 3 .7 4.200 -3.800 -2 -3.800 2 .7 -4.200 -3 -3 4.200 -.6z"
            fill="#fff"
          />
          <path
            d="M39 26Q44 20 46 20Q50 26 54 20Q56 20 61 26L58 33 56 32V39L66 62Q62 66 58 63Q54 67 50 63.500Q46 67 42 63Q38 66 34 62L44 39V32L42 33z"
            fill="#ff8ac4"
          />
          <path d="M43.500 38.500Q50 41 56.500 38.500V43Q50 45 43.500 43z" fill="#fff6d8" />
          <g fill="#fff">
            <circle cx={47} cy={51} r={2} />
            <circle cx={55} cy={54} r={2} />
            <circle cx={42} cy={58} r={2} />
            <circle cx={50} cy={59.5} r={2} />
          </g>
          <path
            d="M68 30 75 22Q78 26 81 22L88 30 85 37 83 35V41H73V35L71 37zM72 41H84L85.500 60H79.500L78 48 76.500 60H70.500z"
            fill="#7cc4ff"
          />
          <path d="M73 41H83" stroke="#2f73d6" strokeWidth={3} />
        </svg>
      )
    case 'doctor':
      return (
        <svg viewBox="0 0 100 70" className="game-icon" aria-hidden="true">
          <circle cx={50} cy={37} r={30} fill="#fff" opacity={0.22} />
          <image href={emojiUrl('bear')} x={24} y={8} width={52} height={52} />
          <g transform="translate(64 20) rotate(28)">
            <rect x={-12} y={-4.4} width={24} height={9} rx={4.5} fill="#ff86c0" />
            <rect x={-4} y={-3.4} width={8} height={7} rx={1.4} fill="#ffe0ee" />
          </g>
          <path
            d="M14 10v11a8 8 0 0 0 16 0V10M22 29v12a12 12 0 0 0 12 12h2"
            fill="none"
            stroke="#1b4d8f"
            strokeWidth={4}
            strokeLinecap="round"
          />
          <circle cx={42} cy={54} r={7.6} fill="#dfe6f5" />
          <circle cx={42} cy={54} r={4.4} fill="#8a97b8" />
          <path d="M84 60C72 51 77 42 84 46.500 91 42 96 51 84 60z" fill="#ff5d7a" />
        </svg>
      )
    case 'marbles':
      return (
        <svg viewBox="0 0 100 70" className="game-icon" aria-hidden="true">
          <g fill="#fff" opacity={0.28}>
            {[12, 31, 50, 69, 88].flatMap((x) =>
              [9, 27, 45, 63].map((y) => <circle key={`${x} ${y}`} cx={x} cy={y} r={1.6} />),
            )}
          </g>
          <g strokeLinecap="round" fill="none" strokeWidth={7}>
            <path d="M11 20L56 33M89 40L40 54" stroke="#0b4f45" opacity={0.35} transform="translate(1 2.5)" />
            <path d="M11 20L56 33" stroke="#ffc531" />
            <path d="M89 40L40 54" stroke="#ff8a63" />
            <path d="M12 18.5L55 31M88 38.5L41 52" stroke="#fff" strokeWidth={1.6} opacity={0.6} />
          </g>
          <path d="M76 7q-9 1 -9 11 0 5 -3 7h24q-3 -2 -3 -7 0 -10 -9 -11z" fill="#ffe066" />
          <circle cx={76} cy={27.5} r={3} fill="#e0a100" />
          {(
            [
              [26, 12.5, 8.5, '#ff5a5f', '#ffe066'],
              [70, 34, 7.5, '#4db4ff', '#fff'],
              [25, 58, 9, '#b98bff', '#ffd3f0'],
            ] as const
          ).map(([x, y, r, main, swirl]) => (
            <g key={main} transform={`translate(${x} ${y}) scale(${r / 10})`}>
              <circle r={10} fill={main} />
              <path d="M-8.5 -2Q-3 -8 0 0T8.5 2Q3 8 0 0T-8.5 -2z" fill={swirl} />
              <ellipse cx={-3.5} cy={-5} rx={3} ry={1.9} fill="#fff" opacity={0.9} transform="rotate(-30 -3.5 -5)" />
            </g>
          ))}
        </svg>
      )
    case 'train':
      return (
        <svg viewBox="0 0 100 70" className="game-icon" aria-hidden="true">
          <path d="M0 52Q30 40 56 46T100 42V70H0z" fill="#8ed46c" />
          <circle cx={14} cy={34} r={10} fill="#5fbf5f" />
          <path d="M12 42h4v10h-4z" fill="#8a5a35" />
          <path d="M0 62H100" stroke="#a8713f" strokeWidth={9} strokeDasharray="4.5 5.5" />
          <path d="M0 59.500H100M0 64.500H100" stroke="#e6ebf5" strokeWidth={2} />
          <g fill="#fff">
            <circle cx={66} cy={12} r={5} />
            <circle cx={55} cy={8} r={6.5} />
            <circle cx={41} cy={9} r={5} opacity={0.85} />
          </g>
          <path d="M20 38h22l-2 14H22z" fill="#2f6cd6" />
          <rect x={18} y={36} width={26} height={5} rx={2.5} fill="#5b9bff" />
          <image href={emojiUrl('rabbit')} x={22} y={18} width={19} height={19} />
          <path d="M42 50h8" stroke="#3b3f52" strokeWidth={3} />
          <rect x={72} y={17} width={7} height={13} rx={1.5} fill="#3b3f52" />
          <rect x={70} y={15} width={11} height={5} rx={2} fill="#ffcf3f" />
          <rect x={60} y={28} width={29} height={24} rx={9} fill="#ef4b56" />
          <rect x={47} y={22} width={22} height={30} rx={3.5} fill="#c9323f" />
          <image href={emojiUrl('bear')} x={50} y={24} width={16} height={16} />
          <rect x={45} y={18} width={26} height={5.5} rx={2.5} fill="#ffcf3f" />
          <circle cx={81} cy={37} r={4.5} fill="#fff" />
          <circle cx={82} cy={37} r={2.3} fill="#2b2a4c" />
          {[27, 36, 55, 68, 80].map((x) => (
            <g key={x}>
              <circle cx={x} cy={54} r={5} fill="#3b3f52" />
              <circle cx={x} cy={54} r={1.8} fill="#c9d2e0" />
            </g>
          ))}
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
    case 'books':
      return (
        <svg viewBox="0 0 100 70" className="game-icon" aria-hidden="true">
          <path d="M50 20Q32 8 8 12v44q24 -4 42 8 18 -12 42 -8V12Q68 8 50 20z" fill="#3f2a78" />
          <path d="M50 18Q34 8 12 11v40q22 -3 38 8z" fill="#fffdf4" />
          <path d="M50 18Q66 8 88 11v40q-22 -3 -38 8z" fill="#fff6df" />
          <path d="M50 18v41" stroke="#e3d3b4" strokeWidth={2} />
          <path d="M18 40q12 -2 26 5v7q-14 -8 -26 -7z" fill="#8fd06a" />
          <circle cx={23} cy={21} r={5} fill="#ffc531" />
          <g transform="translate(24 24) scale(0.62)">
            <path d="M4 34q-2 -12 8 -14 10 -2 14 6 4 8 -2 12h-18q-2 0 -2 -4z" fill="#cdc4d6" />
            <path d="M14 20q-6 -12 -1 -18 6 6 5 16M20 20q0 -12 7 -15 2 8 -4 17" fill="#cdc4d6" />
            <circle cx={18} cy={25} r={1.8} fill="#2b2a4c" />
          </g>
          <path
            d="M57 24q12 -5 25 -5M57 32q12 -5 25 -5M57 40q10 -4 18 -5"
            stroke="#a893dc"
            strokeWidth={3}
            strokeLinecap="round"
            fill="none"
          />
          <path d="M80 9v15l-4 -4 -4 4V8.5z" fill="#ff5d7a" />
        </svg>
      )
    case 'tank':
      return (
        <svg viewBox="0 0 100 70" className="game-icon" aria-hidden="true">
          <path d="M6 62q22 -10 44 -5t44 0v10q0 3 -3 3H9q-3 0 -3 -3z" fill="#f2d08c" />
          <path
            d="M15 62c-5 -10 6 -16 1 -27 9 8 8 16 5 21 5 5 1 7 0 7zM84 60c4 -8 -4 -12 0 -21 6 6 6 12 4 17 3 3 1 5 0 5z"
            fill="#4cc27a"
          />
          <g transform="translate(20 7) scale(0.5)">
            <path d="M27 52C15 46 4 24 -14 19 -9 30 -7 40 -8 50 -7 60 -9 70 -14 83 4 78 15 58 27 52z" fill="#ff6bb0" />
            <path d="M40 30C46 6 76 0 90 20L84 30zM50 80C50 98 72 103 82 86L78 78z" fill="#ff6bb0" />
            <path
              d="M22 52C27 26 55 13 80 21 99 28 109 41 109 52 109 64 99 77 80 83 55 91 27 78 22 52z"
              fill="#ffb52e"
            />
            <path d="M44 27q9 25 0 53M60 20q9 32 0 66" stroke="#ff6bb0" strokeWidth={8} fill="none" />
            <circle cx={87} cy={42} r={10} fill="#fff" />
            <circle cx={89} cy={42} r={6} fill="#2f2b45" />
            <circle cx={91.4} cy={39.6} r={2.2} fill="#fff" />
            <path d="M92 59q6 7 12 0" stroke="#2f2b45" strokeWidth={3} strokeLinecap="round" fill="none" />
          </g>
          <g fill="none" stroke="#fff" strokeWidth={1.8}>
            <circle cx={84} cy={24} r={4} />
            <circle cx={90} cy={12} r={2.6} />
            <circle cx={12} cy={16} r={3} />
          </g>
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

/** Half under the sand still: a skull with its horns, and the brush. */
const DinoIcon = () => (
  <svg viewBox="0 0 100 70" className="game-icon" aria-hidden="true">
    <path d="M0 70V50Q24 38 50 46T100 44V70Z" fill="#f3d9a0" />
    <g transform="translate(40 40) scale(0.92)">
      <path
        d="M-4 10Q-26 8 -28 -18Q-26 -42 -4 -44Q12 -40 14 -14Z"
        fill="#fff6e2"
        stroke="#8a5a34"
        strokeWidth={2}
        strokeLinejoin="round"
      />
      <path
        d="M8 -12Q16 -34 38 -42Q28 -26 18 -8ZM30 -6Q34 -16 44 -20Q42 -8 38 -1Z"
        fill="#fff"
        stroke="#8a5a34"
        strokeWidth={2}
        strokeLinejoin="round"
      />
      <path
        d="M-6 -10Q14 -20 32 -6Q44 4 46 20Q40 18 36 14Q22 22 2 16Q-8 8 -6 -10Z"
        fill="#fff6e2"
        stroke="#8a5a34"
        strokeWidth={2}
        strokeLinejoin="round"
      />
      <circle cx={14} cy={-2} r={4.4} fill="#6d4a28" />
      <circle cx={34} cy={7} r={2.3} fill="#6d4a28" />
      <ellipse cx={-12} cy={-23} rx={4.5} ry={7.5} fill="#d9b98a" />
    </g>
    <path d="M0 70V60Q20 50 42 58T100 56V70Z" fill="#e5bd78" />
    <circle cx={12} cy={62} r={1.6} fill="#b98d4c" />
    <circle cx={70} cy={64} r={1.6} fill="#b98d4c" />
    <circle cx={90} cy={61} r={1.3} fill="#b98d4c" />
  </svg>
)

/** A rocket between a planet with rings and the stars. */
const SpaceIcon = () => (
  <svg viewBox="0 0 100 70" className="game-icon" aria-hidden="true">
    <g fill="#ffe066">
      <path d="M12 14l2 4.500 5 .5-3.700 3.300 1.100 4.900-4.400-2.500-4.400 2.500 1.100-4.900-3.700-3.300 5-.5z" />
      <circle cx={34} cy={60} r={2.2} />
      <circle cx={92} cy={56} r={2.2} />
      <circle cx={30} cy={10} r={1.8} />
      <circle cx={60} cy={6} r={1.8} />
    </g>
    <circle cx={79} cy={22} r={13} fill="#f0d79a" />
    <path d="M67.500 20Q79 25 91.500 20V25Q79 30 67.500 25Z" fill="#dcb76c" />
    <path d="M60 28A20 5.500 -14 1 0 98 16" fill="none" stroke="#fff3cf" strokeWidth={3.5} strokeLinecap="round" />
    <g transform="translate(40 40) rotate(38)">
      <path d="M-7 21Q-8 31 0 38Q8 31 7 21Z" fill="#ff9d2e" />
      <path d="M-10 4Q-20 10 -19 22Q-13 17 -9 18ZM10 4Q20 10 19 22Q13 17 9 18Z" fill="#c42f2b" />
      <path d="M0 -32Q15 -18 12 6Q11 15 8 21H-8Q-11 15 -12 6Q-15 -18 0 -32Z" fill="#fff" />
      <path d="M0 -32Q9 -24 11.500 -13H-11.500Q-9 -24 0 -32Z" fill="#e8483f" />
      <circle r={6.5} cy={-3} fill="#4a47a8" />
      <circle r={4.6} cy={-3} fill="#9fd8f5" />
    </g>
  </svg>
)

const SnakesIcon = () => (
  <svg viewBox="0 0 100 70" className="game-icon" aria-hidden="true">
    {Array.from({ length: 24 }, (_, i) => (
      <rect
        key={i}
        x={4 + (i % 6) * 15.5}
        y={4 + Math.floor(i / 6) * 15.5}
        width={14.4}
        height={14.4}
        rx={2.6}
        fill={['#ffe3e8', '#fff3cf', '#dff3d8', '#dcecfb', '#ece2fb'][(i * 2) % 5]}
      />
    ))}
    <g stroke="#9c6226" strokeWidth={2.4} strokeLinecap="round">
      <path d="M14 62L32 14M23 65L41 17" />
      <path d="M17 53L26 57M20.6 43.5L29.6 47.5M24.2 34L33.2 38M27.8 24.5L36.8 28.5" stroke="#d79a4b" />
    </g>
    <g fill="none" strokeLinecap="round">
      <path d="M62 16C90 24 50 36 70 44C86 50 74 60 58 60" stroke="#c24a7e" strokeWidth={9} />
      <path d="M62 16C90 24 50 36 70 44C86 50 74 60 58 60" stroke="#ec6fa4" strokeWidth={6.6} />
      <path d="M50 12l-4 -2M50 12l-4.4 1.6M50 12h6" stroke="#e5484d" strokeWidth={1.6} />
    </g>
    <ellipse cx={61} cy={14} rx={8} ry={6.6} fill="#ec6fa4" stroke="#c24a7e" strokeWidth={1.2} />
    <circle cx={59} cy={10.6} r={2.6} fill="#fff" />
    <circle cx={58.4} cy={10.6} r={1.3} fill="#2b2a4c" />
  </svg>
)

const RowsIcon = () => (
  <svg viewBox="0 0 100 70" className="game-icon" aria-hidden="true">
    <rect x={8} y={4} width={84} height={62} rx={9} fill="#cfdcf6" />
    {Array.from({ length: 12 }, (_, i) => {
      const [x, y] = [21 + (i % 4) * 19.4, 16 + Math.floor(i / 4) * 19]
      const fill = [3, 6, 9].includes(i) ? '#ff8fb5' : [7, 10, 11].includes(i) ? '#ffd449' : '#6f8fd0'
      return (
        <g key={i}>
          <circle cx={x} cy={y} r={8.2} fill={fill} />
          {[3, 6, 9].includes(i) && (
            <>
              <circle cx={x - 2.6} cy={y - 1} r={1.1} fill="#2b2a4c" />
              <circle cx={x + 2.6} cy={y - 1} r={1.1} fill="#2b2a4c" />
              <path
                d={`M${x - 2.6} ${y + 2}q2.6 2.8 5.2 0`}
                stroke="#2b2a4c"
                strokeWidth={1.1}
                strokeLinecap="round"
                fill="none"
              />
            </>
          )}
        </g>
      )
    })}
  </svg>
)

const CongklakIcon = () => (
  <svg viewBox="0 0 100 70" className="game-icon" aria-hidden="true">
    <rect x={3} y={13} width={94} height={50} rx={25} fill="#6b3a14" />
    <rect x={3} y={9} width={94} height={50} rx={25} fill="#d69a55" />
    <rect x={5.4} y={11.4} width={89.2} height={45.2} rx={22.6} fill="#b87838" />
    <g fill="#5a2e10">
      <circle cx={16.5} cy={34} r={8.6} />
      <circle cx={83.5} cy={34} r={8.6} />
      {[33, 44.4, 55.8, 67.2].map((x) => (
        <g key={x}>
          <circle cx={x} cy={23.6} r={5} />
          <circle cx={x} cy={44.4} r={5} />
        </g>
      ))}
    </g>
    <g fill="#fff6e6" stroke="#d2a86a" strokeWidth={0.6}>
      {[
        [14, 32],
        [19, 35],
        [15, 38],
        [32, 23],
        [34.6, 25],
        [44.4, 22.6],
        [56, 25],
        [54.6, 22],
        [66.4, 43.4],
        [68.4, 46],
        [44.6, 44.6],
        [33, 43],
        [82, 32],
        [85, 36],
      ].map(([x, y]) => (
        <ellipse key={`${x} ${y}`} cx={x} cy={y} rx={2.4} ry={1.8} />
      ))}
    </g>
  </svg>
)

/** A vase on the wheel, painted in rings, and two hands' worth of clay beside it. */
/** A blue cloth with white flowers on it, and the pen that draws the wax. */
const BatikIcon = () => (
  <svg viewBox="0 0 100 70" className="game-icon" aria-hidden="true">
    <path d="M16 10H84V60Q72 66 60 61T36 62 16 60Z" fill="#2f6fc4" />
    <path d="M16 10H84V17H16Z" fill="#1f4f96" />
    <g fill="#fff8ea">
      {[
        [30, 29],
        [52, 29],
        [74, 29],
        [41, 46],
        [63, 46],
      ].map(([x, y]) => (
        <g key={x} transform={`translate(${x} ${y})`}>
          {[45, 135, 225, 315].map((turn) => (
            <ellipse key={turn} cx={0} cy={-5} rx={2.9} ry={4.4} transform={`rotate(${turn})`} />
          ))}
          <circle r={1.5} fill="#ffc53d" />
        </g>
      ))}
    </g>
    <path d="M17 53Q23 48 29 53T41 54" stroke="#ffc53d" strokeWidth={2.6} strokeLinecap="round" fill="none" />
    <path d="M8 9.5H92" stroke="#b9834a" strokeWidth={5.4} strokeLinecap="round" />
    <path d="M62 49L90 27" stroke="#e3b27c" strokeWidth={5} strokeLinecap="round" />
    <path d="M47 50Q56 42 63 49 64 58 55 58 47 58 47 50Z" fill="#d9743b" />
    <path d="M49 55Q43 56 42 60" stroke="#d9743b" strokeWidth={2.8} strokeLinecap="round" fill="none" />
  </svg>
)

/** A page cut in three: a green head, a butterfly's wings and long brown feet. */
const MixupsIcon = () => (
  <svg viewBox="0 0 100 70" className="game-icon" aria-hidden="true">
    <rect x={17} y={3} width={68} height={21} rx={4} fill="#FFE9EF" />
    <rect x={17} y={26} width={68} height={20} rx={4} fill="#E3F2FF" />
    <rect x={17} y={48} width={68} height={19} rx={4} fill="#E6F7E3" />
    <g fill="#57A845">
      <circle cx={43} cy={9} r={4.6} />
      <circle cx={57} cy={9} r={4.6} />
      <rect x={34} y={10} width={32} height={12} rx={5.5} />
      <rect x={43} y={18} width={14} height={6} />
    </g>
    <circle cx={43} cy={8.5} r={2.6} fill="#fff" />
    <circle cx={57} cy={8.5} r={2.6} fill="#fff" />
    <circle cx={43} cy={8.8} r={1.4} fill="#3A3654" />
    <circle cx={57} cy={8.8} r={1.4} fill="#3A3654" />
    <path d="M38 17.500Q50 22 62 17.500" fill="none" stroke="#2C6B23" strokeWidth={1.6} strokeLinecap="round" />
    <path d="M47 33Q34 24 25 29 21 36 47 37ZM53 33Q66 24 75 29 79 36 53 37Z" fill="#FF8A5B" />
    <path d="M47 37Q30 38 32 44 42 47 47 41ZM53 37Q70 38 68 44 58 47 53 41Z" fill="#4FB3F6" />
    <path d="M43 26H57V46H43Z" fill="#6B4FA0" />
    <path d="M43 31.500H57M43 39.500H57" stroke="#FFD34E" strokeWidth={3.2} />
    <path d="M42 48H58Q61 55 56 60H44Q39 55 42 48Z" fill="#C98A52" />
    <path
      d="M28 64.500Q28 60.500 34 60.500H46Q49 61 49 64 48 66.500 45 66.500H31Q28 66.500 28 64.500ZM72 64.500Q72 60.500 66 60.500H54Q51 61 51 64 52 66.500 55 66.500H69Q72 66.500 72 64.500Z"
      fill="#B97A43"
    />
    <g fill="none" stroke="#fff" strokeWidth={3}>
      <circle cx={17} cy={13} r={4} />
      <circle cx={17} cy={36} r={4} />
      <circle cx={17} cy={57.5} r={4} />
    </g>
  </svg>
)

/** Twinkle behind a magnifying glass, and a bag for what is found. */
const HuntIcon = () => (
  <svg viewBox="0 0 100 70" className="game-icon" aria-hidden="true">
    <path d="M58 32Q70 6 82 32" fill="none" stroke="#FFE3C4" strokeWidth={4.5} strokeLinecap="round" />
    <path d="M50 35Q70 27 90 35Q99 53 93 62Q89 67 70 67T47 62Q41 53 50 35Z" fill="#fff" />
    <path d="M50 35Q70 27 90 35L91.500 41Q70 33 48.500 41Z" fill="#FFD166" />
    <circle cx={70} cy={53} r={6.5} fill="#EF5350" />
    <path d="M37 45L48 59" stroke="#FFE3C4" strokeWidth={7} strokeLinecap="round" />
    <circle cx={27} cy={29} r={21} fill="#FFE3C4" />
    <circle cx={27} cy={29} r={16.5} fill="#BFE6FA" />
    <path
      d="M27 16.500l3.700 7.600 8.400 1.200-6.100 5.900 1.500 8.300-7.500-3.900-7.500 3.900 1.500-8.300-6.100-5.900 8.400-1.200Z"
      fill="#FFC531"
      stroke="#FFC531"
      strokeWidth={3}
      strokeLinejoin="round"
    />
    <circle cx={24} cy={28} r={1.5} fill="#2B2A4C" />
    <circle cx={30} cy={28} r={1.5} fill="#2B2A4C" />
    <path d="M24.500 31.500q2.500 2.500 5 0" fill="none" stroke="#2B2A4C" strokeWidth={1.4} strokeLinecap="round" />
  </svg>
)

/** A snowman under a big paper snowflake. */
const SnowIcon = () => (
  <svg viewBox="0 0 100 70" className="game-icon" aria-hidden="true">
    <path d="M8 62Q50 50 92 62V68H8Z" fill="#fff" opacity={0.9} />
    <g stroke="#dff0ff" strokeWidth={2.6} strokeLinecap="round" fill="none">
      {[0, 60, 120, 180, 240, 300].map((turn) => (
        <path key={turn} d="M68 26V6M68 13l-5-5M68 13l5-5" transform={`rotate(${turn} 68 26)`} />
      ))}
    </g>
    <circle cx={33} cy={50} r={14} fill="#fff" />
    <circle cx={33} cy={30} r={10} fill="#fff" />
    <path d="M19 41L8 33M47 41L58 34" stroke="#8a5a3a" strokeWidth={2.4} strokeLinecap="round" />
    <path d="M22 20H44M26 19V8H40V19" stroke="#3a3654" strokeWidth={3} fill="#3a3654" strokeLinecap="round" />
    <path d="M24 37q9 5 18 0l1 4q-10 5-20 0Z" fill="#ef5350" />
    <circle cx={29.5} cy={28} r={1.5} fill="#3a3654" />
    <circle cx={36.5} cy={28} r={1.5} fill="#3a3654" />
    <path d="M33 31l8 1.500-8 1.500Z" fill="#ff8a2b" />
    <circle cx={33} cy={47} r={1.5} fill="#3a3654" />
    <circle cx={33} cy={53} r={1.5} fill="#3a3654" />
  </svg>
)

/** An open card with a cake that stands up in it. */
const CardsIcon = () => (
  <svg viewBox="0 0 100 70" className="game-icon" aria-hidden="true">
    <path d="M20 4H80V42H20Z" fill="#fff" />
    <path d="M30 12H58M30 19H70" stroke="#f3a6c4" strokeWidth={3} strokeLinecap="round" />
    <path d="M20 42H80L94 67H6Z" fill="#ffe3ef" />
    <path d="M20 42H80" stroke="#e7a3c0" strokeWidth={1.6} />
    <circle cx={22} cy={29} r={7} fill="#6db4ff" />
    <path d="M22 36V56" stroke="#fff" strokeWidth={1.6} />
    <circle cx={80} cy={25} r={7} fill="#ffd24d" />
    <path d="M80 32V56" stroke="#fff" strokeWidth={1.6} />
    <g stroke="#ffb02e" strokeWidth={3} strokeLinecap="round">
      <path d="M42 24V27M51 22V25M60 24V27" />
    </g>
    <path d="M42 29V36M51 27V36M60 29V36" stroke="#a67eec" strokeWidth={3} />
    <rect x={35} y={35} width={32} height={24} rx={3} fill="#fff" />
    <path d="M35 38a3 3 0 0 1 3-3H64a3 3 0 0 1 3 3v6q-4 6-8 0q-4 6-8 0q-4 6-8 0q-4 6-8 0Z" fill="#ff6fa9" />
    <circle cx={43} cy={53} r={2} fill="#6db4ff" />
    <circle cx={51} cy={53} r={2} fill="#ffd24d" />
    <circle cx={59} cy={53} r={2} fill="#8fdc8f" />
  </svg>
)

/** A star that hops out of the pages of a little book. */
const PaperIcon = () => (
  <svg viewBox="0 0 100 70" className="game-icon" aria-hidden="true">
    <rect x={6} y={8} width={50} height={54} rx={3} fill="#7fd0f2" transform="rotate(-7 31 35)" />
    <rect x={12} y={8} width={50} height={54} rx={3} fill="#ffd23f" transform="rotate(4 37 35)" />
    <path d="M37 56C18 43 15 32 22 26Q31 20 37 31Q43 20 52 26C59 32 56 43 37 56Z" fill="#f0525a" />
    <circle cx={30} cy={36} r={6} fill="#fff" />
    <circle cx={44} cy={36} r={6} fill="#fff" />
    <circle cx={31.6} cy={37} r={3} fill="#23233a" />
    <circle cx={45.6} cy={37} r={3} fill="#23233a" />
    <path d="M32 46Q37 50 42 46" stroke="#fff" strokeWidth={2.4} strokeLinecap="round" fill="none" />
    <g transform="translate(60 42) rotate(-148)">
      <g transform="rotate(13 -20 0)">
        <path d="M1 0L-20-3.6L-23 1Z" fill="#e6ebf6" stroke="#8a93ad" strokeWidth={1} strokeLinejoin="round" />
        <ellipse
          cx={-32}
          cy={7}
          rx={6.4}
          ry={4.8}
          fill="none"
          stroke="#fff"
          strokeWidth={3.4}
          transform="rotate(-38 -32 7)"
        />
        <path d="M-21-1L-27 4" stroke="#fff" strokeWidth={3.6} strokeLinecap="round" />
      </g>
      <g transform="rotate(-13 -20 0)">
        <path d="M1 0L-20 3.6L-23-1Z" fill="#f6f8fd" stroke="#8a93ad" strokeWidth={1} strokeLinejoin="round" />
        <ellipse
          cx={-32}
          cy={-7}
          rx={6.4}
          ry={4.8}
          fill="none"
          stroke="#fff"
          strokeWidth={3.4}
          transform="rotate(38 -32 -7)"
        />
        <path d="M-21 1L-27-4" stroke="#fff" strokeWidth={3.6} strokeLinecap="round" />
      </g>
    </g>
  </svg>
)

const FlipIcon = () => (
  <svg viewBox="0 0 100 70" className="game-icon" aria-hidden="true">
    <g transform="translate(13 -4) scale(0.74)">
      <path d="M14 74L78 62l12 20L26 96Z" fill="#fff" opacity={0.55} />
      <path d="M14 68L78 56l12 20L26 90Z" fill="#fff" opacity={0.75} />
      <path d="M14 62L78 50l12 20L26 84Z" fill="#fff" />
      <path d="M14 62L20 61 32 83 26 84Z" fill="#ffd9ea" />
      <path
        d="M26 60Q34 12 60 14T82 44"
        fill="none"
        stroke="#fff"
        strokeWidth={2.6}
        strokeDasharray="1 6"
        strokeLinecap="round"
      />
      <path
        d="M58 12l5.400 10.900 12 1.700-8.700 8.500 2.100 12L58 39.400 47.200 45.100l2.100-12-8.700-8.500 12-1.700Z"
        fill="#ffcb3d"
        stroke="#e9a91c"
        strokeWidth={2}
        strokeLinejoin="round"
      />
      <circle cx={54} cy={28} r={1.9} fill="#3a3654" />
      <circle cx={62} cy={28} r={1.9} fill="#3a3654" />
      <path d="M54.500 33q3.500 3 7 0" fill="none" stroke="#3a3654" strokeWidth={1.8} strokeLinecap="round" />
    </g>
  </svg>
)

const PotsIcon = () => (
  <svg viewBox="0 0 100 70" className="game-icon" aria-hidden="true">
    <path d="M46 60H54V70H46Z" fill="#7d4a2c" />
    <ellipse cx={50} cy={60} rx={34} ry={6.5} fill="#8a5a3c" />
    <ellipse cx={50} cy={57.5} rx={34} ry={6.5} fill="#e0ad7c" />
    <path
      d="M42 9H58C56.6 17 57.4 21 63 27.4C70 35.6 67.6 50 60 58H40C32.4 50 30 35.6 37 27.4C42.6 21 43.4 17 42 9Z"
      fill="#f7ead2"
    />
    <path d="M36 28.6C45 32.6 55 32.6 64 28.6L66.4 33.4C56 38.4 44 38.4 33.6 33.4Z" fill="#2f74cf" />
    <path d="M33.4 46.4C44 51 56 51 66.6 46.4L65 51C55 55.4 45 55.4 35 51Z" fill="#dd3f3f" />
    <path
      d="M37 40.6l2.6 2.4 2.6-2.4M47.4 42.2l2.6 2.4 2.6-2.4M57.8 40.6l2.6 2.4 2.6-2.4"
      stroke="#f5b32e"
      strokeWidth={2.4}
      strokeLinecap="round"
      strokeLinejoin="round"
      fill="none"
    />
    <ellipse cx={50} cy={9} rx={8} ry={2.4} fill="#a3785a" />
    <path
      d="M44.4 13C43.6 20 41 24.6 38.6 28.4C35.6 33.4 35 40 36.4 46"
      stroke="#fff"
      strokeOpacity={0.75}
      strokeWidth={2.2}
      strokeLinecap="round"
      fill="none"
    />
    <path
      d="M14 30C10 24 13 17 19 16M86 30C90 24 87 17 81 16"
      stroke="#ffe3c4"
      strokeWidth={3}
      strokeLinecap="round"
      fill="none"
    />
    <path
      d="M14.6 12.2L19.6 16L16 21M85.4 12.2L80.4 16L84 21"
      stroke="#ffe3c4"
      strokeWidth={3}
      strokeLinecap="round"
      strokeLinejoin="round"
      fill="none"
    />
  </svg>
)

/** A puppy and a kitten, and both of them are loved. */
const PetIcon = () => (
  <svg viewBox="0 0 100 70" className="game-icon" aria-hidden="true">
    <g transform="translate(40 3) scale(0.33)">
      <PetParts pet="kitten" coat="grey" extra="bow" still />
    </g>
    <g transform="translate(-7 3) scale(0.33)">
      <PetParts pet="puppy" coat="golden" extra="collar" still />
    </g>
    <path d="M50 15C41 8 42 1 46.500 1Q50 1 50 4.500Q50 1 53.500 1C58 1 59 8 50 15Z" fill="#FF5F8F" />
  </svg>
)

/** The sun looks out from behind a cloud, it rains, and there is a rainbow. */
const WeatherIcon = () => (
  <svg viewBox="0 0 100 70" className="game-icon" aria-hidden="true">
    <g fill="none" strokeWidth={5}>
      {['#FF7D6E', '#FFD862', '#6FD58A', '#62C6F5'].map((colour, i) => (
        <path key={colour} d={`M${34 + i * 5} 68A${31 - i * 5} ${31 - i * 5} 0 0 1 ${96 - i * 5} 68`} stroke={colour} />
      ))}
    </g>
    <g stroke="#FFC531" strokeWidth={4.5} strokeLinecap="round">
      {Array.from({ length: 10 }, (_, i) => (
        <path key={i} d="M34 5V0" transform={`rotate(${i * 36} 34 24)`} />
      ))}
    </g>
    <circle cx={34} cy={24} r={15} fill="#FFC531" />
    <path
      d="M18 54C7 54 4 44 9 39 13 34 19 35 21 36 22 26 34 22 41 29 50 25 59 31 58 40 65 42 64 54 54 54Z"
      fill="#fff"
      stroke="#CFE2F5"
      strokeWidth={2}
    />
    <path d="M27 43h.01M42 43h.01" stroke="#3C4566" strokeWidth={4.5} strokeLinecap="round" />
    <path d="M31 47q3.500 4 7 0" stroke="#3C4566" strokeWidth={2} strokeLinecap="round" fill="none" />
    <path d="M18 60l-2 6M30 60l-2 6M42 60l-2 6" stroke="#4D9FE0" strokeWidth={3.6} strokeLinecap="round" />
  </svg>
)

/** A globe, and a red plane that flies round it. */
const TripIcon = () => (
  <svg viewBox="0 0 100 70" className="game-icon" aria-hidden="true">
    <circle cx={48} cy={36} r={31} fill="#7CC8F5" />
    <path
      d="M26 18Q36 6 48 9Q58 14 52 23Q42 26 42 34Q34 40 28 34Q20 26 26 18ZM54 36Q66 26 76 34Q78 48 66 58Q56 60 58 50Q50 44 54 36ZM34 44Q44 42 46 52Q43 64 36 62Q28 54 34 44Z"
      fill="#93D06F"
    />
    <path d="M28 14Q36 7 46 7" stroke="#fff" strokeWidth={4} fill="none" strokeLinecap="round" opacity={0.7} />
    <path d="M6 54Q34 74 74 44" stroke="#fff" strokeWidth={3} strokeDasharray="1 7" strokeLinecap="round" fill="none" />
    <g transform="translate(82 30) rotate(38)">
      <path d="M0 -5L18 8V13L0 8L-18 13V8Z" fill="#EF5350" />
      <path d="M0 14L8 20V23L0 21L-8 23V20Z" fill="#EF5350" />
      <path d="M0 -18Q5 -14 4.500 -2L3 18Q0 24 -3 18L-4.500 -2Q-5 -14 0 -18Z" fill="#fff" />
    </g>
  </svg>
)
