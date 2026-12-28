/** What a word of Chinese or Bahasa Indonesia means, as a picture: a cat, three cats, the number 3, big, a red car, or a cap on top of a book. */
import { emojiUrl } from '../data/emoji'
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
  return (
    <>
      <path d="M22 16h52q6 0 6 6v58q0 6-6 6H22z" fill={fill} {...line} />
      <path d="M26 86q-8 0-8-7t8-7h54v14z" fill="#F4F1E6" stroke={edge} strokeWidth={2.5} strokeLinejoin="round" />
      <path d="M18 79V24q0-8 8-8v56q-8 0-8 7z" fill={edge} opacity={0.75} />
      <rect x={38} y={28} width={30} height={13} rx={3} fill={tint === 'white' ? '#C9D0E0' : '#fff'} opacity={0.85} />
    </>
  )
}

export function Look({ look, className }: { look: LookOf; className?: string }) {
  const { emoji, count, size, arrow, tint, thing, below } = look
  if (emoji && !count && !size && !below)
    return <img className={className} src={emojiUrl(emoji)} alt="" draggable={false} />
  return (
    <svg className={className} viewBox="0 0 100 100" aria-hidden="true">
      {emoji && below ? (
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
