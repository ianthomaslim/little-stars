/**
 * The furniture of the Little House, drawn by hand. Two units of a picture are one unit of the house (see house.ts).
 * What somebody can be in or behind has a back and a front, and they are between the two.
 */
import type { ReactNode } from 'react'
import { PIECES, type PieceId } from './house'

export type PieceState = {
  /** The doors of the wardrobe or the fridge. */
  open?: boolean
  /** The radio plays, the pot cooks, the water runs. */
  on?: boolean
  /** Which places are taken. */
  full?: readonly boolean[]
}
type Layers = { back?: ReactNode; front?: ReactNode }

const WOOD = { main: '#d79f58', dark: '#ac763c', light: '#efc284' }

const Ground = ({ x, y, r }: { x: number; y: number; r: number }) => (
  <ellipse cx={x} cy={y} rx={r} ry={r * 0.09 + 2} fill="#3b2a55" opacity={0.16} />
)

/** A star, 10 high. */
const Star = ({ x, y, s = 1, fill }: { x: number; y: number; s?: number; fill: string }) => (
  <path
    d="M0 -5L1.5 -1.7 5 -1.4 2.4 1 3.1 4.5 0 2.7 -3.1 4.5 -2.4 1 -5 -1.4 -1.5 -1.700z"
    transform={`translate(${x} ${y}) scale(${s})`}
    fill={fill}
    stroke={fill}
    strokeWidth={0.9}
    strokeLinejoin="round"
  />
)

/** One of the two beds: the blanket lies flat, or over whoever is under it. */
const blanket = (y: number, full: boolean, main: string, dark: string, light: string) => (
  <g key={y}>
    <path
      d={
        full
          ? `M52 ${y + 10}V${y - 12}Q54 ${y - 25} 70 ${y - 26}H100Q117 ${y - 25} 117 ${y - 10}V${y + 10}z`
          : `M46 ${y + 10}V${y + 1}Q47 ${y - 6} 55 ${y - 6}H110Q117 ${y - 6} 117 ${y}V${y + 10}z`
      }
      fill={main}
    />
    <path
      d={
        full
          ? `M52 ${y + 10}V${y - 12}Q54 ${y - 25} 70 ${y - 26}H74Q63 ${y - 23} 62 ${y - 10}V${y + 10}z`
          : `M46 ${y + 10}V${y + 1}Q47 ${y - 6} 55 ${y - 6}H60Q56 ${y - 5} 56 ${y + 1}V${y + 10}z`
      }
      fill={light}
    />
    {[74, 88, 102].map((x, i) => (
      <Star key={x} x={x} y={full ? y - 8 - (i % 2) * 7 : y + 2} s={full ? 0.9 : 0.6} fill={light} />
    ))}
    <path d={`M47 ${y + 9.5}H117`} stroke={dark} strokeWidth={2} opacity={0.35} />
  </g>
)

const bunk = ({ full = [] }: PieceState): Layers => ({
  back: (
    <>
      <Ground x={64} y={142} r={62} />
      {[49, 117].map((y, i) => (
        <g key={y}>
          <path d={`M10 ${y - 30}h108v34H10z`} fill={i ? '#e9d2b0' : '#f3dfc0'} opacity={0.55} />
          <rect x={8} y={y - 5} width={112} height={12} rx={4} fill="#fffaf0" />
          <rect x={12} y={y - 13} width={34} height={12} rx={6} fill="#fff" />
          <path d={`M17 ${y - 4}q12 4 24 0`} fill="none" stroke="#d9d3ea" strokeWidth={1.6} strokeLinecap="round" />
        </g>
      ))}
    </>
  ),
  front: (
    <>
      {blanket(49, full[1] ?? false, '#ff9db5', '#d9668a', '#ffc9d8')}
      {blanket(117, full[0] ?? false, '#6fb4f2', '#3f7fc4', '#a9d5fb')}
      {[54, 122].map((y) => (
        <g key={y}>
          <rect x={5} y={y} width={118} height={11} rx={4} fill={WOOD.main} />
          <path d={`M10 ${y + 9}H118`} stroke={WOOD.dark} strokeWidth={2} strokeLinecap="round" opacity={0.4} />
        </g>
      ))}
      <path
        d="M2 12q0 -6 5 -6t5 6v130q0 2 -2 2H4q-2 0 -2 -2zM116 12q0 -6 5 -6t5 6v130q0 2 -2 2h-6q-2 0 -2 -2z"
        fill={WOOD.main}
      />
      <circle cx={7} cy={6} r={5} fill={WOOD.light} />
      <circle cx={121} cy={6} r={5} fill={WOOD.light} />
      <g stroke={WOOD.dark} strokeLinecap="round" fill="none">
        <path d="M92 50V143M110 50V143" strokeWidth={4.6} />
        <path d="M92 72h18M92 88h18M92 104h18M92 130h18" strokeWidth={3.6} />
      </g>
    </>
  ),
})

