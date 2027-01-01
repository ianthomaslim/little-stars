/**
 * The things of Hide and Seek, drawn by hand: a table to get under, a box to get into, a tree to stand behind. Each
 * has a back and a front, so that whoever is in it or under it is really between the two. All of them are 100 by 100
 * and stand on the ground at 88; the places at them are numbers in src/data/hideThings.ts.
 */
import type { ReactNode } from 'react'
import type { ThingId, Tone } from '../data/hideThings'

type Paint = { main: string; dark: string; light: string }

const PAINTS: Record<Tone, Paint> = {
  red: { main: '#E8584F', dark: '#BF3D38', light: '#F58E84' },
  blue: { main: '#4F93E6', dark: '#3370BD', light: '#8FC0F6' },
  yellow: { main: '#F9C846', dark: '#DDA01E', light: '#FDE28F' },
  green: { main: '#63B866', dark: '#43934D', light: '#9FD894' },
  pink: { main: '#F391B2', dark: '#D66A90', light: '#FCC7D8' },
  purple: { main: '#9C80DF', dark: '#775ABB', light: '#C9B8F2' },
  teal: { main: '#43BAB0', dark: '#2C908A', light: '#93DED7' },
  wood: { main: '#D79F58', dark: '#AC763C', light: '#EFC284' },
}
const WOOD = PAINTS.wood

export type Look = {
  tone?: Tone
  /** The box: open for somebody to be in it. */
  open?: boolean
  /** The box again: shut, but somebody is looking into it, and its walls can be seen through. */
  glass?: boolean
}

type Drawn = { back?: ReactNode; front?: ReactNode }

/** The soft shadow a thing stands on. */
const Ground = ({ x = 50, y = 88, r = 40 }: { x?: number; y?: number; r?: number }) => (
  <ellipse cx={x} cy={y} rx={r} ry={r * 0.11 + 1.4} fill="#3b2a55" opacity={0.16} />
)

const Heart = ({ x, y, s = 1, fill }: { x: number; y: number; s?: number; fill: string }) => (
  <path
    d="M0 3.6C-5.4 0 -4.8 -4.4 -2.3 -4.4C-0.9 -4.4 0 -3.2 0 -2.5C0 -3.2 0.9 -4.4 2.3 -4.4C4.8 -4.4 5.4 0 0 3.6z"
    transform={`translate(${x} ${y}) scale(${s})`}
    fill={fill}
  />
)

const Star = ({ x, y, s = 1, fill }: { x: number; y: number; s?: number; fill: string }) => (
  <path
    d="M0 -5L1.5 -1.7L5 -1.4L2.4 1L3.1 4.5L0 2.7L-3.1 4.5L-2.4 1L-5 -1.4L-1.5 -1.7z"
    transform={`translate(${x} ${y}) scale(${s})`}
    fill={fill}
    stroke={fill}
    strokeWidth={0.9}
    strokeLinejoin="round"
  />
)

const table = (c: Paint): Drawn => ({
  back: (
    <>
      <Ground r={44} />
      <path d="M22 54h6v26a2 2 0 0 1-2 2h-2a2 2 0 0 1-2-2zM72 54h6v26a2 2 0 0 1-2 2h-2a2 2 0 0 1-2-2z" fill={c.dark} />
    </>
  ),
  front: (
    <>
      <path
        d="M9 53h9v33a2 2 0 0 1-2 2h-4a2 2 0 0 1-2-2zM82 53h9l-1 33a2 2 0 0 1-2 2h-4a2 2 0 0 1-2-2z"
        fill={c.main}
      />
      <path d="M15 53h3v35h-2.500zM87.500 53h3.500l-1 33a2 2 0 0 1-2 2z" fill={c.dark} opacity={0.35} />
      <path
        d="M16 38h68q3 0 4.800 2.300l6 7.200q1.700 2.500-1.300 2.500H6.500q-3 0-1.300-2.500l6-7.200Q13 38 16 38z"
        fill={c.light}
      />
      <path d="M20 41h40M16 45h26M50 45h32" stroke={c.main} strokeWidth={1} strokeLinecap="round" opacity={0.55} />
      <rect x={4} y={48.5} width={92} height={7.5} rx={3.7} fill={c.main} />
      <path d="M6 54.300h88" stroke={c.dark} strokeWidth={1.6} strokeLinecap="round" opacity={0.5} />
    </>
  ),
})

const chair = (c: Paint): Drawn => ({
  back: (
    <>
      <Ground r={32} />
      <path d="M31 54h5v26h-5zM64 54h5v26h-5z" fill={WOOD.dark} />
      <path d="M27 9h6v42h-6zM67 9h6v42h-6z" fill={WOOD.main} />
      <circle cx={30} cy={9} r={3.8} fill={WOOD.main} />
      <circle cx={70} cy={9} r={3.8} fill={WOOD.main} />
      <rect x={25} y={13} width={50} height={15} rx={7} fill={c.main} />
      <path d="M31 16.500h30" stroke="#fff" strokeWidth={2} strokeLinecap="round" opacity={0.35} />
      <Heart x={50} y={21} s={0.95} fill="#fff" />
      <rect x={28} y={33} width={44} height={6} rx={3} fill={WOOD.light} />
    </>
  ),
  front: (
    <>
      <path
        d="M23 54h7v32a2 2 0 0 1-2 2h-3a2 2 0 0 1-2-2zM70 54h7v32a2 2 0 0 1-2 2h-3a2 2 0 0 1-2-2z"
        fill={WOOD.main}
      />
      <path d="M31 42.500h38q3 0 4.200 2l4 6.500H22.800l4-6.500q1.200-2 4.200-2z" fill={c.main} />
      <path d="M33 45h20" stroke="#fff" strokeWidth={1.8} strokeLinecap="round" opacity={0.4} />
      <rect x={21} y={50} width={58} height={7} rx={3.5} fill={WOOD.light} />
      <path d="M23 55.600h54" stroke={WOOD.dark} strokeWidth={1.4} strokeLinecap="round" opacity={0.45} />
    </>
  ),
})

