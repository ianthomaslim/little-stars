/** The small animals that come to the garden, drawn by hand. They look to the right; the other way they are turned round. */
import type { ReactNode } from 'react'
import { Ball, CarrotRoot, Soft } from './BloomArt'
import type { Animal } from './gardenguests'

const Svg = ({ box, className, children }: { box: string; className?: string; children: ReactNode }) => (
  <svg viewBox={box} className={className} aria-hidden="true" focusable="false">
    {children}
  </svg>
)

const INK = '#3a2536'

const Eye = ({ x, y, r = 1.9 }: { x: number; y: number; r?: number }) => (
  <>
    <circle cx={x} cy={y} r={r} fill={INK} />
    <circle cx={x + r * 0.32} cy={y - r * 0.36} r={r * 0.36} fill="#fff" />
  </>
)

const WINGS = [
  { main: '#ff8fc4', spot: '#fff0a8', low: '#b57bf0' },
  { main: '#5fbcff', spot: '#ffffff', low: '#3f86e0' },
  { main: '#ffab3d', spot: '#fff3c9', low: '#f0693a' },
]

const Wing = ({ look }: { look: number }) => {
  const { main, spot, low } = WINGS[look % WINGS.length]
  return (
    <>
      <Soft d="M1 1C12 -1 23 4 20 14C17 22 4 18 1 4Z" fill={low} />
      <Soft d="M1 -1C5 -20 27 -26 28 -12C29 1 14 4 1 2Z" fill={main} />
      <circle cx={18.5} cy={-11.5} r={4} fill={spot} opacity={0.9} />
      <circle cx={12.5} cy={9} r={2.6} fill={spot} opacity={0.85} />
    </>
  )
}

const Butterfly = ({ look }: { look: number }) => (
  <>
    <span className="gar-wings">
      <Svg box="-30 -28 60 52">
        <Wing look={look} />
        <g transform="scale(-1 1)">
          <Wing look={look} />
        </g>
      </Svg>
    </span>
    <Svg box="-30 -28 60 52">
      <path
        d="M-1 -11C-3 -18 -7 -20 -9 -19M1 -11C3 -18 7 -20 9 -19"
        fill="none"
        stroke={INK}
        strokeWidth={1.5}
        strokeLinecap="round"
      />
      <ellipse cx={0} cy={1} rx={2.7} ry={11} fill="#6a4466" />
      <circle cx={0} cy={-10} r={3.6} fill="#6a4466" />
    </Svg>
  </>
)

const Bee = () => (
  <>
    <span className="gar-wings fast">
      <Svg box="-26 -26 52 48">
        <ellipse cx={-6} cy={-15} rx={6} ry={10.5} fill="#dff3ff" opacity={0.9} transform="rotate(-26 -6 -15)" />
        <ellipse cx={4} cy={-16} rx={6} ry={10.5} fill="#f2fbff" opacity={0.92} transform="rotate(10 4 -16)" />
      </Svg>
    </span>
    <Svg box="-26 -26 52 48">
      <path d="M-15 2L-22 4 -15 7Z" fill={INK} />
      <ellipse cx={0} cy={3} rx={17} ry={12} fill="#ffc92e" />
      <path
        d="M-9 -7C-12 0 -12 7 -9 13.4L-4.4 14.6C-8 7 -8 -1 -4.4 -8.6ZM0 -9C-3 0 -3 7 0 15L5 14.6C2 7 2 0 5 -8.6Z"
        fill={INK}
        opacity={0.88}
      />
      <ellipse cx={0} cy={3} rx={17} ry={12} fill="url(#gar-round)" />
      <Eye x={11} y={0.4} />
      <path d="M8.6 6Q11 8.6 13.4 6" stroke={INK} strokeWidth={1.3} fill="none" strokeLinecap="round" />
      <path
        d="M10 -7C11 -12 14 -14 17 -13M6 -8C7 -13 9 -16 12 -16"
        stroke={INK}
        strokeWidth={1.4}
        fill="none"
        strokeLinecap="round"
      />
    </Svg>
  </>
)

