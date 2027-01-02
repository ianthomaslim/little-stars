/** Pages to play with: dots to join, a maze, a picture to colour, a doll to dress, and cards to cut out. */
import { useId } from 'react'
import { WalkerArt } from '../components/maze/Walkers'
import { COLORS } from '../data/shapes'
import { WORLDS } from '../data/mazePlaces'
import { layMaze } from '../games/maze'
import { middleOf, wallsOf } from '../games/mazeGrid'
import { PageArt } from '../paint/PageArt'
import { Dressed, ThingArt } from '../toys/DressArt'
import { BOXES, FITS } from '../toys/dressfit'
import { isChild, plainly, type Look, type ThingId, type Worn } from '../toys/dressup'
import { CUT, INK, MARGIN, PAPER, SOFT, TEXT, TITLE, WIDE } from './ink'
import { labelPlaces } from './labels'
import type { Sheet } from './sheets'
import { Picture } from './WritingArt'

type Of<K extends Sheet['kind']> = Extract<Sheet, { kind: K }>

export function DotsArt({ puzzle: { picture, labels } }: Of<'dots'>) {
  const size = 1.78
  const places = labelPlaces(picture.points, labels)
  const thin = {
    fill: 'none',
    stroke: SOFT,
    strokeWidth: 0.6,
    strokeLinecap: 'round',
    strokeLinejoin: 'round',
  } as const
  return (
    <>
      <g transform={`translate(${105 - 50 * size} 40) scale(${size})`}>
        {picture.lines?.map((d, i) => (
          <path key={i} d={d} {...thin} />
        ))}
        {picture.solids?.map((d, i) => (
          <path key={i} d={d} fill={INK} />
        ))}
        {picture.points.map(([x, y], i) => (
          <g key={i}>
            <circle cx={x} cy={y} r={i === 0 ? 1.1 : 0.8} fill={i === 0 ? '#35a854' : INK} />
            <text {...TEXT} x={places[i][0]} y={places[i][1] + 1.2} textAnchor="middle" fontSize={3.6} fontWeight={700}>
              {labels[i]}
            </text>
          </g>
        ))}
      </g>
      <text {...TEXT} x={32} y={248} fontSize={8}>
        It is
      </text>
      <path d="M52 249h110" stroke="#4b8fca" strokeWidth={0.45} />
      <text {...TEXT} x={32} y={263} fontSize={5} fill="#6b6a85">
        Now colour it, and draw where it is.
      </text>
    </>
  )
}

export function MazeArtPage({ task }: Of<'maze'>) {
  const [wide, high] = [WIDE, 222]
  // It is laid out for a screen so big that no path would be too narrow for a finger.
  const laid = layMaze(task, wide * 6, high * 6)
  const { maze, start, goal, funny } = laid
  const cell = Math.min(wide / maze.cols, high / maze.rows)
  const world = WORLDS[task.world]
  const left = MARGIN + (wide - cell * maze.cols) / 2
  const at = (place: number) => {
    const { x, y } = middleOf(maze, place)
    return { x: (x - 0.4) * cell, y: (y - 0.4) * cell, size: cell * 0.8 }
  }
  const home = at(start)
  const walls = wallsOf(maze)
    .map(({ x1, y1, x2, y2 }) => `M${x1 * cell} ${y1 * cell}L${x2 * cell} ${y2 * cell}`)
    .join('')
  return (
    <g transform={`translate(${left} 40)`}>
      <path d={walls} stroke="#3f8f4f" strokeWidth={2.2} strokeLinecap="round" />
      <path d={walls} stroke="#a9dba0" strokeWidth={0.7} strokeLinecap="round" />
      <svg x={home.x} y={home.y} width={home.size} height={home.size}>
        <WalkerArt who={world.hero} />
      </svg>
      <Picture id={world.goal} {...at(goal)} />
      {funny.slice(0, 4).map(({ place, id }) => {
        const { x, y, size } = at(place)
        return <Picture key={place} id={id} x={x + size * 0.14} y={y + size * 0.14} size={size * 0.72} />
      })}
    </g>
  )
}