const bed = (c: Paint): Drawn => ({
  back: (
    <>
      <Ground r={46} />
      <path d="M13 55h74v24H13z" fill="#3b2a55" opacity={0.13} />
      <path d="M4 24q0-7 6-7t6 7v64H6q-2 0-2-2z" fill={WOOD.main} />
      <circle cx={10} cy={17} r={4.2} fill={WOOD.light} />
      <path d="M12.500 24v62" stroke={WOOD.dark} strokeWidth={1.6} strokeLinecap="round" opacity={0.4} />
    </>
  ),
  front: (
    <>
      <rect x={12} y={50} width={78} height={7} rx={3} fill={WOOD.main} />
      <rect x={14} y={38} width={74} height={14} rx={5} fill="#FFF7E6" />
      <rect x={16} y={31} width={24} height={12} rx={6} fill="#fff" />
      <path d="M20 39q8 3 16 0" fill="none" stroke="#D9D3EA" strokeWidth={1.5} strokeLinecap="round" />
      <path
        d="M42 37h42q5 0 5 5v11q-2.900 3-5.800 0t-5.800 0t-5.800 0t-5.800 0t-5.800 0t-5.800 0t-5.800 0t-5.800 0q-2.400-8 1-16z"
        fill={c.main}
      />
      <path d="M42 37h8q-3.500 8-1 17q-3 2-5 0t-4-1.500q-1.500-8 2-15.500z" fill={c.light} />
      <Star x={60} y={45} s={0.72} fill={c.light} />
      <Star x={74} y={46} s={0.72} fill={c.light} />
      <path d="M84 37q0-5 6-5t6 5v49q0 2-2 2h-8q-2 0-2-2z" fill={WOOD.main} />
      <path d="M92.500 38v48" stroke={WOOD.dark} strokeWidth={1.6} strokeLinecap="round" opacity={0.4} />
    </>
  ),
})

const bench = (c: Paint): Drawn => ({
  back: (
    <>
      <Ground r={45} />
      <path d="M17 26h6v56h-6zM77 26h6v56h-6z" fill={c.dark} />
      <rect x={6} y={25} width={88} height={8} rx={4} fill={c.main} />
      <rect x={6} y={36} width={88} height={7} rx={3.5} fill={c.main} />
      <path d="M10 27.500h50M10 38.200h34" stroke="#fff" strokeWidth={1.3} strokeLinecap="round" opacity={0.35} />
    </>
  ),
  front: (
    <>
      <path d="M12 54h8v32a2 2 0 0 1-2 2h-4a2 2 0 0 1-2-2zM80 54h8v32a2 2 0 0 1-2 2h-4a2 2 0 0 1-2-2z" fill={c.dark} />
      <path d="M14 45h72l8 6H6z" fill={c.light} />
      <rect x={5} y={50} width={90} height={7} rx={3.5} fill={c.main} />
      <path d="M8 55.500h84" stroke={c.dark} strokeWidth={1.4} strokeLinecap="round" opacity={0.45} />
    </>
  ),
})

const wheel = (x: number) => (
  <g key={x}>
    <circle cx={x} cy={72} r={16} fill={WOOD.dark} />
    <circle cx={x} cy={72} r={12.2} fill="#F6DDB2" />
    <path
      d={`M${x} 60v24M${x - 12} 72h24M${x - 8.5} 63.500l17 17M${x + 8.5} 63.500l-17 17`}
      stroke={WOOD.dark}
      strokeWidth={2.3}
    />
    <circle cx={x} cy={72} r={3.8} fill={WOOD.dark} />
  </g>
)

const cart = (c: Paint): Drawn => ({
  back: (
    <>
      <Ground r={46} />
      <path d="M22 56h56v7H22z" fill={WOOD.dark} />
    </>
  ),
  front: (
    <>
      <path d="M12 39h76l8 9H4z" fill={c.light} />
      <path d="M30 40l-3 7M50 40v7M70 40l3 7" stroke={c.main} strokeWidth={1.1} opacity={0.6} />
      <rect x={3} y={47} width={94} height={10} rx={3} fill={c.main} />
      <path d="M6 52h88" stroke={c.dark} strokeWidth={1.2} opacity={0.5} />
      <circle cx={10} cy={52} r={1.2} fill={c.dark} />
      <circle cx={90} cy={52} r={1.2} fill={c.dark} />
      {wheel(16)}
      {wheel(84)}
    </>
  ),
})

const log = (): Drawn => ({
  back: (
    <>
      <Ground r={45} />
      <rect x={8} y={60} width={78} height={28} rx={12} fill="#B07A45" />
      <path
        d="M22 64h40M30 71h42M18 78h34M58 82h20"
        stroke="#8D5C30"
        strokeWidth={2}
        strokeLinecap="round"
        opacity={0.65}
      />
      <path d="M20 61.500h48" stroke="#D6A268" strokeWidth={2.4} strokeLinecap="round" opacity={0.8} />
      <ellipse cx={82} cy={74} rx={10} ry={14} fill="#E8C08A" />
      <ellipse cx={82} cy={74} rx={6.4} ry={9.2} fill="none" stroke="#B98750" strokeWidth={1.6} />
      <ellipse cx={82} cy={74} rx={2.6} ry={4} fill="none" stroke="#B98750" strokeWidth={1.6} />
      <path d="M12 62q-4-7 2-12q7 3 5 11z" fill="#6CBB62" />
      <path d="M18 63q-1-8 6-10q5 5 0 11z" fill="#4FA255" />
    </>
  ),
})

const mat = (c: Paint): Drawn => ({
  back: (
    <>
      <path
        d="M4 85l-3 3M6 88.500l-3.500 3.500M10 92l-3 3.500M96 85l3 3M94 88.500l3.500 3.500M90 92l3 3.500"
        stroke={c.dark}
        strokeWidth={1.6}
        strokeLinecap="round"
      />
      <ellipse cx={50} cy={86} rx={46} ry={11.5} fill={c.dark} />
      <ellipse cx={50} cy={85} rx={46} ry={11.5} fill={c.main} />
      <ellipse cx={50} cy={85} rx={36} ry={8.4} fill={c.light} />
      <ellipse cx={50} cy={85} rx={26} ry={5.6} fill={c.main} />
    </>
  ),
})

