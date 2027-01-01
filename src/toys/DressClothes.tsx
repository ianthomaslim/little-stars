/**
 * Dressing Up: what is worn on the body, as cut for somebody of the usual width. Each thing has up to six layers:
 * behind the body, on the legs, a skirt over shoes and all, on the body, a sleeve for each arm, and what lies over the
 * sleeves.
 */
import type { ReactNode } from 'react'
import type { ThingId } from './dressup'
import { Cut, Seam } from './DressInk'
import type { Ink, Inks } from './dressink'
import { ARMS, frill, glintPath, heartPath, starPath, tube, type Arm, type Point } from './dressshape'

type Layers = {
  behind?: (inks: Inks) => ReactNode
  legs?: (inks: Inks) => ReactNode
  skirt?: (inks: Inks) => ReactNode
  body?: (inks: Inks) => ReactNode
  /** The right one: the left one is its mirror image. */
  sleeve?: (inks: Inks, arm: Arm) => ReactNode
  over?: (inks: Inks) => ReactNode
}

const GOLD = '#ffcf4a'
const GOLD_DEEP = '#dd9f1c'

/** The same thing on both sides. */
const Both = ({ children }: { children: ReactNode }) => (
  <>
    {children}
    <g transform="scale(-1 1)">{children}</g>
  </>
)

const TOP =
  'M-28 108C-31 120 -38 125 -40 143C-41 164 -45 186 -47 212Q0 224 47 212C45 186 41 164 40 143C38 125 31 120 28 108Q0 142 -28 108Z'
const NECKBAND = 'M-29 107Q0 146 29 107L22 104Q0 134 -22 104Z'
/** Both legs and the seat in one piece. */
const LEGS =
  'M-46 195Q0 206 46 195C48 214 45 234 43 252Q42 268 42 280Q23 285 4 280L1 240Q0 235 -1 240L-4 280Q-23 285 -42 280Q-42 268 -43 252C-45 234 -48 214 -46 195Z'

const long = (arm: Arm, wide: readonly [number, number], to = 0.91) => tube(ARMS[arm], { wide, to, ends: [0.85, 0.18] })
const short = (arm: Arm) => tube(ARMS[arm], { wide: [14.5, 16], to: 0.42, ends: [0.9, 0.12] })
const cuff = (arm: Arm, wide: number, from = 0.8, to = 0.92) =>
  tube(ARMS[arm], { from, to, wide: [wide, wide], ends: [-0.12, 0.18] })

const Button = ({ x, y, r = 3.6, ink }: { x: number; y: number; r?: number; ink: Ink }) => (
  <g data-part={ink.part}>
    <circle cx={x} cy={y} r={r} fill={ink.main} stroke={ink.deep} strokeWidth={1.1} />
    <path
      d={`M${x - r * 0.3} ${y}h.01M${x + r * 0.3} ${y}h.01`}
      stroke={ink.deep}
      strokeWidth={1.3}
      strokeLinecap="round"
    />
  </g>
)

const Trousers = ({ ink, trim }: { ink: Ink; trim: Ink }) => (
  <>
    <Cut d={LEGS} ink={ink} />
    <Seam d="M0 236V205" ink={ink} />
    <Both>
      <Cut d="M3 271Q23 276 43 271L43 283Q23 289 3 283Z" ink={trim} />
    </Both>
  </>
)

/** A flat collar with two round ends. */
const Collar = ({ ink }: { ink: Ink }) => (
  <>
    <Both>
      <Cut d="M0 130C6 126 14 119 19 110L29 117C31 128 25 138 15 141C7 143 1 138 0 130Z" ink={ink} />
    </Both>
    <Seam d="M0 130C1 138 7 143 15 141M0 130C-1 138 -7 143 -15 141" ink={ink} wide={1.3} opacity={0.5} />
  </>
)
/** And one with two points. */
const ShirtCollar = ({ ink }: { ink: Ink }) => (
  <Both>
    <Cut d="M0 132C7 126 14 118 18 109L27 116Q29 121 25 127L17 143Z" ink={ink} />
    <Seam d="M0 132L17 143L25 127" ink={ink} wide={1.3} opacity={0.5} />
  </Both>
)

