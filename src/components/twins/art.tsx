/** What the pictures of Spot the Difference are made of: pictures of the library, hats, a cat, and so on. */
import { emojiUrl, type EmojiId } from '../../data/emoji'
import { INK } from './paints'

/** One of the pictures of the library. */
export const Pic = ({
  id,
  x = 0,
  y = 0,
  s,
  turned,
}: {
  id: EmojiId
  x?: number
  y?: number
  s: number
  turned?: boolean
}) => (
  <image
    href={emojiUrl(id)}
    x={turned ? -x - s : x}
    y={y}
    width={s}
    height={s}
    transform={turned ? 'scale(-1 1)' : undefined}
  />
)

/** The soft shadow on which a thing stands. */
export const Shade = ({ x, y, r }: { x: number; y: number; r: number }) => (
  <ellipse cx={x} cy={y} rx={r} ry={r * 0.16 + 0.8} fill="#3b2a55" opacity={0.16} />
)

/** The whole sheet, and a little more on every side: on a tall screen there is more sky and more ground. */
export const Sheet = ({ y = -70, h = 340, fill }: { y?: number; h?: number; fill: string }) => (
  <rect x={-70} y={y} width={440} height={h} fill={fill} />
)

/** A top hat, a party hat and a straw hat. Each stands on (0, 0), and is about 20 wide. */
export const TopHat = ({ x, y, s = 1 }: { x: number; y: number; s?: number }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M-7.500 0L-8.500 -13Q0 -15.500 8.500 -13L7.500 0Z" fill="#5b3fa8" />
    <path d="M-7.700 -4.500Q0 -2.500 7.700 -4.500L7.500 0Q0 2 -7.500 0Z" fill="#ffd34f" />
    <ellipse cx={0} cy={0.5} rx={13} ry={3} fill="#47308a" />
    <path d="M-5.500 -12L-5 -6" stroke="#8f74d6" strokeWidth={1.8} strokeLinecap="round" />
  </g>
)
export const PartyHat = ({ x, y, s = 1 }: { x: number; y: number; s?: number }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M-9.500 1L0 -19L9.500 1Q0 4.500 -9.500 1Z" fill="#3f8cf0" />
    <path d="M-7 -4.500L-4.500 -9.500L5.500 -7.500L7.500 -3Z" fill="#ffd34f" />
    <circle cx={0} cy={-19} r={3.8} fill="#ffd34f" />
  </g>
)
export const StrawHat = ({ x, y, s = 1 }: { x: number; y: number; s?: number }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <ellipse cx={0} cy={0} rx={16} ry={4} fill="#dfa63a" />
    <path d="M-9 0Q-9 -11 0 -11Q9 -11 9 0Q0 2.500 -9 0Z" fill="#f6c65b" />
    <path d="M-9 -2.800Q0 -0.400 9 -2.800V0Q0 2.500 -9 0Z" fill="#e0524d" />
  </g>
)

/** Two friendly eyes and a smile. */
export const Smile = ({ x, y, s = 1, ink = INK }: { x: number; y: number; s?: number; ink?: string }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <circle cx={-4} cy={0} r={1.5} fill={ink} />
    <circle cx={4} cy={0} r={1.5} fill={ink} />
    <path d="M-3 3.600Q0 6.800 3 3.600" fill="none" stroke={ink} strokeWidth={1.4} strokeLinecap="round" />
  </g>
)

/** A cat that sits and looks at you, with its tail round it. 46 by 50, with room for a hat. */
export const Cat = ({ hat }: { hat: boolean }) => (
  <>
    <path d="M32 45Q47 47 44 34Q42 27 38 29" fill="none" stroke="#e5822a" strokeWidth={5.5} strokeLinecap="round" />
    <path d="M10 48C7 36 13 30 22 30C31 30 37 36 34 48Q22 51.500 10 48Z" fill="#f89b3f" />
    <ellipse cx={22} cy={43} rx={6.5} ry={6.5} fill="#ffe0b5" />
    <ellipse cx={16} cy={48} rx={4.6} ry={2.6} fill="#ffe0b5" />
    <ellipse cx={28} cy={48} rx={4.6} ry={2.6} fill="#ffe0b5" />
    <path d="M8.500 22L8 9.500Q8 7.500 10 8.500L19 14ZM35.500 22L36 9.500Q36 7.500 34 8.500L25 14Z" fill="#f89b3f" />
    <path d="M11 17L10.800 11.800L15.500 14.500ZM33 17L33.200 11.800L28.500 14.500Z" fill="#ffb9a8" />
    <ellipse cx={22} cy={24} rx={15} ry={11.5} fill="#f89b3f" />
    <ellipse cx={22} cy={28.5} rx={7.5} ry={5} fill="#ffe0b5" />
    {!hat && (
      <path d="M22 13.500V17.500M17.500 14V17M26.500 14V17" stroke="#d9741d" strokeWidth={2} strokeLinecap="round" />
    )}
    <circle cx={15.5} cy={23} r={2.2} fill={INK} />
    <circle cx={28.5} cy={23} r={2.2} fill={INK} />
    <circle cx={16.2} cy={22.2} r={0.8} fill="#fff" />
    <circle cx={29.2} cy={22.2} r={0.8} fill="#fff" />
    <path d="M20.300 26.300H23.700L22 28.200Z" fill="#e0567a" />
    <path
      d="M18.800 29.600Q20.600 31.600 22 29.400Q23.400 31.600 25.200 29.600"
      fill="none"
      stroke={INK}
      strokeWidth={1.1}
      strokeLinecap="round"
    />
    <path
      d="M10 27L3.500 26M10 30L4.500 31.500M34 27L40.500 26M34 30L39.500 31.500"
      stroke="#c9671a"
      strokeWidth={0.9}
      strokeLinecap="round"
    />
    {hat && <TopHat x={22} y={14.5} s={0.98} />}
  </>
)

