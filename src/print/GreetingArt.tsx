/**
 * One of her greeting cards on a sheet of A4, to fold twice: lengthways, with the print outside, and then across. Then
 * the front is on the front, upside down here so that it is upright there, and the letter and the picture are inside.
 */
import { useId } from 'react'
import { Cover, Letter, Papers, Sheet } from '../toys/CardArt'
import { PaperNames } from '../toys/cardlines'
import { PopFlat } from '../toys/CardPops'
import { HIGH, WIDE, type Card } from '../toys/cards'
import { STAR } from '../components/starPath'
import { PAPER } from './ink'

const HALF = { width: PAPER.width / 2, height: PAPER.height / 2 }
/** A printer leaves the edges of a sheet white: on each quarter the card is a little smaller. */
const SCALE = 0.91
const AT = { x: (HALF.width - WIDE * SCALE) / 2, y: (HALF.height - HIGH * SCALE) / 2 }

export function GreetingArt({ card, name }: { card: Card; name: string }) {
  const names = `greet${useId().replace(/\W/g, '')}`
  const quarter = (column: 0 | 1, row: 0 | 1) =>
    `translate(${column * HALF.width + AT.x} ${row * HALF.height + AT.y}) scale(${SCALE})`
  return (
    <svg viewBox={`0 0 ${PAPER.width} ${PAPER.height}`} className="sheet-page" role="img" aria-label="Greeting card">
      <PaperNames value={names}>
        <Papers names={names} />
        <rect width={PAPER.width} height={PAPER.height} fill="#fff" />
        <g transform={quarter(0, 0)}>
          <Letter card={card} name={name} />
        </g>
        <g transform={quarter(0, 1)}>
          <Sheet paper={card.paper} />
          <rect width={WIDE} height={HIGH} rx={3.5} fill="#fffdf6" fillOpacity={0.72} />
          <path d={`M6 ${HIGH - 8}V72a44 44 0 0 1 88 0V${HIGH - 8}Z`} fill="#fffdf6" />
          <PopFlat kind={card.kind} y={HIGH - 12} scale={0.84} />
        </g>
        <g transform={`${quarter(1, 0)} rotate(180 ${WIDE / 2} ${HIGH / 2})`}>
          <Cover card={card} />
        </g>
        <g transform={quarter(1, 1)}>
          <g transform={`translate(${WIDE / 2 - 7} 104) scale(.14)`}>
            <path d={STAR} fill="#ffcf33" stroke="#e7a91f" strokeWidth={4} strokeLinejoin="round" />
            <path d="M40 48v5M60 48v5" stroke="#2b2a4c" strokeWidth={6} strokeLinecap="round" />
            <path d="M41 62q9 9 18 0" stroke="#2b2a4c" strokeWidth={4} strokeLinecap="round" fill="none" />
          </g>
          <text
            x={50}
            y={126}
            textAnchor="middle"
            fontFamily="'Little Stars Letters', sans-serif"
            fontSize={5}
            fill="#6b6a85"
          >
            {name ? `Made by ${name}` : 'Made by hand'}
          </text>
        </g>
        {/* Where to fold, only at the edges. */}
        <path
          d={`M${HALF.width} 0v4M${HALF.width} ${PAPER.height}v-4M0 ${HALF.height}h4M${PAPER.width} ${HALF.height}h-4`}
          stroke="#b9b7cc"
          strokeWidth={0.3}
        />
      </PaperNames>
    </svg>
  )
}