const box = (c: Paint, { open, glass }: Look): Drawn => {
  const front = (
    <>
      <path d="M20 50h56v36q0 2-2 2H22q-2 0-2-2z" fill={c.main} />
      <path d="M76 50l10-12v34L77 87.400Q76 88 76 87z" fill={c.dark} />
      <circle cx={48} cy={71} r={10.5} fill={c.light} />
      <Star x={48} y={71.5} s={1.35} fill="#fff" />
    </>
  )
  if (open)
    return {
      back: (
        <>
          <Ground x={52} r={38} />
          <path d="M30 38l5-12h47l4 12z" fill={c.light} />
          <path d="M20 50L30 38h56L76 50z" fill="#5B3F52" />
          <path d="M20 50L30 38L19 31L7 42z" fill={c.light} />
        </>
      ),
      front: (
        <>
          {front}
          <path d="M20 50h56l3 9q.500 1.500-1 1.500H18q-1.500 0-1-1.500z" fill={c.light} />
          <path d="M76 50L86 38l11 5l-9 11.500z" fill={c.light} />
        </>
      ),
    }
  const shut = (
    <>
      {front}
      <path d="M20 50L30 38h56L76 50z" fill={c.light} />
      <path d="M43 50l8-12h7l-7 12z" fill="#FFF3D6" />
      <path d="M43 50h8v7l-2-1.500-2 1.500-2-1.500-2 1.500z" fill="#FFF3D6" />
    </>
  )
  if (glass)
    return {
      back: (
        <>
          <Ground x={52} r={38} />
          <path d="M20 50L30 38h56v34L76 88H20z" fill="#5B3F52" />
        </>
      ),
      front: (
        <>
          <g opacity={0.3}>{shut}</g>
          <path
            d="M20 50h56v38H20zM20 50l10-12h56L76 50M86 38v34L76 88"
            fill="none"
            stroke={c.light}
            strokeWidth={1.6}
            strokeLinejoin="round"
          />
        </>
      ),
    }
  return {
    back: (
      <>
        <Ground x={52} r={38} />
        {shut}
      </>
    ),
  }
}

const basket = (c: Paint): Drawn => ({
  back: (
    <>
      <Ground r={32} />
      <path
        d="M14 58q-9-2-8-9t9-5M86 58q9-2 8-9t-9-5"
        fill="none"
        stroke={c.dark}
        strokeWidth={3.6}
        strokeLinecap="round"
      />
      <ellipse cx={50} cy={52} rx={36} ry={8.5} fill={c.dark} />
      <ellipse cx={50} cy={53} rx={31} ry={6} fill="#6A4630" />
    </>
  ),
  front: (
    <>
      <path d="M15 54q35 8 70 0L77 84q-1 4-5 4H28q-4 0-5-4z" fill={c.main} />
      {[0, 1, 2].map((row) =>
        Array.from({ length: 7 }, (_, i) => (
          <rect
            key={`${row}-${i}`}
            x={21.5 + row * 1.9 + i * (8.3 - row * 0.5) + (row % 2) * 1.5}
            y={63 + row * 8}
            width={5.2}
            height={5.2}
            rx={1.8}
            fill={row % 2 === i % 2 ? c.light : c.dark}
            opacity={row % 2 === i % 2 ? 0.85 : 0.4}
          />
        )),
      )}
      <path d="M14 53q36 9 72 0" fill="none" stroke={c.light} strokeWidth={5.5} strokeLinecap="round" />
      <path
        d="M15 55q35 8.500 70 0"
        fill="none"
        stroke={c.dark}
        strokeWidth={1.3}
        strokeLinecap="round"
        opacity={0.5}
      />
    </>
  ),
})

const tub = (c: Paint): Drawn => ({
  back: (
    <>
      <Ground r={38} />
      <ellipse cx={50} cy={59} rx={39} ry={7.5} fill={c.dark} />
      <ellipse cx={50} cy={60} rx={34} ry={5} fill="#3F4C66" opacity={0.75} />
    </>
  ),
  front: (
    <>
      <path d="M11 60q39 9 78 0l-6 23q-1.500 5-7 5H24q-5.500 0-7-5z" fill={c.main} />
      <path d="M13.500 70q36.500 8 73 0l-1 4.500q-35.500 7.500-71 0z" fill={c.dark} opacity={0.4} />
      <path d="M20 66l3 17" stroke="#fff" strokeWidth={3} strokeLinecap="round" opacity={0.4} />
      <path d="M11 59.500q39 9.500 78 0" fill="none" stroke={c.light} strokeWidth={4.6} strokeLinecap="round" />
      <path d="M8 62q-4 5 0 9M92 62q4 5 0 9" fill="none" stroke={c.dark} strokeWidth={3} strokeLinecap="round" />
    </>
  ),
})

const pot = (c: Paint): Drawn => ({
  back: (
    <>
      <Ground r={30} />
      <ellipse cx={50} cy={50} rx={28} ry={6} fill={c.dark} />
      <ellipse cx={50} cy={50.8} rx={24} ry={4.2} fill="#4B3140" />
    </>
  ),
  front: (
    <>
      <path d="M26 58h48l-5 27q-.700 3-4 3H35q-3.300 0-4-3z" fill={c.main} />
      <path d="M22 51q28 7.500 56 0v6q0 3-3 3.500-25 3.500-50 0-3-.500-3-3.500z" fill={c.light} />
      <path d="M27 63q23 3 46 0" fill="none" stroke={c.dark} strokeWidth={2} opacity={0.35} />
      <path
        d="M36 72q3.500-5 7 0t7 0t7 0t7 0"
        fill="none"
        stroke="#fff"
        strokeWidth={2.4}
        strokeLinecap="round"
        opacity={0.75}
      />
    </>
  ),
})

/** The big cooking pot: the same place to hide as the flower pot, in a kitchen. */
const cookingPot = (c: Paint): Drawn => ({
  back: (
    <>
      <Ground r={32} />
      <ellipse cx={50} cy={50} rx={29} ry={6} fill={c.dark} />
      <ellipse cx={50} cy={50.8} rx={25.5} ry={4.4} fill="#3E3350" />
    </>
  ),
  front: (
    <>
      <path
        d="M20 60h-6q-4 0-4 4t4 4h6M80 60h6q4 0 4 4t-4 4h-6"
        fill="none"
        stroke={c.dark}
        strokeWidth={4}
        strokeLinecap="round"
      />
      <path d="M21 52q29 8 58 0v26q0 10-10 10H31q-10 0-10-10z" fill={c.main} />
      <path d="M21 51.500q29 8 58 0" fill="none" stroke={c.light} strokeWidth={4.4} strokeLinecap="round" />
      <path d="M28 64v12" stroke="#fff" strokeWidth={3.4} strokeLinecap="round" opacity={0.45} />
      <circle cx={42} cy={73} r={2.6} fill="#fff" opacity={0.8} />
      <circle cx={52} cy={77} r={2.6} fill="#fff" opacity={0.8} />
      <circle cx={62} cy={73} r={2.6} fill="#fff" opacity={0.8} />
    </>
  ),
})