/** A glass, 34 by 44: full of juice, or empty. */
export const Glass = ({ full, juice = '#ff9a2e' }: { full: boolean; juice?: string }) => (
  <>
    <path d="M5 5H29L26 40Q25.700 43 22.500 43H11.500Q8.300 43 8 40Z" fill="#fff" opacity={0.75} />
    {full && <path d="M6.200 12H27.800L25.400 39Q25.200 41 23 41H11Q8.800 41 8.600 39Z" fill={juice} />}
    {full && <ellipse cx={17} cy={12} rx={10.8} ry={2.2} fill="#ffc36b" />}
    <path
      d="M5 5H29L26 40Q25.700 43 22.500 43H11.500Q8.300 43 8 40Z"
      fill="none"
      stroke="#86aecb"
      strokeWidth={2.2}
      strokeLinejoin="round"
    />
    <path d="M10 17L11 34" stroke="#fff" strokeWidth={2.2} strokeLinecap="round" opacity={0.75} />
    {full && <path d="M22 13L27 0.500" stroke="#ef5350" strokeWidth={2.6} strokeLinecap="round" />}
  </>
)

/** A turtle that looks to the left, 56 by 38. */
export const Turtle = ({ swims = false }: { swims?: boolean }) => (
  <>
    {!swims && <Shade x={28} y={36} r={24} />}
    <path d="M50 30Q55 31 56 35H46Z" fill="#8cc152" />
    <path
      d={
        swims
          ? 'M14 28L8 40Q14 43 20 38L26 30ZM38 30L44 39Q50 40 51 35L48 28Z'
          : 'M14 30H22V36Q18 38 14 36ZM36 30H44V36Q40 38 36 36Z'
      }
      fill="#8cc152"
    />
    <path d="M2 22Q1 12 9 12Q16 12 17 20L18 32H13Q12 28 8 28Q3 28 2 22Z" fill="#a5d66b" />
    <path d="M12 30Q13 5 32 5Q51 5 52 30Q32 35 12 30Z" fill="#2f9e6a" />
    <path d="M12 30Q32 35 52 30L52 26Q32 31 12.300 26Z" fill="#1f7a50" />
    <path d="M32 9L39 13.500L37 21H27L25 13.500Z" fill="#7fd3a5" />
    <path d="M19 15L22.500 14L24 22L16.500 23ZM45 15L41.500 14L40 22L47.500 23Z" fill="#7fd3a5" />
    <circle cx={7} cy={18} r={1.9} fill={INK} />
    <path d="M3.500 23Q5.500 25.500 9 24" fill="none" stroke={INK} strokeWidth={1.3} strokeLinecap="round" />
  </>
)

/** A flag on a sand castle. */
export const Flag = ({ x, y, fill }: { x: number; y: number; fill: string }) => (
  <>
    <path d={`M${x} ${y}V${y + 20}`} stroke="#8a5a34" strokeWidth={2.2} strokeLinecap="round" />
    <path d={`M${x + 0.8} ${y - 0.5}L${x + 18} ${y + 5.5}L${x + 0.8} ${y + 11.5}Z`} fill={fill} />
  </>
)

/** A balloon without its string, round its own middle. */
export const Balloon = ({ x, y, fill, shine }: { x: number; y: number; fill: string; shine: string }) => (
  <g transform={`translate(${x} ${y})`}>
    <path d="M0 15L3 20H-3Z" fill={fill} />
    <ellipse rx={13} ry={16} fill={fill} />
    <path d="M-7.500 -3Q-7.500 -9 -2.500 -11" stroke={shine} strokeWidth={3} strokeLinecap="round" fill="none" />
  </g>
)

/** A roof of cloth over a shop window, in stripes. */
export const Awning = ({ x, y, w, fill }: { x: number; y: number; w: number; fill: string }) => {
  const stripe = w / 7
  return (
    <>
      {Array.from({ length: 7 }, (_, i) => (
        <path
          key={i}
          d={`M${x + i * stripe} ${y}h${stripe}v11a${stripe / 2} ${stripe / 2} 0 0 1 ${-stripe} 0z`}
          fill={i % 2 === 0 ? fill : '#fff'}
        />
      ))}
      <rect x={x - 2} y={y - 2} width={w + 4} height={4} rx={2} fill="#fff" />
    </>
  )
}

export const Wheel = ({ x, y, r }: { x: number; y: number; r: number }) => (
  <>
    <circle cx={x} cy={y} r={r} fill="#3a3658" />
    <circle cx={x} cy={y} r={r * 0.45} fill="#e6e9f2" />
  </>
)