const wardrobe = ({ open }: PieceState): Layers => ({
  back: (
    <>
      <Ground x={38} y={114} r={38} />
      <path d="M10 108h9v8h-9zM57 108h9v8h-9z" fill="#b55b86" />
      <rect x={5} y={8} width={66} height={103} rx={5} fill="#f391b2" />
      <path d="M0 8q0 -5 5 -5 33 -6 66 0 5 0 5 5v4H0z" fill="#d66a90" />
      {open ? (
        <>
          <rect x={11} y={18} width={54} height={86} rx={3} fill="#7b4563" />
          <path d="M12 27h52" stroke="#e0b0c6" strokeWidth={2.6} />
          {(
            [
              [20, '#4b8dff'],
              [33, '#ffcf3f'],
              [46, '#43b86a'],
              [57, '#a77bf0'],
            ] as const
          ).map(([x, colour], i) => (
            <path
              key={x}
              d={`M${x} 27v5l-7 6 3 5v${i % 2 ? 26 : 34}h9v${i % 2 ? -26 : -34}l3 -5 -7 -6`}
              fill={colour}
            />
          ))}
          <path d="M11 18L-2 13V113L11 104zM65 18L78 13V113L65 104z" fill="#fcc7d8" />
          <path d="M11 18L-2 13V113L11 104zM65 18L78 13V113L65 104z" fill="none" stroke="#d66a90" strokeWidth={2} />
        </>
      ) : (
        <>
          <rect x={11} y={18} width={26} height={86} rx={3} fill="#fcc7d8" />
          <rect x={39} y={18} width={26} height={86} rx={3} fill="#fcc7d8" />
          <Star x={24} y={40} s={1.7} fill="#fff" />
          <Star x={52} y={40} s={1.7} fill="#fff" />
          <circle cx={33} cy={62} r={2.8} fill="#d66a90" />
          <circle cx={43} cy={62} r={2.8} fill="#d66a90" />
          <path d="M15 24v22M43 24v22" stroke="#fff" strokeWidth={2.2} strokeLinecap="round" opacity={0.6} />
        </>
      )}
    </>
  ),
})

/** Foam along the edge of the tub. */
const FOAM = [
  [18, 7],
  [30, 9],
  [43, 6],
  [56, 9],
  [70, 7],
  [84, 9],
  [97, 6],
  [110, 9],
  [123, 7],
] as const

const tub = ({ on, full = [] }: PieceState): Layers => ({
  back: (
    <>
      <Ground x={74} y={54} r={68} />
      <g stroke="#9aa7bd" fill="none" strokeLinecap="round">
        <path d="M137 12V-52q0 -14 -15 -14h-10" strokeWidth={4.6} />
      </g>
      <path d="M96 -62h24l5 9H91z" fill="#b9c4d6" />
      <ellipse cx={74} cy={6} rx={68} ry={8} fill="#2c908a" />
      <ellipse cx={74} cy={8} rx={62} ry={5.5} fill={on || full.some(Boolean) ? '#a9def5' : '#3f4c66'} />
    </>
  ),
  front: (
    <>
      <path d="M26 46l-7 9M122 46l7 9" stroke="#e8b64c" strokeWidth={6} strokeLinecap="round" />
      <path d="M6 6q68 14 136 0l-7 32q-3 12 -15 12H28q-12 0 -15 -12z" fill="#43bab0" />
      <path d="M9 20q65 13 130 0l-2 9q-63 12 -126 0z" fill="#2c908a" opacity={0.35} />
      <path d="M17 18l4 22" stroke="#fff" strokeWidth={4} strokeLinecap="round" opacity={0.4} />
      <path d="M6 6q68 14 136 0" fill="none" stroke="#93ded7" strokeWidth={7} strokeLinecap="round" />
      {(on || full.some(Boolean)) &&
        FOAM.map(([x, r], i) => (
          <g key={x}>
            <circle
              cx={x}
              cy={6 + Math.sin((x / 148) * Math.PI) * 4 - r * 0.5}
              r={r}
              fill={i % 2 ? '#fff' : '#eef8ff'}
            />
            <circle cx={x - r * 0.3} cy={3 + Math.sin((x / 148) * Math.PI) * 4 - r * 0.7} r={r * 0.22} fill="#cfe9fb" />
          </g>
        ))}
    </>
  ),
})