const bucket = (c: Paint): Drawn => ({
  back: (
    <>
      <Ground r={28} />
      <ellipse cx={50} cy={50} rx={27} ry={6} fill={c.dark} />
      <ellipse cx={50} cy={50.8} rx={23.5} ry={4.2} fill="#463655" opacity={0.85} />
    </>
  ),
  front: (
    <>
      <path d="M23 51q27 7.500 54 0l-6 33q-.800 4-4.800 4H33.800q-4 0-4.800-4z" fill={c.main} />
      <path d="M26 70q24 5.500 48 0" fill="none" stroke={c.light} strokeWidth={3} opacity={0.8} />
      <Star x={50} y={64} s={0.95} fill="#fff" />
      <path d="M23 51q27 8 54 0" fill="none" stroke={c.light} strokeWidth={4.6} strokeLinecap="round" />
      <path
        d="M24 53Q30 84 50 84T76 53"
        fill="none"
        stroke="#7D89A8"
        strokeWidth={2}
        strokeLinecap="round"
        opacity={0.85}
      />
    </>
  ),
})

const bag = (c: Paint): Drawn => ({
  back: (
    <>
      <Ground r={32} />
      <path d="M34 50Q34 26 50 26T66 50" fill="none" stroke={c.dark} strokeWidth={4} />
      <path d="M22 50q28-7 56 0v8H22z" fill={c.dark} />
    </>
  ),
  front: (
    <>
      <path d="M21 50q29 7 58 0l3 32q.500 6-5.500 6H23.500q-6 0-5.500-6z" fill={c.main} />
      <path d="M21 50q29 7 58 0l.600 6q-29.600 7-59.200 0z" fill={c.light} />
      <path d="M36 54v5q0 22 14 22t14-22v-5" fill="none" stroke={c.dark} strokeWidth={4} strokeLinecap="round" />
      <Heart x={50} y={68} s={1.25} fill="#fff" />
    </>
  ),
})

const barrel = (c: Paint): Drawn => ({
  back: (
    <>
      <Ground r={27} />
      <ellipse cx={50} cy={47} rx={23} ry={5.5} fill={c.dark} />
      <ellipse cx={50} cy={47.6} rx={19.5} ry={3.9} fill="#4A3027" />
    </>
  ),
  front: (
    <>
      <path d="M27 47.500q23 7 46 0q5 19.500 0 37q-23 7-46 0q-5-17.500 0-37z" fill={c.main} />
      <path
        d="M37 51q-3.500 17 0 36M50 52v36.500M63 51q3.500 17 0 36"
        fill="none"
        stroke={c.dark}
        strokeWidth={1.4}
        opacity={0.5}
      />
      <path d="M25.600 57q24.400 7 48.800 0M25.600 76q24.400 7 48.800 0" fill="none" stroke="#6E7690" strokeWidth={4} />
      <path d="M27 47.500q23 7 46 0" fill="none" stroke={c.light} strokeWidth={3.6} strokeLinecap="round" />
    </>
  ),
})

const boat = (c: Paint): Drawn => ({
  back: (
    <>
      <Ground r={42} />
      <path d="M4 52q45-7 92-3q-3 8-8 12H12Q6 58 4 52z" fill={c.dark} />
      <path d="M10 54q38-5.500 78-2.500q-2 5-6 8H16z" fill="#6B4632" />
    </>
  ),
  front: (
    <>
      <path d="M4 52q8 7.500 46 7.500T96 49q-3 25-15 34q-6 5-14 5H31q-9 0-14-6Q7 70 4 52z" fill={c.main} />
      <path d="M6.500 62q12 8 45 8t42-10l-1.800 7q-12 9-41 9T9 69z" fill="#fff" opacity={0.92} />
      <path d="M4 52q8 7.500 46 7.500T96 49" fill="none" stroke={c.light} strokeWidth={4} strokeLinecap="round" />
      <path d="M64 53L88 79" stroke={WOOD.dark} strokeWidth={3.2} strokeLinecap="round" />
      <path d="M85 73l9 5.500q1.500 6-3 8q-6-1.500-9-8z" fill={WOOD.light} />
    </>
  ),
})

const sofa = (c: Paint): Drawn => ({
  back: (
    <>
      <Ground r={45} />
      <rect x={17} y={83} width={6} height={5} rx={1.5} fill={WOOD.dark} />
      <rect x={77} y={83} width={6} height={5} rx={1.5} fill={WOOD.dark} />
      <rect x={15} y={38} width={70} height={42} rx={13} fill={c.main} />
      <path d="M26 42.500h34" stroke="#fff" strokeWidth={2.2} strokeLinecap="round" opacity={0.35} />
      <circle cx={35} cy={53} r={1.7} fill={c.dark} opacity={0.6} />
      <circle cx={50} cy={53} r={1.7} fill={c.dark} opacity={0.6} />
      <circle cx={65} cy={53} r={1.7} fill={c.dark} opacity={0.6} />
      <rect x={20} y={62} width={30.5} height={14} rx={6} fill={c.light} />
      <rect x={49.5} y={62} width={30.5} height={14} rx={6} fill={c.light} />
      <rect x={18} y={73} width={64} height={12} rx={4} fill={c.dark} />
      <rect x={8} y={54} width={17} height={31} rx={8} fill={c.main} />
      <rect x={75} y={54} width={17} height={31} rx={8} fill={c.main} />
      <path
        d="M12.500 59q4-2.500 8 0M79.500 59q4-2.500 8 0"
        fill="none"
        stroke="#fff"
        strokeWidth={1.9}
        strokeLinecap="round"
        opacity={0.4}
      />
    </>
  ),
})