const Bow = ({ x, y, size = 1, ink }: { x: number; y: number; size?: number; ink: Ink }) => (
  <g transform={`translate(${x} ${y}) scale(${size})`}>
    <Cut d="M-1 2L-9 18L-3 16L0 21L4 4Z" ink={ink} />
    <Cut d="M1 2L10 17L4 16L2 21L-3 4Z" ink={ink} />
    <Cut d="M0 0C-6 -9 -19 -11 -20 -3C-21 6 -8 9 0 1C8 9 21 6 20 -3C19 -11 6 -9 0 0Z" ink={ink} light="ball" />
    <circle r={4.4} fill={ink.deep} data-part={ink.part} />
  </g>
)

const Glints = ({ at, colour = '#fff' }: { at: readonly (readonly [number, number, number])[]; colour?: string }) => (
  <g fill={colour} opacity={0.95}>
    {at.map(([x, y, r]) => (
      <path key={`${x} ${y}`} d={glintPath(x, y, r)} />
    ))}
  </g>
)

const DRESS_TOP =
  'M-20 113C-25 123 -35 126 -38 143C-38 158 -37 168 -35 180Q0 190 35 180C37 168 38 158 38 143C35 126 25 123 20 113Q0 137 -20 113Z'
const skirtOf = (waist: number, top: number, hem: number, wide: number, many: number, deep: number) => {
  const [l, r]: Point[] = [
    [-wide, hem],
    [wide, hem],
  ]
  return `M${-waist} ${top}C${-waist - 8} ${top + 24} ${-wide + 8} ${hem - 30} ${l[0]} ${l[1]}${frill(l, r, many, deep)}C${wide - 8} ${hem - 30} ${waist + 8} ${top + 24} ${waist} ${top}Q0 ${top + 10} ${-waist} ${top}Z`
}

const CAPE =
  'M-26 120C-50 128 -66 170 -84 262Q-86 276 -72 272Q-54 284 -36 276Q-18 288 0 280Q18 288 36 276Q54 284 72 272Q86 276 84 262C66 170 50 128 26 120Z'

