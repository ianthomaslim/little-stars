/** Things that stand, hang or grow in one or two of the places. */
import { emojiUrl } from '../data/emoji'
import { Put } from './pieces'

const SUNFLOWER = emojiUrl('sunflower')

export const Mushroom = ({ x, y, s, c }: { x: number; y: number; s: number; c: string }) => (
  <Put x={x} y={y} s={s}>
    <path d="M-11 2q4-26-2-42h26q-6 16-2 42Z" fill="#fff3dd" />
    <path d="M-44-36Q-40-84 0-84T44-36Q0-24-44-36Z" fill={c} />
    <g fill="#fff" opacity={0.85}>
      <circle cx={-18} cy={-54} r={7} />
      <circle cx={8} cy={-66} r={8} />
      <circle cx={24} cy={-47} r={5.5} />
    </g>
  </Put>
)

export const Sunflower = ({ x, y, s }: { x: number; y: number; s: number }) => (
  <Put x={x} y={y} does="w-sway">
    <path d={`M0 2V${-s}`} stroke="#5ead6b" strokeWidth={6} strokeLinecap="round" />
    <path d={`M0 ${-s * 0.35}q22-20 32-6-10 16-32 14ZM0 ${-s * 0.55}q-22-20-32-6 10 16 32 14Z`} fill="#6dbd79" />
    <image href={SUNFLOWER} x={-30} y={-s - 32} width={60} height={60} />
  </Put>
)

export const Lily = ({ x, y, s = 1, blooms }: { x: number; y: number; s?: number; blooms?: boolean }) => (
  <Put x={x} y={y} s={s}>
    <path d="M0 0L30-9A32 12 0 1 0 31 5Z" fill="#7cc98a" />
    {blooms && <path d="M0-2q-16-6-14-16 8 2 10 8-2-12 4-16 6 4 4 16 2-6 10-8 2 10-14 16Z" fill="#ff9fc4" />}
  </Put>
)

export const Reeds = ({ x, y, s = 1 }: { x: number; y: number; s?: number }) => (
  <Put x={x} y={y} s={s} does="w-sway">
    <path
      d="M-16 4Q-14-50-26-82M0 4Q0-60 2-104M15 4Q14-48 24-76"
      stroke="#6dbd79"
      strokeWidth={5}
      fill="none"
      strokeLinecap="round"
    />
    <path d="M-4-104h12v-34q-6-9-12 0ZM-34-84l11-3-6-30q-8-6-11 2Z" fill="#a9744a" />
  </Put>
)

export const Wall = ({ c, upTo = 320 }: { c: string; upTo?: number }) => (
  <rect x={0} y={-900} width={1200} height={900 + upTo} fill={c} />
)

export const Skirting = ({ y, c = '#fff' }: { y: number; c?: string }) => (
  <rect x={0} y={y - 14} width={1200} height={14} fill={c} />
)

export const Rug = ({ x, y, w, c, rim }: { x: number; y: number; w: number; c: string; rim: string }) => (
  <g>
    <ellipse cx={x} cy={y} rx={w} ry={w * 0.16} fill={rim} />
    <ellipse cx={x} cy={y} rx={w * 0.88} ry={w * 0.125} fill={c} />
  </g>
)

export const Balloon = ({ x, y, c, does = 'w-float' }: { x: number; y: number; c: string; does?: string }) => (
  <Put x={x} y={y} does={does}>
    <path d="M0 0q-8-24 0-50t0-44" stroke="#c9b8c4" strokeWidth={2.4} fill="none" />
    <ellipse cx={0} cy={-122} rx={25} ry={30} fill={c} />
    <path d="M-5-90h10l-5-7Z" fill={c} />
    <path d="M-12-136q3-9 11-11" stroke="#fff" strokeWidth={4} fill="none" strokeLinecap="round" opacity={0.8} />
  </Put>
)

export const Present = ({ x, y, s = 1, c, band }: { x: number; y: number; s?: number; c: string; band: string }) => (
  <Put x={x} y={y} s={s} does="w-hop">
    <rect x={-26} y={-40} width={52} height={42} rx={3} fill={c} />
    <rect x={-30} y={-50} width={60} height={14} rx={3} fill={c} />
    <rect x={-6} y={-50} width={12} height={52} fill={band} />
    <path d="M0-50q-24-4-20-18 14-6 20 18 6-24 20-18 4 14-20 18Z" fill={band} />
  </Put>
)

export const Gear = ({ x, y, r, c, back }: { x: number; y: number; r: number; c: string; back?: boolean }) => (
  <Put x={x} y={y}>
    <g className={back ? 'w-turn w-back' : 'w-turn'}>
      <path
        d={Array.from({ length: 8 }, (_, i) => {
          const at = (i * Math.PI) / 4
          const edge = (turn: number, far: number) =>
            `${(Math.cos(at + turn) * far).toFixed(1)} ${(Math.sin(at + turn) * far).toFixed(1)}`
          return `M${edge(-0.26, r * 0.8)}L${edge(-0.17, r * 1.2)}L${edge(0.17, r * 1.2)}L${edge(0.26, r * 0.8)}Z`
        }).join('')}
        fill={c}
      />
      <circle r={r} fill={c} />
      <circle r={r * 0.42} fill="#eef3fb" />
    </g>
  </Put>
)

/** A strip of batik: one shape, again and again. */
export const Batik = ({ y, c, on }: { y: number; c: string; on: string }) => (
  <g>
    <rect x={0} y={y} width={1200} height={34} fill={c} />
    {Array.from({ length: 30 }, (_, i) => (
      <g key={i} transform={`translate(${i * 40 + 20} ${y + 17})`} fill={on}>
        <path d="M0-13Q9 0 0 13-9 0 0-13ZM-13 0Q0-9 13 0 0 9-13 0Z" />
        <circle cx={20} cy={-9} r={2.4} />
        <circle cx={20} cy={9} r={2.4} />
      </g>
    ))}
  </g>
)
