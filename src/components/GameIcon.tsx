/** The picture on each game's tile. A child chooses by picture, so each one shows what the game is. */
import { emojiUrl } from '../data/emoji'
import type { GameId } from '../data/games'
import { Munch } from './Munch'
import { STAR } from './starPath'
import { KartArt } from './race/Kart'
import { BirdArt } from './tones/Bird'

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
    case 'topsy':
      return (
        <svg viewBox="0 0 100 70" className="game-icon" aria-hidden="true">
          <path d="M4 12H50V58H4Q0 58 0 54V16Q0 12 4 12Z" fill="#ffd84d" />
          <path d="M50 12H96Q100 12 100 16V54Q100 58 96 58H50Z" fill="#2b3a7d" />
          <circle cx={26} cy={35} r={12} fill="#fff" />
          {Array.from({ length: 8 }, (_, i) => (
            <rect
              key={i}
              x={24}
              y={15.5}
              width={4}
              height={6}
              rx={2}
              fill="#fff"
              transform={`rotate(${i * 45} 26 35)`}
            />
          ))}
          <path d="M80 22a14 14 0 1 0 8 20A12 12 0 0 1 80 22Z" fill="#ffe79a" />
          <circle cx={90} cy={22} r={2} fill="#fff" />
          <circle cx={62} cy={50} r={2} fill="#fff" />
          <circle cx={50} cy={35} r={9} fill="#f2554f" />
          <path
            d="M45.5 33.5q4.5 -5 9 0M54.5 36.5q-4.5 5 -9 0"
            fill="none"
            stroke="#fff"
            strokeWidth={2.4}
            strokeLinecap="round"
          />
        </svg>
      )
    case 'says':
      return (
        <svg viewBox="0 0 100 70" className="game-icon" aria-hidden="true">
          <g transform="translate(30 36) scale(0.56) translate(-50 -50)">
            <path d={STAR} fill="#FFC531" stroke="#FFC531" strokeWidth={9} strokeLinejoin="round" />
            <g fill="#2B2A4C">
              <ellipse cx={40} cy={47} rx={4} ry={4.8} />
              <ellipse cx={60} cy={47} rx={4} ry={4.8} />
              <ellipse cx={50} cy={62} rx={6} ry={7} />
            </g>
          </g>
          <path d="M60 8H88Q94 8 94 14V40Q94 46 88 46H71L61 55V46Q55 46 55 40V14Q55 8 60 8Z" fill="#fff" />
          <circle cx={75} cy={27} r={13} fill="#f2554f" />
          <path
            d="M75 14c-7 7 -7 19 0 26M75 14c7 7 7 19 0 26M62 24q13 7 26 0"
            fill="none"
            stroke="#fff"
            strokeWidth={2.4}
          />
        </svg>
      )
    case 'van':
      return (
        <svg viewBox="0 0 100 70" className="game-icon" aria-hidden="true">
          <rect x={5} y={5} width={90} height={60} rx={9} fill="#fff" />
          <path d="M31 9v52M52 9v52M73 9v52M9 24h82M9 43h82" stroke="#d5ebe5" strokeWidth={1.6} />
          {[
            { y: 15, n: 2, scoop: '#ffb52e' },
            { y: 33.5, n: 4, scoop: '#ff8fab' },
            { y: 53, n: 3, scoop: '#8087ea' },
          ].map(({ y, n, scoop }) =>
            Array.from({ length: n }, (_, i) => (
              <g key={`${y}-${i}`} transform={`translate(${20 + i * 21} ${y})`}>
                <path d="M-5 0H5L0 9z" fill="#e8a951" />
                <circle cy={-2} r={6.3} fill={scoop} />
              </g>
            )),
          )}
        </svg>
      )
    case 'sleepy':
      return (
        <svg viewBox="0 0 100 70" className="game-icon" aria-hidden="true">
          <g fill="#a06a3c">
            <circle cx={30} cy={22} r={9} />
            <circle cx={62} cy={22} r={9} />
            <ellipse cx={46} cy={38} rx={25} ry={22} />
          </g>
          <ellipse cx={46} cy={46} rx={12} ry={9} fill="#e3b587" />
          <ellipse cx={46} cy={42} rx={4.5} ry={3.2} fill="#4a2c17" />
          <path d="M31 35q5 5 10 0M51 35q5 5 10 0" fill="none" stroke="#4a2c17" strokeWidth={3} strokeLinecap="round" />
          <path d="M14 58c20-7 44-7 64 0v10H14z" fill="#dbe9fb" />
          <path d="M84 8a13 13 0 1 0 9 18 11 11 0 0 1-9-18z" fill="#ffe08a" />
        </svg>
      )
    case 'pizza':
      return (
        <svg viewBox="0 0 100 70" className="game-icon" aria-hidden="true">
          <g transform="translate(46 36)">
            <circle r={29} fill="#ffe0b0" />
            <circle r={24} fill="#ffd166" />
            <path d="M0 0V-31M0 0V31M-31 0H31" stroke="#fff" strokeWidth={4} />
            <g fill="#d9432f">
              <circle cx={-12} cy={-12} r={5} />
              <circle cx={-12} cy={12} r={5} />
              <circle cx={12} cy={12} r={5} />
            </g>
          </g>
          <path d="M58 26V1a25 25 0 0 1 25 25z" fill="#ffd166" stroke="#fff" strokeWidth={4} strokeLinejoin="round" />
          <circle cx={66} cy={17} r={4.5} fill="#d9432f" />
        </svg>
      )
    case 'drums':
      return (
        <svg viewBox="0 0 100 70" className="game-icon" aria-hidden="true">
          <path d="M22 26c0 14 5 25 8 35q20 8 40 0c3-10 8-21 8-35z" fill="#fff" />
          <path d="M23 32l10 27 7-22 8 27 8-27 8 25 8-27 4 15" stroke="#f3b48d" strokeWidth={3} fill="none" />
          <ellipse cx={50} cy={25} rx={28} ry={9} fill="#ffd9a8" />
          <ellipse cx={50} cy={23.5} rx={24} ry={6.6} fill="#fff6e6" />
          <g fill="#fff">
            <circle cx={14} cy={16} r={5.5} />
            <circle cx={84} cy={12} r={3.4} />
            <circle cx={92} cy={20} r={3.4} />
          </g>
        </svg>
      )
    case 'fog':
      return (
        <svg viewBox="0 0 100 70" className="game-icon" aria-hidden="true">
          <rect x={14} y={3} width={72} height={60} rx={6} fill="#fff" />
          <rect x={20} y={9} width={60} height={48} rx={3} fill="#c5d9e6" />
          <path d="M20 44q16 -12 30 -4t30 -6v20a3 3 0 0 1 -3 3H23a3 3 0 0 1 -3 -3z" fill="#dbe8f0" />
          <circle cx={29} cy={18} r={2} fill="#eef5f9" />
          <circle cx={71} cy={23} r={2.6} fill="#eef5f9" />
          <circle cx={66} cy={50} r={1.8} fill="#eef5f9" />
          <path
            d="M55 28a11 11 0 1 0 0 15M58 17v28q0 4 5 4"
            fill="none"
            stroke="#3fa866"
            strokeWidth={6.4}
            strokeLinecap="round"
          />
          <rect x={8} y={62} width={84} height={6} rx={3} fill="#fff" />
          <path d="M8 65h84a3 3 0 0 1 -3 3H11a3 3 0 0 1 -3 -3z" fill="#9db4c6" />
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
          <path d="M78 32l9-9v31L78 65.5z" fill="#DDA01E" />
          <path
            d="M57 40l2.8 5.7 6.2.900-4.5 4.4 1.1 6.2-5.6-3-5.6 3 1.1-6.2-4.5-4.4 6.2-.900z"
            fill="#fff"
            stroke="#fff"
            strokeWidth={1.5}
            strokeLinejoin="round"
          />
          <path d="M5 64Q4 44 14 38q6-3 12 0 10 6 9 26-2.5 3-5 0t-5 0t-5 0t-5 0t-5 0t-5 0z" fill="#FF9DBB" />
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
    case 'market':
      return (
        <svg viewBox="0 0 100 70" className="game-icon" aria-hidden="true">
          <path d="M14 22v44M86 22v44" stroke="#8A5A2B" strokeWidth={5} strokeLinecap="round" />
          <image href={emojiUrl('panda')} x={33} y={17} width={34} height={34} />
          <path d="M8 46h84v20q0 2-2 2H10q-2 0-2-2z" fill="#D9A05B" stroke="#8A5524" strokeWidth={2.5} />
          <image href={emojiUrl('apple')} x={13} y={36} width={19} height={19} />
          <image href={emojiUrl('banana')} x={68} y={36} width={19} height={19} />
          <path d="M8 4h84l5 14H3z" fill="#fff" />
          <path d="M8 4h14l-3 14H3zM36 4h14v14H35zM64 4h14l3 14H65z" fill="#FFD166" />
          <path
            d="M3 18a8 8 0 0 0 16 0a8 8 0 0 0 16 0a7.5 7.5 0 0 0 15 0a7.5 7.5 0 0 0 15 0a8 8 0 0 0 16 0a8 8 0 0 0 16 0z"
            fill="#fff"
          />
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
    case 'brush':
      return (
        <svg viewBox="0 0 100 70" className="game-icon" aria-hidden="true">
          <path d="M8 8h62v56H8z" fill="#FFF8E6" stroke="#E3CFA0" strokeWidth={2} />
          <path d="M39 12v48M12 36h54" stroke="#E5897C" strokeWidth={1.2} strokeDasharray="3 2.6" opacity={0.7} />
          <path d="M17 28q20 1 43-6 4 4 0 7-20 6-42 6-4-3-1-7z" fill="#26222F" />
          <path d="M34 13q6 1 7 5-1 14-7 25-6 9-19 15 12-13 17-25 3-9 2-20z" fill="#26222F" />
          <path d="M38 34q7 12 17 17 5 3 11 3-4 6-11 5-11-8-17-25z" fill="#26222F" />
          <g transform="translate(66 55) rotate(28)">
            <rect x={-4} y={-58} width={8} height={38} rx={3.5} fill="#F0B45E" stroke="#8C5A2B" strokeWidth={1.6} />
            <path d="M-5-21H5l1 5H-6z" fill="#C8372D" />
            <path d="M-6-16H6Q7-6 0 2-7-6-6-16z" fill="#26222F" />
          </g>
          <path
            d="m88 44 1.8 4.2 4.2 1.8-4.2 1.8L88 56l-1.8-4.2L82 50l4.2-1.8zM78 8l1.3 3 3 1.3-3 1.3-1.3 3-1.3-3-3-1.3 3-1.3z"
            fill="#FFF3B0"
          />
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
    case 'tones':
      return (
        <svg viewBox="0 0 100 70" className="game-icon" aria-hidden="true">
          <path
            d="M6 52Q20 62 34 40T62 20T94 10"
            fill="none"
            stroke="#fff"
            strokeWidth={4}
            strokeLinecap="round"
            strokeDasharray="1 8"
          />
          <svg x={2} y={22} width={44} height={44} viewBox="0 0 100 100" overflow="visible">
            <BirdArt tone={1} flies open />
          </svg>
          <svg x={52} y={4} width={46} height={46} viewBox="0 0 100 100" overflow="visible">
            <BirdArt tone={4} flies open />
          </svg>
        </svg>
      )
    case 'camp':
      return (
        <svg viewBox="0 0 100 70" className="game-icon" aria-hidden="true">
          <path d="M4 64H96" stroke="#fff" strokeWidth={5} strokeLinecap="round" opacity={0.5} />
          <path d="M82 8L94 30H88L98 50H66L76 30H70Z" fill="#9be08a" />
          <path d="M80 50H85V63H80Z" fill="#8a5a33" />
          <path d="M38 14L72 62H4Z" fill="#ffb26b" />
          <path d="M38 14L72 62H54Z" fill="#f2994a" />
          <path d="M38 34L54 62H22Z" fill="#5a3b2c" />
          <path d="M38 14V6" stroke="#fff" strokeWidth={3} strokeLinecap="round" />
          <path d="M38 5L52 9L38 13Z" fill="#ff6f91" />
          <circle cx={38} cy={54} r={7} fill="#ffc531" />
          <circle cx={35.5} cy={53} r={1.3} fill="#2b2a4c" />
          <circle cx={40.5} cy={53} r={1.3} fill="#2b2a4c" />
        </svg>
      )
    case 'parade':
      return (
        <svg viewBox="0 0 100 70" className="game-icon" aria-hidden="true">
          <path d="M4 66H96" stroke="#fff" strokeWidth={5} strokeLinecap="round" opacity={0.5} />
          {(
            [
              [20, 24, '#7ed07a', '#3f9346'],
              [50, 14, '#ffc24d', '#cf8a1e'],
              [80, 24, '#f79ac1', '#c8558a'],
            ] as const
          ).map(([x, top, body, dark]) => (
            <g key={x}>
              <path d={`M${x - 7} 58V65M${x + 7} 58V65`} stroke={dark} strokeWidth={5} strokeLinecap="round" />
              <path
                d={`M${x - 15} ${top + 16}Q${x - 14} ${top} ${x} ${top}Q${x + 14} ${top} ${x + 15} ${top + 16}V54Q${x + 14} 60 ${x} 60Q${x - 14} 60 ${x - 15} 54Z`}
                fill={body}
                stroke="#fff"
                strokeWidth={2}
              />
              {[-6, 6].map((dx) => (
                <g key={dx}>
                  <circle cx={x + dx} cy={top + 15} r={5.5} fill="#fff" />
                  <circle cx={x + dx + 0.8} cy={top + 15.8} r={2.8} fill="#2b2a4c" />
                </g>
              ))}
              <path
                d={`M${x - 6} ${top + 26}Q${x} ${top + 32} ${x + 6} ${top + 26}`}
                stroke={dark}
                strokeWidth={2.5}
                strokeLinecap="round"
                fill="none"
              />
            </g>
          ))}
        </svg>
      )
    case 'snacks':
      return (
        <svg viewBox="0 0 100 70" className="game-icon" aria-hidden="true">
          <rect x={26} y={2} width={48} height={66} rx={7} fill="#fff" />
          <rect x={31} y={8} width={28} height={38} rx={3} fill="#ffb3a6" />
          <circle cx={39} cy={18} r={5.5} fill="#ffd94a" />
          <circle cx={51.5} cy={18} r={5.5} fill="#7cc8f5" />
          <circle cx={39} cy={35} r={5.5} fill="#8fdc7c" />
          <path d="M46 40L51.5 29L57 40Z" fill="#d8432f" />
          <path d="M31 27H59" stroke="#fff" strokeWidth={3} />
          <rect x={63} y={9} width={7} height={9} rx={1.5} fill="#9a2817" />
          <path d="M66.5 23V33" stroke="#9a2817" strokeWidth={3} strokeLinecap="round" />
          <rect x={31} y={51} width={28} height={11} rx={3} fill="#9a2817" />
          <circle cx={85} cy={30} r={11} fill="#ffd94a" stroke="#fff" strokeWidth={3} />
          <path d="M85 24V36" stroke="#9a5b04" strokeWidth={3.5} strokeLinecap="round" />
        </svg>
      )
    case 'film':
      return (
        <svg viewBox="0 0 100 70" className="game-icon" aria-hidden="true">
          <rect x={14} y={26} width={58} height={38} rx={5} fill="#2b2a4c" />
          <path d="M14 38H72" stroke="#fff" strokeWidth={1.5} opacity={0.5} />
          <path d="M43 40l3.6 7.3 8 1.2-5.8 5.6 1.4 8L43 58.3l-7.2 3.8 1.4-8-5.8-5.6 8-1.2Z" fill="#ffd54a" />
          <path d="M14 18H72V27H14Z" fill="#fff" />
          <path d="M18 18H28L23 27H14V25ZM38 18H48L43 27H33ZM58 18H68L63 27H53Z" fill="#2b2a4c" />
          <g transform="rotate(-16 15 17)">
            <rect x={14} y={8} width={58} height={9} rx={2} fill="#fff" />
            <path d="M18 8H28L23 17H14V15ZM38 8H48L43 17H33ZM58 8H68L63 17H53Z" fill="#f0464d" />
          </g>
          <circle cx={84} cy={48} r={13} fill="#dfe5f2" stroke="#fff" strokeWidth={2} />
          <circle cx={84} cy={48} r={3} fill="#3e5c9a" />
          <path d="M84 39.5v3M84 53.5v3M75.5 48h3M89.5 48h3" stroke="#3e5c9a" strokeWidth={4.5} strokeLinecap="round" />
        </svg>
      )
    case 'sheet':
      return (
        <svg viewBox="0 0 100 70" className="game-icon" aria-hidden="true">
          <path d="M14 6H58V64H14Z" fill="#fff" />
          <path d="M14 6H58V64H14Z" fill="none" stroke="rgba(20,20,50,0.18)" strokeWidth={1.5} />
          <rect x={27} y={2} width={18} height={8} rx={3} fill="#F2B632" />
          <path d="M27 26l2.7 5.6 6.1.8-4.5 4.2 1.1 6.1-5.4-3-5.4 3 1.1-6.1-4.5-4.2 6.1-.8Z" fill="#FFC531" />
          <path
            d="M27 20C38 18 42 28 40 37C38 47 20 49 15.5 40C12 31 17 21 30 19"
            fill="none"
            stroke="#E4572E"
            strokeWidth={3.2}
            strokeLinecap="round"
          />
          <path d="M44 27H54M44 34H52" stroke="#BFC7DA" strokeWidth={3} strokeLinecap="round" />
          <path
            d="M22 55l4 4 9-10"
            fill="none"
            stroke="#2FA75A"
            strokeWidth={3.6}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <g transform="rotate(38 76 36)">
            <path d="M70 6H82V50L76 62L70 50Z" fill="#FFCF33" />
            <path d="M70 6H74V50H70Z" fill="#FFE27A" />
            <path d="M70 50H82L76 62Z" fill="#F6DDB6" />
            <path d="M74 58H78L76 62Z" fill="#33304F" />
            <path d="M70 6H82V12H70Z" fill="#FF8FA3" />
          </g>
        </svg>
      )
    case 'photos':
      return (
        <svg viewBox="0 0 100 70" className="game-icon" aria-hidden="true">
          <g transform="rotate(-9 30 34)">
            <rect x={5} y={7} width={46} height={54} rx={3} fill="#fff" stroke="#E3D8E6" strokeWidth={1.5} />
            <rect x={9} y={11} width={38} height={38} rx={2} fill="#2E3765" />
            <circle cx={40} cy={17} r={2.2} fill="#FFE58A" />
            <circle cx={14} cy={21} r={1.5} fill="#fff" />
            <path d="M9 42Q28 33 47 42V49H9Z" fill="#CFCBE2" />
            <path d="M18 24L21 15L27 21H30L36 15L39 24Z" fill="#FB8A3C" />
            <path d="M17 30Q17 20 28.5 20T40 30Q40 41 28.5 42Q17 41 17 30Z" fill="#FB8A3C" />
            <path d="M19 33Q28.5 26 38 33Q36 41 28.5 42Q21 41 19 33Z" fill="#FFF3E2" />
            <circle cx={23.5} cy={29} r={2.2} fill="#2D2A4A" />
            <circle cx={33.5} cy={29} r={2.2} fill="#2D2A4A" />
            <circle cx={28.5} cy={34} r={1.8} fill="#2D2A4A" />
            <path d="M25 37Q28.5 40 32 37" fill="none" stroke="#2D2A4A" strokeWidth={1.4} strokeLinecap="round" />
            <path d="M19 20Q28.5 14 38 20L40 22Q28.5 17 17 22Z" fill="#FF6FA8" />
            <path d="M21 19Q21 9 28.5 9T36 19Q28.5 15 21 19Z" fill="#FF8FBE" />
          </g>
          <path
            d="M57 31H65L68 25H80L83 31H91Q95 31 95 35V58Q95 62 91 62H57Q53 62 53 58V35Q53 31 57 31Z"
            fill="#C24F8E"
          />
          <circle cx={74} cy={46.5} r={11} fill="#fff" />
          <circle cx={74} cy={46.5} r={7.5} fill="#4D96FF" />
          <circle cx={71.5} cy={44} r={2.3} fill="#fff" />
          <circle cx={59.5} cy={37} r={2} fill="#FFE27A" />
        </svg>
      )
    case 'bins':
      return (
        <svg viewBox="0 0 100 70" className="game-icon" aria-hidden="true">
          {[
            { x: 6, fill: '#3F86D8', lid: '#2F72C0', open: false },
            { x: 54, fill: '#F4B62F', lid: '#E0A01C', open: true },
          ].map(({ x, fill, lid, open }) => (
            <g key={x} transform={`translate(${x} 0)`}>
              <path d="M2 32H38L36 40H4Z" fill="#4A2436" />
              <path d="M10 40Q20 30 30 40Z" fill="#F2747F" />
              <path d="M1 37H39L35 64Q34.5 67 32 67H8Q5.5 67 5 64Z" fill={fill} />
              <rect x={9} y={44} width={22} height={17} rx={3} fill="#fff" />
              <g transform={open ? 'rotate(-20 2 34)' : ''}>
                <path d="M0 36Q0 19 20 19T40 36Z" fill={lid} />
                <circle cx={13} cy={19} r={6.5} fill="#fff" />
                <circle cx={27} cy={19} r={6.5} fill="#fff" />
                <circle cx={14} cy={18.5} r={2.8} fill="#2D2A4A" />
                <circle cx={26} cy={18.5} r={2.8} fill="#2D2A4A" />
              </g>
            </g>
          ))}
          <path d="M17 48H24V57H16V50Z" fill="#DCE6F2" stroke="#8FA4C2" strokeWidth={1} />
          <path d="M71 47H75V50Q77 51 77 54V58H69V54Q69 51 71 50Z" fill="#9FD8F2" stroke="#4FA6E0" strokeWidth={1} />
        </svg>
      )
    case 'lunch':
      return (
        <svg viewBox="0 0 100 70" className="game-icon" aria-hidden="true">
          <rect x={9} y={9} width={82} height={54} rx={10} fill="#fff" />
          <rect x={9} y={55} width={82} height={8} rx={4} fill="#FFD9BF" />
          <rect x={14} y={14} width={35} height={42} rx={6} fill="#CDEDB6" />
          <rect x={52} y={14} width={34} height={20} rx={5} fill="#FFE79A" />
          <rect x={52} y={37} width={34} height={19} rx={5} fill="#FFC9BA" />
          <path d="M22 24Q29 18 36 24Q34 37 29 44Q24 37 22 24Z" fill="#FF8A2B" />
          <path d="M29 23V16M29 23L24 17M29 23L34 17" stroke="#45A255" strokeWidth={2.6} strokeLinecap="round" />
          <circle cx={39} cy={45} r={7} fill="#F2545B" />
          <path d="M36 39Q39 42 42 39" stroke="#45A255" strokeWidth={2.4} strokeLinecap="round" fill="none" />
          <path d="M60 31Q58 18 69 17Q80 18 78 31Z" fill="#fff" stroke="#E4D9B8" strokeWidth={1.2} />
          <circle cx={66} cy={24.5} r={1.5} fill="#2B2A4C" />
          <circle cx={72} cy={24.5} r={1.5} fill="#2B2A4C" />
          <path d="M67 27.500q2 2 4 0" stroke="#2B2A4C" strokeWidth={1.3} fill="none" strokeLinecap="round" />
          <ellipse cx={69} cy={46.5} rx={12} ry={7} fill="#fff" />
          <circle cx={69} cy={46} r={4.3} fill="#FFC83D" />
        </svg>
      )
    case 'fireflies':
      return (
        <svg viewBox="0 0 100 70" className="game-icon" aria-hidden="true">
          <rect x={33} y={6} width={34} height={8} rx={3} fill="#D9A877" />
          <path
            d="M36 14H64V18Q78 21 78 33V54Q78 65 67 65H33Q22 65 22 54V33Q22 21 36 18Z"
            fill="#ffffff2e"
            stroke="#fff"
            strokeWidth={3}
          />
          {[
            [37, 32],
            [62, 30],
            [50, 43],
            [36, 54],
            [64, 54],
          ].map(([x, y]) => (
            <g key={`${x}`} transform={`translate(${x} ${y})`}>
              <circle r={8.5} fill="#FFE45C" opacity={0.38} />
              <ellipse cx={-2.6} cy={-2.4} rx={3.6} ry={1.8} fill="#E8EEFF" transform="rotate(38 -2.6 -2.4)" />
              <ellipse cx={2.6} cy={-2.4} rx={3.6} ry={1.8} fill="#E8EEFF" transform="rotate(-38 2.6 -2.4)" />
              <ellipse cy={-1.4} rx={1.8} ry={2.6} fill="#4A3A52" />
              <ellipse cy={2.6} rx={2.6} ry={3.2} fill="#FFF3A0" />
            </g>
          ))}
        </svg>
      )
    case 'eggs':
      return (
        <svg viewBox="0 0 100 70" className="game-icon" aria-hidden="true">
          <rect x={10} y={23} width={80} height={38} rx={7} fill="#A9B7CC" stroke="#7E8FAB" strokeWidth={2} />
          {Array.from({ length: 10 }, (_, i) => (
            <ellipse key={i} cx={20 + 15 * (i % 5)} cy={i < 5 ? 34 : 51} rx={6.3} ry={7} fill="#8294B3" />
          ))}
          {Array.from({ length: 9 }, (_, i) => (
            <path
              key={i}
              d="M0-7.4C3.4-7.4 5.6-2 5.6 1.6A5.6 5.6 0 0 1-5.6 1.6C-5.6-2-3.4-7.4 0-7.4Z"
              transform={`translate(${20 + 15 * (i % 5)} ${i < 5 ? 33 : 50})`}
              fill={['#FFF8EA', '#F6D9B6', '#FFF1DB', '#EEC197'][(i * 3) % 4]}
            />
          ))}
          <path
            d="M0-8.6C4-8.6 6.6-2.4 6.6 1.8A6.6 6.6 0 0 1-6.6 1.8C-6.6-2.4-4-8.6 0-8.6Z"
            transform="translate(80 15) rotate(14)"
            fill="#FFF8EA"
          />
        </svg>
      )
    case 'wheel':
      return (
        <svg viewBox="0 0 100 70" className="game-icon" aria-hidden="true">
          <path d="M49 33L32 68M51 33L68 68" stroke="#B9C2E6" strokeWidth={4} strokeLinecap="round" />
          <g fill="none" stroke="#fff">
            <circle cx={50} cy={32} r={23} strokeWidth={2.6} />
            <circle cx={50} cy={32} r={17} strokeWidth={1.4} />
            <path d="M50 9V55M27 32H73M33.7 15.7L66.3 48.3M66.3 15.7L33.7 48.3" strokeWidth={1.5} />
          </g>
          <circle cx={50} cy={32} r={4.6} fill="#FFCF3F" />
          {['#EF5B5B', '#F79A3C', '#FFD23F', '#5CB85C', '#3FC1E6', '#B58BF0', '#FF8FC0', '#7FD1AE'].map((fill, i) => {
            const turn = (i * Math.PI) / 4
            return (
              <g key={fill} transform={`translate(${50 + 23 * Math.sin(turn)} ${32 - 23 * Math.cos(turn)})`}>
                <path d="M-6 0Q-5-5 0-5T6 0ZM-6 3.5H6L5 8.5Q4.5 9.5 3.5 9.5H-3.5Q-4.5 9.5-5 8.5Z" fill={fill} />
                <path d="M-5 0V4M5 0V4" stroke="#fff" strokeWidth={1.2} />
              </g>
            )
          })}
        </svg>
      )
    case 'tour':
      return (
        <svg viewBox="0 0 100 70" className="game-icon" aria-hidden="true">
          <path d="M8 20L24 3H76L92 20Z" fill="#E4684F" />
          <path d="M12 20H88V66H12Z" fill="#FFF6E2" />
          <path d="M12 20H26V66H12Z" fill="#C9D3E6" />
          <rect x={14} y={45} width={10} height={19} rx={2} fill="#6F8FD6" />
          <path d="M28 22H56V42H28Z" fill="#E4D5F5" />
          <path d="M58 22H86V42H58Z" fill="#FFD9E4" />
          <path d="M28 45H56V64H28Z" fill="#FFDCC4" />
          <path d="M58 45H86V64H58Z" fill="#BFE8FB" />
          <path d="M33 40V27H38V40ZM39 40V29H43V40ZM44 40V26H49V40Z" fill="#E5484D" />
          <path d="M39 29H43V40H39Z" fill="#3F8FE8" />
          <path d="M67 37V27L78 25V35" fill="none" stroke="#8457CF" strokeWidth={2.4} />
          <circle cx={65} cy={37} r={2.8} fill="#8457CF" />
          <circle cx={76} cy={35} r={2.8} fill="#8457CF" />
          <path d="M34 54H50Q49 61 42 61T34 54Z" fill="#E5484D" />
          <path
            d="M38 51q-2-2 0-4M44 51q-2-2 0-4"
            fill="none"
            stroke="#B98A5E"
            strokeWidth={1.8}
            strokeLinecap="round"
          />
          <path
            d="M62 63L65 50L68 63M66 50Q73 52 75 58T84 63"
            fill="none"
            stroke="#E5484D"
            strokeWidth={3}
            strokeLinecap="round"
          />
        </svg>
      )
    case 'crossing':
      return (
        <svg viewBox="0 0 100 70" className="game-icon" aria-hidden="true">
          <path d="M0 20H100V60H0Z" fill="#5D6378" />
          <path d="M0 16H100V21H0ZM0 59H100V64H0Z" fill="#E9ECF3" />
          <path d="M34 26H70M34 35H70M34 44H70M34 53H70" stroke="#fff" strokeWidth={5} />
          <path d="M2 40H28M76 40H98" stroke="#fff" strokeWidth={2} strokeDasharray="6 5" />
          <g transform="translate(8 36)">
            <path d="M12 26V-6" stroke="#B98345" strokeWidth={4} strokeLinecap="round" />
            <circle cx={12} cy={-17} r={15} fill="#E53A3F" stroke="#fff" strokeWidth={3} />
            <path d="M4-17H20" stroke="#fff" strokeWidth={5} />
          </g>
          <g transform="translate(74 4)">
            <rect width={20} height={38} rx={5} fill="#2C2F45" />
            <circle cx={10} cy={10} r={6} fill="#6A303B" />
            <circle cx={10} cy={27} r={7} fill="#3FE07C" />
          </g>
          <g transform="translate(52 40)">
            <circle cy={-16} r={8} fill="#FFC83D" />
            <path d="M-7-8H7L8 8H-8Z" fill="#FF7A59" />
            <path d="M-4 8L-6 18M4 8L7 17" stroke="#33437F" strokeWidth={5} strokeLinecap="round" />
          </g>
        </svg>
      )
    case 'castle':
      return (
        <svg viewBox="0 0 100 70" className="game-icon" aria-hidden="true">
          <g stroke="rgba(20,20,50,0.25)" strokeWidth={1.2} strokeLinejoin="round">
            <path d="M30 40H52V60H30Z" fill="#FFD84A" />
            <path d="M30 40L38 32H60L52 40Z" fill="#FFEFA6" />
            <path d="M52 40L60 32V52L52 60Z" fill="#DBAE1E" />
            <path d="M52 40H74V60H52Z" fill="#5FC26B" />
            <path d="M52 40L60 32H82L74 40Z" fill="#B3E8B6" />
            <path d="M74 40L82 32V52L74 60Z" fill="#3E9C4C" />
            <path d="M8 40H30V60H8Z" fill="#F2686B" />
            <path d="M8 40L16 32H38L30 40Z" fill="#FBB8B6" />
            <path d="M30 20H52V40H30Z" fill="#F2686B" />
            <path d="M30 20L38 12H60L52 20Z" fill="#FBB8B6" />
            <path d="M52 20L60 12V32L52 40Z" fill="#C4464A" />
          </g>
          <path d="M45 15V1" stroke="#fff" strokeWidth={2.6} strokeLinecap="round" />
          <path d="M45 1L60 5L45 9.5Z" fill="#fff" />
        </svg>
      )
    case 'helpers':
      return (
        <svg viewBox="0 0 100 70" className="game-icon" aria-hidden="true">
          <path d="M6 30L20 17L34 30V58H6Z" fill="#FFD761" />
          <path
            d="M3 31L20 14L37 31"
            fill="none"
            stroke="#fff"
            strokeWidth={5}
            strokeLinejoin="round"
            strokeLinecap="round"
          />
          <rect x={15} y={40} width={11} height={18} rx={2} fill="#96640E" />
          <path d="M66 24L80 11L94 24V58H66Z" fill="#68AEF0" />
          <path
            d="M63 25L80 8L97 25"
            fill="none"
            stroke="#fff"
            strokeWidth={5}
            strokeLinejoin="round"
            strokeLinecap="round"
          />
          <rect x={74} y={30} width={12} height={12} rx={2} fill="#fff" />
          <rect x={2} y={57} width={96} height={11} rx={4} fill="#2B2A4C" opacity={0.6} />
          <path d="M10 62.5H90" stroke="#fff" strokeWidth={2} strokeDasharray="8 6" />
          <image href={emojiUrl('fireengine')} x={29} y={20} width={44} height={44} />
        </svg>
      )
    case 'mixer':
      return (
        <svg viewBox="0 0 100 70" className="game-icon" aria-hidden="true">
          <image href={emojiUrl('sun')} x={15} y={0} width={21} height={21} />
          <image href={emojiUrl('tulip')} x={44} y={-1} width={21} height={21} />
          <path d="M12 17H40L32 31H20ZM41 17H69L61 31H49Z" fill="#FFC43D" />
          <rect x={8} y={29} width={64} height={33} rx={9} fill="#fff" />
          <circle cx={40} cy={46} r={12.5} fill="#FFC43D" />
          <circle cx={40} cy={46} r={9.5} fill="#8A63D2" />
          <path d="M33 46H47M43 42l4.5 4-4.5 4" stroke="#fff" strokeWidth={3} fill="none" strokeLinecap="round" />
          <circle cx={17} cy={37} r={2.6} fill="#FF6B6B" />
          <circle cx={17} cy={46} r={2.6} fill="#5CD68C" />
          <circle cx={17} cy={55} r={2.6} fill="#62B5EA" />
          <rect x={4} y={62} width={93} height={6} rx={3} fill="#2B2A4C" opacity={0.55} />
          <image href={emojiUrl('sunflower')} x={70} y={33} width={28} height={28} />
        </svg>
      )
    case 'juice':
      return (
        <svg viewBox="0 0 100 70" className="game-icon" aria-hidden="true">
          <path d="M4 66H96" stroke="#fff" strokeWidth={5} strokeLinecap="round" opacity={0.5} />
          {(
            [
              [10, 24, '#FFD94A', 30],
              [38, 24, '#F2545B', 12],
              [66, 24, '#7CC8F5', 42],
            ] as const
          ).map(([x, w, colour, top]) => (
            <g key={x}>
              <path d={`M${x + 12} ${top + 8}L${x + 21} 2H${x + 27}`} fill="none" stroke="#fff" strokeWidth={3} />
              <path
                d={`M${x} 8H${x + w}V54Q${x + w} 62 ${x + w - 7} 62H${x + 7}Q${x} 62 ${x} 54Z`}
                fill="#fff"
                opacity={0.35}
              />
              <path
                d={`M${x} ${top}H${x + w}V54Q${x + w} 62 ${x + w - 7} 62H${x + 7}Q${x} 62 ${x} 54Z`}
                fill={colour}
              />
              <path
                d={`M${x} 8V54Q${x} 62 ${x + 7} 62H${x + w - 7}Q${x + w} 62 ${x + w} 54V8`}
                fill="none"
                stroke="#fff"
                strokeWidth={3}
              />
            </g>
          ))}
        </svg>
      )
    case 'race':
      return (
        <svg viewBox="0 0 100 70" className="game-icon" aria-hidden="true">
          <path d="M2 64H98" stroke="#fff" strokeWidth={5} strokeLinecap="round" opacity={0.5} />
          <path d="M86 62V6" stroke="#fff" strokeWidth={3.4} strokeLinecap="round" />
          <rect x={66} y={7} width={20} height={15} fill="#fff" />
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <rect
              key={i}
              x={66 + ((i * 2) % 4) * 5 + (i > 1 && i < 4 ? 5 : 0)}
              y={7 + Math.floor(i / 2) * 5}
              width={5}
              height={5}
              fill="#2B2A4C"
            />
          ))}
          <svg x={4} y={9} width={66} height={55} viewBox="0 0 110 92" overflow="visible">
            <KartArt who="rabbit" />
          </svg>
        </svg>
      )
    case 'tv':
      return (
        <svg viewBox="0 0 100 70" className="game-icon" aria-hidden="true">
          <path d="M48 14L36 2M52 14L66 1" stroke="#3a2a5c" strokeWidth={2.6} strokeLinecap="round" />
          <circle cx={36} cy={2.5} r={2.5} fill="#ffc94a" />
          <circle cx={66} cy={2.5} r={2.5} fill="#ffc94a" />
          <rect x={10} y={12} width={80} height={54} rx={10} fill="#b5794a" />
          <rect x={10} y={12} width={80} height={54} rx={10} fill="none" stroke="#7c4d2a" strokeWidth={2.4} />
          <rect x={16} y={18} width={56} height={42} rx={7} fill="#cfe9ff" stroke="#7c4d2a" strokeWidth={2} />
          <path d="M17 50H71V53A7 7 0 0 1 64 60H24A7 7 0 0 1 17 53Z" fill="#ffc94a" />
          <image href={emojiUrl('panda')} x={23} y={24} width={32} height={32} />
          <path d="M57 54L60 42" stroke="#3a3854" strokeWidth={3.4} strokeLinecap="round" />
          <circle cx={61} cy={38.5} r={4.6} fill="#8b89a6" stroke="#3a3854" strokeWidth={1.4} />
          <circle cx={81} cy={25} r={4} fill="#e5484d" />
          <circle cx={81} cy={37} r={3.4} fill="#fff1d6" />
          <path d="M76 47H86M76 52H86M76 57H86" stroke="#7c4d2a" strokeWidth={2} strokeLinecap="round" />
        </svg>
      )
    case 'post':
      return (
        <svg viewBox="0 0 100 70" className="game-icon" aria-hidden="true">
          <path d="M8 14H44V66H8Z" fill="#c2353b" />
          <path d="M4 15C4 4 15 1 26 1S48 4 48 15Z" fill="#ff8a8d" />
          <rect x={2} y={13} width={48} height={6} rx={2.5} fill="#8f2229" />
          <rect x={14} y={25} width={24} height={5} rx={2.5} fill="#3a1418" />
          <rect x={5} y={61} width={42} height={7} rx={2} fill="#3a3854" />
          <rect x={17} y={38} width={18} height={14} rx={2} fill="#fff" />
          <path d="M18 40L26 46.5L34 40" fill="none" stroke="#de3b41" strokeWidth={2} strokeLinejoin="round" />
          <g transform="rotate(9 72 42)">
            <rect x={50} y={27} width={45} height={31} rx={3.5} fill="#fffdf4" stroke="#e2d3ad" strokeWidth={1.6} />
            <path d="M51 29L72.5 46L94 29" fill="#fff3d0" stroke="#e2d3ad" strokeWidth={1.6} strokeLinejoin="round" />
            <path
              d="M72.5 51.5C64 46 65 38 69.5 38C71.5 38 72.5 40 72.5 41C72.5 40 73.5 38 75.5 38C80 38 81 46 72.5 51.5Z"
              fill="#de3b41"
            />
          </g>
          <path d="M56 12q5-5 10 0M70 7q5-5 10 0" fill="none" stroke="#fff" strokeWidth={2.4} strokeLinecap="round" />
        </svg>
      )
    case 'warung':
      return (
        <svg viewBox="0 0 100 70" className="game-icon" aria-hidden="true">
          <path d="M14 20h72v48H14Z" fill="#7fcac3" />
          <path d="M14 46h72v22H14Z" fill="#a8683a" />
          <path d="M10 42h80v8H10Z" fill="#e0a466" />
          {[0, 1, 2, 3, 4].map((i) => (
            <path key={i} d={`M${7.5 + i * 17} 4h17v17q0 8.5-8.5 8.5t-8.5-8.5Z`} fill={i % 2 ? '#fff8ea' : '#ffc531'} />
          ))}
          <rect x={24} y={51} width={34} height={17} rx={3} fill="#bb9fe6" stroke="#fff" strokeWidth={2} />
          <circle cx={49} cy={59.5} r={5} fill="#ebe0fb" />
          <path d="M29 59.5h11" stroke="#42246f" strokeWidth={5} strokeLinecap="round" />
          <circle cx={71} cy={60} r={8.5} fill="#f2c14b" stroke="#fff" strokeWidth={2} />
          <path d="M28 42v-7q0-3 3-3h8q3 0 3 3v7Z" fill="#fff" />
          <circle cx={33} cy={39} r={2.5} fill="#e5483b" />
          <circle cx={38} cy={38} r={2.5} fill="#34b36b" />
          <path d="M58 42v-9h16v9Z" fill="#5db4e8" />
          <path d="M56 30h20v5H56Z" fill="#e5483b" />
        </svg>
      )
    case 'pulau':
      return (
        <svg viewBox="0 0 100 70" className="game-icon" aria-hidden="true">
          <path d="M4 52q12-7 23 0t23 0 23 0 23 0v16H4Z" fill="#bfeaf7" />
          <path d="M2 50Q6 38 20 40q12 2 12 10-4 6-16 6-12 0-14-6Z" fill="#8fd07c" />
          <path d="M70 50q2-14 16-13 12 2 12 12-6 8-16 7-10-1-12-6Z" fill="#ffc531" />
          <path
            d="M16 41q0-12 4-18M20 23q-8-4-13 2M20 23q8-4 13 2M20 23q-3-8-9-8M20 23q4-8 10-7"
            stroke="#2f8a4e"
            strokeWidth={3.4}
            fill="none"
            strokeLinecap="round"
          />
          <path d="M51 46V6" stroke="#6d3d18" strokeWidth={3.4} strokeLinecap="round" />
          <path d="M54 9q19 8 20 30H54Z" fill="#fff" />
          <path d="M48 13Q32 22 30 39h18Z" fill="#ff6b5e" />
          <path
            d="M24 44h56q-3 17-19 17H43Q27 61 24 44Z"
            fill="#a8622c"
            stroke="#6d3d18"
            strokeWidth={2.4}
            strokeLinejoin="round"
          />
          <path d="M28 50h48" stroke="#ffe9c4" strokeWidth={3} />
          <path d="M4 62q12-6 23 0t23 0 23 0 23 0v8H4Z" fill="#7fd0e8" />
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
    case 'twins': {
      const house = (x: number, roof: string) => (
        <g transform={`translate(${x} 0)`}>
          <rect x={1} y={9} width={44} height={52} rx={6} fill="#fff" />
          <rect x={5} y={13} width={36} height={44} rx={3} fill="#BFE8FF" />
          <path d="M5 44H41V54Q41 57 38 57H8Q5 57 5 54Z" fill="#8BD17C" />
          <path d="M12 33H34V50H12Z" fill="#FFE9B8" />
          <path d="M9 34L23 20L37 34Z" fill={roof} />
          <rect x={19} y={39} width={8} height={11} rx={1.5} fill="#8A5A34" />
        </g>
      )
      return (
        <svg viewBox="0 0 100 70" className="game-icon" aria-hidden="true">
          {house(2, '#F2554F')}
          {house(53, '#3F8CF0')}
          <circle cx={36} cy={20} r={4} fill="#FFD166" />
          <path d="M91 56L97 63" stroke="#FFD166" strokeWidth={7} strokeLinecap="round" />
          <circle cx={76} cy={38} r={20} fill="none" stroke="#FFD166" strokeWidth={5} />
        </svg>
      )
    }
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
    case 'maze':
      return (
        <svg viewBox="0 0 100 70" className="game-icon" aria-hidden="true">
          <rect x={4} y={3} width={92} height={64} rx={13} fill="#4f9d3c" />
          <path
            d="M17 54H43V35H19V17H62V54H83V36"
            fill="none"
            stroke="#fbeecb"
            strokeWidth={13}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M31 54H43V35H19V17H62V54"
            fill="none"
            stroke="#c98a1b"
            strokeWidth={3}
            strokeDasharray="0.1 7"
            strokeLinecap="round"
          />
          <circle cx={10.5} cy={46} r={4.5} fill="#8f5528" />
          <circle cx={25.5} cy={46} r={4.5} fill="#8f5528" />
          <circle cx={18} cy={53} r={11} fill="#b5733f" />
          <ellipse cx={18} cy={57} rx={5} ry={3.8} fill="#f3d6ac" />
          <circle cx={14} cy={51} r={1.7} fill="#2b211d" />
          <circle cx={22} cy={51} r={1.7} fill="#2b211d" />
          <circle cx={18} cy={55.5} r={1.7} fill="#2b211d" />
          <path d="M72 20h22l2 14c0 6-5 9-13 9s-13-3-13-9z" fill="#f5b027" />
          <rect x={70} y={14} width={26} height={8} rx={4} fill="#fff" />
          <path d="M77 22v8a3 3 0 0 0 6 0v-8z" fill="#ffe07a" />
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
    case 'friends':
      return (
        <svg viewBox="0 0 100 70" className="game-icon" aria-hidden="true">
          <path d="M50 22C43 13 32 10 32 2a9 9 0 0 1 18 -1 9 9 0 0 1 18 1c0 8 -11 11 -18 20z" fill="#fff" />
          <circle cx={31} cy={45} r={24} fill="#fff" opacity={0.35} />
          <circle cx={69} cy={45} r={24} fill="#fff" opacity={0.35} />
          <image href={emojiUrl('bear')} x={9} y={22} width={45} height={45} transform="rotate(8 31 45)" />
          <image href={emojiUrl('rabbit')} x={46} y={22} width={45} height={45} transform="rotate(-8 69 45)" />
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
    case 'squares':
      return (
        <svg viewBox="0 0 100 70" className="game-icon" aria-hidden="true">
          <path d="M26 16h48l8 -12H18z" fill="#ef6f6c" stroke="#fff" strokeWidth={2.4} strokeLinejoin="round" />
          <rect x={22} y={16} width={56} height={52} rx={4} fill="#ffe3c2" stroke="#fff" strokeWidth={2.4} />
          {[0, 1, 2, 3].map((i) => {
            const [x, y] = [27 + (i % 2) * 24, 20 + Math.floor(i / 2) * 24]
            return (
              <g key={i}>
                <rect x={x} y={y} width={22} height={21} rx={4} fill={i === 3 ? '#ffd23f' : '#bfe3f7'} />
                {i < 3 ? (
                  <image href={emojiUrl(i === 1 ? 'pig' : 'frog')} x={x + 2} y={y + 1.5} width={18} height={18} />
                ) : (
                  <path
                    d="M58 50.5a4.5 4.5 0 1 1 6 4.2q-2 .9 -2 3.3M62 62.2v.1"
                    fill="none"
                    stroke="#a8590c"
                    strokeWidth={3}
                    strokeLinecap="round"
                  />
                )}
              </g>
            )
          })}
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