const CLOTHES: Partial<Record<ThingId, Layers>> = {
  tshirt: {
    body: ({ a, b }) => (
      <>
        <Cut d={TOP} ink={a} />
        <Seam d="M-45 206Q0 217 45 206" ink={a} wide={1.6} />
        <Cut d={starPath(0, 176, 20)} ink={b} light="none" />
        <Cut d={NECKBAND} ink={b} />
      </>
    ),
    sleeve: ({ a, b }, arm) => (
      <>
        <Cut d={short(arm)} ink={a} />
        <Cut d={tube(ARMS[arm], { from: 0.35, to: 0.42, wide: [16.1, 16.4], ends: [-0.1, 0.12] })} ink={b} />
      </>
    ),
  },
  jumper: {
    body: ({ a, b }) => (
      <>
        <Cut
          d="M-20 113C-26 122 -37 126 -41 143C-42 164 -47 184 -49 208Q-48 220 -40 220Q0 228 40 220Q48 220 49 208C47 184 42 164 41 143C37 126 26 122 20 113Q0 137 -20 113Z"
          ink={a}
        />
        <Cut
          d="M-43 162L-36 172L-27 162L-18 172L-9 162L0 172L9 162L18 172L27 162L36 172L43 162L44 174L36 184L27 174L18 184L9 174L0 184L-9 174L-18 184L-27 174L-36 184L-44 174Z"
          ink={b}
          light="none"
        />
        <Cut d="M-49 207Q0 219 49 207Q50 221 40 221Q0 229 -40 221Q-50 221 -49 207Z" ink={b} />
        <Seam d="M-38 212v8M-26 214v9M-13 216v8M0 216v9M13 216v8M26 214v9M38 212v8" ink={b} wide={1.5} />
        <Cut d="M-25 110Q0 138 25 110L28 119Q29 125 25 129Q0 149 -25 129Q-29 125 -28 119Z" ink={b} />
        <Seam d="M-17 123v9M-6 128v10M6 128v10M17 123v9" ink={b} wide={1.5} />
      </>
    ),
    sleeve: ({ a, b }, arm) => (
      <>
        <Cut d={long(arm, [15.5, 14])} ink={a} />
        <Cut d={cuff(arm, 14.6, 0.78, 0.92)} ink={b} />
      </>
    ),
  },
  batik: {
    body: ({ a, b }) => (
      <>
        <Cut d={TOP} ink={a} />
        <Seam d="M0 133V218" ink={a} wide={2.2} opacity={0.9} />
        {[152, 172, 192].map((y) => (
          <Button key={y} x={4.5} y={y} r={2.9} ink={b} />
        ))}
        <Seam d="M15 158h17v15q-8 6 -17 0z" ink={a} wide={1.8} opacity={0.9} />
        <ShirtCollar ink={b} />
      </>
    ),
    sleeve: ({ a, b }, arm) => (
      <>
        <Cut d={tube(ARMS[arm], { wide: [14.5, 17], to: 0.46, ends: [0.85, 0.12] })} ink={a} />
        <Cut d={tube(ARMS[arm], { from: 0.39, to: 0.47, wide: [17.2, 17.6], ends: [-0.1, 0.12] })} ink={b} />
      </>
    ),
  },
  football: {
    body: ({ a, b }) => (
      <>
        <Cut d={TOP} ink={a} />
        <path
          d="M-12 160h25l-14 36"
          fill="none"
          stroke={a.deep}
          strokeWidth={13}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M-12 160h25l-14 36"
          fill="none"
          stroke={b.main}
          strokeWidth={8}
          strokeLinecap="round"
          strokeLinejoin="round"
          data-part="b"
        />
        <Cut d="M-25 112L0 146L25 112L18 108L0 134L-18 108Z" ink={b} />
      </>
    ),
    sleeve: ({ b, a }, arm) => (
      <>
        <Cut d={short(arm)} ink={b} />
        <Cut d={tube(ARMS[arm], { from: 0.33, to: 0.43, wide: [16, 16.5], ends: [-0.1, 0.12] })} ink={a} light="none" />
      </>
    ),
  },
  trousers: {
    legs: ({ a, b }) => (
      <>
        <Trousers ink={a} trim={b} />
        <Cut d="M-45 194Q0 205 45 194L46 203Q0 214 -46 203Z" ink={a} />
        <Seam d="M-45 203Q0 214 45 203M-41 222Q-30 220 -27 209M41 222Q30 220 27 209" ink={a} />
        <Button x={0} y={205.5} ink={b} />
      </>
    ),
  },
  skirt: {
    skirt: ({ a, b }) => (
      <>
        <Cut d={skirtOf(44, 198, 246, 65, 1, 7)} ink={a} />
        <Cut d="M-62 238Q0 262 62 238L65 246Q0 273 -65 246Z" ink={b} />
        <Seam d="M-30 206L-42 250M-15 209L-20 256M0 210V258M15 209L20 256M30 206L42 250" ink={a} />
        <Cut d="M-45 193Q0 204 45 193L46 202Q0 213 -46 202Z" ink={b} />
      </>
    ),
  },
  overalls: {
    legs: ({ a, b }) => <Trousers ink={a} trim={b} />,
    body: ({ a, b }) => (
      <>
        <Both>
          <path d="M22 158L28 120" stroke={a.deep} strokeWidth={10.5} />
          <path d="M22 158L28 120" stroke={a.main} strokeWidth={8} data-part="a" />
        </Both>
        <Cut
          d="M-46 192C-36 190 -30 182 -29 152Q0 160 29 152C30 182 36 190 46 192C48 208 47 216 46 220Q0 232 -46 220C-47 216 -48 208 -46 192Z"
          ink={a}
        />
        <Seam
          d="M-46 197C-35 195 -28 188 -26 158M46 197C35 195 28 188 26 158M-26 158Q0 165 26 158"
          ink={a}
          wide={1.5}
        />
        <Cut d="M-15 172Q0 176 15 172V190Q12 199 0 200Q-12 199 -15 190Z" ink={b} light="none" />
        <Seam d="M-15 178Q0 182 15 178" ink={b} wide={1.6} />
        <Button x={-22} y={158} r={4.4} ink={b} />
        <Button x={22} y={158} r={4.4} ink={b} />
      </>
    ),
  },
  dress: {
    skirt: ({ a, b }) => (
      <>
        <Cut d={skirtOf(35, 178, 256, 70, 9, 4)} ink={b} />
        <Cut d={skirtOf(35, 176, 246, 67, 9, 4)} ink={a} />
        <Seam d="M-20 192Q-28 220 -37 246M0 196V250M20 192Q28 220 37 246" ink={a} />
      </>
    ),
    body: ({ a, b }) => (
      <>
        <Cut d={DRESS_TOP} ink={a} />
        <Cut d="M-35 171Q0 182 35 171L36 182Q0 194 -36 182Z" ink={b} />
        <Bow x={0} y={183} size={0.95} ink={b} />
        <Collar ink={b} />
      </>
    ),
    sleeve: ({ a, b }, arm) => (
      <>
        <Cut d={tube(ARMS[arm], { wide: [16, 18.5], to: 0.34, ends: [0.9, 0.35] })} ink={a} light="ball" />
        <Cut d={tube(ARMS[arm], { from: 0.31, to: 0.4, wide: [14, 14], ends: [-0.1, 0.15] })} ink={b} />
      </>
    ),
  },
  pyjamas: {
    legs: ({ a, b }) => <Trousers ink={a} trim={b} />,
    body: ({ a, b }) => (
      <>
        <Cut d={TOP} ink={a} />
        <Cut d="M-47 205Q0 217 47 205L48 213Q0 226 -48 213Z" ink={b} />
        <Seam d="M0 134V214" ink={a} wide={2.2} opacity={0.9} />
        {[154, 172, 190].map((y) => (
          <Button key={y} x={0} y={y} r={3.8} ink={b} />
        ))}
        <Cut d="M15 157h17v13q-8 6 -17 0z" ink={b} light="none" />
        <Collar ink={b} />
      </>
    ),
    sleeve: ({ a, b }, arm) => (
      <>
        <Cut d={long(arm, [15, 13.5])} ink={a} />
        <Cut d={cuff(arm, 14)} ink={b} />
      </>
    ),
  },
  kebaya: {
    skirt: ({ b }) => (
      <>
        <Cut d="M-46 196Q0 206 46 196C52 220 50 248 44 271Q0 283 -44 271C-50 248 -52 220 -46 196Z" ink={b} />
        <Cut d="M-16 204Q0 208 16 204C14 228 16 254 21 276Q8 282 -4 279C-10 254 -14 228 -16 204Z" ink={b} />
        <Seam
          d="M-16 206C-14 230 -10 254 -4 279M-5 208C-3 230 1 254 7 278M6 208C7 230 9 254 15 277"
          ink={b}
          wide={2}
          opacity={0.8}
        />
      </>
    ),
    body: ({ a }) => (
      <>
        <path d="M-18 112L0 168L18 112Q0 130 -18 112Z" fill="#fff" />
        <path d="M-16 126Q0 142 16 126" fill="none" stroke={a.main} strokeWidth={2} />
        <Both>
          <Cut
            d="M0 168L22 110C27 122 36 126 39 143C39 160 36 172 40 188Q44 200 45 212C34 212 20 220 6 240Q0 232 0 220Z"
            ink={a}
          />
          {/* Lace along the edge. */}
          <path
            d={`M0 168${frill([0, 168], [20, 114], 6, 2.6)}L24 116L4 170V220Q4 228 8 234Q24 214 45 208L45 213${frill([45, 213], [6, 241], 6, 2.6)}Q0 232 0 220Z`}
            fill={a.light}
            stroke={a.deep}
            strokeWidth={0.7}
            data-part="a"
          />
          <g fill={a.light} data-part="a">
            {[0, 72, 144, 216, 288].map((turn) => (
              <ellipse key={turn} cx={26} cy={194} rx={2.8} ry={4.4} transform={`rotate(${turn} 26 199)`} />
            ))}
            <circle cx={26} cy={199} r={2.4} fill={GOLD} />
          </g>
          <path
            d="M14 214q6 -1 9 -8M35 203q0 -8 -5 -12"
            stroke={a.light}
            strokeWidth={2}
            strokeLinecap="round"
            fill="none"
          />
        </Both>
        {[172, 190, 208].map((y) => (
          <g key={y}>
            <path d={starPath(0, y, 5.6)} fill={GOLD} stroke={GOLD_DEEP} strokeWidth={1} strokeLinejoin="round" />
            <circle cx={0} cy={y} r={1.7} fill="#fff" />
          </g>
        ))}
      </>
    ),
    sleeve: ({ a }, arm) => (
      <>
        <Cut d={tube(ARMS[arm], { wide: [13.5, 15], to: 0.88, ends: [0.9, 0.15] })} ink={a} />
        <path
          d={tube(ARMS[arm], { from: 0.8, to: 0.9, wide: [14.8, 16], ends: [-0.1, 0.18] })}
          fill={a.light}
          stroke={a.deep}
          strokeWidth={0.7}
          data-part="a"
        />
      </>
    ),
  },
  cheongsam: {
    skirt: ({ a, b }) => (
      <>
        <Cut
          d="M-44 190Q0 200 44 190C50 214 50 240 46 262Q24 268 0 268Q-24 268 -46 262C-50 240 -50 214 -44 190Z"
          ink={a}
        />
        <Seam d="M37 264C38 250 37 240 34 230" ink={a} wide={2.6} opacity={0.8} />
        <Cut d="M-47 256Q-24 263 0 263Q24 263 47 256L46 264Q24 270 0 270Q-24 270 -46 264Z" ink={b} light="none" />
      </>
    ),
    body: ({ a, b }) => (
      <>
        <Cut
          d="M-20 113C-25 123 -35 126 -38 143C-38 160 -38 172 -41 184Q-44 194 -45 204Q0 214 45 204Q44 194 41 184C38 172 38 160 38 143C35 126 25 123 20 113Q0 137 -20 113Z"
          ink={a}
        />
        <path d="M3 133C14 142 32 142 37 160" fill="none" stroke={b.deep} strokeWidth={5} strokeLinecap="round" />
        <path
          d="M3 133C14 142 32 142 37 160"
          fill="none"
          stroke={b.main}
          strokeWidth={3.2}
          strokeLinecap="round"
          data-part="b"
        />
        {[
          [5, 136, 20],
          [23, 143, 20],
          [36, 158, 60],
        ].map(([x, y, turn]) => (
          <g key={x} transform={`translate(${x} ${y}) rotate(${turn})`} data-part="b">
            <path
              d="M-7 0C-9 -4 -3 -4 0 0C3 -4 9 -4 7 0C9 4 3 4 0 0C-3 4 -9 4 -7 0Z"
              fill={b.main}
              stroke={b.deep}
              strokeWidth={0.9}
            />
            <circle r={2.1} fill={b.deep} />
          </g>
        ))}
        <Cut d="M-21 107Q0 133 21 107L25 118Q0 146 -25 118Z" ink={b} />
        <Seam d="M1 130v8" ink={b} wide={1.8} opacity={0.9} />
      </>
    ),
    sleeve: ({ a, b }, arm) => (
      <>
        <Cut d={tube(ARMS[arm], { wide: [14.5, 16], to: 0.27, ends: [0.85, 0.12] })} ink={a} />
        <Cut
          d={tube(ARMS[arm], { from: 0.21, to: 0.28, wide: [15.8, 16.2], ends: [-0.1, 0.12] })}
          ink={b}
          light="none"
        />
      </>
    ),
  },
  princess: {
    behind: ({ b }) => (
      <>
        <Cut d={CAPE} ink={b} light="foot" />
        <path
          d="M-44 158Q-62 210 -66 264M-22 150Q-30 220 -32 272M44 158Q62 210 66 264M22 150Q30 220 32 272"
          stroke={b.light}
          strokeWidth={3}
          strokeLinecap="round"
          fill="none"
          opacity={0.65}
        />
        <Glints
          at={[
            [-70, 244, 8],
            [-58, 214, 5.5],
            [-76, 220, 4],
            [-50, 256, 5],
            [70, 244, 8],
            [58, 214, 5.5],
            [76, 222, 4],
            [50, 256, 5],
            [-60, 184, 4.5],
            [61, 184, 4.5],
            [-28, 262, 5],
            [26, 264, 5],
          ]}
        />
      </>
    ),
    skirt: ({ a, b }) => (
      <>
        {/* Its hem is a row of icicles. */}
        <Cut
          d="M-35 180C-46 212 -56 240 -62 268L-54 286L-46 272L-37 290L-27 275L-17 292L-8 276L0 294L8 276L17 292L27 275L37 290L46 272L54 286L62 268C56 240 46 212 35 180Z"
          ink={{ ...a, main: a.light }}
          light="foot"
        />
        <Cut
          d="M-35 178C-46 204 -54 228 -60 250L-47 262L-36 252L-24 266L-12 254L0 268L12 254L24 266L36 252L47 262L60 250C54 228 46 204 35 178Z"
          ink={a}
        />
        <Seam d="M-20 192Q-27 220 -33 246M0 196V254M20 192Q27 220 33 246" ink={a} />
        <Glints
          at={[
            [-30, 226, 6],
            [13, 216, 5],
            [34, 236, 6.5],
            [-10, 240, 5],
            [-44, 246, 4.5],
            [-16, 206, 4],
            [30, 204, 4],
          ]}
        />
        <g fill={b.light}>
          <circle cx={-16} cy={280} r={2.2} />
          <circle cx={16} cy={280} r={2.2} />
          <circle cx={0} cy={282} r={2.2} />
          <circle cx={-36} cy={277} r={2} />
          <circle cx={36} cy={277} r={2} />
        </g>
      </>
    ),
    body: ({ a, b }) => (
      <>
        <Cut d={DRESS_TOP} ink={a} />
        <path d="M-18 150L0 186L18 150Q0 160 -18 150Z" fill={a.light} opacity={0.85} data-part="a" />
        <Cut
          d="M-36 172L-24 179L-12 176L0 188L12 176L24 179L36 172L36 183Q18 188 0 200Q-18 188 -36 183Z"
          ink={b}
          light="none"
        />
        <Glints
          at={[
            [0, 164, 6],
            [-26, 160, 4],
            [26, 160, 4],
          ]}
        />
      </>
    ),
    sleeve: ({ a }, arm) => (
      <>
        <Cut d={tube(ARMS[arm], { wide: [17, 19], to: 0.33, ends: [0.8, 0.4] })} ink={a} light="ball" />
        <path
          d={tube(ARMS[arm], { from: 0.34, to: 0.9, wide: [13, 16], ends: [0, 0.2] })}
          fill={a.light}
          opacity={0.62}
          data-part="a"
        />
      </>
    ),
    over: ({ b }) => (
      <>
        {/* Soft white fur round the neck. */}
        <path
          d="M-34 122C-42 124 -42 134 -35 136C-34 144 -24 146 -20 141C-16 149 -5 149 -2 143H2C5 149 16 149 20 141C24 146 34 144 35 136C42 134 42 124 34 122C30 112 22 112 20 110Q0 134 -20 110C-22 112 -30 112 -34 122Z"
          fill="#fff"
        />
        <path
          d="M-33 130q5 5 9 1M-18 138q6 4 11 0M33 130q-5 5 -9 1M18 138q-6 4 -11 0"
          stroke="#cfd7ee"
          strokeWidth={2}
          strokeLinecap="round"
          fill="none"
        />
        <path
          d="M0 136L6.500 145L0 156L-6.500 145Z"
          fill={b.main}
          stroke="#fff"
          strokeWidth={1.6}
          strokeLinejoin="round"
          data-part="b"
        />
        <path d="M0 136L2.500 145L0 156Z" fill={b.deep} opacity={0.5} data-part="b" />
      </>
    ),
  },
  hero: {
    behind: ({ b }) => (
      <>
        <Cut d={CAPE} ink={b} light="foot" />
        <path
          d="M-44 158Q-62 210 -66 264M-22 150Q-30 220 -32 272M44 158Q62 210 66 264M22 150Q30 220 32 272"
          stroke={b.deep}
          strokeWidth={3}
          strokeLinecap="round"
          fill="none"
          opacity={0.45}
        />
      </>
    ),
    legs: ({ a, b }) => (
      <>
        <Cut
          d="M-44 198Q0 208 44 198C46 214 43 234 40 252L40 276H5L1 240Q0 235 -1 240L-5 276H-40L-40 252C-43 234 -46 214 -44 198Z"
          ink={a}
        />
        <Both>
          <Cut d="M5 289C5 279 12 275 24 274C39 274 48 283 48 292Q48 301 39 301H13Q5 300 5 289Z" ink={b} light="ball" />
          <Cut d="M3 254L21 262L40 254L39 284H5Z" ink={b} />
        </Both>
      </>
    ),
    body: ({ a, b }) => (
      <>
        <Cut
          d="M-20 113C-25 123 -35 126 -38 143C-38 164 -43 184 -45 210Q0 222 45 210C43 184 38 164 38 143C35 126 25 123 20 113Q0 137 -20 113Z"
          ink={a}
        />
        <Cut
          d="M-38 143C-35 126 -25 123 -20 113Q0 137 20 113C25 123 35 126 38 143Q20 152 0 149Q-20 152 -38 143Z"
          ink={b}
          light="none"
        />
        <circle cx={0} cy={164} r={21.5} fill={b.main} stroke={GOLD} strokeWidth={3} data-part="b" />
        <path d={starPath(0, 165, 16.5)} fill={GOLD} stroke={GOLD_DEEP} strokeWidth={1.2} strokeLinejoin="round" />
        <path d="M-45 198Q0 209 45 198L46 209Q0 221 -46 209Z" fill={GOLD} />
        <path d="M-45 208Q0 219 45 208" fill="none" stroke={GOLD_DEEP} strokeWidth={1.6} />
        <path d="M-10 200h20q3 0 3 3v8q0 3 -3 3h-20q-3 0 -3 -3v-8q0 -3 3 -3z" fill={GOLD_DEEP} />
        <path d="M-7 203h14v8h-14z" fill="#fff3c0" />
      </>
    ),
    sleeve: ({ a, b }, arm) => (
      <>
        <Cut d={long(arm, [14, 11.5], 0.92)} ink={a} />
        <Cut d={tube(ARMS[arm], { from: 0.66, to: 0.93, wide: [14.5, 12.5], ends: [-0.2, 0.2] })} ink={b} />
      </>
    ),
    over: ({ b }) => (
      <>
        <Cut
          d="M-34 124C-28 122 -24 118 -22 109Q0 135 22 109C24 118 28 122 34 124Q28 136 12 141Q0 145 -12 141Q-28 136 -34 124Z"
          ink={b}
        />
        <circle cx={-25} cy={131} r={4.6} fill={GOLD} stroke={GOLD_DEEP} strokeWidth={1} />
        <circle cx={25} cy={131} r={4.6} fill={GOLD} stroke={GOLD_DEEP} strokeWidth={1} />
      </>
    ),
  },
  tutu: {
    body: ({ a, b }) => (
      <>
        {[
          [88, 226, 11, 0.55],
          [84, 217, 10, 0.6],
          [76, 208, 9, 0.9],
        ].map(([wide, low, many, opacity]) => (
          <g key={wide} opacity={opacity}>
            <path
              d={`M-42 196C-56 192 ${-wide} 196 ${-wide} ${low}${frill([-wide, low], [0, low + 9], many / 2, 4)}${frill([0, low + 9], [wide, low], many / 2, 4)}C${wide} 196 56 192 42 196Q0 206 -42 196Z`}
              fill={a.main}
              data-part="a"
            />
            {a.fill && (
              <path
                d={`M-42 196C-56 192 ${-wide} 196 ${-wide} ${low}${frill([-wide, low], [0, low + 9], many / 2, 4)}${frill([0, low + 9], [wide, low], many / 2, 4)}C${wide} 196 56 192 42 196Q0 206 -42 196Z`}
                fill={a.fill}
                data-part="a"
              />
            )}
          </g>
        ))}
        <path
          d="M-34 200L-70 214M-22 203L-44 224M-8 205L-15 228M8 205L15 228M22 203L44 224M34 200L70 214"
          stroke={a.light}
          strokeWidth={2.6}
          strokeLinecap="round"
          opacity={0.9}
        />
        <Glints
          at={[
            [-54, 208, 4.5],
            [-30, 220, 4],
            [30, 218, 4],
            [56, 209, 4.5],
            [0, 222, 4],
          ]}
        />
        <Cut d="M-43 188Q0 199 43 188L45 200Q0 211 -45 200Z" ink={b} />
        <Bow x={0} y={200} size={0.85} ink={b} />
      </>
    ),
  },
  raincoat: {
    body: ({ a, b }) => (
      <>
        <Cut
          d="M-22 112C-28 122 -39 126 -43 143C-46 176 -54 212 -62 246Q-32 257 0 257Q32 257 62 246C54 212 46 176 43 143C39 126 28 122 22 112Q0 138 -22 112Z"
          ink={a}
        />
        <Cut d="M-60 238Q0 257 60 238L62 247Q32 258 0 258Q-32 258 -62 247Z" ink={b} light="none" />
        <Seam d="M8 138V253" ink={a} wide={2.4} opacity={0.8} />
        {[154, 178, 202].map((y) => (
          <Button key={y} x={-2} y={y} r={5.4} ink={b} />
        ))}
        <Both>
          <Cut d="M19 196Q32 200 46 195L49 217Q34 224 21 219Z" ink={a} />
          <Seam d="M19 197Q32 201 46 196L49 217Q34 224 21 219Z" ink={a} wide={1.5} />
          <Cut d="M17 193Q32 198 47 191L48 200Q32 207 18 202Z" ink={b} light="none" />
        </Both>
      </>
    ),
    sleeve: ({ a, b }, arm) => (
      <>
        <Cut d={long(arm, [17, 16])} ink={a} />
        <Cut d={cuff(arm, 16.4, 0.81, 0.92)} ink={b} />
      </>
    ),
    over: ({ a }) => (
      <>
        {/* The hood lies round the neck. */}
        <Cut
          d="M-45 114C-46 128 -26 148 0 150C26 148 46 128 45 114C38 104 28 104 22 107Q0 134 -22 107C-28 104 -38 104 -45 114Z"
          ink={a}
        />
        <Seam d="M-36 115Q-28 138 0 142Q28 138 36 115" ink={a} />
      </>
    ),
  },
  doctor: {
    body: ({ a, b }) => (
      <>
        <Both>
          <Cut d="M19 110C26 122 38 126 42 143C45 176 50 212 55 246Q36 253 14 254C12 220 9 180 7 148Z" ink={a} />
          <Seam d="M15 250C13 220 10 190 8 160" ink={a} wide={1.6} />
          <Cut d="M19 109L31 117L33 132L26 136L30 142L8 172L6 148Z" ink={a} light="foot" />
          <Seam d="M31 117L33 132L26 136L30 142L8 172" ink={a} wide={1.7} opacity={0.9} />
        </Both>
        <Seam d="M20 202h23l1 20q-12 5 -23 2z" ink={a} wide={1.8} opacity={0.9} />
        <Seam d="M-20 202h-23l-1 20q12 5 23 2z" ink={a} wide={1.8} opacity={0.9} />
        <Cut d={heartPath(31, 176, 8)} ink={b} light="ball" />
      </>
    ),
    sleeve: ({ a }, arm) => (
      <>
        <Cut d={long(arm, [16, 14.5])} ink={a} />
        <path d={cuff(arm, 14.8, 0.8, 0.91)} fill="none" stroke={a.deep} strokeWidth={1.5} opacity={0.8} />
      </>
    ),
    over: () => (
      <g fill="none" strokeLinecap="round">
        <path
          d="M-25 114C-28 140 -16 158 -2 168M25 114C26 130 18 148 -2 168M-2 168V186"
          stroke="#3d5a8a"
          strokeWidth={4.4}
        />
        <circle cx={-2} cy={193} r={9} fill="#dfe6f2" stroke="#8c9ab8" strokeWidth={2.4} />
        <circle cx={-2} cy={193} r={4} fill="#a9b6cf" />
      </g>
    ),
  },
  ring: {
    behind: ({ a }) => (
      <Cut
        d="M-80 198C-80 178 -44 170 0 170C44 170 80 178 80 198C80 216 44 224 0 224C-44 224 -80 216 -80 198Z"
        ink={a}
        light="none"
      />
    ),
    body: ({ a, b }) => {
      const front =
        'M-80 197C-80 236 -44 248 0 248C44 248 80 236 80 197C78 184 62 179 46 184C47 200 26 209 0 209C-26 209 -47 200 -46 184C-62 179 -78 184 -80 197Z'
      return (
        <>
          <Cut d={front} ink={a} light="foot" />
          <Cut d="M-77 214C-72 228 -62 236 -50 241L-32 207C-38 204 -43 199 -45 193Z" ink={b} light="none" />
          <Cut d="M77 214C72 228 62 236 50 241L32 207C38 204 43 199 45 193Z" ink={b} light="none" />
          <path
            d="M-70 196Q-66 188 -56 187M62 189q6 1 8 7"
            stroke="#fff"
            strokeWidth={5}
            strokeLinecap="round"
            fill="none"
            opacity={0.75}
          />
          {/* A duck looks out at the front. */}
          <circle cx={0} cy={222} r={21} fill="#ffd94f" />
          <path d="M-6 202C-8 194 0 190 4 194C10 192 10 200 5 203Z" fill="#ffd94f" />
          <path d="M-20 228a21 21 0 0 0 40 0q-20 14 -40 0z" fill="#f0b62c" opacity={0.6} />
          <ellipse cx={0} cy={228} rx={10} ry={6} fill="#ff9440" />
          <path d="M-9 228q9 5 18 0" stroke="#d96a1a" strokeWidth={1.7} strokeLinecap="round" fill="none" />
          <circle cx={-9} cy={217} r={3.2} fill="#33283f" />
          <circle cx={9} cy={217} r={3.2} fill="#33283f" />
          <circle cx={-8} cy={215.8} r={1.1} fill="#fff" />
          <circle cx={10} cy={215.8} r={1.1} fill="#fff" />
        </>
      )
    },
  },
}

type LayerProps = { id: ThingId; inks: Inks }
/** One layer of something, where it has one. */
export const ClothesLayer = ({ id, layer, inks }: LayerProps & { layer: Exclude<keyof Layers, 'sleeve'> }) =>
  CLOTHES[id]?.[layer]?.(inks)
export const Sleeve = ({ id, arm, inks }: LayerProps & { arm: Arm }) => CLOTHES[id]?.sleeve?.(inks, arm)
