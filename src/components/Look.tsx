/** What a word of Chinese or Bahasa Indonesia means, as a picture: a cat, three cats, the number 3, big, a red car, or a cap on top of a book. */
import { emojiUrl, type EmojiId } from '../data/emoji'
import type { Look as LookOf, Thing, Tint } from '../data/chinese'

const PAINT: Record<Tint, [fill: string, edge: string]> = {
  red: ['#E5383B', '#A8201F'],
  yellow: ['#FFCF33', '#C99700'],
  blue: ['#2F80ED', '#1C57AA'],
  green: ['#3BB54A', '#23823A'],
  white: ['#FFFFFF', '#8C93A8'],
  black: ['#2E2E38', '#0E0E14'],
}

/** Where to put one to five of the same picture: middle and size. */
const PLACES: Record<number, [x: number, y: number, size: number][]> = {
  1: [[50, 50, 62]],
  2: [
    [27, 50, 46],
    [73, 50, 46],
  ],
  3: [
    [50, 27, 44],
    [26, 71, 44],
    [74, 71, 44],
  ],
  4: [
    [27, 27, 42],
    [73, 27, 42],
    [27, 73, 42],
    [73, 73, 42],
  ],
  5: [
    [22, 24, 36],
    [78, 24, 36],
    [50, 50, 36],
    [22, 77, 36],
    [78, 77, 36],
  ],
}

