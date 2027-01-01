/**
 * The things of the lab. Most are drawn here, in the manner of the picture
 * library and on a square of 64 by 64: the library has no nail, no cork and
 * no wooden block, and its duck is a wild one.
 */
import type { ReactNode } from 'react'
import { emojiUrl } from '../data/emoji'
import { about, type ThingId } from '../data/lab'
import type { Coat } from '../games/lab'

/** Paint for a ball, a boat or a car: the colour itself, its dark side and its light side. */
export const COATS: Record<Coat, [main: string, dark: string, light: string]> = {
  red: ['#ea4a4f', '#b92f3c', '#ff8a86'],
  yellow: ['#ffc93c', '#dd9a12', '#ffe48f'],
  blue: ['#3f8fe8', '#2566b8', '#8cc4ff'],
  green: ['#44b35b', '#2b8442', '#93dc97'],
}
type Tones = (typeof COATS)[Coat]
const WOOD: Tones = ['#dca66a', '#b57c42', '#f0c998']
const IRON: Tones = ['#8d97a8', '#667083', '#bcc6d4']

/** Those that melt: what runs away, what is left standing, and the colour of the puddle. */
export type Melter = { goes: ReactNode; stays?: ReactNode; puddle: string }
export type MeltId = 'icecube' | 'icecream' | 'icelolly' | 'snowman' | 'snowball' | 'chocolate' | 'butter'

