/** Pages to write on, in millimetres: lines, letters, numbers, words, her name and Chinese characters. */
import { Look } from '../components/Look'
import { written } from '../data/bahasa'
import { emojiName, emojiUrl, type EmojiId } from '../data/emoji'
import { STROKES } from '../data/strokes'
import { headingAt, pathData, type Pt } from '../tracing/geometry'
import { INK, MARGIN, PALE, PAPER, SOFT, TEXT, WIDE } from './ink'
import type { Sheet } from './sheets'
import { patternPath, RULES, turnsIn, write, type Turn } from './writing'

type Of<K extends Sheet['kind']> = Extract<Sheet, { kind: K }>

/** Millimetres to one unit of the letters: small letters are as high as a five-year-old writes them. */
const SIZE = 0.27
const GREEN = '#35a854'

export const Picture = ({ id, x, y, size }: { id: EmojiId; x: number; y: number; size: number }) => (
  <image href={emojiUrl(id)} x={x} y={y} width={size} height={size} />
)

/** Small arrows in a stroke, the way the pencil goes. */
function Arrows({ stroke }: { stroke: Pt[] }) {
  const places = stroke.length < 8 ? [] : stroke.length < 34 ? [0.5] : [0.3, 0.7]
  return places.map((part) => {
    const i = Math.round((stroke.length - 1) * part)
    const { x, y } = stroke[i]
    return (
      <path
        key={part}
        d="M-1.8-2.6 1.4 0-1.8 2.6"
        transform={`translate(${x} ${y}) rotate(${headingAt(stroke, i)})`}
        fill="none"
        stroke="#fff"
        strokeWidth={1.5}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    )
  })
}

function Word({ text, turn, size }: { text: string; turn: Turn; size: number }) {
  const { strokes } = write(text)
  if (turn === 'alone') return null
  if (turn === 'dot') return <circle cx={strokes[0][0].x} cy={strokes[0][0].y} r={1 / size} fill={GREEN} />
  const path = { fill: 'none', strokeLinecap: 'round', strokeLinejoin: 'round' } as const
  if (turn === 'trace')
    return (
      <>
        {strokes.map((stroke, i) => (
          <path key={i} d={pathData(stroke)} {...path} stroke={SOFT} strokeWidth={4} strokeDasharray="0.01 7" />
        ))}
        <circle cx={strokes[0][0].x} cy={strokes[0][0].y} r={0.9 / size} fill={GREEN} />
      </>
    )
  return (
    <>
      {strokes.map((stroke, i) => (
        <path key={i} d={pathData(stroke)} {...path} stroke={INK} strokeWidth={8.4} />
      ))}
      {/* In a word they would only be in the way of reading it. */}
      {text.length === 1 && strokes.map((stroke, i) => <Arrows key={i} stroke={stroke} />)}
    </>
  )
}

type RowProps = {
  text: string
  x: number
  y: number
  width: number
  size?: number
  /** The first one is there to look at. */
  looks?: boolean
  turns?: Turn[]
}
/** How often a word fits in a row, with some air around it: a single letter needs more than a word. */
const fitsIn = (text: string, width: number, size: number): number =>
  Math.max(2, Math.floor((width - 4) / Math.max(write(text).width * size + (text.length > 1 ? 12 : 10), 15)))
/** The same in every row of a page: as often as the longest word fits. */
const turnsFor = (words: readonly string[], width: number, size: number): Turn[] =>
  turnsIn(Math.min(...words.map((word) => fitsIn(word, width, size))))

/** One set of writing lines with a word or a letter on it, again and again. */
function Row({ text, x, y, width, size = SIZE, looks = true, turns }: RowProps) {
  const wide = write(text).width * size
  const count = turns?.length ?? fitsIn(text, width, size)
  const small = Math.min(1, (width - 4) / count / (wide + (count > 1 ? 9 : 2)))
  const step = (width - 4) / count
  const line = (at: number) => `M${x} ${y + at * size}h${width}`
  return (
    <g>
      <path d={line(RULES.top) + line(RULES.low)} stroke="#a9cdea" strokeWidth={0.25} />
      <path d={line(RULES.mid)} stroke="#8fbde2" strokeWidth={0.3} strokeDasharray="2 1.6" />
      <path d={line(RULES.base)} stroke="#4b8fca" strokeWidth={0.45} />
      {(turns ?? turnsIn(count, looks)).map((turn, i) => (
        <g
          key={i}
          transform={`translate(${x + 4 + step * i} ${y + RULES.base * size * (1 - small)}) scale(${size * small})`}
        >
          <Word text={text} turn={turn} size={size * small} />
        </g>
      ))}
    </g>
  )
}

