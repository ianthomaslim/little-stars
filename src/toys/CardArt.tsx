/** Greeting Cards: the front of a card, the letter in it, and the small pictures on the buttons. */
import { memo, useContext, type ReactNode } from 'react'
import { emojiUrl } from '../data/emoji'
import { Tile } from './DressInk'
import { COLOURS } from './dressup'
import {
  CRAYONS,
  HIGH,
  LINE,
  PAPER_IDS,
  PAPERS,
  pathOf,
  WIDE,
  type Card,
  type Kind,
  type PaperId,
  type Thing,
} from './cards'
import { inkOf, PaperNames, layLetter, rowsOf, wideOf } from './cardlines'
import { linesOf, TITLES } from './cardwords'
import { PopFlat } from './CardPops'
import { heartPath } from './dressshape'
import type { Tongue } from './tongues'

/** The patterns of all the papers, once on a page for every card on it. */
export const Papers = ({ names = 'greet' }: { names?: string }) => (
  <svg className="greet-prints" width={0} height={0} aria-hidden="true">
    <defs>
      {PAPER_IDS.map((id) => (
        <Tile key={id} id={`${names}-${id}`} paint={PAPERS[id]} />
      ))}
      {/* A corner of a sheet, for the buttons. */}
      <clipPath id={`${names}-chip`}>
        <rect width={46} height={46} rx={8} />
      </clipPath>
    </defs>
  </svg>
)

export function Sheet({ paper, round = 3.5 }: { paper: PaperId; round?: number }) {
  const names = useContext(PaperNames)
  return (
    <>
      <rect width={WIDE} height={HIGH} rx={round} fill={COLOURS[PAPERS[paper].colour][0]} />
      <rect width={WIDE} height={HIGH} rx={round} fill={`url(#${names}-${paper})`} />
    </>
  )
}

export function ThingArt({ thing }: { thing: Thing }) {
  if (thing.k === 'line')
    return (
      <path
        d={pathOf(thing.p)}
        fill="none"
        stroke={CRAYONS[thing.c]}
        strokeWidth={thing.w}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    )
  const { is, x, y, s } = thing
  return <image href={emojiUrl(is)} x={x - s / 2} y={y - s / 2} width={s} height={s} />
}

const FACE: Record<Tongue, string> = { en: 'Fredoka, sans-serif', id: 'Fredoka, sans-serif', zh: 'var(--kai)' }

/** The words on the front, in one row or two. */
function Title({ kind, tongue, ink }: { kind: Kind; tongue: Tongue; ink: string }) {
  const text = TITLES[kind][tongue]
  const long = wideOf(text, tongue)
  const rows = long > 8.6 ? rowsOf(text, tongue, long * 0.68) : [text]
  const size = Math.min(tongue === 'zh' ? 15 : 13.5, 72 / Math.max(...rows.map((row) => wideOf(row, tongue))))
  return (
    <g fontFamily={FACE[tongue]} fontSize={size} fontWeight={600} fill={ink} textAnchor="middle" lang={tongue}>
      {rows.map((row, i) => (
        <text key={i} x={50} y={(rows.length === 1 ? 27 : 23) + i * size * 1.1}>
          {row}
        </text>
      ))}
    </g>
  )
}

/** The front of a card, with whatever is being painted on top. */
export const Cover = memo(function Cover({ card, children }: { card: Card; children?: ReactNode }) {
  const ink = inkOf(card.paper)
  return (
    <>
      <Sheet paper={card.paper} />
      <rect x={7} y={7} width={86} height={127} rx={5} fill="#fffdf6" />
      <rect
        x={9.5}
        y={9.5}
        width={81}
        height={122}
        rx={3.5}
        fill="none"
        stroke={ink}
        strokeOpacity={0.55}
        strokeWidth={0.8}
        strokeDasharray="2.6 2.2"
      />
      <Title kind={card.kind} tongue={card.tongue} ink={ink} />
      {card.things.map((thing, i) => (
        <ThingArt key={i} thing={thing} />
      ))}
      {children}
    </>
  )
})
export const CoverArt = ({ card }: { card: Card }) => (
  <svg viewBox={`0 0 ${WIDE} ${HIGH}`} aria-hidden="true" focusable="false">
    <Cover card={card} />
  </svg>
)

/** Her name as she wrote it. Before that it is printed, so that everybody knows who the card is from. */
function Name({ card, name, x, y, wide }: { card: Card; name: string; x: number; y: number; wide: number }) {
  const scale = wide / LINE.width
  if (card.name.length === 0)
    return (
      <text
        x={x + wide}
        y={y + LINE.height * scale * 0.66}
        textAnchor="end"
        fontFamily="'Little Stars Letters', sans-serif"
        fontSize={Math.min(LINE.height * scale * 0.56, (wide / Math.max(3, name.length)) * 1.7)}
      >
        {name}
      </text>
    )
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      {card.name.map((p, i) => (
        <path
          key={i}
          d={pathOf(p)}
          fill="none"
          stroke="#2f5fc4"
          strokeWidth={3}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      ))}
    </g>
  )
}

/**
 * The letter inside: to whom, what for, a wish or two, and who it is from. With `high` it leaves room below for the
 * picture; the line that is being read is lit. Her name is the one after the last.
 */