const sink = ({ on }: PieceState): Layers => ({
  back: (
    <>
      <Ground x={32} y={134} r={24} />
      <ellipse cx={32} cy={32} rx={25} ry={31} fill="#e8b64c" />
      <ellipse cx={32} cy={32} rx={20.5} ry={26.5} fill="#cfeefb" />
      <path d="M20 38L36 12M27 46L46 16" stroke="#fff" strokeWidth={4} strokeLinecap="round" opacity={0.8} />
      <path d="M24 92h16l4 38q0 5 -5 5H25q-5 0 -5 -5z" fill="#dfe6f2" />
      <path d="M32 84V72q0 -6 6 -6" fill="none" stroke="#9aa7bd" strokeWidth={4.6} strokeLinecap="round" />
      <circle cx={27} cy={76} r={3.2} fill="#e8584f" />
      <circle cx={42} cy={76} r={3.2} fill="#4f93e6" />
      {on && <path d="M38 69v17" stroke="#7cc8f5" strokeWidth={4} strokeLinecap="round" />}
      <path d="M4 82h56q0 20 -20 20H24Q4 102 4 82z" fill="#fff" />
      <path d="M4 82h56q0 4 -1 7 -27 5 -54 0 -1 -3 -1 -7z" fill="#dfe6f2" />
      <rect x={1} y={79} width={62} height={6.5} rx={3.2} fill="#fff" stroke="#d3dcec" strokeWidth={1} />
    </>
  ),
})

const fridge = ({ open }: PieceState): Layers => ({
  back: (
    <>
      <Ground x={32} y={114} r={33} />
      <path d="M10 108h9v7h-9zM45 108h9v7h-9z" fill="#5a6079" />
      <rect x={3} y={2} width={58} height={109} rx={10} fill="#43bab0" />
      {open ? (
        <>
          <rect x={8} y={8} width={48} height={97} rx={5} fill="#fffbe6" />
          <path d="M8 36h48M8 62h48M8 84h48" stroke="#c9dfe0" strokeWidth={3} />
          <path d="M14 36v-9q0 -3 3 -3h2v-5h4v5h2q3 0 3 3v9z" fill="#fff" stroke="#9cc4e8" strokeWidth={1.4} />
          <circle cx={41} cy={30} r={6} fill="#e8584f" />
          <path d="M13 62q0 -10 12 -10t12 10z" fill="#f9c846" />
          <circle cx={46} cy={57} r={5} fill="#ff9e3d" />
          <path d="M14 84l16 -11 12 11z" fill="#ffd95e" />
          <rect x={14} y={90} width={34} height={11} rx={3} fill="#9fd894" />
          <path d="M8 8L-9 2V111L8 105z" fill="#93ded7" />
          <path d="M8 8L-9 2V111L8 105z" fill="none" stroke="#2c908a" strokeWidth={2} />
        </>
      ) : (
        <>
          <path d="M50 2q11 0 11 11v87q0 11 -11 11z" fill="#2c908a" opacity={0.35} />
          <path d="M3 40h58" stroke="#2c908a" strokeWidth={2.6} opacity={0.7} />
          <path d="M12 17v13M12 50v24" stroke="#fff" strokeWidth={5} strokeLinecap="round" />
          <path d="M40 15c-6 -5 -11 2 -5 7l5 5 5 -5c6 -5 1 -12 -5 -7z" fill="#e8584f" />
          <rect x={26} y={52} width={24} height={19} rx={2} fill="#fff" />
          <circle cx={33} cy={59} r={3} fill="#f9c846" />
          <path d="M27 69l7 -5 5 3 4 -6 6 8z" fill="#63b866" />
          <circle cx={38} cy={52} r={2.2} fill="#4f93e6" />
          <Star x={19} y={92} s={1} fill="#f9c846" />
        </>
      )}
    </>
  ),
})

