/** Dressing Up: glasses, scarves, mittens, wings, and what is carried in the hands. */
import { Cut, Seam } from './DressInk'
import type { Inks } from './dressink'
import { ARMS, glintPath, heartPath, starPath, tube, type Arm } from './dressshape'

// ------------------------------------------------------------ round the eyes

/** `x, y` is the middle of the right eye, and `side` where the arms of the glasses end. */
type Eyewear = Inks & { x: number; y: number; size: number; side: number }

export function Glasses({ a, x, y, size, side }: Eyewear) {
  const r = 16 * size
  const inner = x - r
  return (
    <g fill="none" stroke={a.main} strokeLinecap="round" data-part="a">
      <path
        d={`M${-x - r} ${y - 2}L${-side} ${y - 7}M${x + r} ${y - 2}L${side} ${y - 7}`}
        stroke={a.deep}
        strokeWidth={3.6}
      />
      {[-1, 1].map((eye) => (
        <g key={eye}>
          <circle cx={eye * x} cy={y} r={r} fill="#fff" fillOpacity={0.16} strokeWidth={4.6} />
          <path
            d={`M${eye * x - r * 0.62} ${y - r * 0.3}q${r * 0.2} ${-r * 0.32} ${r * 0.5} ${-r * 0.38}`}
            stroke="#fff"
            strokeWidth={2.6}
            opacity={0.85}
          />
        </g>
      ))}
      <path d={`M${-inner} ${y - 3}Q0 ${y - 9} ${inner} ${y - 3}`} strokeWidth={4.4} />
    </g>
  )
}

/** Sunglasses like two hearts. The eyes can still be seen through them. */
export function Shades({ a, b, x, y, size, side }: Eyewear) {
  const r = 17.5 * size
  return (
    <g strokeLinecap="round">
      <path
        d={`M${-x - r} ${y - 6}L${-side} ${y - 9}M${x + r} ${y - 6}L${side} ${y - 9}`}
        stroke={a.deep}
        strokeWidth={4}
      />
      <path
        d={`M${-x + r * 0.7} ${y - 6}Q0 ${y - 12} ${x - r * 0.7} ${y - 6}`}
        fill="none"
        stroke={a.main}
        strokeWidth={4.6}
        data-part="a"
      />
      {[-1, 1].map((eye) => (
        <g key={eye}>
          <path d={heartPath(eye * x, y + 1, r * 1.02)} fill={b.main} fillOpacity={0.42} data-part="b" />
          <path
            d={heartPath(eye * x, y + 1, r * 1.02)}
            fill="none"
            stroke={a.main}
            strokeWidth={4.6}
            strokeLinejoin="round"
            data-part="a"
          />
          <path
            d={`M${eye * x - r * 0.6} ${y - r * 0.3}l${r * 0.3} ${-r * 0.26}`}
            stroke="#fff"
            strokeWidth={3}
            opacity={0.9}
          />
        </g>
      ))}
    </g>
  )
}

// ------------------------------------------------------------ round the neck

export const Scarf = ({ a, b }: Inks) => (
  <>
    <Cut d="M6 140C12 158 12 178 8 204Q20 209 32 205C36 178 34 156 26 136Z" ink={a} />
    <path
      d="M9 205l-1 9M14 206.500l-.5 9M20 207l0 9M25.500 206.500l.5 9M31 205.500l1 9"
      stroke={b.main}
      strokeWidth={3.4}
      strokeLinecap="round"
      data-part="b"
    />
    <Cut d="M8 196Q20 201 33 197L32.500 205Q20 209 8 204Z" ink={b} light="none" />
    <Cut d="M-38 116C-46 124 -44 140 -32 145Q0 160 32 145C44 140 46 124 38 116Q0 138 -38 116Z" ink={a} />
    <Seam d="M-34 127Q-8 146 22 141M-26 140Q0 150 30 138" ink={a} wide={2} />
    <Cut d="M6 134Q18 130 29 135Q34 144 29 153Q18 158 8 153Q3 144 6 134Z" ink={a} light="ball" />
  </>
)

export function Necklace({ a, b }: Inks) {
  const many = 13
  return (
    <>
      <g data-part="a">
        {Array.from({ length: many }, (_, i) => {
          const t = (i / (many - 1)) * 2 - 1
          const [x, y] = [t * 27, 160 - 38 * Math.abs(t) ** 2.4]
          return (
            <g key={i}>
              <circle cx={x} cy={y} r={5.2} fill={a.main} stroke={a.deep} strokeWidth={1.2} />
              <circle cx={x - 1.5} cy={y - 1.7} r={1.6} fill="#fff" opacity={0.9} />
            </g>
          )
        })}
      </g>
      <Cut d={heartPath(0, 172, 10)} ink={b} light="ball" />
      <path d={heartPath(0, 172, 10)} fill="none" stroke={b.deep} strokeWidth={1.3} data-part="b" />
      <path d="M-5.500 168l2.600 -2.600" stroke="#fff" strokeWidth={2.4} strokeLinecap="round" />
    </>
  )
}