const tent = (c: Paint): Drawn => ({
  back: (
    <>
      <Ground r={45} />
      <path d="M50 13L45 2M50 13L56 1" stroke={WOOD.dark} strokeWidth={3} strokeLinecap="round" />
      <path d="M50 22L79 88H21z" fill="#4B3B73" />
      <path d="M50 40L66 88H34z" fill="#352A57" opacity={0.6} />
    </>
  ),
  front: (
    <>
      <path d="M50 10L8 88h21q17-26 21-58z" fill={c.main} />
      <path d="M50 10L92 88H71Q54 62 50 30z" fill={c.main} />
      <path
        d="M36.500 35l7 0q-3.500 17-12.500 32.500L14.500 76l6.500-12zM63.500 35l-7 0q3.500 17 12.500 32.500L85.500 76L79 64z"
        fill={c.light}
        opacity={0.75}
      />
      <path
        d="M29 88q17-26 21-58q4 32 21 58"
        fill="none"
        stroke="#fff"
        strokeWidth={2}
        strokeLinecap="round"
        opacity={0.8}
      />
      <path d="M50 10l-8 15q8 6 16 0z" fill={c.dark} />
      <path d="M50 10q-3 2-3 5M50 10q3 2 3 5" stroke="#fff" strokeWidth={1} opacity={0.4} fill="none" />
      <Star x={50} y={21} s={0.7} fill="#FFE27A" />
    </>
  ),
})

const cupboard = (c: Paint): Drawn => ({
  back: (
    <>
      <Ground x={49} r={33} />
      <path d="M27 82h7v6h-7zM64 82h7v6h-7z" fill={c.dark} />
      <rect x={24} y={14} width={50} height={70} rx={3} fill={c.main} />
      <rect x={21} y={8} width={56} height={9} rx={4} fill={c.dark} />
      <rect x={28} y={21} width={20} height={57} rx={3} fill={c.light} />
      <rect x={50} y={21} width={20} height={57} rx={3} fill={c.light} />
      <Heart x={38} y={36} s={1.5} fill={c.main} />
      <Heart x={60} y={36} s={1.5} fill={c.main} />
      <circle cx={45} cy={52} r={2.1} fill={c.dark} />
      <circle cx={53} cy={52} r={2.1} fill={c.dark} />
      <path d="M31 25v18M53 25v18" stroke="#fff" strokeWidth={1.7} strokeLinecap="round" opacity={0.5} />
    </>
  ),
})

const fridge = (c: Paint): Drawn => ({
  back: (
    <>
      <Ground x={49} r={31} />
      <path d="M30 83h7v5h-7zM61 83h7v5h-7z" fill="#5A6079" />
      <rect x={24} y={8} width={50} height={77} rx={9} fill={c.main} />
      <path d="M65 8q9 0 9 9v59q0 9-9 9z" fill={c.dark} opacity={0.35} />
      <path d="M24 35h50" stroke={c.dark} strokeWidth={2} opacity={0.7} />
      <path d="M31 18v10M31 42v18" stroke="#fff" strokeWidth={3.6} strokeLinecap="round" />
      <Heart x={57} y={23} s={1.2} fill="#E8584F" />
      <rect x={45} y={45} width={18} height={14} rx={1.5} fill="#fff" />
      <circle cx={50} cy={50} r={2.2} fill="#F9C846" />
      <path d="M46 57l5-3 4 2 3-4 4 5z" fill="#63B866" />
      <circle cx={54} cy={45} r={1.7} fill="#4F93E6" />
      <Star x={38} y={71} s={0.75} fill="#F9C846" />
    </>
  ),
})

const oven = (c: Paint): Drawn => ({
  back: (
    <>
      <Ground x={50} r={38} />
      <path d="M24 84h7v4h-7zM69 84h7v4h-7z" fill="#5A6079" />
      <rect x={18} y={36} width={64} height={49} rx={6} fill={c.main} />
      <path d="M73 36h3q6 0 6 6v37q0 6-6 6h-3z" fill={c.dark} opacity={0.35} />
      <rect x={15} y={33} width={70} height={7} rx={3.5} fill="#5A6079" />
      <path d="M26 32h16M56 32h16" stroke="#3E4359" strokeWidth={3} strokeLinecap="round" />
      <circle cx={27} cy={46} r={3} fill="#fff" />
      <circle cx={38} cy={46} r={3} fill="#fff" />
      <circle cx={49} cy={46} r={3} fill="#fff" />
      <path d="M27 46v-2.500M38 46l2-1.500M49 46v-2.500" stroke="#5A6079" strokeWidth={1.2} strokeLinecap="round" />
      <rect x={25} y={53} width={44} height={27} rx={5} fill={c.light} />
      <rect x={29} y={60} width={36} height={16} rx={4} fill="#5B3F52" />
      <path d="M29 72q6-5 9-1 3-7 8-1 4-6 8 0 5-4 11 2v0q0 4-4 4H33q-4 0-4-4z" fill="#FF9E3D" />
      <path d="M31 56.500h32" stroke="#fff" strokeWidth={2.6} strokeLinecap="round" />
    </>
  ),
})

const tree = (): Drawn => ({
  back: (
    <>
      <Ground r={22} />
      <path d="M36 88q8-9 6.500-38h15Q56 79 64 88q-7-2-14-2t-14 2z" fill="#A5713F" />
      <path d="M52 52q-1 22 4 34" fill="none" stroke="#7F532B" strokeWidth={2} strokeLinecap="round" opacity={0.55} />
      <path d="M42 56L31 44M58 58l11-13" stroke="#A5713F" strokeWidth={5} strokeLinecap="round" />
      <circle cx={28} cy={35} r={18} fill="#4C9E50" />
      <circle cx={72} cy={35} r={18} fill="#4C9E50" />
      <circle cx={50} cy={24} r={20} fill="#5DB35C" />
      <circle cx={50} cy={42} r={12} fill="#4C9E50" />
      <circle cx={36} cy={39} r={15} fill="#5DB35C" />
      <circle cx={64} cy={40} r={14} fill="#5DB35C" />
      <circle cx={42} cy={20} r={9} fill="#7DC973" opacity={0.8} />
      <circle cx={25} cy={31} r={7} fill="#7DC973" opacity={0.6} />
      <circle cx={34} cy={42} r={3.6} fill="#E8584F" />
      <circle cx={57} cy={30} r={3.6} fill="#E8584F" />
      <circle cx={73} cy={42} r={3.6} fill="#E8584F" />
      <circle cx={33} cy={41} r={1} fill="#fff" opacity={0.7} />
      <circle cx={56} cy={29} r={1} fill="#fff" opacity={0.7} />
      <circle cx={72} cy={41} r={1} fill="#fff" opacity={0.7} />
    </>
  ),
})