export const MELTERS: Record<MeltId, Melter> = {
  icecube: { goes: <image href={emojiUrl('ice')} width={64} height={64} />, puddle: '#8fd0f5' },
  icecream: {
    goes: (
      <>
        <circle cx={23} cy={26} r={13} fill="#ff9fb8" />
        <circle cx={41} cy={26} r={13} fill="#fff0c9" />
        <circle cx={32} cy={15} r={12.5} fill="#a9713f" />
        <path d="M10 27q2 9 8 8q3 5 8 2q3 4 7 0q5 4 9 0q6 1 8 -3q4 -2 4 -7z" fill="#ff9fb8" />
        <path d="M31 27h23q-1 6 -5 7q-3 4 -7 3q-5 3 -8 -1q-3 -3 -3 -9z" fill="#fff0c9" />
        <path d="M23 9q5 -5 11 -4" fill="none" stroke="#cf9a68" strokeWidth={3} strokeLinecap="round" />
      </>
    ),
    stays: (
      <>
        <path d="M15 34h34L36 60q-4 4 -8 0z" fill="#e2a04f" />
        <path d="M21 34l18 20M30 34l13 14M42 34L25 53M33 34L20 47" stroke="#c27f31" strokeWidth={2} />
        <path d="M13 31.5h38q2 0 2 2.2T51 36H13q-2 0 -2 -2.3t2 -2.2z" fill="#f0b768" />
      </>
    ),
    puddle: '#ffc3cf',
  },
  icelolly: {
    goes: (
      <>
        <path d="M17 24q0 -19 15 -19t15 19v18q0 4 -4 4H21q-4 0 -4 -4z" fill="#ff6f7d" />
        <path d="M17 26h30v9H17z" fill="#ffb24d" />
        <path d="M17 35h30v7q0 4 -4 4H21q-4 0 -4 -4z" fill="#ffe06b" />
        <path d="M24 16v24" stroke="#fff" strokeWidth={4} strokeLinecap="round" opacity={0.55} />
      </>
    ),
    stays: <path d="M28 40h8v18q0 4 -4 4t-4 -4z" fill="#dcb07c" />,
    puddle: '#ff97a0',
  },
  snowman: {
    goes: (
      <>
        <circle cx={32} cy={44} r={17.5} fill="#fff" stroke="#c9dcf0" strokeWidth={1.4} />
        <circle cx={32} cy={21} r={12.5} fill="#fff" stroke="#c9dcf0" strokeWidth={1.4} />
        <path d="M17 53a17.5 17.5 0 0 0 32 -4a22 22 0 0 1 -32 4z" fill="#cfe0f2" />
        <path d="M22 29a12.5 12.5 0 0 0 21 -2a17 17 0 0 1 -21 2z" fill="#cfe0f2" />
        <circle cx={28} cy={19} r={1.9} fill="#2b2a4c" />
        <circle cx={37} cy={19} r={1.9} fill="#2b2a4c" />
        <path d="M27 25.5q5 4 10 0" fill="none" stroke="#2b2a4c" strokeWidth={1.8} strokeLinecap="round" />
        <circle cx={32} cy={43} r={2} fill="#2b2a4c" />
        <circle cx={32} cy={51} r={2} fill="#2b2a4c" />
      </>
    ),
    stays: (
      <>
        <path
          d="M21 10.5h22M25 10V2.5q0 -1.5 1.5 -1.5h11q1.5 0 1.5 1.5V10"
          fill="#3c3a63"
          stroke="#3c3a63"
          strokeWidth={2.6}
          strokeLinecap="round"
        />
        <path d="M25 7.4h14v2.8H25z" fill="#ea4a4f" />
        <path d="M32 21.5l10 1.7q1.5 .5 0 1.1l-10 .9z" fill="#ff8a2b" />
        <path d="M20.5 29.5q11.5 6 23 0l1 4.5q-12.5 6 -25 0z" fill="#ea4a4f" />
        <path d="M38 34l6 -1.5 2.5 11 -6 1z" fill="#c93743" />
      </>
    ),
    puddle: '#b9def6',
  },
  snowball: {
    goes: (
      <>
        <circle cx={32} cy={34} r={24} fill="#fff" stroke="#c9dcf0" strokeWidth={1.6} />
        <path d="M10 43.5a24 24 0 0 0 45.5 -5.5a30 30 0 0 1 -45.5 5.5z" fill="#c9dcf0" />
        <path
          d="M22 22q3 -5 9 -6M44 30q1.5 3 .5 6M27 40q4 2 7 1"
          fill="none"
          stroke="#dbe8f6"
          strokeWidth={3}
          strokeLinecap="round"
        />
      </>
    ),
    puddle: '#b9def6',
  },
  chocolate: {
    goes: (
      <>
        <rect x={9} y={17} width={46} height={40} rx={5} fill="#6b4030" />
        <path d="M9 49h46v3q0 5 -5 5H14q-5 0 -5 -5z" fill="#54301f" />
        {[0, 1, 2].flatMap((x) =>
          [0, 1].map((y) => (
            <g key={`${x}${y}`} transform={`translate(${12.5 + x * 13.3} ${20.5 + y * 14.5})`}>
              <rect width={12} height={12.5} rx={2} fill="#855340" />
              <path d="M0 2q0 -2 2 -2h8q2 0 2 2l-2.5 1H2.5z" fill="#a56c55" />
            </g>
          )),
        )}
      </>
    ),
    puddle: '#7a4a36',
  },
  butter: {
    goes: (
      <>
        <path d="M12 26l9 -8h33l-9 8z" fill="#fff0a8" />
        <path d="M45 26l9 -8v22l-9 9z" fill="#e8b93a" />
        <path d="M12 26h33v23H12z" fill="#ffd95e" />
        <path d="M12 26h9v23h-9z" fill="#ffe88f" />
      </>
    ),
    stays: (
      <path
        d="M4 47h56q-2 9 -11 9H15Q6 56 4 47z"
        fill="#7fb8e6"
        stroke="#5d9bd0"
        strokeWidth={2}
        strokeLinejoin="round"
      />
    ),
    puddle: '#ffdf7a',
  },
}

/** Water, and the same as ice. */
export type WaterId = 'glass' | 'bucket' | 'puddle'

const ICE_LIGHT = '#dff3ff'
const frozen = (
  <g fill="none" stroke="#fff" strokeWidth={2.2} strokeLinecap="round">
    <path d="M0 -8V8M-7 -4L7 4M-7 4L7 -4" />
    <path d="M-2.5 -7L0 -4.5 2.5 -7M-2.5 7L0 4.5 2.5 7" strokeWidth={1.6} />
  </g>
)