// ------------------------------------------------------------ on the hands

export function Mitten({ a, b, arm }: Inks & { arm: Arm }) {
  const [x, y] = ARMS[arm][2]
  const shape =
    arm === 'down'
      ? `M${x - 12} ${y - 4}C${x - 22} ${y - 2} ${x - 21} ${y + 13} ${x - 11} ${y + 11}C${x - 10} ${y + 24} ${x + 14} ${y + 25} ${x + 15} ${y + 8}L${x + 13} ${y - 5}Z`
      : `M${x - 12} ${y + 2}C${x - 23} ${y - 2} ${x - 20} ${y - 17} ${x - 11} ${y - 14}C${x - 8} ${y - 23} ${x + 15} ${y - 23} ${x + 15} ${y - 5}L${x + 12} ${y + 4}Z`
  return (
    <>
      <Cut d={shape} ink={a} light="ball" />
      <Cut d={tube(ARMS[arm], { from: 0.83, to: 0.99, wide: [14.5, 14.5], ends: [-0.1, 0.15] })} ink={b} />
    </>
  )
}

// ------------------------------------------------------------ on the back

const WING_UP = 'M10 152C22 116 66 74 98 82C124 90 116 142 88 164C64 180 30 176 10 164Z'
const WING_LOW = 'M10 160C36 162 80 168 92 196C102 226 78 246 54 232C34 218 16 192 10 168Z'
/** One wing, the right one. */
export const Wing = ({ a, b }: Inks) => (
  <>
    <Cut d={WING_LOW} ink={b} light="ball" />
    <path d={WING_LOW} fill="none" stroke={b.deep} strokeWidth={3.4} strokeLinejoin="round" data-part="b" />
    <Cut d={WING_UP} ink={a} light="ball" />
    <path d={WING_UP} fill="none" stroke={a.deep} strokeWidth={3.4} strokeLinejoin="round" data-part="a" />
    <path
      d="M14 158C40 140 66 118 86 96M16 162C48 156 74 150 96 130M16 170C40 180 62 196 76 218"
      stroke={a.deep}
      strokeWidth={2.2}
      strokeLinecap="round"
      fill="none"
      opacity={0.55}
    />
    <ellipse cx={89} cy={104} rx={12} ry={14} transform="rotate(28 89 104)" fill={b.light} data-part="a" />
    <ellipse
      cx={89}
      cy={104}
      rx={6}
      ry={7.5}
      transform="rotate(28 89 104)"
      fill={b.deep}
      opacity={0.75}
      data-part="a"
    />
    <circle cx={70} cy={130} r={6} fill="#fff" opacity={0.75} data-part="a" />
    <circle cx={90} cy={138} r={4.5} fill="#fff" opacity={0.75} data-part="a" />
    <ellipse cx={72} cy={212} rx={9} ry={10} fill={a.light} data-part="b" />
    <circle cx={53} cy={196} r={5} fill="#fff" opacity={0.75} data-part="b" />
  </>
)

export const BackpackBehind = ({ a, b }: Inks) => (
  <>
    <path d="M-15 116C-15 102 15 102 15 116" fill="none" stroke={b.deep} strokeWidth={6} />
    <Cut
      d="M-52 142C-52 122 -42 116 -30 116H30C42 116 52 122 52 142L60 206Q60 220 46 220H-46Q-60 220 -60 206Z"
      ink={a}
    />
    <Cut d="M-53 178H-70Q-76 178 -76 186V204Q-76 212 -68 212H-57Z" ink={b} />
    <Cut d="M53 178H70Q76 178 76 186V204Q76 212 68 212H57Z" ink={b} />
  </>
)
export const BackpackBefore = ({ a, b }: Inks) => (
  <>
    {[-1, 1].map((side) => (
      <g key={side} transform={`scale(${side} 1)`}>
        <Cut d="M21 117L33 122C38 146 42 166 43 190L33 192C32 168 27 142 21 117Z" ink={b} />
        <path d="M31.500 158L40.500 156L41.500 164L32.500 166Z" fill={a.deep} data-part="a" />
      </g>
    ))}
  </>
)

// ------------------------------------------------------------ in the hand, at 0, 0

