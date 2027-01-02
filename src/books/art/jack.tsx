/** What is drawn for Jack and the Beanstalk: beans and what comes of them, the land on the clouds, and the giant. */
import type { ReactNode } from 'react'

const STALK = '#4ea64f'
const DEEP = '#37803f'
const leaf = (x: number, y: number, turn: number, size = 1) => (
  <g key={`${x}-${y}`} transform={`translate(${x} ${y}) rotate(${turn}) scale(${size})`}>
    <path d="M0 0Q12 -26 46 -22 44 6 0 0z" fill="#6cc465" />
    <path d="M2 -1Q20 -14 38 -18" stroke={DEEP} strokeWidth={2.5} fill="none" strokeLinecap="round" />
  </g>
)
const pod = (x: number, y: number, turn: number) => (
  <g key={`pod-${x}-${y}`} transform={`translate(${x} ${y}) rotate(${turn})`}>
    <path d="M0 0Q16 -9 34 0 16 9 0 0z" fill="#8fd877" stroke={DEEP} strokeWidth={2} />
    <path d="M9 0h.1M17 0h.1M25 0h.1" stroke="#5cab55" strokeWidth={5} strokeLinecap="round" />
  </g>
)
/** Two stems wound around each other, from the bottom of a box 150 by 300 up to the top. */
const stalk = (
  <>
    <path
      d="M62 300Q104 262 72 220T80 140 66 60 82 -10"
      stroke={DEEP}
      strokeWidth={17}
      fill="none"
      strokeLinecap="round"
    />
    <path
      d="M96 300Q50 258 82 220T68 140 86 60 68 -10"
      stroke={STALK}
      strokeWidth={17}
      fill="none"
      strokeLinecap="round"
    />
    <path
      d="M92 290Q58 256 84 222M72 142Q66 120 84 78"
      stroke="#7fd075"
      strokeWidth={4}
      fill="none"
      strokeLinecap="round"
    />
    {leaf(86, 262, -8, 1.3)}
    {leaf(66, 232, 196, 1.3)}
    {leaf(90, 186, -20, 1.15)}
    {leaf(64, 156, 170, 1.15)}
    {leaf(86, 106, -4, 1.1)}
    {leaf(64, 74, 200, 1.1)}
    {leaf(88, 32, -22, 1)}
    {leaf(66, 10, 180, 1)}
    {pod(90, 222, 24)}
    {pod(62, 118, 150)}
    {pod(86, 62, 16)}
  </>
)
const bean = (x: number, y: number, turn: number, colour: string, shine: string) => (
  <g key={x} transform={`translate(${x} ${y}) rotate(${turn})`}>
    <path d="M-13 2Q-14 -9 -3 -9 2 -9 5 -6 8 -9 11 -7 15 -3 11 4 5 11 -4 10 -12 9 -13 2z" fill={colour} />
    <path d="M-8 -3Q-5 -6 0 -5" stroke={shine} strokeWidth={3} strokeLinecap="round" fill="none" />
  </g>
)

const SKIN = '#ffc98c'
const BLUSH = '#ff9d7a'
const HAIR = '#b5562c'
const DARK_HAIR = '#96421f'
/** His head, with the middle of his nose at 0, 0. */
const head = (eyes: ReactNode, mouth: ReactNode) => (
  <>
    <circle cx={-62} cy={0} r={17} fill="#f3b272" />
    <circle cx={62} cy={0} r={17} fill="#f3b272" />
    <path d="M-60 -6Q-64 -74 0 -76 64 -74 60 -6 60 50 0 54 -60 50 -60 -6z" fill={SKIN} />
    <path
      d="M-62 -14Q-78 -74 -34 -82 -24 -98 4 -88 34 -100 48 -76 78 -62 62 -14 56 -42 34 -48 8 -40 -14 -50 -46 -46 -62 -14z"
      fill={HAIR}
    />
    <path
      d="M-62 4Q-50 16 -34 14 -14 10 0 18 14 10 34 14 50 16 62 4 74 54 44 72 26 94 0 84 -26 94 -44 72 -74 54 -62 4z"
      fill={HAIR}
    />
    <path
      d="M-36 66Q-20 76 -4 66M14 74Q30 74 38 58"
      stroke={DARK_HAIR}
      strokeWidth={4}
      strokeLinecap="round"
      fill="none"
    />
    <circle cx={-38} cy={0} r={9} fill={BLUSH} opacity={0.6} />
    <circle cx={38} cy={0} r={9} fill={BLUSH} opacity={0.6} />
    {mouth}
    <ellipse cx={0} cy={2} rx={17} ry={14} fill="#f5a868" />
    {eyes}
  </>
)
const open = (r: number) => (
  <>
    <circle cx={-24} cy={-20} r={r + 5} fill="#fff" />
    <circle cx={24} cy={-20} r={r + 5} fill="#fff" />
    <circle cx={-22} cy={-18} r={r} fill="#3a2a3c" />
    <circle cx={22} cy={-18} r={r} fill="#3a2a3c" />
  </>
)
const brows = (d: string) => <path d={d} stroke={DARK_HAIR} strokeWidth={9} strokeLinecap="round" fill="none" />
const mouth = (d: string, tongue = false) => (
  <>
    <path d={d} fill="#7a2733" />
    {tongue && <path d="M-12 42Q0 32 12 42 6 48 0 48T-12 42z" fill="#ff8a94" />}
  </>
)
/** Sitting at the table, 240 wide and 230 high, with the edge of it at the bottom. */
const sitting = (face: ReactNode, arms: ReactNode) => (
  <>
    <path d="M30 236Q22 150 84 138H156Q218 150 210 236z" fill="#7a9a5a" />
    <path d="M94 138L120 172 146 138z" fill="#f6ead0" />
    <path d="M120 172V236" stroke="#5d7a42" strokeWidth={5} />
    <path d="M120 190h.1M120 214h.1" stroke="#ffd34f" strokeWidth={11} strokeLinecap="round" />
    <g transform="translate(120 98)">{face}</g>
    {arms}
  </>
)
const fist = (x: number, y: number) => (
  <g key={x}>
    <ellipse cx={x} cy={y} rx={24} ry={18} fill={SKIN} />
    <path
      d={`M${x - 10} ${y - 12}v12M${x} ${y - 14}v13M${x + 10} ${y - 12}v12`}
      stroke="#eeaa68"
      strokeWidth={3}
      strokeLinecap="round"
    />
  </g>
)
const SLEEVE = '#8fb06b'