export function LinesArt({ trips }: Of<'lines'>) {
  return trips.map(({ from, to, pattern }, i) => {
    const y = 40 + i * 38
    const high = pattern === 'straight' ? 0 : pattern === 'loops' ? 17 : 15
    const d = patternPath(pattern, 130, high)
    return (
      <g key={pattern}>
        <Picture id={from} x={10} y={y + 2} size={24} />
        <Picture id={to} x={176} y={y + 2} size={24} />
        <g transform={`translate(40 ${y + 14 - high / 2})`} fill="none" strokeLinecap="round" strokeLinejoin="round">
          <path d={d} stroke={PALE} strokeWidth={pattern === 'loops' ? 4.5 : 8} />
          <path d={d} stroke={SOFT} strokeWidth={1.1} strokeDasharray="0.01 2.6" />
          <circle cy={pattern === 'straight' ? 0 : pattern === 'wave' ? high / 2 : high} r={1.5} fill={GREEN} />
        </g>
      </g>
    )
  })
}

export function NameArt({ name }: Of<'name'>) {
  const wide = write(name).width
  const big = Math.min(0.6, 176 / wide)
  const size = Math.min(0.29, 176 / wide)
  const top = 42
  const first = top + (RULES.low - RULES.top) * big + 7
  const many = Math.max(1, Math.floor((WIDE - 4) / (wide * size + 13)))
  const rows = (['trace', 'trace', 'dot'] as const).map((turn, i) => ({ turn, y: first - RULES.top * size + i * 31 }))
  const frame = first + 3 * 31
  return (
    <>
      <Row text={name} x={MARGIN} y={top - RULES.top * big} width={WIDE} size={big} turns={['look']} />
      {rows.map(({ turn, y }, i) => (
        <Row key={i} text={name} x={MARGIN} y={y} width={WIDE} size={size} turns={Array<Turn>(many).fill(turn)} />
      ))}
      <rect
        x={MARGIN + 22}
        y={frame}
        width={WIDE - 44}
        height={262 - frame}
        rx={5}
        fill="none"
        stroke="#e7a91f"
        strokeWidth={1.6}
      />
      <text {...TEXT} x={PAPER.width / 2} y={269} textAnchor="middle" fontSize={4.8}>
        This is me. Draw yourself!
      </text>
    </>
  )
}

export function LettersArt({ letters }: Of<'letters'>) {
  return letters.map(({ letter, picture }, i) => {
    const y = 36 + i * 58.5
    return (
      <g key={letter}>
        <Picture id={picture} x={16} y={y + 6} size={27} />
        <text {...TEXT} x={29.5} y={y + 41} textAnchor="middle" fontSize={6}>
          {emojiName(picture)}
        </text>
        <Row text={letter} x={50} y={y} width={148} />
        <Row text={letter.toLowerCase()} x={50} y={y + 27.5} width={148} />
      </g>
    )
  })
}

/** Two rows of five, with a ring for each that is to be coloured. */
export function TenFrame({
  x,
  y,
  dots,
  cell = 9,
  rings = false,
}: {
  x: number
  y: number
  dots: number
  cell?: number
  rings?: boolean
}) {
  return (
    <g stroke={INK} strokeWidth={0.45} fill="none">
      <rect x={x} y={y} width={cell * 5} height={cell * 2} rx={1} strokeWidth={0.7} />
      <path
        d={`M${x} ${y + cell}h${cell * 5}${[1, 2, 3, 4].map((i) => `M${x + cell * i} ${y}v${cell * 2}`).join('')}`}
      />
      {Array.from({ length: dots }, (_, i) => (
        <circle
          key={i}
          cx={x + cell * ((i % 5) + 0.5)}
          cy={y + cell * (Math.floor(i / 5) + 0.5)}
          r={cell * 0.35}
          fill={rings ? 'none' : '#f2994a'}
          stroke={rings ? SOFT : '#c96f1f'}
        />
      ))}
    </g>
  )
}