export function ColourArt({ page, labels }: Of<'colour'>) {
  const size = labels ? 178 : 186
  return (
    <>
      <svg x={105 - size / 2} y={38} width={size} height={size} viewBox="0 0 100 100">
        <PageArt page={page} labels={labels ?? undefined} />
      </svg>
      {labels && (
        <g transform={`translate(${105 - (page.slots.length * 30) / 2} 228)`}>
          {page.slots.map((colour, i) => (
            <g key={i} transform={`translate(${i * 30} 0)`}>
              <path d="M6 30V9L11 0H13L18 9V30Z" fill="#fff6e0" stroke={INK} strokeWidth={0.6} strokeLinejoin="round" />
              <path
                d="M6 30V10Q12 14 18 10V30ZM10.300 1.300 11 0H13L13.700 1.300 14.800 3.300H9.200Z"
                fill={COLORS[colour]}
                stroke={INK}
                strokeWidth={0.6}
                strokeLinejoin="round"
              />
              <circle cx={12} cy={21.5} r={5} fill="#fff" />
              <text {...TITLE} x={12} y={23.8} textAnchor="middle" fontSize={6.6}>
                {i + 1}
              </text>
            </g>
          ))}
        </g>
      )}
    </>
  )
}

// ------------------------------------------------------------------ the paper doll

/** Millimetres to one unit of the figures. */
const DOLL = 0.345
const WHITE = { colour: 'white', pattern: 'plain' } as const
const bare = (id: ThingId): Worn => ({ id, a: WHITE, b: WHITE })
const BASE: Look = { skin: 1, hair: 'plaits', hairColour: 'black', worn: [] }
const lookOf = (who: Of<'doll'>['who']): Look =>
  isChild(who)
    ? {
        ...BASE,
        ...(who === 'boy' && { skin: 2, hair: 'short', hairColour: 'darkbrown' }),
        worn: [bare('tshirt'), plainly('trousers')],
      }
    : BASE

/** Where paper tabs are, to fold over the shoulders or the hips: the middle and the lower edge of each. */
const tabsOf = (id: ThingId): (readonly [number, number])[] => {
  const top = BOXES[id][1]
  if (top > 170) return [-34, 34].map((x) => [x, 203] as const)
  if (top > 90) return [-33, 33].map((x) => [x, 124] as const)
  return []
}

const highOf = ({ id }: Worn) => BOXES[id][3] * DOLL + (tabsOf(id).length > 0 ? 13 : 4)
/** One thing below the other, each with the place where it begins. */
const down = (things: readonly Worn[], from: number): [Worn, number][] =>
  things.map((one, i) => [one, from + things.slice(0, i).reduce((sum, above) => sum + highOf(above) + 3, 0)])

/** A white edge around a drawing, and a grey line around that, for the scissors. */
function CutOut({ id }: { id: string }) {
  return (
    <filter id={id} x="-20%" y="-20%" width="140%" height="140%">
      <feMorphology in="SourceAlpha" operator="dilate" radius="1.9" result="far" />
      <feFlood floodColor="#8d8ba6" />
      <feComposite in2="far" operator="in" result="line" />
      <feMorphology in="SourceAlpha" operator="dilate" radius="1.6" result="near" />
      <feFlood floodColor="#fff" />
      <feComposite in2="near" operator="in" result="edge" />
      <feMerge>
        <feMergeNode in="line" />
        <feMergeNode in="edge" />
        <feMergeNode in="SourceGraphic" />
      </feMerge>
    </filter>
  )
}

type GarmentProps = { one: Worn; girth: number; x: number; y: number; filter: string }
/** Something to wear, as big as the doll needs it, with its tabs. `x` is its middle and `y` its upper edge. */
function Garment({ one, girth, x, y, filter }: GarmentProps) {
  const [left, top, wide, high] = BOXES[one.id]
  const tabs = tabsOf(one.id)
  const shift = tabs.length > 0 ? 8 : 0
  return (
    <g transform={`translate(${x} ${y + shift}) scale(${DOLL * girth} ${DOLL})`} filter={filter}>
      {tabs.map(([at, low]) => (
        <path
          key={at}
          d={`M${at - 9} ${low - top}V${low - top - 30}Q${at - 9} ${low - top - 36} ${at - 3} ${low - top - 36}H${at + 3}Q${at + 9} ${low - top - 36} ${at + 9} ${low - top - 30}V${low - top}Z`}
          fill="#fff"
          stroke="#c9c6dc"
          strokeWidth={1}
        />
      ))}
      <svg x={left} y={0} width={wide} height={high}>
        <ThingArt one={one} />
      </svg>
    </g>
  )
}