/** A cloud one can stand on, all along the bottom. */
const ground = (
  <>
    <path
      d="M-10 214q16 -34 54 -22 18 -30 58 -14 26 -26 62 0 32 -22 62 4 34 -24 66 2 38 -20 58 10 32 -10 60 22V310H-10z"
      fill="#fff"
    />
    <path
      d="M-10 244q22 -26 56 -10 24 -22 60 -2 30 -20 66 4 34 -18 64 2 36 -20 66 4 40 -16 58 8 24 -8 50 14V310H-10z"
      fill="#e6effc"
    />
  </>
)
export const CLOUD_LAND = (
  <>
    <circle cx={60} cy={54} r={40} fill="#ffe27a" opacity={0.35} />
    <circle cx={60} cy={54} r={26} fill="#ffd34f" />
    <g fill="#fff" opacity={0.75}>
      <path d="M118 90a13 13 0 0 1 4 -25 20 20 0 0 1 36 -4 16 16 0 0 1 20 15 8 8 0 0 1 -4 14z" />
      <path d="M322 62a11 11 0 0 1 3 -21 17 17 0 0 1 31 -3 13 13 0 0 1 17 12 7 7 0 0 1 -3 12z" />
    </g>
    {ground}
  </>
)
/** Inside: a wall of big stones, a window as high as a tree, and the top of his table. */
export const GIANT_HALL = (
  <>
    <path d="M0 0H400V240H0z" fill="#a9a3c4" />
    <path
      d="M0 46H400M0 92H400M0 138H400M0 184H400M70 0V46M190 0V46M310 0V46M20 46V92M130 46V92M250 46V92M370 46V92M70 92V138M190 92V138M310 92V138M20 138V184M130 138V184M250 138V184M370 138V184"
      stroke="#938cb2"
      strokeWidth={4}
    />
    <path d="M26 168V76Q26 30 68 30T110 76V168z" fill="#7a7299" />
    <path d="M34 168V78Q34 40 68 40T102 78V168z" fill="#a5dcfb" />
    <path d="M34 150q10 -16 24 -8 12 -14 26 0 10 -6 18 4V168H34z" fill="#fff" />
    <path d="M68 40V168M34 104H102" stroke="#7a7299" strokeWidth={6} />
    <path d="M330 28q22 16 44 0v92q-22 -18 -44 0z" fill="#c9505a" />
    <path d="M352 52l5 11 12 1 -9 8 3 12 -11 -6 -11 6 3 -12 -9 -8 12 -1z" fill="#ffd34f" />
    <path d="M0 232H400V300H0z" fill="#b67c4a" />
    <path d="M0 232H400V244H0z" fill="#cf9560" />
    <path d="M0 266Q120 258 220 268T400 262M0 288Q160 280 400 290" stroke="#9c6538" strokeWidth={3} fill="none" />
  </>
)

