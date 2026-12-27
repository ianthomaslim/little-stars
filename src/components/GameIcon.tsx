/** The picture on each game's tile. A child chooses by picture, so each one shows what the game is. */
import { emojiUrl } from '../data/emoji'
import type { GameId } from '../data/games'

export function GameIcon({ game }: { game: GameId }) {
  switch (game) {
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
  }
}