export function DollArt({ who, clothes }: Of<'doll'>) {
  const ids = `doll${useId().replace(/\W/g, '')}`
  const filter = `url(#${ids})`
  const { girth } = FITS[who]
  const high = who === 'rabbit' ? 52 : 26
  const big = clothes.slice(0, 4).map(plainly)
  /** Two columns on the right, each with two things and one more that is still white. */
  const columns = [
    [...big.slice(0, 2), bare('tshirt')],
    [...big.slice(2), bare('skirt')],
  ]
  const wide = columns.map((things) => Math.max(...things.map(({ id }) => BOXES[id][2])) * girth * DOLL)
  const figure = 62
  const gap = (WIDE - figure - wide[0] - wide[1]) / 2
  const middles = [MARGIN + figure + gap + wide[0] / 2, PAPER.width - MARGIN - wide[1] / 2]
  return (
    <>
      <defs>
        <CutOut id={ids} />
      </defs>
      <g transform={`translate(${MARGIN + figure / 2} ${38 + high * DOLL}) scale(${DOLL})`} filter={filter}>
        <path d="M-46 290H46V330Q46 338 38 338H-38Q-46 338-46 330Z" fill="#fff" stroke="#c9c6dc" strokeWidth={1} />
        <path d="M-46 308H46" stroke="#9a98b0" strokeWidth={1.2} strokeDasharray="6 5" />
        <Dressed who={who} {...lookOf(who)} mood="glad" />
      </g>
      {down(clothes.slice(4).map(plainly), 46 + (high + 338) * DOLL).map(([one, y]) => (
        <Garment key={one.id} one={one} girth={1} x={MARGIN + figure / 2 + 2} y={y} filter={filter} />
      ))}
      <text {...TEXT} x={PAPER.width / 2} y={279} textAnchor="middle" fontSize={4.8}>
        The white clothes are for you: what colour will they be?
      </text>
      {columns.map((things, c) =>
        down(things, 36).map(([one, y]) => (
          <Garment key={one.id + one.a.colour} one={one} girth={girth} x={middles[c]} y={y} filter={filter} />
        )),
      )}
    </>
  )
}

// ------------------------------------------------------------------ cards for a game of pairs

export function CardsArt({ cards, chinese }: Of<'cards'>) {
  const [wide, high] = [WIDE / 3, 59]
  const both = [...cards.map((card) => ({ card, shows: true })), ...cards.map((card) => ({ card, shows: false }))]
  return (
    <>
      {both.map(({ card, shows }, i) => {
        const x = MARGIN + (i % 3) * wide
        const y = 36 + Math.floor(i / 3) * high
        const middle = x + wide / 2
        return (
          <g key={i}>
            <rect
              x={x + 3}
              y={y + 3}
              width={wide - 6}
              height={high - 6}
              rx={5}
              fill="none"
              stroke={shows ? '#5199f6' : '#f0a93c'}
              strokeWidth={1.2}
            />
            {shows ? (
              <Picture id={card.picture} x={middle - 19} y={y + 10} size={38} />
            ) : chinese ? (
              <>
                <text x={middle} y={y + 41} textAnchor="middle" fontSize={30} fontFamily="Kai, serif" fill={INK}>
                  {card.word}
                </text>
                <text {...TEXT} x={middle} y={y + 51} textAnchor="middle" fontSize={5.5} fill="#6b6a85">
                  {card.above}
                </text>
              </>
            ) : (
              <text {...TEXT} x={middle} y={y + 34} textAnchor="middle" fontSize={Math.min(14, 82 / card.word.length)}>
                {card.word}
              </text>
            )}
          </g>
        )
      })}
      <path
        {...CUT}
        d={
          [0, 1, 2, 3, 4].map((i) => `M${MARGIN} ${36 + i * high}h${WIDE}`).join('') +
          [0, 1, 2, 3].map((i) => `M${MARGIN + i * wide} 36v${high * 4}`).join('')
        }
      />
    </>
  )
}