export const JACK_ART = {
  beans: [
    bean(16, 34, -20, '#e8615a', '#ffa39b'),
    bean(42, 38, 14, '#5b9be8', '#a8cdfb'),
    bean(68, 34, -8, '#f3bd3c', '#ffe08c'),
    bean(30, 16, 30, '#58b868', '#a2e3a5'),
    bean(56, 15, -24, '#a877d8', '#d4b4f3'),
  ],
  beanstalk: stalk,
  /** Only half as high yet, with a curl at the top that is still on its way. */
  beansprout: (
    <>
      <path d="M62 204Q104 166 72 126T84 46" stroke={DEEP} strokeWidth={15} fill="none" strokeLinecap="round" />
      <path
        d="M96 204Q50 162 82 126T76 50Q78 14 104 16 124 20 118 38 110 48 102 38"
        stroke={STALK}
        strokeWidth={13}
        fill="none"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {leaf(88, 170, -8, 1.3)}
      {leaf(64, 142, 196, 1.3)}
      {leaf(88, 98, -20, 1.1)}
      {leaf(68, 70, 190, 1)}
      <ellipse cx={80} cy={206} rx={58} ry={12} fill="#5b4a3a" />
    </>
  ),
  stalkdown: (
    <>
      <g transform="translate(0 92) rotate(-90) scale(0.62 1.3)">
        <g transform="translate(-6 20)">{stalk}</g>
      </g>
    </>
  ),
  axe: (
    <>
      <path d="M34 116L62 22" stroke="#b67c4a" strokeWidth={10} strokeLinecap="round" />
      <path d="M48 20L70 26Q86 8 96 32 92 54 66 50L42 44z" fill="#c3c9dc" />
      <path d="M86 15Q94 20 96 32 93 46 82 50 92 32 86 15z" fill="#eef1f8" />
    </>
  ),
  goldegg: (
    <>
      <ellipse cx={40} cy={54} rx={32} ry={42} fill="#f5b81f" />
      <ellipse cx={37} cy={50} rx={27} ry={36} fill="#ffd34f" />
      <path d="M22 44Q24 24 38 20" stroke="#fff3bd" strokeWidth={7} strokeLinecap="round" fill="none" />
    </>
  ),
  giantcup: (
    <>
      <path d="M86 42Q122 40 116 76 110 100 82 98" stroke="#4d8fc0" strokeWidth={11} fill="none" />
      <path d="M6 20H94L88 110Q86 122 72 122H28Q14 122 12 110z" fill="#6aa9d8" />
      <path d="M8 50H92L90 74H10z" fill="#fff" />
      <path
        d="M20 62l10 -9 10 9 10 -9 10 9 10 -9 10 9"
        stroke="#f0777a"
        strokeWidth={5}
        fill="none"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <ellipse cx={50} cy={20} rx={44} ry={11} fill="#4d8fc0" />
      <ellipse cx={50} cy={22} rx={37} ry={7.5} fill="#fdf6e8" />
    </>
  ),
  /** Sniffing, with his eyes wide open. */
  giant: sitting(
    head(
      <>
        {open(6)}
        {brows('M-40 -44L-14 -38M40 -44L14 -38')}
      </>,
      mouth('M-24 28Q0 20 24 28 22 52 0 54 -22 52 -24 28z', true),
    ),
    <>
      <path
        d="M44 172Q22 200 46 220M196 172Q218 200 194 220"
        stroke={SLEEVE}
        strokeWidth={32}
        strokeLinecap="round"
        fill="none"
      />
      {fist(64, 222)}
      {fist(178, 222)}
    </>,
  ),
  giantawake: sitting(
    head(
      <>
        {open(8)}
        {brows('M-42 -42Q-28 -56 -12 -46M42 -42Q28 -56 12 -46')}
      </>,
      mouth('M-20 26Q0 18 20 26 26 60 0 62 -26 60 -20 26z', true),
    ),
    <>
      <path
        d="M42 176Q-2 168 10 124M198 176Q242 168 230 124"
        stroke={SLEEVE}
        strokeWidth={30}
        strokeLinecap="round"
        fill="none"
      />
      {fist(14, 112)}
      {fist(226, 112)}
    </>,
  ),
  /** His cheek is on his arms, and his arms are on the table. */
  giantasleep: (
    <>
      <path d="M30 164Q26 66 110 52 214 60 230 164z" fill="#7a9a5a" />
      <g transform="translate(112 92) rotate(-16)">
        {head(
          <>
            <path
              d="M-34 -18Q-24 -10 -13 -18M13 -18Q24 -10 34 -18"
              stroke="#3a2a3c"
              strokeWidth={5}
              strokeLinecap="round"
              fill="none"
            />
            {brows('M-38 -40Q-26 -46 -14 -41M38 -40Q26 -46 14 -41')}
          </>,
          mouth('M-10 30Q0 24 10 30 10 42 0 43 -10 42 -10 30z'),
        )}
      </g>
      <path d="M30 148Q120 168 214 146" stroke={SLEEVE} strokeWidth={34} strokeLinecap="round" fill="none" />
      {fist(40, 150)}
    </>
  ),
  /** Looking down over the edge of a cloud. */
  giantcloud: (
    <>
      <g transform="translate(120 84)">
        {head(
          <>
            {open(7)}
            {brows('M-42 -36Q-28 -48 -12 -48M42 -36Q28 -48 12 -48')}
          </>,
          mouth('M-16 30Q0 22 16 30 20 54 0 56 -20 54 -16 30z'),
        )}
      </g>
      {fist(44, 158)}
      {fist(196, 158)}
      <path
        d="M16 210a24 24 0 0 1 8 -46 34 34 0 0 1 58 -6 40 40 0 0 1 72 0 32 32 0 0 1 54 8 23 23 0 0 1 10 44z"
        fill="#fff"
      />
      <path d="M30 210a20 20 0 0 1 24 -22 30 30 0 0 1 50 -2 34 34 0 0 1 58 4 24 24 0 0 1 42 20z" fill="#e6effc" />
    </>
  ),
}