function ThingArt({ thing, tint }: { thing: Thing; tint: Tint }) {
  const [fill, edge] = PAINT[tint]
  const line = { stroke: edge, strokeWidth: 3, strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const }
  if (thing === 'flower') {
    return (
      <>
        <path d="M50 52v42" stroke="#3D9140" strokeWidth={6} strokeLinecap="round" />
        <path d="M50 84c-16 0-22-8-24-18 14 0 22 6 24 18zM50 78c14 0 20-8 22-17-13 0-20 6-22 17z" fill="#5DB75F" />
        {[0, 72, 144, 216, 288].map((turn) => (
          <ellipse
            key={turn}
            cx={50}
            cy={19}
            rx={12.5}
            ry={15}
            fill={fill}
            {...line}
            transform={`rotate(${turn} 50 38)`}
          />
        ))}
        <circle cx={50} cy={38} r={9.5} fill={tint === 'yellow' ? '#8A5A2B' : '#FFC531'} />
      </>
    )
  }
  if (thing === 'car') {
    return (
      <>
        <path d="M24 46 34 26q2-4 7-4h20q5 0 8 4l12 20z" fill={fill} {...line} />
        <path d="M33 45 40 30h9v15zM54 30h8l9 15H54z" fill="#CFEBFA" />
        <rect x={6} y={44} width={88} height={27} rx={9} fill={fill} {...line} />
        <circle cx={87} cy={55} r={4} fill="#FFE58A" />
        <circle cx={27} cy={72} r={11} fill="#2E2E38" />
        <circle cx={73} cy={72} r={11} fill="#2E2E38" />
        <circle cx={27} cy={72} r={4.5} fill="#D5DAE5" />
        <circle cx={73} cy={72} r={4.5} fill="#D5DAE5" />
      </>
    )
  }
  if (thing === 'bus') {
    return (
      <>
        <path d="M12 20h72q9 0 10 9l1 36q0 7-7 7H12q-7 0-7-7V27q0-7 7-7z" fill={fill} {...line} />
        {[12, 32, 52].map((x) => (
          <rect key={x} x={x} y={28} width={16} height={17} rx={3} fill="#CFEBFA" />
        ))}
        <path d="M73 28h11q4 0 4 4l1 27H73z" fill="#CFEBFA" />
        <path d="M6 53h62" stroke={edge} strokeWidth={3} opacity={0.6} />
        {[27, 73].map((x) => (
          <g key={x}>
            <circle cx={x} cy={73} r={11} fill="#2E2E38" />
            <circle cx={x} cy={73} r={4.5} fill="#D5DAE5" />
          </g>
        ))}
      </>
    )
  }
  if (thing === 'hat') {
    return (
      <>
        <ellipse cx={50} cy={72} rx={43} ry={12} fill={fill} {...line} />
        <path d="M26 70 30 26q1-8 20-8t20 8l4 44q-24 10-48 0z" fill={fill} {...line} />
        <path d="M27 58q23 9 46 0l1 11q-24 10-48 0z" fill={tint === 'yellow' ? '#8A5A2B' : '#FFE58A'} />
      </>
    )
  }
  if (thing === 'lamp') {
    // A traffic light with one of its three lamps on.
    const lamps: [y: number, of: Tint][] = [
      [22, 'red'],
      [48, 'yellow'],
      [74, 'green'],
    ]
    return (
      <>
        <rect x={29} y={3} width={42} height={90} rx={12} fill="#3A3F55" stroke="#22263A" strokeWidth={3} />
        {lamps.map(([y, of]) =>
          of === tint ? (
            <g key={of}>
              <circle cx={50} cy={y} r={18} fill={fill} opacity={0.35} />
              <circle cx={50} cy={y} r={12.5} fill={fill} stroke="#fff" strokeWidth={2.5} />
            </g>
          ) : (
            <circle key={of} cx={50} cy={y} r={11} fill="#5B6178" />
          ),
        )}
      </>
    )
  }
  if (thing === 'cup') {
    return (
      <>
        <path d="M70 38h8q14 0 14 14t-14 14h-9" fill="none" stroke={edge} strokeWidth={11} strokeLinecap="round" />
        <path d="M70 38h8q14 0 14 14t-14 14h-9" fill="none" stroke={fill} strokeWidth={5.5} strokeLinecap="round" />
        <path d="M14 26h58v40q0 18-18 18H32q-18 0-18-18z" fill={fill} {...line} />
        <ellipse cx={43} cy={27} rx={29} ry={7} fill="#fff" stroke={edge} strokeWidth={3} />
      </>
    )
  }
  if (thing === 'book') {
    return (
      <>
        <path d="M22 16h52q6 0 6 6v58q0 6-6 6H22z" fill={fill} {...line} />
        <path d="M26 86q-8 0-8-7t8-7h54v14z" fill="#F4F1E6" stroke={edge} strokeWidth={2.5} strokeLinejoin="round" />
        <path d="M18 79V24q0-8 8-8v56q-8 0-8 7z" fill={edge} opacity={0.75} />
        <rect x={38} y={28} width={30} height={13} rx={3} fill={tint === 'white' ? '#C9D0E0' : '#fff'} opacity={0.85} />
      </>
    )
  }
  if (thing === 'fish') {
    return (
      <>
        <path d="M68 50 92 30q5-3 5 3-5 17 0 34 0 6-5 3z" fill={fill} {...line} />
        <path d="M34 30q12-16 27-11l-3 15zM38 70q8 12 20 9l-2-13z" fill={fill} {...line} />
        <path d="M5 51q16-27 42-25 20 2 30 24-10 23-31 25-26 1-41-24z" fill={fill} {...line} />
        <path d="M34 35q9 15 0 31" fill="none" stroke={edge} strokeWidth={3} strokeLinecap="round" />
        <path d="M49 42q5 4 0 8m0 4q5 4 0 8m11-17q5 4 0 8" fill="none" stroke={edge} strokeWidth={2.5} opacity={0.6} />
        <circle cx={22} cy={45} r={6} fill="#fff" stroke={edge} strokeWidth={2} />
        <circle cx={21} cy={45} r={3} fill="#22263A" />
        <path d="M10 56q5 3 9 1" fill="none" stroke={edge} strokeWidth={2.5} strokeLinecap="round" />
      </>
    )
  }
  return (
    <>
      <path d="M50 50v34q0 9 8 9t8-8" fill="none" stroke="#8A5A2B" strokeWidth={5.5} strokeLinecap="round" />
      <path d="M50 6v6" stroke={edge} strokeWidth={5} strokeLinecap="round" />
      <path
        d="M6 54q2-42 44-43 42 1 44 43-7-7-14.500 0-7.500-7-15 0-7-7-14.500 0-7.500-7-14.500 0-7.500-7-15 0-7-7-14.500 0z"
        fill={fill}
        {...line}
      />
      <path
        d="M35.500 54q1-30 14.500-43 13.500 13 14.500 43"
        fill="none"
        stroke={edge}
        strokeWidth={2.5}
        opacity={0.7}
      />
    </>
  )
}