export function waterArt(id: WaterId, ice: boolean): ReactNode {
  const water = ice ? '#a9d9f7' : '#5bb8ee'
  const top = ice ? ICE_LIGHT : '#9bdcff'
  if (id === 'puddle')
    return (
      <>
        <path d="M6 47q-2 -8 9 -9q4 -7 15 -5q9 -5 17 1q13 0 12 9q2 9 -11 9q-9 6 -19 2q-20 3 -23 -7z" fill={water} />
        <path
          d="M14 45q0 -4 8 -4q5 -4 12 -2q8 -3 12 2"
          fill="none"
          stroke={top}
          strokeWidth={3.4}
          strokeLinecap="round"
        />
        {ice && <g transform="translate(38 47) scale(.8 .5)">{frozen}</g>}
      </>
    )
  if (id === 'bucket')
    return (
      <>
        <path d="M11 24Q12 3 32 3t21 21" fill="none" stroke="#8d97a8" strokeWidth={3} />
        <path d="M9 23h46l-6 35q-1 4 -5 4H20q-4 0 -5 -4z" fill="#ef6a5b" />
        <path d="M41 23h14l-6 35q-1 4 -5 4h-6z" fill="#cf4b43" />
        <ellipse cx={32} cy={23} rx={24} ry={7} fill="#ffa08f" />
        <ellipse cx={32} cy={ice ? 22 : 24} rx={20.5} ry={ice ? 6 : 5} fill={water} />
        <path d="M16 23q6 -3.5 14 -3.5" fill="none" stroke={top} strokeWidth={2.6} strokeLinecap="round" />
        {ice && <g transform="translate(36 22.5) scale(.8 .36)">{frozen}</g>}
      </>
    )
  return (
    <>
      <path d="M15 20h34l-3 36q-.5 5 -5 5H23q-4.5 0 -5 -5z" fill={water} />
      <ellipse cx={32} cy={20} rx={17} ry={ice ? 4.5 : 4} fill={top} />
      {ice && <g transform="translate(32 40) scale(1.15)">{frozen}</g>}
      <path d="M12 6h40l-4.5 51q-.5 5 -6 5h-19q-5.5 0 -6 -5z" fill="#fff" opacity={0.32} />
      <path
        d="M12 6h40l-4.5 51q-.5 5 -6 5h-19q-5.5 0 -6 -5z"
        fill="none"
        stroke="#a7c8dc"
        strokeWidth={2.4}
        strokeLinejoin="round"
      />
      <path d="M19 13l3 38" stroke="#fff" strokeWidth={3.4} strokeLinecap="round" opacity={0.8} />
    </>
  )
}

/** The lid of the tin can, which is what turns when it rolls. */
export const CAN_END = (
  <>
    <circle cx={22} cy={42} r={18} fill="#d5dde9" />
    <circle cx={22} cy={42} r={17} fill="none" stroke="#8d97a8" strokeWidth={2.4} />
    <circle cx={22} cy={42} r={11.5} fill="none" stroke="#a9b4c5" strokeWidth={2.2} />
    <path d="M22 42V33" stroke="#7c879a" strokeWidth={4} strokeLinecap="round" />
  </>
)

type Drawing = (coat: Tones | undefined) => ReactNode