const bush = (): Drawn => ({
  back: (
    <>
      <Ground r={42} />
      <path
        d="M20 88q-9 0-8-11 0-9 8-11-1-11 10-13 6-10 19-9 13-1 19 9 12 1 12 12 8 3 8 12 0 11-9 11z"
        fill="#4C9E50"
      />
      <path d="M26 88q-7-1-6-9 1-7 8-8 1-9 11-9 6-7 14-4 8-4 14 3 9 1 9 9 6 3 5 9-1 9-9 9z" fill="#61B75F" />
      <path
        d="M34 66q3-5 8-4M54 61q5-3 9 0M30 78q2-4 6-4"
        fill="none"
        stroke="#8FD582"
        strokeWidth={2.2}
        strokeLinecap="round"
      />
      {[
        [30, 70, '#FF9DBB'],
        [47, 62, '#FFE27A'],
        [66, 70, '#FF9DBB'],
        [40, 79, '#FFE27A'],
        [76, 80, '#FFE27A'],
        [57, 78, '#FF9DBB'],
      ].map(([x, y, fill]) => (
        <g key={`${x}-${y}`} transform={`translate(${x} ${y})`}>
          <path
            d="M0-3.200a1.900 1.900 0 1 1 0 3.200a1.900 1.900 0 1 1 0-3.200M-3.200 0a1.900 1.900 0 1 1 3.200 0a1.900 1.900 0 1 1-3.200 0"
            fill={String(fill)}
          />
          <circle r={2.9} fill={String(fill)} />
          <circle r={1.2} fill="#fff" />
        </g>
      ))}
    </>
  ),
})

const barn = (c: Paint): Drawn => ({
  back: (
    <>
      <Ground r={44} />
      <rect x={30} y={48} width={40} height={40} fill="#4A2F36" />
      <path d="M30 78h40v10H30z" fill="#E3B95C" opacity={0.75} />
    </>
  ),
  front: (
    <>
      <path d="M13 40h74v48H69V54q0-4-4-4H35q-4 0-4 4v34H13z" fill={c.main} />
      <path d="M18 44v42M24 44v42M76 44v42M82 44v42" stroke={c.dark} strokeWidth={1.2} opacity={0.4} />
      <path d="M31 88V54q0-4 4-4h30q4 0 4 4v34" fill="none" stroke="#FFF4DF" strokeWidth={3} />
      <path d="M13 42L22 22L50 8l28 14l9 20z" fill={c.main} />
      <path
        d="M8 43L19 19.500L50 5l31 14.500L92 43"
        fill="none"
        stroke="#8D5C48"
        strokeWidth={6}
        strokeLinejoin="round"
        strokeLinecap="round"
      />
      <rect x={42} y={22} width={16} height={14} rx={2} fill="#4A2F36" />
      <path d="M42 36l16-14M42 22l16 14" stroke="#FFF4DF" strokeWidth={1.6} />
      <rect x={42} y={22} width={16} height={14} rx={2} fill="none" stroke="#FFF4DF" strokeWidth={2.2} />
    </>
  ),
})

const hut = (c: Paint): Drawn => ({
  back: (
    <>
      <Ground r={40} />
      <rect x={31} y={46} width={38} height={42} fill="#4A3A63" />
    </>
  ),
  front: (
    <>
      <path d="M18 36h64v52H68V52q0-3-3-3H35q-3 0-3 3v36H18z" fill="#FFF7E6" />
      <path
        d="M18 36h6v52h-6zM76 36h6v52h-6zM30 36h6v13h-1q-3 0-3 3v36h-2zM64 36h6v52h-2V52q0-3-3-3h-1zM42 36h6v13h-6zM53 36h6v13h-6z"
        fill={c.main}
      />
      <path d="M32 88V52q0-3 3-3h30q3 0 3 3v36" fill="none" stroke={c.dark} strokeWidth={2.4} />
      <path d="M50 6L91 36q2 3-2 4H11q-4-1-2-4z" fill={c.dark} />
      <path d="M50 6L91 36H9z" fill={c.main} />
      <circle cx={50} cy={25} r={5.5} fill="#FFF7E6" />
      <circle cx={50} cy={25} r={3.3} fill="#8FC0F6" />
    </>
  ),
})

const hay = (): Drawn => ({
  back: (
    <>
      <Ground r={43} />
      <path d="M13 84Q7 58 26 50Q32 42 48 43Q68 41 75 51Q93 60 87 84Q86 88 81 88H19Q14 88 13 84z" fill="#F2CB62" />
      <path
        d="M13 84Q12 70 20 66Q24 80 40 80T70 78T86 72Q88 78 87 84Q86 88 81 88H19Q14 88 13 84z"
        fill="#DDAF42"
        opacity={0.6}
      />
      <path
        d="M27 55l8 5M40 48l3 8M55 47l-4 9M68 52l-7 6M22 68l9 3M42 66l6 7M62 65l-5 8M78 65l-8 5M30 80l8-3M52 82l7-4M72 81l6-5"
        stroke="#C8962D"
        strokeWidth={1.9}
        strokeLinecap="round"
        opacity={0.75}
      />
      <path
        d="M33 50l-5 6M48 46l3 5M62 49l4 5M20 74l5-5M36 70l-3 6M54 71l4 5M74 73l5-3M46 84l-6-2"
        stroke="#FCE7A2"
        strokeWidth={1.9}
        strokeLinecap="round"
      />
      <path d="M12 82l-6 3M14 87l-7 2M88 82l6 3M86 87l7 2" stroke="#DDAF42" strokeWidth={2} strokeLinecap="round" />
    </>
  ),
})

