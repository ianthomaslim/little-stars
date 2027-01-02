/** What is drawn for 小猫钓到什么？: the bank of a river, rods with nothing on them and with all that comes up, and a small fish. */
import type { ReactNode } from 'react'

const fish = (colour: string, deep: string) => (
  <>
    <path d="M0 0Q16 10 14 28 10 46 0 54 -10 46 -14 28 -16 10 0 0z" fill={colour} />
    <path d="M0 50Q14 58 16 70 4 66 0 62 -4 66 -16 70 -14 58 0 50z" fill={deep} />
    <path d="M12 22q12 4 10 16 -8 -2 -10 -6z" fill={deep} />
    <path d="M-7 24q7 5 14 0M-7 34q7 5 14 0" stroke={deep} strokeWidth={2.5} strokeLinecap="round" fill="none" />
    <circle cx={-4} cy={11} r={4} fill="#fff" />
    <circle cx={-4} cy={11} r={2} fill="#1c1b3a" />
  </>
)

/** A rubber boot, its opening at the top in the middle. */
const wellie = (
  <>
    <path d="M-15 2V44Q-15 62 2 62H32Q40 62 40 54 40 40 22 38 15 36 15 28V2z" fill="#ffc93c" />
    <path d="M-15 54V58Q-15 66 -6 66H34Q41 66 40 56 20 60 2 58 -12 56 -15 54z" fill="#e09a1e" />
    <rect x={-18} y={-4} width={36} height={12} rx={5} fill="#e8483f" />
    <path d="M-8 16V40" stroke="#ffe38f" strokeWidth={5} strokeLinecap="round" />
  </>
)

/** A straw hat with a red ribbon, its top in the middle. */
const straw = (
  <>
    <ellipse cx={0} cy={38} rx={42} ry={10} fill="#d9a441" />
    <ellipse cx={0} cy={35} rx={42} ry={10} fill="#f3c766" />
    <path d="M-24 34Q-26 4 0 2 26 4 24 34 0 42 -24 34z" fill="#f7d584" />
    <path d="M-25 26Q0 36 25 26V34Q0 43 -25 34z" fill="#e8483f" />
    <path d="M-14 12Q-8 6 2 7" stroke="#fdeebb" strokeWidth={4} strokeLinecap="round" fill="none" />
  </>
)

/** From the paws at the left up to the tip, and the line down from there. */
const rod = (end: ReactNode, down = 92) => (
  <>
    <path d="M4 84Q52 52 96 6" stroke="#a9713a" strokeWidth={5} strokeLinecap="round" fill="none" />
    <path d="M4 84L22 72" stroke="#6d4526" strokeWidth={8} strokeLinecap="round" />
    <path d={`M96 6V${down}`} stroke="#fff" strokeWidth={1.8} />
    {end}
  </>
)

/** Hills on the other side, the water, and the bank on which one sits, higher on the left. */
export const FISHING = (
  <>
    <path d="M0 110Q70 70 150 104T300 92T400 100V160H0z" fill="#9ed7a0" />
    <path
      d="M0 138q20 -18 44 -6 22 -18 50 0 26 -16 52 0 28 -16 54 0 26 -16 52 2 26 -16 50 0 26 -14 50 2 26 -12 48 2V170H0z"
      fill="#6dbb6a"
    />
    <path d="M0 152H400V300H0z" fill="#53b9e2" />
    <path d="M0 152H400V160H0z" fill="#86d3f0" />
    <g stroke="#a6e2f7" strokeWidth={3} strokeLinecap="round">
      <path d="M190 178h30M282 172h42M350 196h28M236 206h34M316 226h38M252 240h22" />
    </g>
    <g stroke="#3f9a4c" strokeWidth={4} strokeLinecap="round">
      <path d="M372 262V212M382 262V222M392 262V206" />
    </g>
    <path d="M372 212v-16M392 206v-16" stroke="#8a5a36" strokeWidth={7} strokeLinecap="round" />
    <path d="M0 196Q60 190 112 212 150 226 176 240 214 262 262 260T400 256V300H0z" fill="#d9b06f" />
    <path
      d="M0 196Q60 190 112 212 150 226 176 240 214 262 262 260T400 256V264Q300 270 246 268 200 266 166 246 130 226 100 218 50 200 0 206z"
      fill="#f0d196"
    />
    <path d="M0 226Q70 226 130 250T260 282T400 280V300H0z" fill="#8bcb5c" />
    <g fill="#fff">
      <circle cx={30} cy={250} r={4} />
      <circle cx={92} cy={274} r={4} />
      <circle cx={330} cy={290} r={4} />
    </g>
    <g fill="#ffd23f">
      <circle cx={60} cy={264} r={4} />
      <circle cx={220} cy={288} r={4} />
    </g>
  </>
)

export const DIAOYU_ART = {
  rod: rod(
    <>
      <circle cx={96} cy={90} r={5.5} fill="#fff" />
      <path d="M90.500 90a5.500 5.500 0 0 1 11 0z" fill="#e8483f" />
    </>,
  ),
  rodboot: rod(<g transform="translate(94 22) rotate(6) scale(.78)">{wellie}</g>, 22),
  rodhat: rod(<g transform="translate(96 30) scale(.8)">{straw}</g>, 32),
  wellie: <g transform="translate(18 5)">{wellie}</g>,
  /** The boot at home again, with a flower in it. */
  bootflower: (
    <>
      <g stroke="#3f9a4c" strokeWidth={5} strokeLinecap="round" fill="none">
        <path d="M30 60Q28 40 30 26M34 60Q42 46 52 42" />
      </g>
      <path d="M31 48q-16 -2 -20 -14 16 0 20 14z" fill="#5cb85a" />
      {[0, 72, 144, 216, 288].map((turn) => (
        <ellipse key={turn} cx={30} cy={11} rx={7} ry={10} fill="#ff7fa8" transform={`rotate(${turn} 30 22)`} />
      ))}
      <circle cx={30} cy={22} r={6.5} fill="#ffd23f" />
      {[0, 72, 144, 216, 288].map((turn) => (
        <ellipse key={turn} cx={56} cy={32} rx={5} ry={7} fill="#8f7be8" transform={`rotate(${turn} 56 40)`} />
      ))}
      <circle cx={56} cy={40} r={4.5} fill="#ffd23f" />
      <g transform="translate(30 62)">{wellie}</g>
    </>
  ),
  /** The small fish by itself, looking to the left. */
  smallfish: (
    <>
      <g transform="translate(4 24) rotate(-90)">{fish('#ff9a4a', '#e0662a')}</g>
      <path d="M12 30q4 4 9 2" stroke="#1c1b3a" strokeWidth={2.2} strokeLinecap="round" fill="none" />
    </>
  ),
} satisfies Record<string, ReactNode>