export function NumbersArt({ numbers }: Of<'numbers'>) {
  return numbers.map((number, i) => {
    const y = 40 + i * 46
    return (
      <g key={number}>
        <text {...TEXT} x={12} y={y + 4} fontSize={5.4}>
          Colour {number}.
        </text>
        <TenFrame x={12} y={y + 8} dots={10} rings cell={9.6} />
        <Row text={`${number}`} x={70} y={y - 1} width={128} size={0.34} />
      </g>
    )
  })
}

const WORDS = { x: 46, width: 152, size: 0.29 }

export function WordsArt({ words }: Of<'words'>) {
  const turns = turnsFor(
    words.map(({ word }) => word),
    WORDS.width,
    WORDS.size,
  )
  return words.map(({ word, picture }, i) => (
    <g key={word}>
      <Picture id={picture} x={15} y={36 + i * 38.5} size={22} />
      <text {...TEXT} x={26} y={65 + i * 38.5} textAnchor="middle" fontSize={6}>
        {word}
      </text>
      <Row text={word} y={37 + i * 38.5} turns={turns} {...WORDS} />
    </g>
  ))
}

export function KataArt({ words }: Of<'kata'>) {
  const turns = turnsFor(
    words.map((kata) => kata.written),
    WORDS.width,
    WORDS.size,
  )
  return words.map((kata, i) => (
    <g key={kata.id}>
      <Picture id={kata.look.emoji!} x={15} y={36 + i * 38.5} size={22} />
      <text {...TEXT} x={26} y={65 + i * 38.5} textAnchor="middle" fontSize={5.4}>
        {kata.suku.map(written).join('-')}
      </text>
      <Row text={kata.written} y={37 + i * 38.5} turns={turns} {...WORDS} />
    </g>
  ))
}

const BOX = 24
/** A square with a cross in it, as in the exercise books of Chinese children. */
const Square = ({ x, y, size = BOX }: { x: number; y: number; size?: number }) => (
  <g fill="none" stroke="#e08a80">
    <path
      d={`M${x + size / 2} ${y}v${size}M${x} ${y + size / 2}h${size}`}
      strokeWidth={0.25}
      strokeDasharray="1.4 1.2"
    />
    <rect x={x} y={y} width={size} height={size} strokeWidth={0.5} />
  </g>
)
/** The first strokes of a character, and the newest of them in red. */
const Strokes = ({
  hanzi,
  x,
  y,
  size,
  upTo,
  fill,
}: {
  hanzi: string
  x: number
  y: number
  size: number
  upTo?: number
  fill: string
}) => (
  <g transform={`translate(${x} ${y}) scale(${size / 512})`}>
    {STROKES[hanzi].slice(0, upTo).map(([outline], i) => (
      <path key={i} d={outline} fill={upTo === i + 1 ? '#e0453a' : fill} />
    ))}
  </g>
)

export function HanziArt({ words }: Of<'hanzi'>) {
  return words.map(({ hanzi, pinyin, means, look }, i) => {
    const y = 37 + i * 47
    const many = STROKES[hanzi].length
    const step = Math.min(13, 148 / many)
    return (
      <g key={hanzi}>
        <svg x={16} y={y} width={25} height={25} viewBox="0 0 25 25">
          {look.emoji && Object.keys(look).length === 1 ? (
            <Picture id={look.emoji} x={0} y={0} size={25} />
          ) : (
            <Look look={look} />
          )}
        </svg>
        <text {...TEXT} x={28.5} y={y + 32} textAnchor="middle" fontSize={6}>
          {pinyin}
        </text>
        <text {...TEXT} x={28.5} y={y + 38} textAnchor="middle" fontSize={4.4} fill="#6b6a85">
          {means}
        </text>
        {STROKES[hanzi].map((_, k) => (
          <Strokes key={k} hanzi={hanzi} x={50 + k * step} y={y - 1} size={step - 1} upTo={k + 1} fill="#8d8ba6" />
        ))}
        {Array.from({ length: 6 }, (_, k) => (
          <g key={k}>
            <Square x={50 + k * 24.6} y={y + 14} />
            {k < 3 && (
              <Strokes hanzi={hanzi} x={51.5 + k * 24.6} y={y + 15.5} size={BOX - 3} fill={k === 0 ? INK : '#d3d1e0'} />
            )}
          </g>
        ))}
      </g>
    )
  })
}