const stove = ({ on }: PieceState): Layers => ({
  back: (
    <>
      <Ground x={32} y={91} r={32} />
      <path d="M8 84h8v6H8zM48 84h8v6h-8z" fill="#5a6079" />
      <rect x={2} y={32} width={60} height={54} rx={7} fill="#e8584f" />
      <rect x={-1} y={28} width={66} height={8} rx={4} fill="#5a6079" />
      {[13, 24, 35].map((x) => (
        <circle key={x} cx={x} cy={43} r={3.4} fill="#fff" />
      ))}
      <rect x={9} y={51} width={46} height={28} rx={6} fill="#f58e84" />
      <rect x={14} y={58} width={36} height={17} rx={4} fill="#5b3f52" />
      <path
        d="M14 71q7 -6 10 -1 4 -8 9 -1 5 -7 9 0 5 -4 8 1v1q0 4 -4 4H18q-4 0 -4 -4z"
        fill={on ? '#ffcf3f' : '#ff9e3d'}
      />
      <path d="M17 54.500h30" stroke="#fff" strokeWidth={3} strokeLinecap="round" />
      <path d="M12 8h40v14q0 7 -7 7H19q-7 0 -7 -7z" fill="#4f93e6" />
      <path d="M12 13H6M52 13h6" stroke="#3370bd" strokeWidth={4.6} strokeLinecap="round" />
      <path d="M17 14v9" stroke="#fff" strokeWidth={3} strokeLinecap="round" opacity={0.45} />
      <g className={`house-lid ${on ? 'on' : ''}`}>
        <rect x={10} y={4} width={44} height={6} rx={3} fill="#8fc0f6" />
        <circle cx={32} cy={2} r={3.4} fill="#3370bd" />
      </g>
    </>
  ),
})

const table = (): Layers => ({
  back: (
    <>
      <Ground x={52} y={50} r={52} />
      {[26, 78].map((x) => (
        <g key={x}>
          <path d={`M${x - 16} 48V-20M${x + 16} 48V-20`} stroke={WOOD.dark} strokeWidth={5} strokeLinecap="round" />
          <rect x={x - 17} y={-20} width={34} height={11} rx={5} fill="#43bab0" />
          <rect x={x - 15} y={-3} width={30} height={6} rx={3} fill={WOOD.light} />
        </g>
      ))}
    </>
  ),
  front: (
    <>
      <path d="M10 14h9v34q0 3 -3 3h-3q-3 0 -3 -3zM85 14h9v34q0 3 -3 3h-3q-3 0 -3 -3z" fill={WOOD.main} />
      <path d="M12 0h80q4 0 6 4l4 7H2l4 -7q2 -4 6 -4z" fill="#fff" />
      <path d="M12 0h80q4 0 6 4l4 7H2l4 -7q2 -4 6 -4z" fill="#e8584f" opacity={0.16} />
      <path
        d="M0 10h104v6q-6.5 6 -13 0 -6.5 6 -13 0 -6.5 6 -13 0 -6.5 6 -13 0 -6.5 6 -13 0 -6.5 6 -13 0 -6.5 6 -13 0 -6.5 6 -13 0z"
        fill="#e8584f"
      />
      <path d="M2 10.500h100" stroke="#fff" strokeWidth={1.6} opacity={0.5} />
    </>
  ),
})