export const Umbrella = ({ a, b }: Inks) => (
  <g transform="rotate(-18)">
    <path d="M0 10C0 24 -13 24 -13 14" fill="none" stroke="#8a5a3c" strokeWidth={6.5} strokeLinecap="round" />
    <path d="M0 12V-168" stroke="#8d8aa3" strokeWidth={4} strokeLinecap="round" />
    <Cut
      d="M-72 -130C-69 -174 -36 -190 0 -190C36 -190 69 -174 72 -130Q60 -141 48 -130Q36 -141 24 -130Q12 -141 0 -130Q-12 -141 -24 -130Q-36 -141 -48 -130Q-60 -141 -72 -130Z"
      ink={a}
      light="ball"
    />
    <Cut d="M-48 -130C-47 -162 -25 -186 0 -190C-13 -176 -23 -156 -24 -130Q-36 -141 -48 -130Z" ink={b} light="none" />
    <Cut d="M48 -130C47 -162 25 -186 0 -190C13 -176 23 -156 24 -130Q36 -141 48 -130Z" ink={b} light="none" />
    <path d="M0 -190V-197" stroke="#8d8aa3" strokeWidth={5} strokeLinecap="round" />
  </g>
)

export const Balloon = ({ a }: Inks) => (
  <g>
    <path d="M0 4C-6 -34 14 -60 4 -102" fill="none" stroke="#8d8aa3" strokeWidth={2.2} strokeLinecap="round" />
    <Cut d="M4 -112L-2 -102Q4 -99 10 -102Z" ink={a} light="none" />
    <Cut
      d="M4 -184C26 -184 34 -166 32 -150C30 -130 14 -114 4 -111C-6 -114 -22 -130 -24 -150C-26 -166 -18 -184 4 -184Z"
      ink={a}
      light="ball"
    />
    <ellipse cx={-8} cy={-165} rx={6} ry={9} transform="rotate(28 -8 -165)" fill="#fff" opacity={0.6} />
  </g>
)

/** The stick is in the hand, and the star shines in front of everything. */
export const Wand = ({ b }: Inks) => (
  <g transform="rotate(5)" data-part="b">
    <path d="M0 22V-40" stroke={b.deep} strokeWidth={7} strokeLinecap="round" />
    <path d="M-1 21V-40" stroke={b.main} strokeWidth={4} strokeLinecap="round" />
  </g>
)
export const WandStar = ({ a, b }: Inks) => (
  <g transform="rotate(5)">
    <path
      d="M0 -36C-14 -30 -18 -18 -14 -8M2 -36C14 -30 14 -20 20 -10"
      fill="none"
      stroke={b.main}
      strokeWidth={4}
      strokeLinecap="round"
      data-part="b"
    />
    <Cut d={starPath(0, -58, 24)} ink={a} light="ball" />
    <path d={starPath(0, -58, 24)} fill="none" stroke={a.deep} strokeWidth={2} strokeLinejoin="round" data-part="a" />
    <g fill="#fff">
      <path d={glintPath(-22, -80, 7)} />
      <path d={glintPath(18, -84, 5.5)} />
      <path d={glintPath(-5, -62, 6)} />
    </g>
  </g>
)

/** Hanging from the hand by one arm. */
export const Teddy = ({ a, b }: Inks) => (
  <g transform="translate(17 36) rotate(-8)">
    <path d="M-10 -2L-19 -33" stroke={a.main} strokeWidth={10} strokeLinecap="round" data-part="a" />
    <path
      d="M10 -2L19 10M-6 24L-10 34M7 24L11 34"
      stroke={a.main}
      strokeWidth={10.5}
      strokeLinecap="round"
      data-part="a"
    />
    <circle cx={-10.5} cy={35} r={2.6} fill={a.light} />
    <circle cx={11.5} cy={35} r={2.6} fill={a.light} />
    <Cut d="M0 -10C10 -10 14 2 14 12C14 24 8 30 0 30C-8 30 -14 24 -14 12C-14 2 -10 -10 0 -10Z" ink={a} light="ball" />
    <ellipse cx={0} cy={13} rx={8} ry={11} fill={a.light} data-part="a" />
    <circle cx={-12} cy={-33} r={6.5} fill={a.main} data-part="a" />
    <circle cx={12} cy={-33} r={6.5} fill={a.main} data-part="a" />
    <circle cx={-12} cy={-33} r={3.4} fill={a.light} />
    <circle cx={12} cy={-33} r={3.4} fill={a.light} />
    <Cut
      d="M0 -39C12 -39 17 -30 17 -22C17 -12 10 -6 0 -6C-10 -6 -17 -12 -17 -22C-17 -30 -12 -39 0 -39Z"
      ink={a}
      light="ball"
    />
    <ellipse cx={0} cy={-15} rx={7} ry={5.2} fill={a.light} />
    <path d="M-2.600 -17.500h5.200l-2.600 3z" fill="#33283f" stroke="#33283f" strokeWidth={1} strokeLinejoin="round" />
    <circle cx={-6.5} cy={-23} r={2} fill="#33283f" />
    <circle cx={6.5} cy={-23} r={2} fill="#33283f" />
    <g transform="translate(0 -4) scale(0.62)">
      <Cut d="M0 0C-6 -9 -19 -11 -20 -3C-21 6 -8 9 0 1C8 9 21 6 20 -3C19 -11 6 -9 0 0Z" ink={b} light="none" />
      <circle r={4.4} fill={b.deep} data-part="b" />
    </g>
  </g>
)