const Ladybird = () => (
  <Svg box="-22 -20 44 36">
    <path d="M-9 7v4M0 8v4M8 7v4" stroke={INK} strokeWidth={2.4} strokeLinecap="round" />
    <path d="M13 -4C14 -9 17 -11 19 -10" stroke={INK} strokeWidth={1.5} fill="none" strokeLinecap="round" />
    <circle cx={12.5} cy={2} r={6.6} fill={INK} />
    <circle cx={15} cy={0.6} r={2.2} fill="#fff" />
    <circle cx={15.6} cy={0.8} r={1.2} fill={INK} />
    <Soft d="M-17 8C-18 -13 11 -17 12 8C6 9.6 -11 9.6 -17 8Z" fill="#f0453c" />
    <path d="M-4 -8.4C-3 -2 -3 4 -4 9" stroke={INK} strokeWidth={1.4} fill="none" opacity={0.75} />
    <circle cx={-10} cy={-0.6} r={2.7} fill={INK} />
    <circle cx={-9} cy={5.6} r={2} fill={INK} />
    <circle cx={2.4} cy={-3.6} r={2.7} fill={INK} />
    <circle cx={4} cy={4} r={2.3} fill={INK} />
  </Svg>
)

const Snail = () => (
  <Svg box="-26 -26 54 42">
    <g className="gar-slug">
      <path
        d="M14 0C15 -7 15 -10 14 -14M19 0C21 -7 22 -9 23 -12"
        stroke="#e8b27a"
        strokeWidth={2.6}
        fill="none"
        strokeLinecap="round"
      />
      <circle cx={14} cy={-15} r={2.9} fill="#fff" />
      <circle cx={14.6} cy={-15} r={1.5} fill={INK} />
      <circle cx={23.4} cy={-13} r={2.9} fill="#fff" />
      <circle cx={24} cy={-13} r={1.5} fill={INK} />
      <Soft d="M-23 12C-16 6 0 8 9 3C11 -3 22 -4 23 3C23 10 18 13 12 13H-20C-23 13 -24 12.6 -23 12Z" fill="#f0c08a" />
      <path d="M16 6Q18.6 7.6 20.6 5.4" stroke={INK} strokeWidth={1.2} fill="none" strokeLinecap="round" />
    </g>
    <Ball x={-4} y={-4} r={14} fill="#c77be0" />
    <path
      d="M-4 -4C-2 -7 2 -4 0 -1C-3 4 -11 0 -10 -6C-9 -13 1 -14 5 -7C7 -2 6 4 2 7"
      fill="none"
      stroke="#8a46ab"
      strokeWidth={2.6}
      strokeLinecap="round"
      opacity={0.8}
    />
  </Svg>
)