const sofa = (): Layers => ({
  back: (
    <>
      <Ground x={72} y={84} r={70} />
      <path d="M22 78h9v8h-9zM113 78h9v8h-9z" fill={WOOD.dark} />
      <rect x={14} y={2} width={116} height={70} rx={20} fill="#9c80df" />
      <path d="M34 9h54" stroke="#fff" strokeWidth={3.6} strokeLinecap="round" opacity={0.35} />
      {[46, 72, 98].map((x) => (
        <circle key={x} cx={x} cy={26} r={2.7} fill="#775abb" opacity={0.65} />
      ))}
      <rect x={22} y={48} width={51} height={21} rx={9} fill="#c9b8f2" />
      <rect x={71} y={48} width={51} height={21} rx={9} fill="#c9b8f2" />
      <rect x={18} y={64} width={108} height={17} rx={6} fill="#775abb" />
      <rect x={2} y={32} width={26} height={49} rx={12} fill="#9c80df" />
      <rect x={116} y={32} width={26} height={49} rx={12} fill="#9c80df" />
      <path
        d="M9 40q6 -4 12 0M123 40q6 -4 12 0"
        fill="none"
        stroke="#fff"
        strokeWidth={3}
        strokeLinecap="round"
        opacity={0.4}
      />
    </>
  ),
})

const radio = ({ on }: PieceState): Layers => ({
  back: (
    <>
      <Ground x={32} y={91} r={33} />
      <path d="M8 84h7v7H8zM49 84h7v7h-7z" fill={WOOD.dark} />
      <rect x={1} y={46} width={62} height={41} rx={5} fill={WOOD.main} />
      <rect x={6} y={52} width={24} height={29} rx={3} fill={WOOD.light} />
      <rect x={34} y={52} width={24} height={29} rx={3} fill={WOOD.light} />
      <circle cx={26} cy={67} r={2.4} fill={WOOD.dark} />
      <circle cx={38} cy={67} r={2.4} fill={WOOD.dark} />
      <rect x={-1} y={43} width={66} height={6} rx={3} fill={WOOD.light} />
      <path d="M44 16L56 -4" stroke="#9aa7bd" strokeWidth={2.6} strokeLinecap="round" />
      <circle cx={56} cy={-5} r={2.6} fill="#e8584f" />
      <rect x={8} y={14} width={48} height={30} rx={8} fill="#e8584f" />
      <circle cx={23} cy={29} r={10} fill="#5b3f52" />
      <circle cx={23} cy={29} r={6.5} fill={on ? '#ffcf3f' : '#8a6a80'} />
      <rect x={37} y={20} width={14} height={7} rx={2} fill={on ? '#fff3b8' : '#fff'} />
      <circle cx={40} cy={35} r={3} fill="#fff" />
      <circle cx={49} cy={35} r={3} fill="#fff" />
    </>
  ),
})

const LEAVES = '#63b866'
const swing = (): Layers => ({
  back: (
    <>
      <Ground x={30} y={182} r={28} />
      <path d="M20 182q5 -50 1 -104h19q-4 54 3 104z" fill="#9c6a3c" />
      <path d="M31 84Q70 72 114 78" fill="none" stroke="#9c6a3c" strokeWidth={10} strokeLinecap="round" />
      <path
        d="M25 180q3 -48 1 -92"
        fill="none"
        stroke="#7d5230"
        strokeWidth={2.6}
        strokeLinecap="round"
        opacity={0.5}
      />
      <circle cx={28} cy={48} r={34} fill={LEAVES} />
      <circle cx={62} cy={34} r={34} fill={LEAVES} />
      <circle cx={94} cy={48} r={28} fill={LEAVES} />
      <circle cx={50} cy={62} r={22} fill={LEAVES} />
      <circle cx={78} cy={60} r={20} fill={LEAVES} />
      <path
        d="M10 40q4 -16 18 -18M46 20q8 -12 22 -9M88 32q10 -6 18 4"
        fill="none"
        stroke="#9fd894"
        strokeWidth={5}
        strokeLinecap="round"
      />
      {[
        [22, 58],
        [50, 44],
        [72, 28],
        [98, 56],
        [66, 66],
      ].map(([x, y]) => (
        <g key={x}>
          <circle cx={x} cy={y} r={5} fill="#e8584f" />
          <circle cx={x - 1.6} cy={y - 1.6} r={1.4} fill="#ffc3bd" />
        </g>
      ))}
    </>
  ),
})

/** The swing itself: it hangs from the branch and moves with whoever is on it. */
export const Ropes = () => (
  <svg viewBox="0 0 40 92" aria-hidden="true">
    <path d="M5 0V84M35 0V84" stroke="#e6c48b" strokeWidth={2.6} />
    <rect x={0} y={82} width={40} height={6.5} rx={3.2} fill="#e8584f" />
  </svg>
)