export const DRAWN: Partial<Record<ThingId, Drawing>> = {
  rubberduck: () => (
    <>
      <path
        d="M8 41c-1 12 12 19 27 19 15 0 24 -9 25 -22 0 -5 -4 -6 -7 -3 -4 4 -9 5 -14 3 -4 -2 -6 -4 -7 -7L10 33q-2 4 -2 8z"
        fill="#ffcf33"
      />
      <path d="M8 43c1 11 13 17 27 17 14 0 23 -8 25 -19 -6 9 -15 12 -26 12 -12 0 -21 -3 -26 -10z" fill="#eda81a" />
      <circle cx={24} cy={20} r={15} fill="#ffcf33" />
      <path d="M12 29a15 15 0 0 0 25 -1a19 19 0 0 1 -25 1z" fill="#f2b524" />
      <path d="M11 20q-9 -1 -10 3q3 5 13 4q3 -4 -3 -7z" fill="#ff8a2b" />
      <path d="M2 23.5q6 1.5 11 .5" fill="none" stroke="#d9630f" strokeWidth={1.6} strokeLinecap="round" />
      <circle cx={19} cy={16} r={3} fill="#2b2a4c" />
      <circle cx={18} cy={15} r={1.1} fill="#fff" />
      <path d="M28 43q9 -6 19 0q-4 9 -13 9q-6 -1 -6 -9z" fill="#f2b524" />
      <path d="M27 10q5 2 6 8" fill="none" stroke="#ffe48f" strokeWidth={3} strokeLinecap="round" />
    </>
  ),
  toyboat: (coat) => {
    const [main, dark, light] = coat ?? WOOD
    return (
      <>
        <rect x={29.5} y={5} width={3.6} height={38} rx={1.5} fill="#9c6a3a" />
        <path d="M35.5 9q15 8 18 28h-18z" fill="#fff" />
        <path d="M35.5 27h16.3q1.5 5 1.7 10h-18z" fill={coat ? light : '#ff8a86'} />
        <path d="M27 13q-9 10 -12 24h12z" fill="#e8eef8" />
        <path d="M33 4l9 3 -9 3z" fill={coat ? dark : '#ea4a4f'} />
        <path d="M4 42h56l-7 14q-2 4 -6 4H17q-4 0 -6 -4z" fill={main} />
        <path d="M7.5 49h49L53 56q-2 4 -6 4H17q-4 0 -6 -4z" fill={dark} />
        <path d="M4 42h56l-1.5 3.2H5.5z" fill={light} />
        <circle cx={22} cy={48.5} r={2.2} fill={light} />
        <circle cx={32} cy={48.5} r={2.2} fill={light} />
        <circle cx={42} cy={48.5} r={2.2} fill={light} />
      </>
    )
  },
  ball: (coat) => {
    const [main, dark, light] = coat ?? COATS.blue
    return (
      <>
        <circle cx={32} cy={32} r={27} fill={main} />
        <path d="M6 25q26 14 52 0q1.5 7 0 14q-26 14 -52 0q-1.5 -7 0 -14z" fill={light} />
        <path d="M32 27.5l2.6 5.3 5.8 .8 -4.2 4.1 1 5.8 -5.2 -2.7 -5.2 2.7 1 -5.8 -4.2 -4.1 5.8 -.8z" fill="#fff" />
        <path d="M9 46a27 27 0 0 0 46 0a34 34 0 0 1 -46 0z" fill={dark} />
        <path d="M16 17q5 -6 12 -8" fill="none" stroke="#fff" strokeWidth={4} strokeLinecap="round" opacity={0.7} />
      </>
    )
  },
  cork: () => (
    <>
      <path d="M17 13h30l4 38q-19 9 -38 0z" fill="#d9a873" />
      <path d="M38 13h9l4 38q-6 3 -12 4z" fill="#bf8850" />
      <ellipse cx={32} cy={13} rx={15} ry={5} fill="#edc696" />
      <g fill="#a9743f">
        <ellipse cx={24} cy={25} rx={2.4} ry={1.5} />
        <ellipse cx={34} cy={32} rx={3} ry={1.6} />
        <ellipse cx={22} cy={40} rx={2.6} ry={1.5} />
        <ellipse cx={32} cy={47} rx={2} ry={1.3} />
        <ellipse cx={42} cy={23} rx={1.7} ry={1.2} />
        <ellipse cx={43} cy={42} rx={2.2} ry={1.4} />
      </g>
    </>
  ),
  feather: () => (
    <>
      <path d="M54 6C36 6 18 18 15 38q-1 8 2 11Q38 50 48 33q8 -13 6 -27z" fill="#a9d8f5" />
      <path d="M54 6q2 14 -6 27Q38 50 17 49q18 -14 37 -43z" fill="#7fbde6" />
      <path
        d="M24 26l7 1M31 17l7 2M19 35l6 .5M42 32l-6 -5M35 41l-5 -5"
        stroke="#fff"
        strokeWidth={2.2}
        strokeLinecap="round"
        opacity={0.8}
      />
      <path d="M53 7Q30 24 9 59" fill="none" stroke="#4f8fc0" strokeWidth={2.8} strokeLinecap="round" />
    </>
  ),
  block: (coat) => {
    const [main, dark, light] = coat ?? WOOD
    return (
      <>
        <path d="M7 19l12 -11h38L45 19z" fill={light} />
        <path d="M45 19L57 8v37L45 57z" fill={dark} />
        <rect x={7} y={19} width={38} height={38} rx={2} fill={main} />
        <rect x={11} y={23} width={30} height={30} rx={3} fill="none" stroke={light} strokeWidth={2.4} />
        <path
          d="M26 28l3 6.2 6.8 .9 -5 4.7 1.3 6.7 -6.1 -3.2 -6.1 3.2 1.3 -6.7 -5 -4.7 6.8 -.9z"
          fill={coat ? '#fff' : '#b57c42'}
        />
      </>
    )
  },
  stone: () => (
    <>
      <path d="M5 42q0 -14 12 -22q11 -9 24 -5q14 4 18 18q3 13 -8 19q-13 7 -32 4Q5 54 5 42z" fill="#a9aeb8" />
      <path d="M5 42q0 -14 12 -22q11 -9 24 -5q6 2 10 6q-12 -3 -22 3q-13 7 -14 21q0 6 3 10Q5 52 5 42z" fill="#c6cbd4" />
      <path d="M18 56q21 3 33 -4q11 -6 8 -19q-3 10 -12 15q-12 6 -29 8z" fill="#878d9a" />
      <g fill="#8b919d">
        <ellipse cx={33} cy={33} rx={2.6} ry={1.7} />
        <ellipse cx={25} cy={43} rx={2} ry={1.4} />
        <ellipse cx={42} cy={41} rx={2.2} ry={1.5} />
      </g>
    </>
  ),
  pebble: () => (
    <>
      <path d="M5 38q1 -16 25 -18q27 -1 29 17q0 15 -27 16Q4 53 5 38z" fill="#c2a48b" />
      <path d="M5 38q1 -16 25 -18q14 0 22 5q-20 -3 -31 3q-9 5 -8 16Q5 43 5 38z" fill="#dcc4ad" />
      <path d="M12 47q22 5 47 -10q0 15 -27 16q-15 0 -20 -6z" fill="#a08268" />
    </>
  ),
  brick: () => (
    <>
      <path d="M4 28l12 -11h44L48 28z" fill="#ec9a78" />
      <path d="M48 28l12 -11v18L48 48z" fill="#a8432f" />
      <rect x={4} y={28} width={44} height={20} rx={1.5} fill="#d2614a" />
      <g fill="#b9503b">
        <ellipse cx={21} cy={22.5} rx={4.4} ry={2.3} />
        <ellipse cx={33} cy={22.5} rx={4.4} ry={2.3} />
        <ellipse cx={45} cy={22.5} rx={4.4} ry={2.3} />
      </g>
      <path d="M10 34h8M26 41h10M36 33h5" stroke="#e88a6d" strokeWidth={2.4} strokeLinecap="round" />
    </>
  ),
  anchor: (coat) => {
    const [main, dark, light] = coat ?? ['#5d6c8c', '#414e6b', '#93a2c0']
    return (
      <>
        <circle cx={32} cy={10} r={6} fill="none" stroke={main} strokeWidth={4.6} />
        <path d="M32 16v42" stroke={main} strokeWidth={7} strokeLinecap="round" />
        <path d="M18 24h28" stroke={main} strokeWidth={6} strokeLinecap="round" />
        <path d="M9 38q3 21 23 21t23 -21" fill="none" stroke={main} strokeWidth={7} strokeLinecap="round" />
        <path
          d="M3 43l6 -13 9 11zM61 43l-6 -13 -9 11z"
          fill={main}
          stroke={main}
          strokeWidth={2}
          strokeLinejoin="round"
        />
        <path d="M33.8 18v40M42 57q10 -4 13 -17" fill="none" stroke={dark} strokeWidth={3} strokeLinecap="round" />
        <path d="M29.8 27v24" stroke={light} strokeWidth={2.2} strokeLinecap="round" />
      </>
    )
  },
  watermelon: () => (
    <>
      <circle cx={32} cy={33} r={28} fill="#4fae4c" />
      <g fill="none" stroke="#2c7d38" strokeWidth={5.4} strokeLinecap="round" strokeLinejoin="round">
        <path d="M32 6q-3 7 0 13t0 13 0 13 0 14" />
        <path d="M22 8q-7 8 -6 14t-3 11 3 11 6 13" />
        <path d="M42 8q7 8 6 14t3 11 -3 11 -6 13" />
      </g>
      <path d="M8 47a28 28 0 0 0 48 0a36 36 0 0 1 -48 0z" fill="#236b33" opacity={0.55} />
      <path d="M31 7q0 -4 5 -4.5" fill="none" stroke="#8a6a35" strokeWidth={3.4} strokeLinecap="round" />
      <path d="M11 24q3 -7 8 -10" fill="none" stroke="#b5e59a" strokeWidth={3.6} strokeLinecap="round" />
    </>
  ),
  pumpkin: () => (
    <>
      <path d="M31 15q-3 -9 6 -13l4 3q-6 4 -4 10z" fill="#5c9a3d" />
      <ellipse cx={14} cy={38} rx={12} ry={19} fill="#e8781d" />
      <ellipse cx={50} cy={38} rx={12} ry={19} fill="#d96a13" />
      <ellipse cx={22} cy={38} rx={12.5} ry={22} fill="#f58d2c" />
      <ellipse cx={42} cy={38} rx={12.5} ry={22} fill="#ea7e1f" />
      <ellipse cx={32} cy={38} rx={11} ry={23} fill="#ff9f3e" />
      <path d="M12 26q-3 6 -2 13" fill="none" stroke="#ffc07a" strokeWidth={3} strokeLinecap="round" />
      <path d="M29 22q-3 7 -2 15" fill="none" stroke="#ffc98d" strokeWidth={3} strokeLinecap="round" />
    </>
  ),
  log: () => (
    <>
      <path d="M10 20h42q9 0 9 13t-9 13H10z" fill="#a06b3f" />
      <path d="M10 37h50q-2 9 -8 9H10z" fill="#7f5130" />
      <path d="M22 25h15M42 30h12M26 41h16M20 33h9" stroke="#c18d5c" strokeWidth={2.4} strokeLinecap="round" />
      <path d="M40 20q2 -9 9 -10l3 4q-5 1 -5 6z" fill="#8c5c36" />
      <path d="M50 10q6 -4 9 0q-2 5 -8 4z" fill="#69b552" />
      <ellipse cx={11} cy={33} rx={8.5} ry={13} fill="#efcd9b" />
      <ellipse cx={11} cy={33} rx={5.4} ry={8.7} fill="none" stroke="#c9975e" strokeWidth={2} />
      <ellipse cx={11} cy={33} rx={2.2} ry={3.8} fill="none" stroke="#c9975e" strokeWidth={2} />
    </>
  ),
  beachball: () => (
    <>
      <circle cx={32} cy={32} r={28.5} fill="#fff" />
      <path d="M32 14Q18 8 14.5 9.8A28.5 28.5 0 0 0 5 23q12 -8 27 -9z" fill="#ff5a63" />
      <path d="M32 14q-6 18 -1 46.5a28.5 28.5 0 0 1 -19 -8Q10 30 32 14z" fill="#ffd23f" />
      <path d="M32 14q22 8 24.5 32.5a28.5 28.5 0 0 1 -14 12Q42 32 32 14z" fill="#3fa2ee" />
      <path d="M32 14q8 -8 16.5 -6.5A28.5 28.5 0 0 1 60 27Q48 14 32 14z" fill="#56bf62" />
      <circle cx={32} cy={14} r={4} fill="#fff" stroke="#d9dfe8" strokeWidth={1.4} />
      <path d="M9 45a28.5 28.5 0 0 0 46 3a36 36 0 0 1 -46 -3z" fill="#22335c" opacity={0.16} />
    </>
  ),
  nail: () => (
    <g transform="rotate(45 32 32)">
      <path d="M28.5 9h7v40L32 60l-3.5 -11z" fill={IRON[0]} />
      <path d="M32 9h3.5v40L32 60z" fill={IRON[1]} />
      <rect x={21} y={4} width={22} height={6.5} rx={3} fill={IRON[2]} />
    </g>
  ),
  saw: () => (
    <g transform="rotate(-45 32 32) translate(0 3)">
      <path
        d="M16 17L64 27v13l-3 4 -3 -4 -3 4 -3 -4 -3 4 -3 -4 -3 4 -3 -4 -3 4 -3 -4 -3 4 -3 -4 -3 4 -3 -4 -3 4 -3 -4z"
        fill={IRON[0]}
      />
      <path d="M18 20L62 29" stroke={IRON[2]} strokeWidth={2.6} strokeLinecap="round" />
      <path
        fillRule="evenodd"
        d="M22 14H9Q-5 15 -5 31t14 17h13q-3 -8 0 -17t0 -17zM12 22q4 9 0 18H9q-7 0 -7 -9t7 -9z"
        fill="#b9783f"
      />
      <path d="M8 17Q-1 19 -2 29" fill="none" stroke="#e0a566" strokeWidth={2.6} strokeLinecap="round" />
    </g>
  ),
  marble: (coat) => {
    const [main, dark, light] = coat ?? ['#9fd8ea', '#5aa9c4', '#dff6fc']
    return (
      <>
        <circle cx={32} cy={32} r={26} fill={main} />
        <path d="M12 40Q18 18 34 14q-6 14 2 20t16 -2q-4 20 -20 22Q18 54 12 40z" fill={coat ? light : '#ff8fb0'} />
        <path d="M22 42q4 -14 14 -18q-3 10 5 14q-4 8 -11 9q-6 0 -8 -5z" fill={coat ? dark : '#ffd23f'} />
        <path d="M9.5 45a26 26 0 0 0 45 0a34 34 0 0 1 -45 0z" fill={dark} opacity={0.7} />
        <ellipse cx={22} cy={18} rx={7} ry={4.5} transform="rotate(-34 22 18)" fill="#fff" opacity={0.85} />
      </>
    )
  },
  paperclip: () => (
    <g fill="none" strokeLinecap="round" strokeLinejoin="round" transform="rotate(38 32 32)">
      <path
        d="M40 20v27q0 9 -9 9t-9 -9V17q0 -10 10 -10t10 10"
        stroke={IRON[1]}
        strokeWidth={5.4}
        transform="translate(1.2 1.2)"
      />
      <path d="M40 20v27q0 9 -9 9t-9 -9V17q0 -10 10 -10M29 22v24" stroke={IRON[0]} strokeWidth={4.6} />
      <path d="M32 7q14 0 14 13v26" stroke={IRON[0]} strokeWidth={4.6} />
      <path d="M24.5 14v24" stroke={IRON[2]} strokeWidth={1.8} />
    </g>
  ),
  horseshoe: () => (
    <>
      <path
        d="M11 8Q2 24 7 40q6 19 25 19t25 -19q5 -16 -4 -32l-11 4q8 12 5 24q-3 12 -15 12T17 36q-3 -12 5 -24z"
        fill="#7c879a"
      />
      <path d="M53 8q9 16 4 32q-6 19 -25 19q-9 0 -15 -5q34 6 39 -45z" fill="#5a6577" />
      <path d="M11 8Q2 24 7 40" fill="none" stroke="#a9b4c5" strokeWidth={3} strokeLinecap="round" />
      <g fill="#3f4858">
        {[
          [11.5, 24],
          [13, 38],
          [22, 49.5],
          [42, 49.5],
          [51, 38],
          [52.5, 24],
        ].map(([x, y]) => (
          <circle key={`${x}${y}`} cx={x} cy={y} r={2.2} />
        ))}
      </g>
    </>
  ),
  spanner: () => (
    <g transform="rotate(45 32 32)">
      <path d="M26.5 20h11v26h-11z" fill={IRON[0]} />
      <path d="M33 20h4.5v26H33z" fill={IRON[1]} />
      <path
        d="M22 1.5v11q0 3 3 3h14q3 0 3 -3v-11q8 4 7 13q-2 9 -11 10H26q-9 -1 -11 -10q-1 -9 7 -13z"
        fill={IRON[2]}
        transform="translate(0 -2)"
      />
      <circle cx={32} cy={53} r={11.5} fill={IRON[2]} />
      <path d="M32 46l6.1 3.5v7L32 60l-6.1 -3.5v-7z" fill="#e8f4f0" />
    </g>
  ),
  book: () => (
    <>
      <path d="M12 7h36q4 0 4 4v36H16q-6 0 -6 6V13q0 -4 2 -6z" fill="#7a63d6" />
      <path d="M10 53q0 -6 6 -6h36v11H16q-6 0 -6 -5z" fill="#fff" />
      <path d="M16 50h36M16 54h36" stroke="#d4d8e4" strokeWidth={1.4} />
      <path d="M52 58H16q-6 0 -6 -5t6 -6" fill="none" stroke="#5a45ae" strokeWidth={3.4} strokeLinecap="round" />
      <path d="M10 13q0 -6 6 -6h1v40h-1q-6 0 -6 6z" fill="#5a45ae" />
      <rect x={24} y={15} width={21} height={14} rx={3} fill="#ffd23f" />
      <path d="M28 22h13" stroke="#5a45ae" strokeWidth={2.6} strokeLinecap="round" />
    </>
  ),
  wheel: () => (
    <>
      <circle cx={32} cy={32} r={28} fill="#43465c" />
      <circle cx={32} cy={32} r={28} fill="none" stroke="#2f3145" strokeWidth={4} strokeDasharray="5 5.99" />
      <circle cx={32} cy={32} r={18.5} fill="#ffcf4a" />
      <circle cx={32} cy={32} r={13} fill="#43465c" />
      <path d="M32 14v36M16.4 23l31.2 18M16.4 41l31.2 -18" stroke="#ffcf4a" strokeWidth={5} />
      <circle cx={32} cy={32} r={5.5} fill="#e8eef8" />
    </>
  ),
  can: () => (
    <>
      <path d="M9.3 29.3L29.3 9.3A18 18 0 0 1 54.7 34.7L34.7 54.7z" fill="#aab5c6" />
      <path d="M12.1 26.5L26.3 12.3A18 18 0 0 1 51.7 37.7L37.5 51.9A18 18 0 0 0 12.1 26.5z" fill="#4fae6b" />
      <path d="M37.5 51.9L51.7 37.7A18 18 0 0 0 56.4 29.7L42.2 43.9A18 18 0 0 1 37.5 51.9z" fill="#2f8a50" />
      <path d="M17.5 24.3L28 13.8" stroke="#a5e0b3" strokeWidth={2.8} strokeLinecap="round" />
      <ellipse cx={43.6} cy={20.4} rx={11.5} ry={7.4} transform="rotate(45 43.6 20.4)" fill="#fffbe9" />
      <ellipse cx={43.9} cy={21} rx={6.4} ry={5.2} transform="rotate(45 43.9 21)" fill="#f0524f" />
      <path d="M40 16.6q3.6 -.6 4.6 2.8q-3.8 1 -4.6 -2.8z" fill="#3c9a4e" />
      {CAN_END}
    </>
  ),
  silverball: () => (
    <>
      <circle cx={32} cy={32} r={26} fill="#aeb9ca" />
      <path d="M8 24a26 26 0 0 1 48 0Q32 34 8 24z" fill="#e6edf6" />
      <path d="M8 42a26 26 0 0 0 48 0Q32 32 8 42z" fill="#77839a" />
      <path d="M16 48q16 7 32 0" fill="none" stroke="#c9d3e1" strokeWidth={2.6} strokeLinecap="round" />
      <ellipse cx={23} cy={17} rx={8} ry={4.5} transform="rotate(-28 23 17)" fill="#fff" />
    </>
  ),
  pan: () => (
    <>
      <path d="M40 38L58 57q3 4 0 6t-6 -1L34 44z" fill="#8a5a36" />
      <circle cx={27} cy={27} r={25} fill="#4a5168" />
      <circle cx={27} cy={27} r={19.5} fill="#6a738d" />
      <path d="M12 22q4 -9 13 -11" fill="none" stroke="#a5aec6" strokeWidth={3.6} strokeLinecap="round" />
    </>
  ),
  pillow: () => (
    <>
      <path
        d="M8 15q24 -7 48 0q6 2 4 7q-4 11 0 21q2 6 -4 7q-24 6 -48 0q-6 -1 -4 -7q4 -10 0 -21q-2 -5 4 -7z"
        fill="#8fc7f3"
      />
      <path d="M4.5 41q28 8 55 -1q2 8 -3.5 10q-24 6 -48 0q-6 -1 -3.5 -9z" fill="#6aa9dd" />
      <g fill="#fff" opacity={0.75}>
        <circle cx={20} cy={25} r={2.6} />
        <circle cx={34} cy={31} r={2.6} />
        <circle cx={47} cy={24} r={2.6} />
        <circle cx={25} cy={37} r={2.6} />
        <circle cx={43} cy={38} r={2.6} />
      </g>
    </>
  ),
  ...Object.fromEntries(
    Object.entries(MELTERS).map(([id, { goes, stays }]) => [
      id,
      () => (
        <>
          {goes}
          {stays}
        </>
      ),
    ]),
  ),
  glass: () => waterArt('glass', false),
  bucket: () => waterArt('bucket', false),
  puddle: () => waterArt('puddle', false),
}

const drawn = (id: ThingId): ReactNode | null => DRAWN[id]?.(undefined) ?? null

/** For the test: everything on the bench can be seen. */
export const hasPicture = (id: ThingId): boolean => about(id).picture !== undefined || drawn(id) !== null