const castle = (): Drawn => ({
  back: (
    <>
      <Ground r={43} />
      <path d="M50 32V18M22 42V30M78 42V30" stroke="#A5713F" strokeWidth={1.7} strokeLinecap="round" />
      <path d="M50 18l11 3.500-11 3.500z" fill="#E8584F" />
      <path d="M22 29l9 3-9 3zM78 29l9 3-9 3z" fill="#4F93E6" />
      <path d="M36 36h5v-4h6v4h6v-4h6v4h5v20H36z" fill="#F1CD8C" />
      <path d="M13 46h4v-4h4v4h3v-4h4v4h4v42H16q-3 0-3-3zM68 46h4v-4h4v4h3v-4h4v4h4v39q0 3-3 3H68z" fill="#EBC27A" />
      <path d="M30 60h5v-4h5v4h5v-4h10v4h5v-4h5v4h5v28H30z" fill="#F6D89F" />
      <path d="M42 88V76q0-8 8-8t8 8v12z" fill="#A97B45" />
      <circle cx={50} cy={45} r={3.2} fill="#B98A50" />
      <path d="M20 58v6M80 58v6" stroke="#B98A50" strokeWidth={4} strokeLinecap="round" />
      <circle cx={36} cy={70} r={1.9} fill="#fff" />
      <circle cx={64} cy={70} r={1.9} fill="#fff" />
      <path
        d="M22 76l2 2 2-2 2 2M74 76l2 2 2-2 2 2"
        fill="none"
        stroke="#D3A25A"
        strokeWidth={1.5}
        strokeLinecap="round"
      />
      <path d="M9 88q5-7 12-4 6-4 10 1 8-4 13 1 6-4 12 0 7-5 13-1 7-4 11 0 7-2 11 3z" fill="#EBC27A" />
    </>
  ),
})

const rock = (): Drawn => ({
  back: (
    <>
      <Ground r={43} />
      <path d="M13 82Q10 66 24 54Q34 45 52 47Q72 46 80 60Q90 70 87 82Q86 88 79 88H20Q14 88 13 82z" fill="#9AA5BD" />
      <path d="M24 54Q34 45 52 47Q66 46.500 74 53Q62 57 50 55Q36 54 24 54z" fill="#C3CBDC" />
      <path d="M13 82q10-6 20-1 12 5 22 0 14-6 32 0-.500 7-8 7H20Q14 88 13 82z" fill="#7B87A3" opacity={0.7} />
      <path
        d="M58 62q8 0 12 6M30 66q4-4 9-3"
        fill="none"
        stroke="#7B87A3"
        strokeWidth={2.2}
        strokeLinecap="round"
        opacity={0.7}
      />
      <path d="M22 80q3-6 7-1 1-7 6-2" fill="none" stroke="#63B866" strokeWidth={2.6} strokeLinecap="round" />
    </>
  ),
})

const treehouse = (c: Paint): Drawn => ({
  back: (
    <>
      <Ground x={26} r={18} />
      <Ground x={86} r={9} />
      <circle cx={18} cy={24} r={16} fill="#4C9E50" />
      <circle cx={38} cy={12} r={13} fill="#4C9E50" />
      <circle cx={28} cy={20} r={14} fill="#5DB35C" />
      <circle cx={14} cy={36} r={10} fill="#5DB35C" />
      <path d="M12 88q8-10 6-40h16q-2 30 6 40-7-2-14-2t-14 2z" fill="#A5713F" />
      <path d="M29 56q-1 20 4 30" fill="none" stroke="#7F532B" strokeWidth={2} strokeLinecap="round" opacity={0.55} />
      <path d="M22 46L14 32M30 44l6-14" stroke="#A5713F" strokeWidth={5} strokeLinecap="round" />
      <rect x={40} y={18} width={42} height={33} fill="#56405F" />
    </>
  ),
  front: (
    <>
      <path d="M36 20h7v31h-7zM78 20h7v31h-7z" fill={WOOD.light} />
      <path d="M36 44h49v8H36z" fill={WOOD.light} />
      <path d="M44 44v7M52 44v7M60 44v7M68 44v7M76 44v7" stroke={WOOD.dark} strokeWidth={1.2} opacity={0.55} />
      <path d="M35 44.200h51" stroke={WOOD.main} strokeWidth={3} strokeLinecap="round" />
      <path d="M60.500 3L94 21q1.500 2.500-1.500 2.500H29q-3 0-1.500-2.500z" fill={c.main} />
      <path d="M60.500 3L28 21h9L60.500 8.500L84 21h9z" fill={c.dark} opacity={0.55} />
      <rect x={8} y={50} width={88} height={7.5} rx={3} fill={WOOD.main} />
      <path d="M10 55.500h84" stroke={WOOD.dark} strokeWidth={1.5} strokeLinecap="round" opacity={0.55} />
      <path
        d="M82 57l-1 31M93 57l1 31M81.500 65h12M81.500 73h12M81.500 81h12.500"
        stroke={WOOD.dark}
        strokeWidth={2.8}
        strokeLinecap="round"
      />
    </>
  ),
})

const umbrella = (c: Paint): Drawn => ({
  back: (
    <>
      <Ground r={12} />
      <path d="M50 12v75" stroke="#FFF7E6" strokeWidth={4.4} strokeLinecap="round" />
      <path d="M51.300 14v73" stroke="#B9AFC9" strokeWidth={1.5} strokeLinecap="round" opacity={0.6} />
      <circle cx={50} cy={6} r={2.8} fill={c.dark} />
      <path d="M6 42Q9 8 50 7T94 42q-5.500-5-11 0t-11 0t-11 0t-11 0t-11 0t-11 0t-11 0t-11 0z" fill={c.main} />
      <path d="M28 42Q30 14 50 7q-10 9-11 35q-5.500-5-11 0zM72 42Q70 14 50 7q10 9 11 35q5.500-5 11 0z" fill="#FFF7E6" />
      <path d="M12 30Q18 15 34 11" fill="none" stroke="#fff" strokeWidth={2.6} strokeLinecap="round" opacity={0.45} />
    </>
  ),
})

const windowArt = (c: Paint): Drawn => ({
  back: (
    <>
      <rect x={24} y={28} width={52} height={30} rx={3} fill="#fff" />
      <rect x={27} y={31} width={46} height={24} rx={1.5} fill="#A9DDF7" />
      <circle cx={63} cy={38} r={4} fill="#FFE27A" />
      <path d="M27 50q9-8 18-2 9-7 28 1v5q0 1-1 1H28q-1 0-1-1z" fill="#8FD07F" />
      <path d="M50 30v26M26 43h48" stroke="#fff" strokeWidth={2.6} />
      <path d="M22 27q3 12-1 25q7-1 10-10 2-7 1-15zM78 27q-3 12 1 25q-7-1-10-10-2-7-1-15z" fill={c.main} />
      <rect x={19} y={24.5} width={62} height={4} rx={2} fill={WOOD.main} />
      <rect x={21} y={57} width={58} height={4} rx={2} fill="#E6E0F2" />
    </>
  ),
})