/** Upright, as it stands when it waits for a carrot, and when it dances with one. */
const Rabbit = ({ carrot }: { carrot?: boolean }) => (
  <Svg box="-30 -66 60 70">
    <circle cx={-14} cy={-7} r={5.4} fill="#fff" />
    <Soft d="M-7 -42C-14 -52 -14 -64 -8 -65C-2 -65 -1 -52 -2 -43Z" fill="#f3e9e2" />
    <Soft d="M7 -42C14 -52 14 -64 8 -65C2 -65 1 -52 2 -43Z" fill="#f3e9e2" />
    <path
      d="M-6.4 -46C-10 -53 -10 -60 -8 -61C-5 -60 -4 -53 -4.4 -46ZM6.4 -46C10 -53 10 -60 8 -61C5 -60 4 -53 4.4 -46Z"
      fill="#ffb3c4"
    />
    <ellipse cx={-7.4} cy={0} rx={7.6} ry={3.8} fill="#e9dad0" />
    <ellipse cx={7.4} cy={0} rx={7.6} ry={3.8} fill="#e9dad0" />
    <Soft d="M0 -28C11 -28 14 -12 13 -5C12 1 -12 1 -13 -5C-14 -12 -11 -28 0 -28Z" fill="#f3e9e2" />
    <ellipse cx={0} cy={-10} rx={7} ry={8} fill="#fff" opacity={0.85} />
    <Soft
      d="M0 -47C12 -47 15 -39 14.4 -33C13.6 -26 7 -23 0 -23C-7 -23 -13.6 -26 -14.4 -33C-15 -39 -12 -47 0 -47Z"
      fill="#f7eee8"
    />
    <Eye x={-5.4} y={-36} r={2.1} />
    <Eye x={5.4} y={-36} r={2.1} />
    <circle cx={-9.6} cy={-31.4} r={2.5} fill="#ffb3c4" opacity={0.75} />
    <circle cx={9.6} cy={-31.4} r={2.5} fill="#ffb3c4" opacity={0.75} />
    <path d="M-1.9 -33.4H1.9L0 -31.4Z" fill="#f0718e" stroke="#f0718e" strokeWidth={1.2} strokeLinejoin="round" />
    <path
      d="M0 -31.4V-29.8M0 -29.8C-1 -28 -3 -28 -3.6 -29.2M0 -29.8C1 -28 3 -28 3.6 -29.2"
      stroke={INK}
      strokeWidth={1.1}
      fill="none"
      strokeLinecap="round"
    />
    {carrot && (
      <g transform="translate(0 -17) rotate(68) scale(0.62)">
        <path
          d="M0 -12C-3 -19 -9 -20 -10 -24M0 -12C0 -19 1 -22 0 -28M0 -12C3 -19 9 -19 10 -24"
          stroke="#57b045"
          strokeWidth={4.4}
          fill="none"
          strokeLinecap="round"
        />
        <CarrotRoot />
      </g>
    )}
    <ellipse
      cx={-7.6}
      cy={-17}
      rx={3.6}
      ry={5}
      fill="#fff"
      transform={carrot ? 'rotate(-40 -7.6 -17)' : 'rotate(-16 -7.6 -17)'}
    />
    <ellipse
      cx={7.6}
      cy={-17}
      rx={3.6}
      ry={5}
      fill="#fff"
      transform={carrot ? 'rotate(40 7.6 -17)' : 'rotate(16 7.6 -17)'}
    />
  </Svg>
)

const Bird = () => (
  <Svg box="-28 -28 56 46">
    <path d="M-4 11v5M4 11v5M-6.4 16.4h5M1.6 16.4h5" stroke="#e08a2e" strokeWidth={2} strokeLinecap="round" />
    <path d="M-12 2C-20 -2 -26 -2 -27 2C-22 8 -16 9 -10 8Z" fill="#2c74c4" />
    <path d="M15 -9L25 -6 15 -2.6Z" fill="#ffb02e" stroke="#ffb02e" strokeWidth={1.6} strokeLinejoin="round" />
    <Soft d="M4 -20C15 -20 18 -11 16 -3C14 8 6 13 -2 13C-11 13 -16 6 -15 -1C-13 -10 -6 -20 4 -20Z" fill="#4fa4ee" />
    <path d="M14 1C12 9 6 12.4 0 12.6C2 5 7 0 14 1Z" fill="#fff2dc" />
    <path d="M-12 -3C-4 -7 4 -2 4 3C0 9 -10 8 -14 3Z" fill="#2f7fd2" />
    <Eye x={8.6} y={-11} r={2.2} />
    <circle cx={11} cy={-5.6} r={2.3} fill="#ff9db0" opacity={0.7} />
  </Svg>
)

const SPINES = Array.from({ length: 15 }, (_, i) => {
  const a = Math.PI * (1.06 - i * 0.063)
  const p = (r: number, off = 0) =>
    `${(-4 - Math.cos(a + off) * -r).toFixed(1)} ${(6 - Math.sin(a + off) * r).toFixed(1)}`
  return `M${p(13, -0.12)}L${p(22.5)} ${p(13, 0.12)}Z`
}).join('')