/** A thing in a box, on it, under it (the box stands on legs) or beside it. */
function Boxed({ emoji, box }: { emoji: EmojiId; box: NonNullable<LookOf['box']> }) {
  const edge = { stroke: '#8A5524', strokeWidth: 3, strokeLinejoin: 'round' as const }
  const thing = (x: number, y: number, size: number) => (
    <image href={emojiUrl(emoji)} x={x} y={y} width={size} height={size} />
  )
  if (box === 'in')
    return (
      <>
        <path d="M14 44h72l-7 14H21z" fill="#8A5524" {...edge} />
        {thing(26, 5, 48)}
        <path d="M14 44h72v46q0 5-5 5H19q-5 0-5-5z" fill="#D9A05B" {...edge} />
        <path d="M14 44 3 58h72l11-14z" fill="#EBBB7C" {...edge} />
      </>
    )
  const shut = (x: number, y: number, w: number, h: number) => (
    <>
      <rect x={x} y={y} width={w} height={h} rx={4} fill="#D9A05B" {...edge} />
      <path d={`M${x + 1} ${y + h * 0.26}h${w - 2}`} stroke="#8A5524" strokeWidth={2.5} />
      <rect x={x + w * 0.4} y={y} width={w * 0.2} height={h * 0.5} fill="#F3D9A4" />
    </>
  )
  if (box === 'on')
    return (
      <>
        {shut(16, 52, 68, 44)}
        {thing(26, 3, 48)}
      </>
    )
  if (box === 'under')
    return (
      <>
        <path d="M14 48v49M86 48v49" stroke="#8A5524" strokeWidth={6} strokeLinecap="round" />
        {shut(8, 8, 84, 42)}
        {thing(28, 54, 44)}
      </>
    )
  return (
    <>
      {shut(47, 34, 50, 52)}
      {thing(1, 42, 44)}
    </>
  )
}

/** A brother or a sister in colour, next to the shadow of the child who is talking: bigger or smaller. */
function Beside({ emoji, than }: { emoji: EmojiId; than: NonNullable<LookOf['than']> }) {
  const [whole, half] = [66, 42]
  const size = than === 'bigger' ? whole : half
  const me = than === 'bigger' ? half : whole
  return (
    <>
      <path d="M2 92h96" stroke="#C9CCDD" strokeWidth={3} strokeLinecap="round" />
      <image href={emojiUrl('girl')} x={98 - me} y={90 - me} width={me} height={me} opacity={0.2} />
      <image href={emojiUrl(emoji)} x={2} y={90 - size} width={size} height={size} />
    </>
  )
}

/** Two plates of apples, a full one and one with next to nothing on it. The one that is meant is in colour. */
function Plates({ much }: { much: NonNullable<LookOf['much']> }) {
  const plate = (y: number, apples: [x: number, y: number][], meant: boolean) => (
    <g opacity={meant ? 1 : 0.22}>
      {apples.map(([x, up], i) => (
        <image key={i} href={emojiUrl('apple')} x={x} y={y - up} width={22} height={22} />
      ))}
      <path d={`M6 ${y}h88q-8 11-24 11H30Q14 ${y + 11} 6 ${y}z`} fill="#8FC1EE" stroke="#3F7FBF" strokeWidth={2.5} />
    </g>
  )
  const row = (n: number, from: number, up: number) =>
    Array.from({ length: n }, (_, i): [number, number] => [from + i * 19, up])
  return (
    <>
      {plate(50, [...row(2, 30, 46), ...row(3, 20, 33), ...row(4, 11, 20)], much === 'many')}
      {plate(85, [[39, 20]], much === 'few')}
    </>
  )
}