export const Letter = memo(function Letter({
  card,
  name,
  high = HIGH,
  lit = -1,
  picture = false,
}: {
  card: Card
  name: string
  high?: number
  lit?: number
  picture?: boolean
}) {
  const { tongue, paper, kind } = card
  const ink = inkOf(paper)
  const lines = linesOf(card)
  const signed = 19
  const { rows, low } = layLetter(
    lines.map((line, i) => ({ text: line[tongue], title: i === 1, last: i === lines.length - 1 })),
    tongue,
    { wide: 82, left: 9, top: 7, high: high - 9 - signed },
  )
  return (
    <>
      <rect width={WIDE} height={HIGH} rx={3.5} fill="#fffdf6" />
      <rect x={2.5} y={2.5} width={95} height={HIGH - 5} rx={2.5} fill="none" stroke={ink} strokeOpacity={0.35} />
      {picture && <PopFlat kind={kind} y={HIGH - 5} scale={0.64} />}
      <g
        fontFamily={tongue === 'zh' ? 'var(--kai)' : "'Little Stars Letters', sans-serif"}
        fill="#2b2a4c"
        lang={tongue}
      >
        {rows.map(({ text, line, x, y, size, end }, i) => (
          <text
            key={i}
            x={x}
            y={y}
            fontSize={size}
            textAnchor={end}
            {...(line === 1 && { fontFamily: FACE[tongue], fontWeight: 600 })}
            className={lit === line ? 'greet-read' : undefined}
            fill={line === 1 || lit === line ? ink : undefined}
          >
            {text}
          </text>
        ))}
        <g className={lit === lines.length ? 'greet-read' : undefined} fill="#2f5fc4">
          <Name card={card} name={name} x={38} y={low + 0.5} wide={53} />
        </g>
      </g>
    </>
  )
})

export type CardSignName = 'paper' | 'stick' | 'draw' | 'words' | 'sign' | 'open' | 'shelf' | 'thick' | 'thin' | 'shut'

/** The pictures on the buttons. */
export function CardSign({ name, ink = '#3a3654' }: { name: CardSignName; ink?: string }) {
  return (
    <svg viewBox="0 0 48 48" aria-hidden="true" focusable="false">
      {name === 'paper' && (
        <>
          <rect x={14} y={5} width={26} height={35} rx={3} fill="#5199f6" transform="rotate(9 27 22)" />
          <rect x={7} y={7} width={27} height={36} rx={3} fill="#ff97c8" />
          {[
            [14, 15],
            [26, 15],
            [20, 25],
            [14, 35],
            [26, 35],
          ].map(([x, y]) => (
            <path key={`${x}${y}`} d={heartPath(x, y, 3.6)} fill="#fff" />
          ))}
        </>
      )}
      {name === 'stick' && (
        <>
          <rect x={6} y={6} width={36} height={36} rx={9} fill="#fff" stroke="#d3d0e6" strokeWidth={2} />
          <path d={heartPath(21, 23, 11)} fill="#f0555b" />
          <path d="M42 28v5a9 9 0 0 1-9 9h-5q1-13 14-14Z" fill="#ffd24d" />
        </>
      )}
      {(name === 'draw' || name === 'thick' || name === 'thin') && (
        <>
          <path
            d="M6 41q9-9 17-4t19-5"
            fill="none"
            stroke={ink}
            strokeWidth={name === 'thick' ? 9 : name === 'thin' ? 3 : 5}
            strokeLinecap="round"
          />
          <path d="M14 30l4-9L34 5l6 6L24 27Z" fill="#ffc94d" />
          <path d="M30 9l4-4a4 4 0 0 1 6 6l-4 4Z" fill="#ff8b8b" />
          <path d="M14 30l4-9 6 6Z" fill="#ffe7c2" />
        </>
      )}
      {name === 'words' && (
        <>
          <rect x={6} y={6} width={36} height={36} rx={5} fill="#fff" stroke="#d3d0e6" strokeWidth={2} />
          <path d="M12 15H30M12 23H36M12 31H26" stroke={ink} strokeWidth={3.4} strokeLinecap="round" />
          <path d={heartPath(34, 32, 5)} fill="#f0555b" />
        </>
      )}
      {name === 'sign' && (
        <>
          <path d="M5 40H43" stroke="#9ec1f7" strokeWidth={2.6} strokeLinecap="round" />
          <path
            d="M7 33q3-16 7-13t-2 13q5-10 8-8t1 8q5-11 8-8t1 8q4-2 6-6"
            fill="none"
            stroke="#2f5fc4"
            strokeWidth={3}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path d="M31 21L41 6l4 3-9.500 15-4.500 2Z" fill="#ffc94d" stroke="#3a3654" strokeWidth={1.2} />
        </>
      )}
      {(name === 'open' || name === 'shut') && (
        <>
          <path d="M5 30L24 25L43 30V43H5Z" fill="#ffd9e8" />
          {name === 'open' && <path d="M7 6h34v22l-17-4.500L7 28Z" fill="#fff" stroke="#e7a3c0" strokeWidth={2} />}
          <path d={heartPath(24, name === 'open' ? 24 : 34, name === 'open' ? 9.5 : 6)} fill="#f0555b" />
          <path d="M5 30V43H43V30" fill="none" stroke="#e7a3c0" strokeWidth={2} strokeLinejoin="round" />
        </>
      )}
      {name === 'shelf' && (
        <>
          <path d="M4 40H44" stroke="#b37d55" strokeWidth={5} strokeLinecap="round" />
          <rect x={7} y={12} width={15} height={25} rx={2} fill="#ff97c8" />
          <rect x={26} y={12} width={15} height={25} rx={2} fill="#6db4ff" />
          <path d={heartPath(14.5, 24, 4.5)} fill="#fff" />
          <path d={heartPath(33.5, 24, 4.5)} fill="#fff" />
        </>
      )}
    </svg>
  )
}

/** What a kind of card is for, as a small card of its own. */
export const KindArt = ({ kind, card }: { kind: Kind; card: Card }) => (
  <span className="greet-sample">
    <CoverArt card={{ ...card, kind }} />
  </span>
)