const slide = (): Layers => ({
  back: (
    <>
      <Ground x={64} y={126} r={60} />
      <path d="M84 40V124M112 40V124" stroke="#4f93e6" strokeWidth={6} strokeLinecap="round" />
      <path d="M84 58h28M84 74h28M84 90h28M84 106h28" stroke="#8fc0f6" strokeWidth={4.6} strokeLinecap="round" />
      <path d="M82 42V12M114 42V12" stroke="#4f93e6" strokeWidth={5} strokeLinecap="round" />
      <path d="M74 14L98 -6 122 14z" fill="#f9c846" />
      <path d="M98 -6V-20" stroke="#ac763c" strokeWidth={2.6} strokeLinecap="round" />
      <path d="M98 -20l15 5 -15 5z" fill="#e8584f" />
      <rect x={78} y={40} width={40} height={7} rx={3.5} fill="#3370bd" />
      <path d="M84 44Q62 52 46 84 32 112 4 118" fill="none" stroke="#dda01e" strokeWidth={17} strokeLinecap="round" />
      <path d="M84 42Q62 50 46 82 32 110 4 116" fill="none" stroke="#f9c846" strokeWidth={13} strokeLinecap="round" />
      <path d="M80 40Q60 49 43 80 30 106 6 112" fill="none" stroke="#fde28f" strokeWidth={4} strokeLinecap="round" />
    </>
  ),
})

const pool = (): Layers => ({
  back: (
    <>
      <Ground x={62} y={40} r={62} />
      <ellipse cx={62} cy={14} rx={58} ry={12} fill="#f9c846" />
      <ellipse cx={62} cy={15} rx={51} ry={8.5} fill="#6cc6f2" />
      <path
        d="M26 14q8 -4 16 0t16 0M70 18q8 -4 16 0"
        fill="none"
        stroke="#d3f0ff"
        strokeWidth={2.6}
        strokeLinecap="round"
      />
    </>
  ),
  front: (
    <>
      <path d="M11 18q51 14 102 0 5 6 5 11 0 14 -56 14T6 29q0 -5 5 -11z" fill="#6cc6f2" opacity={0.55} />
      <path d="M4 15q0 12 58 12t58 -12q5 5 3 10 -3 11 -61 11T1 25q-2 -5 3 -10z" fill="#f9c846" />
      <path d="M2 27q4 10 60 10t60 -10q3 4 1 8 -5 9 -61 9T1 35q-2 -4 1 -8z" fill="#e8584f" />
      <path d="M12 22q14 4 34 5" fill="none" stroke="#fff" strokeWidth={2.6} strokeLinecap="round" opacity={0.6} />
      {[22, 48, 76, 102].map((x, i) => (
        <Star key={x} x={x} y={i % 3 ? 40 : 37} s={0.75} fill="#fde28f" />
      ))}
    </>
  ),
})

const DRAWN: Record<PieceId, (state: PieceState) => Layers> = {
  bunk,
  wardrobe,
  tub,
  sink,
  fridge,
  stove,
  table,
  sofa,
  radio,
  swing,
  slide,
  pool,
}

/** One layer of a piece. Parts of it may stick out of its box: the shower, the backs of the chairs. */
export function PieceArt({ id, layer, state = {} }: { id: PieceId; layer: 'back' | 'front'; state?: PieceState }) {
  const art = DRAWN[id](state)[layer]
  const { w, h } = PIECES[id]
  return art ? (
    <svg viewBox={`0 0 ${w * 2} ${h * 2}`} className={`house-art ${layer}`} aria-hidden="true" focusable="false">
      {art}
    </svg>
  ) : null
}