/** The sky over the land, with the one that is meant in colour, a field seen from above, or grass. */
function View({ view }: { view: NonNullable<LookOf['view']> }) {
  if (view === 'field')
    return (
      <>
        <rect x={6} y={10} width={88} height={80} rx={6} fill="#A9713A" stroke="#7A4E24" strokeWidth={3} />
        {[13, 53].flatMap((x) =>
          [17, 53].map((y) => (
            <g key={`${x} ${y}`}>
              <rect x={x} y={y} width={34} height={30} rx={3} fill="#8ED16B" />
              {[6, 15, 24].map((row) => (
                <path
                  key={row}
                  d={`M${x + 4} ${y + row}q3-5 5 0q3-5 5 0q3-5 5 0q3-5 6 0q3-5 6 0`}
                  fill="none"
                  stroke="#2F8F3E"
                  strokeWidth={2.5}
                  strokeLinecap="round"
                />
              ))}
            </g>
          )),
        )}
      </>
    )
  if (view === 'grass')
    return (
      <>
        <path d="M4 92q46-16 92 0z" fill="#A9713A" />
        {[14, 32, 50, 68, 86].map((x, i) => (
          <path
            key={x}
            d={`M${x} 88q-9-18-13-${i % 2 ? 34 : 42}q10 10 13 26q-3-28 2-${i % 2 ? 48 : 58}q6 24 2 56q4-18 12-${i % 2 ? 26 : 34}q-1 18-10 42z`}
            fill={i % 2 ? '#3BA548' : '#5DC265'}
            stroke="#23823A"
            strokeWidth={1.8}
            strokeLinejoin="round"
          />
        ))}
      </>
    )
  const sky = view === 'sky'
  return (
    <>
      <g opacity={sky ? 1 : 0.2}>
        <path d="M4 60V14Q4 6 12 6h76q8 0 8 8v46q-24-9-46-3t-46 3z" fill="#4DB3F2" />
        <path d="M20 30q1-8 9-7 4-7 11-2 8 0 7 9zM58 44q1-7 8-6 4-6 10-2 7 0 7 8z" fill="#fff" />
        <path d="M60 20q4-5 7 0 4-5 7 0M44 47q3-4 5 0 3-4 5 0" fill="none" stroke="#23507A" strokeWidth={2.4} />
      </g>
      <g opacity={sky ? 0.2 : 1}>
        <path d="M4 60q24 3 46-3t46 3v26q0 8-8 8H12q-8 0-8-8z" fill="#B47B42" />
        <path d="M4 60q24 3 46-3t46 3v10q-24-7-46-1T4 71z" fill="#5DB75F" />
        <path d="M22 84h7M46 80h8M70 86h7M62 76h5M34 76h4" stroke="#7A4E24" strokeWidth={3.5} strokeLinecap="round" />
      </g>
    </>
  )
}

/** Three houses in a row: the one that is meant is bigger and in colour, with a ring around it. */
function Houses({ row }: { row: NonNullable<LookOf['row']> }) {
  const meant = { left: 0, middle: 1, right: 2 }[row]
  return [0, 1, 2].map((i) => {
    const size = i === meant ? 42 : 24
    const x = i * 27 + 1 + (i > meant ? 18 : 0)
    return (
      <g key={i}>
        <image
          href={emojiUrl('house')}
          x={x}
          y={69 - size}
          width={size}
          height={size}
          opacity={i === meant ? 1 : 0.25}
        />
        {i === meant && (
          <rect
            x={x - 1}
            y={24}
            width={44}
            height={49}
            rx={9}
            fill="none"
            stroke="#FF9F1C"
            strokeWidth={3.5}
            strokeDasharray="7 5"
          />
        )}
      </g>
    )
  })
}

