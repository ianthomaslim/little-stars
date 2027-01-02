/** What is drawn for 小猫钓鱼: the bank of a river, rods with nothing on them and with a fish, and a dragonfly. */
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
  rodfish: rod(<g transform="translate(96 26) scale(.72)">{fish('#ff9a4a', '#e0662a')}</g>, 28),
  rodbig: rod(<g transform="translate(94 18) scale(1.15)">{fish('#5fa8f0', '#2f6cd6')}</g>, 20),
  /** The bucket of the app is empty: this one has two in it. */
  bucketfish: (
    <>
      <g transform="translate(36 2) rotate(-14) scale(.8)">{fish('#ff9a4a', '#e0662a')}</g>
      <path d="M8 36H92L82 98H18z" fill="#7fc4e8" />
      <path d="M8 36H92L90 48H10z" fill="#4b93bd" />
      <path d="M12 38Q50 4 88 38" stroke="#8d96a8" strokeWidth={4} fill="none" />
    </>
  ),
  /** A dragonfly, flying to the left. */
  qingting: (
    <>
      <g fill="#d5f1fb" stroke="#7fbcd6" strokeWidth={2} opacity={0.92}>
        <ellipse cx={46} cy={20} rx={9} ry={22} transform="rotate(-18 46 20)" />
        <ellipse cx={64} cy={22} rx={9} ry={22} transform="rotate(16 64 22)" />
        <ellipse cx={46} cy={60} rx={8} ry={19} transform="rotate(20 46 60)" />
        <ellipse cx={64} cy={58} rx={8} ry={19} transform="rotate(-16 64 58)" />
      </g>
      <path d="M40 40H114" stroke="#e8483f" strokeWidth={9} strokeLinecap="round" />
      <path d="M74 36v8M86 36v8M98 36v8" stroke="#a92a25" strokeWidth={3} />
      <ellipse cx={44} cy={40} rx={16} ry={9} fill="#e8483f" />
      <circle cx={24} cy={40} r={11} fill="#c93a32" />
      <circle cx={18} cy={34} r={7} fill="#3f9a63" />
      <circle cx={18} cy={46} r={7} fill="#3f9a63" />
      <circle cx={16} cy={32} r={2.2} fill="#fff" />
      <circle cx={16} cy={44} r={2.2} fill="#fff" />
    </>
  ),
} satisfies Record<string, ReactNode>