/** A window: what is behind it is the sky of the house. */
export const WindowArt = ({ night }: { night: boolean }) => (
  <svg viewBox="0 0 72 60" aria-hidden="true">
    <rect x={9} y={5} width={54} height={46} rx={4} fill="#fff" />
    <rect x={13} y={9} width={46} height={38} rx={2} fill={night ? '#2c3570' : '#a9ddf7'} />
    {night ? (
      <>
        <path d="M45 14a8 8 0 1 0 7 11 7 7 0 0 1 -7 -11z" fill="#ffe27a" />
        <circle cx={22} cy={18} r={1.4} fill="#fff" />
        <circle cx={30} cy={30} r={1.2} fill="#fff" />
        <circle cx={20} cy={38} r={1.2} fill="#fff" />
        <path d="M13 47q12 -10 24 -3 11 -6 22 0v3z" fill="#3f4f86" />
      </>
    ) : (
      <>
        <circle cx={47} cy={19} r={5.5} fill="#ffe27a" />
        <path d="M13 47q12 -12 24 -4 11 -8 22 0v4z" fill="#8fd07f" />
      </>
    )}
    <path d="M36 9v38M13 28h46" stroke="#fff" strokeWidth={3.4} />
    <path d="M4 6q5 22 -1 44 11 -2 15 -18 3 -14 1 -26zM68 6q-5 22 1 44 -11 -2 -15 -18 -3 -14 -1 -26z" fill="#f9c846" />
    <rect x={1} y={3} width={70} height={5} rx={2.5} fill={WOOD.main} />
  </svg>
)

/** The lamp that hangs in every room. */
export const LampArt = ({ on }: { on: boolean }) => (
  <svg viewBox="0 0 40 40" aria-hidden="true">
    <path d="M20 0v14" stroke="#8c84a8" strokeWidth={2.6} />
    <path d="M14 30h12q-1 8 -6 8t-6 -8z" fill={on ? '#ffe27a' : '#cfc8de'} />
    <path d="M14 12h12l10 17q1 3 -2 3H6q-3 0 -2 -3z" fill="#43bab0" />
    <path d="M17 15h4l-3 14h-7z" fill="#fff" opacity={0.35} />
  </svg>
)

/** The kitchen clock. It shows the real time. */
export function ClockArt({ hours, minutes }: { hours: number; minutes: number }) {
  return (
    <svg viewBox="0 0 40 40" aria-hidden="true">
      <circle cx={20} cy={20} r={18.5} fill="#e8584f" />
      <circle cx={20} cy={20} r={14.8} fill="#fff" />
      {Array.from({ length: 12 }, (_, i) => (
        <path
          key={i}
          d={i % 3 ? 'M20 7v1.6' : 'M20 7v3'}
          transform={`rotate(${i * 30} 20 20)`}
          stroke="#8c84a8"
          strokeWidth={1.6}
          strokeLinecap="round"
        />
      ))}
      <path
        d="M20 20V12.5"
        transform={`rotate(${((hours % 12) + minutes / 60) * 30} 20 20)`}
        stroke="#2b2a4c"
        strokeWidth={3}
        strokeLinecap="round"
      />
      <path
        d="M20 20V9"
        transform={`rotate(${minutes * 6} 20 20)`}
        stroke="#4f93e6"
        strokeWidth={2}
        strokeLinecap="round"
      />
      <circle cx={20} cy={20} r={1.8} fill="#e8584f" />
    </svg>
  )
}

/** The roof, drawn out to any width, with a chimney and a small round window. */
export const RoofArt = () => (
  <>
    <svg viewBox="0 0 40 60" className="house-chimney" aria-hidden="true">
      <path d="M5 6h30v54H5z" fill="#b0605a" />
      <path d="M5 22h30M5 38h30M20 6v16M13 22v16M28 22v16" stroke="#8e4a45" strokeWidth={2} opacity={0.5} />
      <rect x={0} y={0} width={40} height={9} rx={2.5} fill="#8e4a45" />
    </svg>
    <svg viewBox="0 0 400 100" preserveAspectRatio="none" className="house-tiles" aria-hidden="true">
      <path d="M92 6Q96 0 104 0H296Q304 0 308 6L398 92Q402 100 393 100H7Q-2 100 2 92z" fill="#e8705f" />
      <path d="M73 24H327M54 43H346M34 62H366M15 81H385" stroke="#c9523f" strokeWidth={2.4} opacity={0.5} />
      <path d="M7 100Q-2 100 2 92L6 88H394L398 92Q402 100 393 100z" fill="#c9523f" />
    </svg>
    <svg viewBox="0 0 60 60" className="house-attic" aria-hidden="true">
      <circle cx={30} cy={30} r={28} fill="#fffaf0" />
      <circle cx={30} cy={30} r={22} className="house-pane" />
      <path d="M30 8v44M8 30h44" stroke="#fffaf0" strokeWidth={4} />
    </svg>
  </>
)