export function Look({ look, className }: { look: LookOf; className?: string }) {
  const { emoji, count, size, arrow, tint, thing, below, with: beside, box, row, much, view, than } = look
  if (emoji && !count && !size && !below && !beside && !box && !than)
    return <img className={className} src={emojiUrl(emoji)} alt="" draggable={false} />
  return (
    <svg className={className} viewBox="0 0 100 100" aria-hidden="true">
      {emoji && box ? (
        <Boxed emoji={emoji} box={box} />
      ) : emoji && than ? (
        <Beside emoji={emoji} than={than} />
      ) : emoji && beside ? (
        <>
          <image href={emojiUrl(emoji)} x={0} y={4} width={62} height={62} />
          <image href={emojiUrl(beside)} x={48} y={46} width={52} height={52} />
        </>
      ) : emoji && below ? (
        // A shelf between them, so that it is plain which one is on top.
        <>
          <image href={emojiUrl(emoji)} x={26} y={0} width={48} height={48} />
          <rect x={8} y={47} width={84} height={6} rx={3} fill="#B5722F" />
          <path d="M14 53v45M86 53v45" stroke="#B5722F" strokeWidth={5} strokeLinecap="round" />
          <image href={emojiUrl(below)} x={27} y={54} width={46} height={46} />
        </>
      ) : emoji && count ? (
        PLACES[count].map(([x, y, s], i) => (
          <image key={i} href={emojiUrl(emoji)} x={x - s / 2} y={y - s / 2} width={s} height={s} />
        ))
      ) : emoji ? (
        // Big fills the card; small sits low in it.
        <image
          href={emojiUrl(emoji)}
          x={size === 'big' ? 1 : 31}
          y={size === 'big' ? 1 : 56}
          width={size === 'big' ? 98 : 38}
          height={size === 'big' ? 98 : 38}
        />
      ) : size ? (
        // Two bears side by side: the one that is meant is in colour.
        <>
          <image href={emojiUrl('teddy')} x={0} y={14} width={68} height={68} opacity={size === 'big' ? 1 : 0.22} />
          <image href={emojiUrl('teddy')} x={66} y={52} width={28} height={28} opacity={size === 'small' ? 1 : 0.22} />
          {size === 'small' && (
            <circle cx={80} cy={66} r={17.5} fill="none" stroke="#FF9F1C" strokeWidth={4} strokeDasharray="7 5" />
          )}
        </>
      ) : count ? (
        <>
          <circle cx={50} cy={50} r={44} fill="#FFF3D6" stroke="#FF9F1C" strokeWidth={5} />
          <text x={50} y={51} textAnchor="middle" dominantBaseline="central" className="look-number">
            {count}
          </text>
        </>
      ) : arrow ? (
        <g transform={arrow === 'down' ? 'rotate(180 50 50)' : undefined}>
          <path
            d="M50 10 84 48H63v40H37V48H16z"
            fill="#34A0E8"
            stroke="#1D6FAE"
            strokeWidth={4}
            strokeLinejoin="round"
          />
        </g>
      ) : row ? (
        <Houses row={row} />
      ) : much ? (
        <Plates much={much} />
      ) : view ? (
        <View view={view} />
      ) : tint && thing ? (
        <ThingArt thing={thing} tint={tint} />
      ) : tint ? (
        // A colour by itself is a balloon of that colour.
        <>
          <path d="M50 78q-7 9 0 18" fill="none" stroke="#8C93A8" strokeWidth={2.5} strokeLinecap="round" />
          <path d="M44 80h12l-6-8z" fill={PAINT[tint][1]} />
          <ellipse cx={50} cy={40} rx={31} ry={36} fill={PAINT[tint][0]} stroke={PAINT[tint][1]} strokeWidth={3} />
          <path d="M32 32q3-13 14-17" fill="none" stroke="#fff" strokeWidth={5} strokeLinecap="round" opacity={0.7} />
        </>
      ) : null}
    </svg>
  )
}
