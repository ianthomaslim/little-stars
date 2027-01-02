/** Coins and notes, made up for the game: silver ones for cents, a golden one for a dollar, and the worth large on each. */
import { isNote, type Money } from '../../games/snacks'

/** As wide as the biggest is 1. The ten is smaller than the twenty, and the twenty smaller than the fifty. */
const WIDE: Record<number, number> = { 5: 0.76, 10: 0.84, 20: 0.91, 50: 1, 100: 1 }
const PAPER: Record<number, [paper: string, light: string, ink: string]> = {
  200: ['#b79ae6', '#e9defb', '#4a2b80'],
  500: ['#7fcf95', '#d8f4df', '#17552d'],
  1000: ['#f08d8a', '#fddcda', '#7d1f22'],
}
export function MoneyArt({ money, className = '' }: { money: Money; className?: string }) {
  if (isNote(money)) {
    const [paper, light, ink] = PAPER[money]
    const text = money / 100
    return (
      <svg viewBox="0 0 120 64" className={`snack-note ${className}`} aria-hidden="true">
        <rect x={1.5} y={1.5} width={117} height={61} rx={7} fill={paper} stroke={ink} strokeWidth={3} />
        <rect x={8} y={8} width={104} height={48} rx={4} fill={light} />
        <circle cx={96} cy={32} r={13} fill={paper} />
        <path
          d="M96 23l2.700 6 6.500 0.600-4.900 4.300 1.500 6.400-5.800-3.400-5.800 3.400 1.500-6.400-4.900-4.300 6.500-0.600z"
          fill={light}
        />
        <text
          x={46}
          y={text > 9 ? 45 : 47}
          textAnchor="middle"
          fontSize={text > 9 ? 36 : 42}
          fontWeight={700}
          fill={ink}
          fontFamily="'Little Stars Letters', sans-serif"
        >
          ${text}
        </text>
      </svg>
    )
  }
  const gold = money === 100
  const [rim, face, ink] = gold ? ['#c98f12', '#ffd257', '#6b4504'] : ['#8b98a8', '#dfe6ee', '#36414f']
  const size = 100 / WIDE[money]
  const edge = (100 - size) / 2
  return (
    <svg viewBox={`${edge} ${edge} ${size} ${size}`} className={`snack-coin ${className}`} aria-hidden="true">
      {gold ? (
        <path d="M31 3H69L97 31V69L69 97H31L3 69V31Z" fill={face} stroke={rim} strokeWidth={6} strokeLinejoin="round" />
      ) : (
        <circle cx={50} cy={50} r={46.5} fill={face} stroke={rim} strokeWidth={7} />
      )}
      <circle cx={50} cy={50} r={37} fill="none" stroke={rim} strokeWidth={2} strokeDasharray="2 5" opacity={0.7} />
      <text
        x={gold ? 48 : 46}
        y={66}
        textAnchor="middle"
        fontSize={money === 5 ? 50 : 44}
        fontWeight={700}
        fill={ink}
        fontFamily="'Little Stars Letters', sans-serif"
      >
        {gold ? (
          '$1'
        ) : (
          <>
            {money}
            <tspan fontSize={25} dy={-9}>
              ¢
            </tspan>
          </>
        )}
      </text>
    </svg>
  )
}
