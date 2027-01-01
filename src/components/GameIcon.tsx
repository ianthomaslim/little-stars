/** The picture on each game's tile. A child chooses by picture, so each one shows what the game is. */
import { emojiUrl } from '../data/emoji'
import type { GameId } from '../data/games'
import { Munch } from './Munch'

export function GameIcon({ game }: { game: GameId }) {
  switch (game) {
    case 'paint':
      return (
        <svg viewBox="0 0 100 70" className="game-icon" aria-hidden="true">
          <path
            d="M44 6C22 6 6 19 6 36c0 15 13 27 31 27 7 0 9-4 8-8-1-6 2-10 9-10h9c12 0 19-7 19-16C82 15 66 6 44 6z"
            fill="#fff"
          />
          <circle cx={25} cy={27} r={6.5} fill="#E53935" />
          <circle cx={41} cy={18} r={6.5} fill="#FDD835" />
          <circle cx={59} cy={20} r={6.5} fill="#43A047" />
          <circle cx={22} cy={44} r={6.5} fill="#1E88E5" />
          <path d="M66 60 93 26" stroke="#FFD166" strokeWidth={6.5} strokeLinecap="round" />
          <path d="M57 68c2-7 6-11 11-9 3 5-2 9-11 9z" fill="#2b2a4c" />
        </svg>
      )
    case 'ispy':
      return (
        <svg viewBox="0 0 100 70" className="game-icon" aria-hidden="true">
          <path d="M60 46 80 64" stroke="#8a5a2b" strokeWidth={10} strokeLinecap="round" />
          <circle cx={45} cy={31} r={25} fill="#EAF7FF" stroke="#fff" strokeWidth={6} />
          <text x={45} y={43} textAnchor="middle" className="game-icon-text" fontSize={36} style={{ fill: '#2b2a4c' }}>
            ?
          </text>
          <path d="M29 24q4-10 13-11" fill="none" stroke="#fff" strokeWidth={5} strokeLinecap="round" />
        </svg>
      )
    case 'fishing':
      return (
        <svg viewBox="0 0 100 70" className="game-icon" aria-hidden="true">
          <path d="M28 35C16 20 8 16 5 20c-3 5 3 10 3 15s-6 10-3 15c3 4 11 0 23-15z" fill="#EBAE2B" />
          <path d="M50 12c6-10 18-10 22 0z" fill="#EBAE2B" />
          <ellipse cx={60} cy={36} rx={36} ry={26} fill="#FFD166" />
          <circle cx={53} cy={37} r={19} fill="#fff" />
          <text x={53} y={46} textAnchor="middle" className="game-icon-text" fontSize={30} style={{ fill: '#2b2a4c' }}>
            s
          </text>
          <circle cx={83} cy={30} r={5} fill="#fff" />
          <circle cx={84.5} cy={30.5} r={2.8} fill="#2b2a4c" />
        </svg>
      )
    case 'wizard':
      return (
        <svg viewBox="0 0 100 70" className="game-icon" aria-hidden="true">
          <path d="M30 54Q38 34 50 6Q56 12 66 10Q61 20 63 32Q65 44 70 54z" fill="#4b2a8c" />
          <path d="M34 44Q50 51 66 44L68 51Q50 58 32 51z" fill="#FFD166" />
          <path d="M49 21l2.4 5 5.4.7-4 3.8 1 5.4-4.8-2.7-4.8 2.7 1-5.4-4-3.8 5.4-.7z" fill="#FFD166" />
          <ellipse cx={50} cy={57} rx={36} ry={7.5} fill="#5b38a0" />
          <path d="M12 30l1.8 4.2 4.2 1.8-4.2 1.8-1.8 4.2-1.8-4.2L6 36l4.2-1.8z" fill="#fff" />
          <path d="M86 16l2.2 5 5 2.2-5 2.2-2.2 5-2.2-5-5-2.2 5-2.2z" fill="#fff" />
          <circle cx={82} cy={42} r={2.4} fill="#FFD166" />
          <circle cx={22} cy={16} r={2.4} fill="#FFD166" />
        </svg>
      )
    case 'moles':
      return (
        <svg viewBox="0 0 100 70" className="game-icon" aria-hidden="true">
          <path d="M4 68Q50 40 96 68z" fill="#b9825a" />
          <path d="M28 62V34C28 17 38 8 50 8s22 9 22 26v28z" fill="#5d4336" />
          <path d="M35 35c0-9 6-13 15-13s15 4 15 13-6 14-15 14-15-5-15-14z" fill="#f8e2d4" />
          <circle cx={41.5} cy={22.5} r={3} fill="#2b211d" />
          <circle cx={58.5} cy={22.5} r={3} fill="#2b211d" />
          <ellipse cx={50} cy={31} rx={6.6} ry={5.2} fill="#ff7d95" />
          <rect x={17} y={42} width={66} height={24} rx={5} fill="#fff3d8" stroke="#e0a95c" strokeWidth={3} />
          <path d="M33 54h34" stroke="#33200f" strokeWidth={5} strokeLinecap="round" strokeDasharray="8 5" />
        </svg>
      )
    case 'robot':
      return (
        <svg viewBox="0 0 100 70" className="game-icon" aria-hidden="true">
          <path d="M50 14V6" stroke="#fff" strokeWidth={4} strokeLinecap="round" />
          <circle cx={50} cy={6} r={5} fill="#FFD166" />
          <rect x={10} y={30} width={8} height={18} rx={3} fill="#fff" />
          <rect x={82} y={30} width={8} height={18} rx={3} fill="#fff" />
          <rect x={18} y={13} width={64} height={52} rx={14} fill="#fff" />
          <rect x={25} y={20} width={50} height={38} rx={9} fill="#23224a" />
          <circle cx={39} cy={34} r={5.5} fill="#7CF5E4" />
          <circle cx={61} cy={34} r={5.5} fill="#7CF5E4" />
          {[38, 44, 50, 56, 62].map((x) => (
            <rect key={x} x={x - 1.8} y={45} width={3.6} height={7} rx={1.8} fill="#7CF5E4" />
          ))}
        </svg>
      )
    case 'bus':
      return (
        <svg viewBox="0 0 100 70" className="game-icon" aria-hidden="true">
          <path d="M8 12h68q8 0 11 7l6 17v18q0 4-4 4H8q-4 0-4-4V16q0-4 4-4z" fill="#fff" />
          <path d="M4 42h89v5H4z" fill="#FFD166" />
          {[10, 28].map((x) => (
            <rect key={x} x={x} y={19} width={14} height={17} rx={3} fill="#BFE6FA" />
          ))}
          <path d="M48 17h26q5 0 7 5l5 14H48z" fill="#BFE6FA" />
          <image href={emojiUrl('panda')} x={51} y={14} width={25} height={25} />
          {[24, 74].map((x) => (
            <g key={x}>
              <circle cx={x} cy={58} r={9} fill="#2b2a4c" />
              <circle cx={x} cy={58} r={3.8} fill="#D5DAE5" />
            </g>
          ))}
        </svg>
      )
    case 'hide':
      return (
        <svg viewBox="0 0 100 70" className="game-icon" aria-hidden="true">
          <image href={emojiUrl('cat')} x={55} y={2} width={32} height={32} />
          <path d="M36 32h42v32q0 2-2 2H38q-2 0-2-2z" fill="#FFD166" />
          <path d="M36 32l9-9h42l-9 9z" fill="#FFE9AE" />
          <path d="M78 32l9-9v31L78 65.500z" fill="#DDA01E" />
          <path
            d="M57 40l2.800 5.700 6.200.900-4.500 4.400 1.100 6.200-5.600-3-5.600 3 1.100-6.200-4.500-4.400 6.200-.900z"
            fill="#fff"
            stroke="#fff"
            strokeWidth={1.5}
            strokeLinejoin="round"
          />
          <path d="M5 64Q4 44 14 38q6-3 12 0 10 6 9 26-2.500 3-5 0t-5 0t-5 0t-5 0t-5 0t-5 0z" fill="#FF9DBB" />
          {[
            [15, 45],
            [25, 45],
            [12, 54],
            [20, 53],
            [28, 54],
          ].map(([x, y]) => (
            <circle key={`${x}-${y}`} cx={x} cy={y} r={2.2} fill="#fff" />
          ))}
        </svg>
      )
    case 'lanterns':
      return (
        <svg viewBox="0 0 100 70" className="game-icon" aria-hidden="true">
          <path
            d="M14 20l1.4 3.4L19 25l-3.6 1.6L14 30l-1.4-3.4L9 25l3.6-1.6zM88 34l1.4 3.4L93 39l-3.6 1.6L88 44l-1.4-3.4L83 39l3.6-1.6zM80 8l1.2 2.8L84 12l-2.8 1.2L80 16l-1.2-2.8L76 12l2.8-1.2z"
            fill="#FFF3B0"
          />
          <path d="M32 14q18-15 36 0l6 40q-24 8-48 0z" fill="#FFB347" />
          <path d="M26 54q24 8 48 0l-2 7q-22 7-44 0z" fill="#C8502E" />
          <ellipse cx={50} cy={61} rx={9} ry={5} fill="#FFF3B0" />
          <text x={50} y={46} textAnchor="middle" className="game-icon-kai" fontSize={32}>
            人
          </text>
        </svg>
      )
    case 'dragon':
      return (
        <svg viewBox="0 0 100 70" className="game-icon" aria-hidden="true">
          <path d="M2 40q10-16 20-6t20-2q8-8 18 0l-4 18q-8-6-14 0-12 10-22 0-8-6-14 4z" fill="#E0382B" />
          <path d="M8 32l5-9 5 7 6-7 4 8zM34 30l5-9 5 6 6-6 3 9z" fill="#FFD166" />
          <path
            d="M50 34c0-14 10-21 23-21 11 0 17 6 18 13 7 0 9 5 8 9-1 6-7 8-13 8 1 8-6 13-16 13-12 0-20-9-20-22z"
            fill="#E0382B"
          />
          <path d="M74 44q12 4 23-6-1 12-11 15-9 1-12-9z" fill="#8E1B18" />
          <circle cx={72} cy={28} r={6} fill="#fff" />
          <circle cx={74} cy={28.6} r={3} fill="#2b2a4c" />
          <path d="M66 15 60 4l10 6zM78 13 81 3l6 11z" fill="#FFD166" />
        </svg>
      )
    case 'angklung':
      return (
        <svg viewBox="0 0 100 70" className="game-icon" aria-hidden="true">
          <path d="M20 8h60M16 63h68" stroke="#7A4718" strokeWidth={6} strokeLinecap="round" />
          <path d="M26 8v55M50 8v55M74 8v55" stroke="#fff" strokeOpacity={0.75} strokeWidth={4} strokeLinecap="round" />
          <path
            d="M31 24q0-6 4-6t4 6v10h6v24H31z"
            fill="#FFE29A"
            stroke="#7A4718"
            strokeWidth={2.5}
            strokeLinejoin="round"
          />
          <path
            d="M55 17q0-6 4-6t4 6v14h7v27H55z"
            fill="#FFD166"
            stroke="#7A4718"
            strokeWidth={2.5}
            strokeLinejoin="round"
          />
          <path d="M10 24q-6 9 0 18M90 24q6 9 0 18" fill="none" stroke="#fff" strokeWidth={4} strokeLinecap="round" />
        </svg>
      )
    case 'satay':
      return (
        <svg viewBox="0 0 100 70" className="game-icon" aria-hidden="true">
          <path d="M4 60 96 12" stroke="#F3D9A4" strokeWidth={5} strokeLinecap="round" />
          <g stroke="#fff" strokeWidth={3}>
            <rect x={18} y={34} width={23} height={23} rx={7} fill="#FFD95A" transform="rotate(-27 29.5 45.5)" />
            <rect x={41} y={22} width={23} height={23} rx={7} fill="#A8DB7F" transform="rotate(-27 52.5 33.5)" />
            <rect x={64} y={10} width={23} height={23} rx={7} fill="#E8435A" transform="rotate(-27 75.5 21.5)" />
          </g>
        </svg>
      )
    case 'treasure':
      return (
        <svg viewBox="0 0 100 70" className="game-icon" aria-hidden="true">
          <path d="M14 34Q14 8 50 8t36 26z" fill="#C98544" stroke="#5E3510" strokeWidth={3} strokeLinejoin="round" />
          <path d="M22 34l8-7 9 7 11-9 11 9 9-7 8 7z" fill="#FFE58A" />
          <path
            d="M14 36h72v24q0 5-5 5H19q-5 0-5-5z"
            fill="#B5722F"
            stroke="#5E3510"
            strokeWidth={3}
            strokeLinejoin="round"
          />
          <path d="M30 36v29M70 36v29" stroke="#FFC531" strokeWidth={6} />
          <path d="M43 36h14v11q0 4-4 4h-6q-4 0-4-4z" fill="#FFC531" stroke="#5E3510" strokeWidth={2.5} />
        </svg>
      )
    case 'letters':
      return (
        <svg viewBox="0 0 100 70" className="game-icon" aria-hidden="true">
          <text x={50} y={54} textAnchor="middle" className="game-icon-text" fontSize={58}>
            Aa
          </text>
        </svg>
      )
    case 'numbers':
      return (
        <svg viewBox="0 0 100 70" className="game-icon" aria-hidden="true">
          <text x={50} y={54} textAnchor="middle" className="game-icon-text" fontSize={54}>
            123
          </text>
        </svg>
      )
    case 'bonds':
      return (
        <svg viewBox="0 0 100 70" className="game-icon" aria-hidden="true">
          <path d="M50 20 L26 50 M50 20 L74 50" stroke="#fff" strokeWidth={5} strokeLinecap="round" />
          <circle cx={50} cy={19} r={16} fill="#fff" />
          <circle cx={25} cy={51} r={15} fill="#FFD9D5" />
          <circle cx={75} cy={51} r={15} fill="#D6E8FF" />
          <text x={50} y={27} textAnchor="middle" className="game-icon-ink" fontSize={22}>
            5
          </text>
          <text x={25} y={58.5} textAnchor="middle" className="game-icon-ink" fontSize={20}>
            2
          </text>
          <text x={75} y={58.5} textAnchor="middle" className="game-icon-ink" fontSize={20}>
            3
          </text>
        </svg>
      )
    case 'sums':
      return (
        <svg viewBox="0 0 100 70" className="game-icon" aria-hidden="true">
          <text x={50} y={54} textAnchor="middle" className="game-icon-text" fontSize={52}>
            2+1
          </text>
        </svg>
      )
    case 'shapes':
      return (
        <svg viewBox="0 0 100 70" className="game-icon" aria-hidden="true">
          <circle cx={22} cy={42} r={17} fill="#FDD835" />
          <rect x={41} y={10} width={30} height={30} rx={4} fill="#fff" />
          <path d="M78 26 L96 60 L60 60 Z" fill="#FF8FA3" strokeLinejoin="round" stroke="#FF8FA3" strokeWidth={4} />
        </svg>
      )
    case 'patterns':
      return (
        <svg viewBox="0 0 100 70" className="game-icon" aria-hidden="true">
          <circle cx={14} cy={35} r={11} fill="#fff" />
          <circle cx={38} cy={35} r={11} fill="#E53935" />
          <circle cx={62} cy={35} r={11} fill="#fff" />
          <circle cx={86} cy={35} r={11} fill="none" stroke="#fff" strokeWidth={3} strokeDasharray="5 4" />
          <text x={86} y={36} textAnchor="middle" dominantBaseline="central" className="game-icon-text" fontSize={15}>
            ?
          </text>
        </svg>
      )
    case 'compare':
      return <img className="game-icon" src={emojiUrl('balance')} alt="" draggable={false} />
    case 'detective':
      return (
        <svg viewBox="0 0 100 70" className="game-icon" aria-hidden="true">
          <path d="M65 46L84 62" stroke="#FFD166" strokeWidth={10} strokeLinecap="round" />
          <circle cx={47} cy={32} r={27} fill="#E6F6FF" />
          <path
            d="M25 47C25 26 34 15 47 15S69 26 69 47A27 27 0 0 1 25 47Z"
            fill="#7BC950"
            stroke="#3A8120"
            strokeWidth={2}
          />
          <path d="M40 16L36 7M54 16L58 7" stroke="#3A8120" strokeWidth={3} strokeLinecap="round" />
          <circle cx={47} cy={31} r={9.5} fill="#fff" />
          <circle cx={48.5} cy={32} r={5} fill="#2b2a4c" />
          <path d="M39 46q8 6 16 0" fill="none" stroke="#2b2a4c" strokeWidth={2.6} strokeLinecap="round" />
          <circle cx={47} cy={32} r={27} fill="none" stroke="#fff" strokeWidth={5.5} />
        </svg>
      )
    case 'oddone':
      return (
        <svg viewBox="0 0 100 70" className="game-icon" aria-hidden="true">
          <image href={emojiUrl('apple')} x={0} y={18} width={30} height={30} />
          <image href={emojiUrl('apple')} x={34} y={18} width={30} height={30} />
          <image href={emojiUrl('dog')} x={66} y={14} width={36} height={36} />
        </svg>
      )
    case 'memory':
      return (
        <svg viewBox="0 0 100 70" className="game-icon" aria-hidden="true">
          <rect x={8} y={8} width={38} height={54} rx={7} fill="#fff" transform="rotate(-8 27 35)" />
          <rect x={54} y={8} width={38} height={54} rx={7} fill="#fff" transform="rotate(8 73 35)" />
          <image href={emojiUrl('cat')} x={13} y={21} width={28} height={28} transform="rotate(-8 27 35)" />
          <image href={emojiUrl('cat')} x={59} y={21} width={28} height={28} transform="rotate(8 73 35)" />
        </svg>
      )
    case 'tracing':
      return <img className="game-icon" src={emojiUrl('pencil')} alt="" draggable={false} />
    case 'pop':
      return (
        <svg viewBox="0 0 100 70" className="game-icon" aria-hidden="true">
          {[
            [30, 40, 22],
            [70, 25, 16],
            [76, 56, 10],
          ].map(([cx, cy, r]) => (
            <g key={cx}>
              <circle cx={cx} cy={cy} r={r} fill="rgba(255,255,255,0.32)" stroke="#fff" strokeWidth={3} />
              <path
                d={`M${cx - r * 0.55} ${cy - r * 0.2}a${r * 0.6} ${r * 0.6} 0 0 1 ${r * 0.42} ${-r * 0.42}`}
                fill="none"
                stroke="#fff"
                strokeWidth={3}
                strokeLinecap="round"
              />
            </g>
          ))}
        </svg>
      )
    case 'feed':
      return <Munch className="game-icon" />
    case 'dots':
      return (
        <svg viewBox="0 0 100 70" className="game-icon" aria-hidden="true">
          <path
            d="M14 54 32 14 54 44 74 12"
            fill="none"
            stroke="#fff"
            strokeWidth={4}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M74 12 88 52"
            fill="none"
            stroke="#fff"
            strokeWidth={4}
            strokeLinecap="round"
            strokeDasharray="0.1 8"
          />
          {[
            [14, 54],
            [32, 14],
            [54, 44],
            [74, 12],
          ].map(([cx, cy], i) => (
            <g key={i}>
              <circle cx={cx} cy={cy} r={9} fill="#fff" />
              <text x={cx} y={cy + 4.6} textAnchor="middle" className="game-icon-ink" fontSize={13}>
                {i + 1}
              </text>
            </g>
          ))}
          <circle cx={88} cy={52} r={8} fill="none" stroke="#fff" strokeWidth={3} />
        </svg>
      )
    case 'hop':
      return (
        <svg viewBox="0 0 100 70" className="game-icon" aria-hidden="true">
          <path d="M22 60a20 9 0 1 1 28-6l-13 1z" fill="#8FE3A8" />
          <path d="M70 62a18 8 0 1 1 22-8l-10 2z" fill="#8FE3A8" />
          <path
            d="M34 44Q52 4 76 40"
            fill="none"
            stroke="#fff"
            strokeWidth={3.5}
            strokeLinecap="round"
            strokeDasharray="0.1 7"
          />
          <image href={emojiUrl('frog')} x={12} y={22} width={34} height={34} />
          <text x={80} y={59} textAnchor="middle" className="game-icon-ink" fontSize={15}>
            +2
          </text>
        </svg>
      )
    case 'sumpop':
      return (
        <svg viewBox="0 0 100 70" className="game-icon" aria-hidden="true">
          <circle cx={36} cy={36} r={30} fill="rgba(255,255,255,0.32)" stroke="#fff" strokeWidth={3} />
          <path d="M16 28a22 22 0 0 1 14-14" fill="none" stroke="#fff" strokeWidth={3} strokeLinecap="round" />
          <text x={36} y={44} textAnchor="middle" className="game-icon-text" fontSize={23}>
            3+4
          </text>
          <circle cx={82} cy={22} r={13} fill="rgba(255,255,255,0.32)" stroke="#fff" strokeWidth={3} />
          <text x={82} y={28} textAnchor="middle" className="game-icon-text" fontSize={16}>
            7
          </text>
          <circle cx={84} cy={56} r={8} fill="rgba(255,255,255,0.32)" stroke="#fff" strokeWidth={3} />
        </svg>
      )
    case 'words':
      return (
        <svg viewBox="0 0 100 70" className="game-icon" aria-hidden="true">
          {['c', 'a', 't'].map((letter, i) => (
            <g key={letter}>
              <rect x={4 + i * 32} y={12} width={28} height={30} rx={6} fill="#fff" />
              <text x={18 + i * 32} y={35} textAnchor="middle" className="game-icon-ink" fontSize={24}>
                {letter}
              </text>
              <circle cx={11 + i * 32} cy={48} r={5} fill="#2b2a4c" />
              <circle cx={25 + i * 32} cy={48} r={5} fill="#2b2a4c" />
            </g>
          ))}
          <path d="M4 58h92" stroke="#fff" strokeWidth={3} strokeLinecap="round" />
        </svg>
      )
    case 'story':
      return (
        <svg viewBox="0 0 100 70" className="game-icon" aria-hidden="true">
          <path d="M50 22C38 12 22 11 8 15v44c14-4 30-3 42 6 12-9 28-10 42-6V15C78 11 62 12 50 22z" fill="#fff" />
          <path d="M50 22v43" stroke="#cdbdf0" strokeWidth={3} />
          <path
            d="M17 48q12-2 24 3M59 51q12-5 24-3"
            stroke="#cdbdf0"
            strokeWidth={3.4}
            fill="none"
            strokeLinecap="round"
          />
          <image href={emojiUrl('owl')} x={14} y={16} width={27} height={27} />
          <image href={emojiUrl('moon')} x={61} y={17} width={23} height={23} />
        </svg>
      )
    case 'ladybird':
      return (
        <svg viewBox="0 0 100 70" className="game-icon" aria-hidden="true">
          <path
            d="M14 56h30V30h28"
            fill="none"
            stroke="#fff"
            strokeWidth={5}
            strokeDasharray="1 11"
            strokeLinecap="round"
          />
          <image href={emojiUrl('tulip')} x={66} y={6} width={30} height={30} />
          <g transform="translate(20 50)">
            <circle cy={-11} r={8} fill="#2b2a4c" />
            <circle cy={3} r={15} fill="#e8384a" />
            <path d="M0 -12V18" stroke="#2b2a4c" strokeWidth={2.4} />
            <circle cx={-7} cy={-1} r={3} fill="#2b2a4c" />
            <circle cx={7} cy={-1} r={3} fill="#2b2a4c" />
            <circle cx={-6} cy={9} r={3} fill="#2b2a4c" />
            <circle cx={6} cy={9} r={3} fill="#2b2a4c" />
          </g>
        </svg>
      )
    case 'bag':
      return (
        <svg viewBox="0 0 100 70" className="game-icon" aria-hidden="true">
          <path d="M38 16q0 -12 12 -12t12 12" fill="none" stroke="#fff" strokeWidth={5} strokeLinecap="round" />
          <image href={emojiUrl('pencil')} x={26} y={6} width={24} height={24} />
          <image href={emojiUrl('book')} x={50} y={6} width={24} height={24} />
          <path d="M22 26q0 -4 5 -4h46q5 0 5 4v28q0 14 -14 14H36q-14 0 -14 -14z" fill="#4aa8e0" />
          <path d="M22 26q0 -4 5 -4h46q5 0 5 4v3H22z" fill="#2c7fb5" />
          <circle cx={42} cy={39} r={3} fill="#2b2a4c" />
          <circle cx={58} cy={39} r={3} fill="#2b2a4c" />
          <path d="M44 45q6 5 12 0" fill="none" stroke="#2b2a4c" strokeWidth={2.4} strokeLinecap="round" />
          <rect x={33} y={52} width={34} height={11} rx={5} fill="#2c7fb5" />
        </svg>
      )
    case 'safari':
      return (
        <svg viewBox="0 0 100 70" className="game-icon" aria-hidden="true">
          <rect x={31} y={5} width={20} height={9} rx={3} fill="#fff" />
          <rect x={14} y={12} width={72} height={50} rx={9} fill="#fff" />
          <circle cx={50} cy={37} r={22} fill="#2b2a4c" />
          <circle cx={50} cy={37} r={18.5} fill="#bfe7ff" />
          <image href={emojiUrl('giraffe')} x={36} y={23} width={28} height={28} />
          <circle cx={77} cy={20} r={3.6} fill="#ffc531" />
        </svg>
      )
    case 'seesaw':
      return (
        <svg viewBox="0 0 100 70" className="game-icon" aria-hidden="true">
          <path d="M8 66h84" stroke="#fff" strokeWidth={5} strokeLinecap="round" />
          <path d="M50 42 63 64H37z" fill="#ffd166" stroke="#ffd166" strokeWidth={5} strokeLinejoin="round" />
          <image href={emojiUrl('bear')} x={1} y={17} width={36} height={36} />
          <image href={emojiUrl('mouse')} x={70} y={3} width={23} height={23} />
          <path d="M9 55 91 27" stroke="#fff" strokeWidth={10} strokeLinecap="round" />
          <path d="M9 55 91 27" stroke="#f2555a" strokeWidth={6} strokeLinecap="round" />
        </svg>
      )
    case 'lab':
      return (
        <svg viewBox="0 0 100 70" className="game-icon" aria-hidden="true">
          <path d="M41 27v-15h18v15l18 28q4 9 -6 9H29q-10 0 -6 -9z" fill="#fff" />
          <path d="M34.5 43h31l9 14q2 4 -3 4h-43q-5 0 -3 -4z" fill="#ff7aa8" />
          <path d="M34.5 43q8 -5 15.5 0t15.5 0l3 5h-37z" fill="#ffa9c6" />
          <rect x={37} y={7} width={26} height={7} rx={3.5} fill="#fff" />
          <circle cx={44} cy={53} r={3.6} fill="#fff" opacity={0.85} />
          <circle cx={57} cy={55} r={2.6} fill="#fff" opacity={0.85} />
          <circle cx={52} cy={33} r={3} fill="#ffc531" />
          <circle cx={47} cy={23} r={2.2} fill="#ffc531" />
          <g transform="rotate(16 86 30)">
            <path d="M80 12h12v31a6 6 0 0 1 -12 0z" fill="#fff" />
            <path d="M82.5 27h7v16a3.5 3.5 0 0 1 -7 0z" fill="#ffc531" />
            <rect x={78} y={9} width={16} height={5} rx={2.5} fill="#fff" />
          </g>
          <g transform="rotate(-16 14 30)">
            <path d="M8 12h12v31a6 6 0 0 1 -12 0z" fill="#fff" />
            <path d="M10.5 22h7v21a3.5 3.5 0 0 1 -7 0z" fill="#7bd66f" />
            <rect x={6} y={9} width={16} height={5} rx={2.5} fill="#fff" />
          </g>
        </svg>
      )
    case 'town':
      return (
        <svg viewBox="0 0 100 70" className="game-icon" aria-hidden="true">
          <path d="M8 64h84" stroke="#fff" strokeWidth={4} strokeLinecap="round" />
          <g stroke="#fff" strokeWidth={2.4} strokeLinejoin="round">
            <path d="M12 34h30v28H12z" fill="#ffd166" />
            <path d="M8 34L27 12L46 34z" fill="#ef5f6b" />
            <path d="M23 46h9v16h-9z" fill="#9a6a44" />
            <path d="M54 30v32h16V30z" fill="#4db6e8" />
            <path d="M54 30a8 8 0 0 1 16 0z" fill="#ff9f43" />
            <path d="M70 46h20v16H70z" fill="#6cc76a" />
            <path d="M70 46a20 20 0 0 1 20 -20v20z" fill="#f08cc0" />
          </g>
        </svg>
      )
    case 'bridge':
      return (
        <svg viewBox="0 0 100 70" className="game-icon" aria-hidden="true">
          <rect y={52} width={100} height={18} fill="rgba(255,255,255,0.45)" />
          <path d="M8 60q6 -5 12 0t12 0t12 0t12 0t12 0t12 0t12 0" fill="none" stroke="#fff" strokeWidth={3} />
          <path d="M0 38h24v32H0zM76 38h24v32H76z" fill="#a9744a" />
          <path d="M0 35h24v6H0zM76 35h24v6H76z" fill="#8be07a" />
          <rect x={24} y={37} width={52} height={11} rx={3} fill="#ffc06b" stroke="#a9692e" strokeWidth={2} />
          <path d="M50 38v9M37 38v9M63 38v9" stroke="#a9692e" strokeWidth={2} />
          <image href={emojiUrl('rabbit')} x={35} y={5} width={31} height={31} />
        </svg>
      )
    case 'puppets':
      return (
        <svg viewBox="0 0 100 70" className="game-icon" aria-hidden="true">
          <rect x={6} y={6} width={88} height={52} rx={6} fill="rgba(255,255,255,0.28)" />
          <path d="M6 6h26q0 34 -26 46z" fill="#e4576b" />
          <path d="M94 6H68q0 34 26 46z" fill="#e4576b" />
          <path d="M50 44v20" stroke="#fff" strokeWidth={4} strokeLinecap="round" />
          <image href={emojiUrl('frog')} x={33} y={14} width={34} height={34} />
          <rect x={2} y={56} width={96} height={11} rx={5} fill="#ffc531" />
        </svg>
      )
    case 'shop':
      return (
        <svg viewBox="0 0 100 70" className="game-icon" aria-hidden="true">
          <image href={emojiUrl('teddy')} x={2} y={10} width={46} height={46} />
          {[
            [70, 50, '#F5B921', '#C98F00', '10'],
            [84, 26, '#C7CED9', '#8D97A6', '5'],
            [60, 22, '#D9955B', '#A9672F', '1'],
          ].map(([cx, cy, fill, edge, label]) => (
            <g key={label}>
              <circle
                cx={cx}
                cy={cy}
                r={label === '10' ? 15 : label === '5' ? 12 : 10}
                fill={fill as string}
                stroke={edge as string}
                strokeWidth={2.5}
              />
              <text
                x={cx}
                y={Number(cy) + (label === '10' ? 6 : 5)}
                textAnchor="middle"
                className="game-icon-ink"
                fontSize={label === '10' ? 16 : 14}
              >
                {label}
              </text>
            </g>
          ))}
        </svg>
      )
    case 'share':
      return (
        <svg viewBox="0 0 100 70" className="game-icon" aria-hidden="true">
          <image href={emojiUrl('rabbit')} x={8} y={0} width={32} height={32} />
          <image href={emojiUrl('bear')} x={60} y={0} width={32} height={32} />
          <ellipse cx={24} cy={52} rx={22} ry={12} fill="#fff" />
          <ellipse cx={76} cy={52} rx={22} ry={12} fill="#fff" />
          {[12, 28, 64, 80].map((x) => (
            <image key={x} href={emojiUrl('apple')} x={x} y={42} width={16} height={16} />
          ))}
        </svg>
      )
    case 'party':
      // A picture graph: three faces, one, and two, each line over its food.
      return (
        <svg viewBox="0 0 100 70" className="game-icon" aria-hidden="true">
          <rect x={10} y={0} width={80} height={70} rx={10} fill="#fff" />
          <path d="M14 52h72" stroke="#e3d3dc" strokeWidth={2} strokeLinecap="round" />
          {(
            [
              ['rabbit', 16, 36],
              ['bear', 16, 20],
              ['cat', 16, 4],
              ['frog', 42, 36],
              ['pig', 68, 36],
              ['dog', 68, 20],
              ['banana', 16, 54],
              ['grapes', 42, 54],
              ['pizza', 68, 54],
            ] as const
          ).map(([id, x, y]) => (
            <image key={id} href={emojiUrl(id)} x={x} y={y} width={15} height={15} />
          ))}
        </svg>
      )
    case 'peekaboo':
      // The magician's hat, and somebody in it.
      return (
        <svg viewBox="0 0 100 70" className="game-icon" aria-hidden="true">
          <image href={emojiUrl('rabbit')} x={33} y={0} width={34} height={34} />
          <image href={emojiUrl('hat')} x={23} y={16} width={54} height={54} transform="rotate(180 50 43)" />
          <text x={84} y={30} textAnchor="middle" className="game-icon-text" fontSize={26} style={{ fill: '#fff' }}>
            ?
          </text>
          <text x={16} y={30} textAnchor="middle" className="game-icon-text" fontSize={26} style={{ fill: '#fff' }}>
            ?
          </text>
        </svg>
      )
    case 'clock':
      return (
        <svg viewBox="0 0 100 70" className="game-icon" aria-hidden="true">
          <circle cx={50} cy={35} r={31} fill="#fff" stroke="#fff" strokeWidth={2} />
          {[0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330].map((deg) => (
            <path
              key={deg}
              d="M50 8v5"
              stroke="#2b2a4c"
              strokeWidth={2.2}
              strokeLinecap="round"
              transform={`rotate(${deg} 50 35)`}
            />
          ))}
          <path d="M50 35 50 14" stroke="#2B6FD9" strokeWidth={4} strokeLinecap="round" />
          <path d="M50 35 64 43" stroke="#E5484D" strokeWidth={5.5} strokeLinecap="round" />
          <circle cx={50} cy={35} r={3.5} fill="#2b2a4c" />
        </svg>
      )
    case 'puzzle':
      return (
        <svg viewBox="0 0 100 70" className="game-icon" aria-hidden="true">
          <path
            d="M12 22h17a8 8 0 1 1 14 0h17v12a8 8 0 1 1 0 14v14H12V48a8 8 0 1 0 0-14z"
            fill="#fff"
            stroke="#fff"
            strokeWidth={2}
            strokeLinejoin="round"
          />
          <path
            d="M70 24h20v14a7 7 0 1 0 0 12v12H70V50a8 8 0 1 0 0-14z"
            fill="#FFD166"
            stroke="#FFD166"
            strokeWidth={2}
            strokeLinejoin="round"
            transform="translate(2 0)"
          />
        </svg>
      )
  }
}