const clockArt = (c: Paint): Drawn => ({
  back: (
    <>
      <circle cx={50} cy={43} r={17.5} fill={c.main} />
      <circle cx={50} cy={43} r={13.8} fill="#fff" />
      <path
        d="M50 31.500v2.200M50 52.300v2.200M38.500 43h2.200M59.300 43h2.200"
        stroke={c.dark}
        strokeWidth={1.8}
        strokeLinecap="round"
      />
      <path d="M50 43v-7.500M50 43l5.500 3.500" stroke="#2B2A4C" strokeWidth={2.3} strokeLinecap="round" />
      <circle cx={50} cy={43} r={1.7} fill="#E8584F" />
    </>
  ),
})

const pictureArt = (c: Paint): Drawn => ({
  back: (
    <>
      <path d="M50 22L40 30h20z" fill="none" stroke="#8C84A8" strokeWidth={1.2} />
      <rect x={26} y={28} width={48} height={31} rx={3} fill={c.main} />
      <rect x={30} y={32} width={40} height={23} rx={1.5} fill="#FFF7E6" />
      <path d="M36 50q0-9 7-9 2-4 6-1 8-1 8 6 4 0 4 4z" fill="#C7B3EE" />
      <circle cx={60} cy={38} r={3} fill="#F9C846" />
      <path d="M31 52h38" stroke="#9FD894" strokeWidth={3} />
    </>
  ),
})

const lampArt = (c: Paint): Drawn => ({
  back: (
    <>
      <path d="M26 42Q27 21 50 22v8" fill="none" stroke="#8C84A8" strokeWidth={2.4} strokeLinecap="round" />
      <rect x={21.5} y={35} width={8} height={16} rx={3.5} fill="#A79FC2" />
      <path d="M44 28h12l10 24q1 3-2 3H36q-3 0-2-3z" fill={c.main} />
      <path d="M46.500 31h4L44 52h-6z" fill="#fff" opacity={0.35} />
      <path d="M43 55h14q-1.500 6-7 6t-7-6z" fill="#FFE27A" />
    </>
  ),
})

const kiteArt = (c: Paint): Drawn => ({
  back: (
    <>
      <path d="M50 57q4 4 9 1t9 3" fill="none" stroke="#8C84A8" strokeWidth={1.3} strokeLinecap="round" />
      <path d="M50 20L70 37L50 58L30 37z" fill={c.main} />
      <path d="M50 20L70 37H50zM50 37v21L30 37z" fill={c.light} />
      <path d="M50 20v38M30 37h40" stroke="#fff" strokeWidth={1.5} opacity={0.85} />
      <path d="M59 58l4.500-3v5.500zM59 58l-4-3.500-.500 5.500z" fill={c.dark} />
    </>
  ),
})

const flagArt = (c: Paint): Drawn => ({
  back: (
    <>
      <Ground x={32} r={9} />
      <path d="M32 24v63" stroke={WOOD.dark} strokeWidth={3.4} strokeLinecap="round" />
      <circle cx={32} cy={22.5} r={3} fill="#F9C846" />
      <path d="M34 27q10-5 20 0t20 0v23q-10 5-20 0t-20 0z" fill={c.main} />
      <Star x={54} y={38.5} s={1.5} fill="#fff" />
    </>
  ),
})

const birdhouseArt = (c: Paint): Drawn => ({
  back: (
    <>
      <Ground r={10} />
      <path d="M50 58v29" stroke={WOOD.dark} strokeWidth={4} strokeLinecap="round" />
      <rect x={36} y={35} width={28} height={25} rx={2.5} fill={c.light} />
      <circle cx={50} cy={46} r={5.2} fill="#56405F" />
      <path d="M50 55v2.500" stroke={WOOD.dark} strokeWidth={2.4} strokeLinecap="round" />
      <path d="M50 22L70 37q.500 2-2 2H32q-2.500 0-2-2z" fill={c.main} />
      <path d="M50 22L30 37h6L50 27l14 10h6z" fill={c.dark} opacity={0.4} />
    </>
  ),
})

const DRAWN: Record<ThingId, (paint: Paint, look: Look) => Drawn> = {
  table,
  chair,
  bed,
  bench,
  cart,
  log,
  mat,
  box,
  basket,
  tub,
  pot,
  bucket,
  bag,
  barrel,
  boat,
  sofa,
  tent,
  cupboard,
  fridge,
  oven,
  tree,
  bush,
  barn,
  hut,
  hay,
  castle,
  rock,
  treehouse,
  umbrella,
  window: windowArt,
  clock: clockArt,
  picture: pictureArt,
  lamp: lampArt,
  kite: kiteArt,
  flag: flagArt,
  birdhouse: birdhouseArt,
}

/** The colour a thing has when nobody asks for another. */
const OWN: Record<ThingId, Tone> = {
  table: 'wood',
  chair: 'teal',
  bed: 'blue',
  bench: 'wood',
  cart: 'wood',
  log: 'wood',
  mat: 'red',
  box: 'purple',
  basket: 'wood',
  tub: 'teal',
  pot: 'red',
  bucket: 'blue',
  bag: 'green',
  barrel: 'wood',
  boat: 'red',
  sofa: 'teal',
  tent: 'yellow',
  cupboard: 'pink',
  fridge: 'teal',
  oven: 'red',
  tree: 'green',
  bush: 'green',
  barn: 'red',
  hut: 'blue',
  hay: 'yellow',
  castle: 'yellow',
  rock: 'blue',
  treehouse: 'red',
  umbrella: 'red',
  window: 'yellow',
  clock: 'red',
  picture: 'purple',
  lamp: 'teal',
  kite: 'pink',
  flag: 'blue',
  birdhouse: 'red',
}

/** One of its two layers. In a kitchen the pot is a cooking pot. */
export function ThingArt({
  id,
  layer,
  look = {},
  cooking,
}: {
  id: ThingId
  layer: 'back' | 'front'
  look?: Look
  cooking?: boolean
}) {
  const draw = id === 'pot' && cooking ? cookingPot : DRAWN[id]
  const art = draw(PAINTS[look.tone ?? OWN[id]], look)[layer]
  return art ? (
    <svg viewBox="0 0 100 100" className={`hide-art ${layer}`} aria-hidden="true" focusable="false">
      {art}
    </svg>
  ) : null
}