const Hedgehog = () => (
  <>
    <Svg box="-30 -22 60 38" className="gar-awake">
      <path d="M-12 11v3.6M-4 12v3.6M8 12v3.6M14 11v3.6" stroke="#a8795a" strokeWidth={3.6} strokeLinecap="round" />
      <path d={SPINES} fill="#6e4a38" stroke="#6e4a38" strokeWidth={2} strokeLinejoin="round" />
      <Soft d="M-22 9C-24 -14 6 -18 12 4C12 9 8 12 2 12H-16C-20 12 -22 11 -22 9Z" fill="#8a6049" />
      <Soft d="M6 -3C13 -6 18 2 27 5C28 9 20 13 10 13C2 13 1 1 6 -3Z" fill="#f0cba4" />
      <circle cx={27} cy={5.4} r={2.9} fill={INK} />
      <Eye x={15.6} y={2.6} />
      <circle cx={13} cy={8} r={2.4} fill="#ff9db0" opacity={0.7} />
      <circle cx={5.4} cy={-2} r={3.6} fill="#e0b489" />
    </Svg>
    <Svg box="-30 -22 60 38" className="gar-rolled">
      <path
        d={Array.from({ length: 18 }, (_, i) => {
          const a = (i / 18) * Math.PI * 2
          const p = (r: number, off = 0) =>
            `${(Math.cos(a + off) * r).toFixed(1)} ${(Math.sin(a + off) * r - 2).toFixed(1)}`
          return `M${p(12, -0.15)}L${p(18)} ${p(12, 0.15)}Z`
        }).join('')}
        fill="#6e4a38"
        stroke="#6e4a38"
        strokeWidth={2}
        strokeLinejoin="round"
      />
      <Ball x={0} y={-2} r={14} fill="#8a6049" />
      <ellipse cx={3} cy={2} rx={7} ry={5.4} fill="#f0cba4" />
      <path d="M0 1Q2 3 4 1" stroke={INK} strokeWidth={1.4} fill="none" strokeLinecap="round" />
      <circle cx={9} cy={2.6} r={2.2} fill={INK} />
    </Svg>
  </>
)

/** It looks out of its hole when she taps the soil. */
export const Worm = () => (
  <Svg box="-16 -34 32 40">
    <path d="M0 -3V-16C0 -24 2 -25 3 -25" fill="none" stroke="#e5788c" strokeWidth={11} strokeLinecap="round" />
    <path d="M-5 -4H5M-5 -10H5" stroke="#c95a72" strokeWidth={1.3} opacity={0.6} />
    <path
      d="M-1.6 -3V-16C-1.6 -23 1 -25 2 -26"
      fill="none"
      stroke="#ffb0bd"
      strokeWidth={3}
      strokeLinecap="round"
      opacity={0.8}
    />
    <Eye x={0} y={-25} r={1.6} />
    <Eye x={6} y={-25} r={1.6} />
    <path d="M1 -20.6Q3 -18.6 5 -20.6" stroke={INK} strokeWidth={1.2} fill="none" strokeLinecap="round" />
    <ellipse cx={0} cy={3} rx={13} ry={4} fill="#4a2a16" />
    <path d="M-13 3C-9 7 9 7 13 3C9 4.6 -9 4.6 -13 3Z" fill="#7a4a2c" />
  </Svg>
)

export function CritterArt({ animal, look = 0, carrot }: { animal: Animal; look?: number; carrot?: boolean }) {
  switch (animal) {
    case 'butterfly':
      return <Butterfly look={look} />
    case 'bee':
      return <Bee />
    case 'ladybird':
      return <Ladybird />
    case 'snail':
      return <Snail />
    case 'rabbit':
      return <Rabbit carrot={carrot} />
    case 'bird':
      return <Bird />
    case 'hedgehog':
      return <Hedgehog />
  }
}
