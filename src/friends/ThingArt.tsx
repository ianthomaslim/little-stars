/** Draws the things of things.ts. Each fills its own box, with what it stands on at the bottom. */
import type { ReactNode } from 'react'
import { THINGS, type ThingId } from './things'

const block = (x: number, y: number, w: number, h: number, colour: string, edge: string, turn = 0) => (
  <g key={`${x} ${y}`} transform={`translate(${x + w / 2} ${y + h / 2}) rotate(${turn})`}>
    <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={4} fill={edge} />
    <rect x={-w / 2} y={-h / 2} width={w} height={h - 4} rx={4} fill={colour} />
    <circle cy={-2} r={Math.min(w, h) * 0.2} fill="#fff" opacity={0.55} />
  </g>
)
const RED = ['#f0555b', '#cf3b45'] as const
const BLUE = ['#4b8dff', '#2f6cd6'] as const
const YELLOW = ['#ffcf3f', '#e6ad14'] as const
const GREEN = ['#43b86a', '#2f9552'] as const
const PURPLE = ['#a77bf0', '#8457cf'] as const

const roof = (x: number, y: number, turn = 0) => (
  <path
    d="M-20 10L-2 -12q2 -2 4 0L20 10z"
    transform={`translate(${x} ${y}) rotate(${turn})`}
    fill="#ff9a3d"
    stroke="#e57f1f"
    strokeWidth={2}
    strokeLinejoin="round"
  />
)
const flag = (x: number, y: number, colour = '#f0555b') => (
  <>
    <path d={`M${x} ${y}v-26`} stroke="#8a5a3a" strokeWidth={3} strokeLinecap="round" />
    <path d={`M${x + 1} ${y - 26}q9 -5 20 2q-8 3 -6 9q-8 -3 -14 1z`} fill={colour} />
  </>
)

/** Paper on an easel, 84 by 62 from 14, 14 on. */
const easel = (picture: ReactNode) => (
  <>
    <path d="M36 74L18 122M76 74L94 122M56 8v110" stroke="#a5713f" strokeWidth={6} strokeLinecap="round" />
    <rect x={8} y={8} width={96} height={74} rx={5} fill="#c98b56" />
    <rect x={14} y={14} width={84} height={62} rx={2} fill="#fff" />
    <rect x={6} y={80} width={100} height={7} rx={3} fill="#a5713f" />
    {picture}
  </>
)
const PAINTED_HOUSE = (
  <>
    <path d="M14 62h84v12a2 2 0 0 1 -2 2H16a2 2 0 0 1 -2 -2z" fill="#86c958" />
    <path d="M38 40h32v26H38z" fill="#ffcf70" />
    <path d="M32 42L54 24 76 42z" fill="#e2685c" />
    <path d="M49 50h10v16H49z" fill="#a0613f" />
    <circle cx={86} cy={26} r={7} fill="#ffc42e" />
  </>
)
const RAINBOW = ['#f0555b', '#ff9a3d', '#ffcf3f', '#43b86a', '#4b8dff', '#a77bf0']

const sand = '#f2cf8d'
const wet = '#dcb165'

const ART: Record<ThingId, ReactNode> = {
  // In pieces that move: see ActorArt.tsx.
  swing: null,
  tower: (
    <>
      {block(8, 98, 32, 28, ...RED)}
      {block(43, 98, 32, 28, ...BLUE)}
      {block(20, 71, 42, 27, ...YELLOW)}
      {block(25, 45, 33, 26, ...GREEN)}
      {block(28, 20, 27, 25, ...PURPLE)}
      {roof(41, 11)}
    </>
  ),
  fallen: (
    <>
      {block(4, 26, 32, 28, ...RED, -6)}
      {block(38, 24, 32, 28, ...BLUE, 14)}
      {block(66, 29, 38, 25, ...YELLOW, -4)}
      {block(20, 4, 30, 24, ...GREEN, 24)}
      {block(96, 26, 27, 25, ...PURPLE, 20)}
      {roof(82, 18, -18)}
    </>
  ),
  hightower: (
    <g transform="translate(0 10)">
      {block(10, 198, 36, 28, ...RED)}
      {block(49, 198, 36, 28, ...BLUE)}
      {block(16, 171, 32, 27, ...GREEN)}
      {block(50, 171, 30, 27, ...PURPLE)}
      {block(24, 144, 48, 27, ...YELLOW)}
      {block(28, 118, 20, 26, ...RED)}
      {block(50, 118, 20, 26, ...GREEN)}
      {block(30, 91, 37, 27, ...BLUE)}
      {block(33, 65, 31, 26, ...YELLOW)}
      {block(36, 41, 26, 24, ...PURPLE)}
      {roof(49, 33)}
      {flag(49, 24)}
    </g>
  ),
  castle: (
    <>
      <path d="M0 100q6 -14 24 -14h78q18 0 22 14z" fill={wet} />
      <path d="M22 90V56h6v6h8v-6h8v6h8v-6h8v34z" fill={sand} />
      <path d="M62 90V56h6v6h8v-6h8v6h8v-6h8v34z" fill={sand} />
      <path d="M42 92V36h7v7h8v-7h10v7h8v-7h7v56z" fill="#f7daa0" />
      <path d="M54 92V76a8 8 0 0 1 16 0v16z" fill={wet} />
      <circle cx={34} cy={76} r={4} fill={wet} />
      <circle cx={90} cy={76} r={4} fill={wet} />
      <path d="M18 90q44 8 88 0l-2 6q-42 6 -84 0z" fill="#e6bf78" />
      {flag(62, 38)}
      <path d="M14 94l4 -7 4 7zM102 95l4 -7 4 7z" fill="#ff8fb0" />
    </>
  ),
  sandheap: (
    <>
      <path d="M0 42q10 -18 30 -16 10 -16 28 -10 16 -14 30 2 20 0 36 24z" fill={sand} />
      <path d="M0 42q20 -12 44 -8 30 -8 52 0 16 -2 28 8z" fill={wet} />
      <g transform="translate(78 30) rotate(58)">{flag(0, 0)}</g>
      <circle cx={18} cy={38} r={3} fill={sand} />
      <circle cx={108} cy={38} r={3.4} fill={sand} />
    </>
  ),
  slide: (
    <>
      <path d="M158 40V158M196 40V158" stroke="#c9454f" strokeWidth={8} strokeLinecap="round" />
      <path d="M158 62h38M158 84h38M158 106h38M158 128h38" stroke="#f0555b" strokeWidth={7} strokeLinecap="round" />
      <path d="M146 40h56v10h-56z" fill="#ffcf3f" />
      <path
        d="M196 42V10M152 42V12M150 12q24 -10 48 0"
        stroke="#c9454f"
        strokeWidth={6}
        strokeLinecap="round"
        fill="none"
      />
      <path
        d="M152 46C120 52 108 128 62 142 42 148 22 146 6 146V134C50 136 74 100 92 74 110 46 126 34 152 34z"
        fill="#2f9fd8"
      />
      <path
        d="M152 36C126 38 112 52 96 78 78 108 52 140 6 138"
        fill="none"
        stroke="#8fd8f7"
        strokeWidth={8}
        strokeLinecap="round"
      />
      <path d="M52 146v12M26 148v10" stroke="#c9454f" strokeWidth={6} strokeLinecap="round" />
    </>
  ),
  easel: easel(null),
  easelhouse: easel(PAINTED_HOUSE),
  easelspoilt: easel(
    <>
      {PAINTED_HOUSE}
      <path
        d="M30 18q14 -6 24 4 12 -8 24 0 14 2 10 16 8 12 -6 18 -4 12 -18 8 -12 10 -22 0 -16 2 -16 -12 -10 -8 0 -16 -4 -12 4 -18z"
        fill="#5b4bb5"
      />
      <circle cx={24} cy={66} r={5} fill="#5b4bb5" />
      <circle cx={90} cy={64} r={3.6} fill="#5b4bb5" />
      <path d="M44 60q2 22 0 26 -5 2 -5 -4zM70 62q3 14 1 20 -5 1 -5 -4z" fill="#5b4bb5" />
    </>,
  ),
  easelrainbow: easel(
    <>
      {RAINBOW.map((colour, i) => (
        <path
          key={colour}
          d={`M${22 + i * 5} 68a${34 - i * 5} ${36 - i * 5} 0 0 1 ${68 - i * 10} 0`}
          fill="none"
          stroke={colour}
          strokeWidth={5.4}
        />
      ))}
      <path d="M14 68h84v8H14z" fill="#86c958" />
    </>,
  ),
  easelsun: easel(
    <>
      <path d="M14 14h84v42H14z" fill="#bfe9ff" />
      <path d="M14 56h84v20H14z" fill="#86c958" />
      <circle cx={56} cy={36} r={12} fill="#ffc42e" />
      <path
        d="M56 18v-3M56 54v4M38 36h-4M74 36h4M43 23l-3 -3M69 23l3 -3M43 49l-3 3M69 49l3 3"
        stroke="#ffc42e"
        strokeWidth={4}
        strokeLinecap="round"
      />
      <circle cx={51} cy={34} r={1.8} fill="#7a4a1c" />
      <circle cx={61} cy={34} r={1.8} fill="#7a4a1c" />
      <path d="M50 39q6 6 12 0" fill="none" stroke="#7a4a1c" strokeWidth={2} strokeLinecap="round" />
      {[24, 36, 78, 90].map((x, i) => (
        <g key={x}>
          <path d={`M${x} 74V64`} stroke="#2f9552" strokeWidth={2.4} />
          <circle cx={x} cy={62} r={4.4} fill={['#ff7fb4', '#f0555b', '#a77bf0', '#ff7fb4'][i]} />
          <circle cx={x} cy={62} r={1.7} fill="#ffe27a" />
        </g>
      ))}
    </>,
  ),
  puddle: (
    <>
      <path d="M4 18Q0 4 34 6 52 -2 78 5 128 2 126 17 124 30 76 27 48 32 26 27 6 27 4 18z" fill="#5fb7ea" />
      <path
        d="M22 14q16 -6 34 -4M84 20q16 2 26 -4"
        stroke="#bfe6fb"
        strokeWidth={4}
        strokeLinecap="round"
        fill="none"
      />
    </>
  ),
  splash: (
    <g fill="#5fb7ea">
      <path d="M14 58Q2 34 8 22 22 30 28 58zM116 58Q128 34 122 22 108 30 102 58zM40 58Q32 24 40 8 52 26 54 58zM90 58Q98 24 90 8 78 26 76 58z" />
      <circle cx={24} cy={12} r={4} />
      <circle cx={106} cy={12} r={4} />
      <circle cx={65} cy={10} r={5} />
      <circle cx={4} cy={44} r={3} />
      <circle cx={126} cy={44} r={3} />
    </g>
  ),
  dropped: (
    <>
      <path d="M2 40Q4 26 20 26 24 12 42 16 62 12 64 27 82 28 82 40 42 48 2 40z" fill="#ffe0b8" />
      <path d="M12 38q12 -6 22 0t24 -2" stroke="#f5bf86" strokeWidth={4} strokeLinecap="round" fill="none" />
      <path d="M44 2L66 12 44 27Q36 16 44 2z" fill="#d9954d" />
      <path d="M46 6l12 12M52 6l-8 14M60 10L46 22" stroke="#b97532" strokeWidth={1.8} />
    </>
  ),
  bench: (
    <>
      <path d="M24 44v28M146 44v28" stroke="#7b4a2b" strokeWidth={9} strokeLinecap="round" />
      <rect x={10} y={4} width={150} height={10} rx={4} fill="#c98b56" />
      <rect x={10} y={18} width={150} height={10} rx={4} fill="#b97a48" />
      <path d="M24 6v40M146 6v40" stroke="#7b4a2b" strokeWidth={6} />
      <rect x={2} y={38} width={166} height={12} rx={5} fill="#d79a63" />
      <rect x={2} y={46} width={166} height={5} rx={2.5} fill="#a86c3d" />
    </>
  ),
  bush: (
    <>
      <path d="M6 84Q-6 60 14 50 12 26 38 28 48 4 72 14 98 6 102 32 128 32 120 56 136 72 122 84z" fill="#4f9f54" />
      <path d="M16 84Q10 66 30 62 34 42 56 48 72 32 86 48 108 46 106 66 118 74 112 84z" fill="#68bb63" />
      <g fill="#ff7fb4">
        <circle cx={34} cy={44} r={3.6} />
        <circle cx={92} cy={38} r={3.6} />
        <circle cx={64} cy={28} r={3} />
        <circle cx={104} cy={66} r={3} />
      </g>
    </>
  ),
  openbox: (
    <>
      <path d="M14 34L2 18 40 10 50 26zM90 34L102 18 64 10 54 26z" fill="#e0ab72" />
      <path d="M14 34h76v46a4 4 0 0 1 -4 4H18a4 4 0 0 1 -4 -4z" fill="#d79a63" />
      <path d="M14 34h76v8H14z" fill="#9c6537" />
      <path
        d="M34 54l9 5 9 -5 9 5 9 -5"
        fill="none"
        stroke="#f0555b"
        strokeWidth={5}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </>
  ),
  toybox: (
    <>
      <circle cx={38} cy={28} r={16} fill="#ff9a3d" />
      <path d="M26 20q12 10 24 2M30 40q8 -8 18 -4" stroke="#fff" strokeWidth={3} fill="none" />
      {block(58, 10, 26, 26, ...PURPLE, 14)}
      <path d="M92 40V14q8 -8 16 0v26z" fill="#43b86a" />
      <circle cx={100} cy={12} r={8} fill="#ffcf3f" />
      <circle cx={97} cy={11} r={1.3} fill="#35232b" />
      <circle cx={103} cy={11} r={1.3} fill="#35232b" />
      <path d="M6 40h118l-6 52a5 5 0 0 1 -5 4H17a5 5 0 0 1 -5 -4z" fill="#4b8dff" />
      <path d="M2 34h126v12H2z" fill="#2f6cd6" />
      <path d="M46 72l6 -12 6 12 -12 -7h12zM74 72l6 -12 6 12 -12 -7h12z" fill="#ffcf3f" />
    </>
  ),
  brokencar: (
    <>
      <path d="M6 48Q4 30 22 28L34 12h34l18 17q18 2 16 19z" fill="#f0555b" transform="rotate(5 54 40)" />
      <path d="M38 16h12v13H30zM54 16h12l12 13H54z" fill="#d8f1ff" transform="rotate(5 54 40)" />
      <circle cx={28} cy={54} r={11} fill="#3f4459" />
      <circle cx={28} cy={54} r={4.5} fill="#c9d3e2" />
      <circle cx={79} cy={54} r={6} fill="#a12c37" />
      <circle cx={97} cy={59} r={10.5} fill="#3f4459" />
      <circle cx={97} cy={59} r={4.3} fill="#c9d3e2" />
      <path
        d="M62 8l4 7 -6 4 5 8 -4 6"
        fill="none"
        stroke="#fff"
        strokeWidth={3}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path d="M84 40l8 -6M88 46l10 -1" stroke="#ffcf3f" strokeWidth={3} strokeLinecap="round" />
    </>
  ),
  knee: (
    <>
      <path d="M22 30h22v34H22zM54 30h22v34H54z" fill="#f3c07b" />
      <path d="M16 0h66l2 34H52L49 20l-3 14H14z" fill="#4b6fd0" />
      <path d="M14 29h32l-1 5H14zM53 29h31v5H52z" fill="#3855a8" />
      <path d="M21 62h24v12H21zM53 62h24v12H53z" fill="#fff" />
      <path d="M12 89q-1 -13 11 -15h22v15zM86 89q1 -13 -11 -15H53v15z" fill="#f0555b" />
      <ellipse cx={65} cy={47} rx={10} ry={9} fill="#ff8f86" />
      <path d="M59 43l5 7M64 41l5 8M69 42l3 5" stroke="#c12f3b" strokeWidth={2.8} strokeLinecap="round" />
      <path d="M66 52q4 5 0 8 -4 -3 0 -8z" fill="#e0323e" />
      <path d="M84 41l9 -4M85 49h10M83 56l8 4" stroke="#ffb000" strokeWidth={4} strokeLinecap="round" />
    </>
  ),
  plaster: (
    <g transform="rotate(-12 32 17)">
      <rect x={2} y={7} width={60} height={20} rx={10} fill="#f6c79a" stroke="#d99f6b" strokeWidth={1.6} />
      <rect x={21} y={7} width={22} height={20} fill="#fff" opacity={0.75} />
      <g fill="#d99f6b">
        <circle cx={12} cy={14} r={1.4} />
        <circle cx={12} cy={20} r={1.4} />
        <circle cx={52} cy={14} r={1.4} />
        <circle cx={52} cy={20} r={1.4} />
      </g>
      <path d="M32 21.5q-7 -5 -4 -7.5 2.5 -1.5 4 1 1.5 -2.5 4 -1 3 2.5 -4 7.5z" fill="#f0555b" />
    </g>
  ),
  captain: (
    <>
      <path d="M6 24Q10 2 45 2T84 24Q80 36 72 36H18Q10 36 6 24z" fill="#fff" stroke="#d4dbea" strokeWidth={2} />
      <path d="M16 32h58v12H16z" fill="#2b3f86" />
      <path d="M12 44q33 16 66 0 -4 11 -33 11T12 44z" fill="#1d2b60" />
      <circle cx={45} cy={30} r={10} fill="#ffc42e" />
      <path
        d="M45 24v12M40.5 31q0 5 4.5 5t4.5 -5M42 27h6"
        stroke="#2b3f86"
        strokeWidth={2}
        fill="none"
        strokeLinecap="round"
      />
    </>
  ),
  piece: (
    <>
      <path d="M4 38L66 22q10 4 10 16v20a4 4 0 0 1 -4 4H8a4 4 0 0 1 -4 -4z" fill="#ffe0b0" />
      <path d="M4 48h72v6H4z" fill="#ff8fb0" />
      <path d="M4 38L66 22q10 4 10 16v4H4z" fill="#ff7fa6" />
      <circle cx={58} cy={18} r={8} fill="#e5303f" />
      <path d="M58 11q3 -8 9 -8" stroke="#4f9a45" strokeWidth={2.4} fill="none" strokeLinecap="round" />
    </>
  ),
  halves: (
    <>
      {[0, 74].map((x) => (
        <g key={x} transform={`translate(${x} 0)`}>
          <path d="M4 32L44 20q10 3 10 13v21a4 4 0 0 1 -4 4H8a4 4 0 0 1 -4 -4z" fill="#ffe0b0" />
          <path d="M4 43h50v6H4z" fill="#ff8fb0" />
          <path d="M4 32L44 20q10 3 10 13v4H4z" fill="#ff7fa6" />
          <circle cx={38} cy={16} r={6.5} fill="#e5303f" />
        </g>
      ))}
    </>
  ),
  squashed: (
    <>
      <path d="M4 36Q0 26 16 24 20 12 38 16 54 6 70 15 90 12 94 24 110 26 106 36 56 46 4 36z" fill="#ff8fb0" />
      <path d="M18 34l8 -14 22 4 -2 12zM58 36l4 -15 24 2 2 11z" fill="#ffe0b0" />
      <path d="M20 29l26 2M61 29l26 1" stroke="#ff7fa6" strokeWidth={4} strokeLinecap="round" />
      <circle cx={54} cy={12} r={7} fill="#e5303f" />
      <circle cx={2} cy={20} r={2.4} fill="#ff8fb0" />
      <circle cx={104} cy={14} r={3} fill="#ff8fb0" />
    </>
  ),
  // It hangs from the ceiling, and is only there while it is on.
  lamp: (
    <>
      <circle cx={45} cy={72} r={36} fill="#fff3b0" opacity={0.45} />
      <path d="M45 0v40" stroke="#4a4580" strokeWidth={3} />
      <circle cx={45} cy={74} r={11} fill="#fff6c8" />
      <path d="M45 38c16 0 27 14 29 34H16c2-20 13-34 29-34z" fill="#ffc531" />
      <path d="M16 72h58" stroke="#e59a1c" strokeWidth={5} strokeLinecap="round" />
    </>
  ),
  closedbox: (
    <>
      <path d="M32 12V6q0 -4 4 -4h16q4 0 4 4v6" fill="none" stroke="#2f6cd6" strokeWidth={5} />
      <rect x={4} y={10} width={80} height={44} rx={9} fill="#4b8dff" />
      <path d="M4 30h80v6H4z" fill="#2f6cd6" />
      <rect x={18} y={24} width={12} height={18} rx={3} fill="#ffcf3f" />
      <rect x={58} y={24} width={12} height={18} rx={3} fill="#ffcf3f" />
      <circle cx={44} cy={21} r={5} fill="#fff" opacity={0.7} />
    </>
  ),
  rug: (
    <>
      <ellipse cx={90} cy={16} rx={88} ry={13} fill="#f28b82" />
      <ellipse cx={90} cy={16} rx={70} ry={9} fill="#ffc2b8" />
    </>
  ),
  lumpyrug: (
    <>
      <path d="M2 40Q10 24 30 26 38 4 60 12 76 -4 96 12 118 0 130 20 160 18 178 40 150 54 90 54T2 40z" fill="#f28b82" />
      <path d="M24 38Q40 22 62 26 82 12 100 26 126 18 140 32 120 46 90 46T24 38z" fill="#ffc2b8" />
      <path d="M150 42l12 4 -2 6 -14 -4z" fill="#ffcf3f" />
      <circle cx={18} cy={46} r={7} fill="#3f4459" />
    </>
  ),
  plane: (
    <>
      <path d="M2 26L88 2 50 48 40 32z" fill="#fff" stroke="#b9c3d6" strokeWidth={2} strokeLinejoin="round" />
      <path d="M40 32L88 2 46 42z" fill="#dfe6f2" />
      <path d="M2 26L88 2 40 32z" fill="#fff" stroke="#b9c3d6" strokeWidth={2} strokeLinejoin="round" />
    </>
  ),
  noise: (
    <g fill="none" stroke="#f0555b" strokeWidth={8} strokeLinecap="round">
      <path d="M6 32q10 13 0 26" />
      <path d="M24 18q20 27 0 54" />
      <path d="M42 4q30 41 0 82" />
    </g>
  ),
  blackboard: (
    <>
      <rect width={150} height={100} rx={6} fill="#b97a48" />
      <rect x={8} y={8} width={134} height={84} rx={3} fill="#3c7a60" />
      <text x={75} y={68} textAnchor="middle" fontSize={52} fontWeight={800} fill="#fff" fontFamily="inherit">
        2 + 1
      </text>
    </>
  ),
  tornbook: (
    <>
      <g transform="rotate(-9 26 34)">
        <path d="M2 10h44l-6 9 7 8 -8 8 6 8 -5 9H2z" fill="#2f9fd8" />
        <path d="M6 6q20 -6 38 2l-5 10 6 8 -7 8 6 9q-20 -6 -38 0z" fill="#fff" stroke="#cdd6e6" strokeWidth={1.6} />
        <path d="M12 16h22M12 24h24M12 32h20" stroke="#b9c3d6" strokeWidth={2.4} />
      </g>
      <g transform="rotate(9 84 34)">
        <path d="M108 10H66l-6 9 7 8 -8 8 6 8 -5 9h48z" fill="#2f9fd8" />
        <path d="M104 6q-20 -6 -36 2l-5 10 6 8 -7 8 6 9q18 -6 36 0z" fill="#fff" stroke="#cdd6e6" strokeWidth={1.6} />
        <path d="M98 16H76M98 24H74M98 32H78" stroke="#b9c3d6" strokeWidth={2.4} />
      </g>
    </>
  ),
  mudpicture: (
    <>
      <rect x={4} y={4} width={82} height={72} rx={4} fill="#fff" stroke="#cdd6e6" strokeWidth={2} />
      <path d="M8 54h74v18H8z" fill="#86c958" />
      <circle cx={70} cy={18} r={7} fill="#ffc42e" />
      <path d="M18 36h30v26H18z" fill="#ffcf70" />
      <path d="M12 38l21 -19 21 19z" fill="#e2685c" />
      <path
        d="M42 26q10 -8 18 0 12 -6 16 4 12 6 4 14 6 12 -6 14 -6 10 -14 2 -12 4 -14 -6 -10 -4 -6 -12 -6 -10 2 -16z"
        fill="#5b4bb5"
      />
      <path d="M50 54q2 18 0 22 -5 1 -5 -5zM70 54q3 10 1 15 -4 1 -5 -4z" fill="#5b4bb5" />
      <circle cx={26} cy={14} r={3.4} fill="#5b4bb5" />
      <circle cx={16} cy={66} r={4} fill="#5b4bb5" />
    </>
  ),
  finish: (
    <>
      <path d="M12 6V128" stroke="#8a5a3a" strokeWidth={6} strokeLinecap="round" />
      <path d="M14 8h54v40H14z" fill="#fff" stroke="#35232b" strokeWidth={1.6} />
      <path
        d="M14 8h13.5v10H14zM41 8h13.5v10H41zM27.5 18H41v10H27.5zM54.5 18H68v10H54.5zM14 28h13.5v10H14zM41 28h13.5v10H41zM27.5 38H41v10H27.5zM54.5 38H68v10H54.5z"
        fill="#35232b"
      />
    </>
  ),
  thought: (
    <g fill="#fff" stroke="#c6d0e2" strokeWidth={2.4}>
      <circle cx={14} cy={106} r={4.5} />
      <circle cx={27} cy={94} r={7.5} />
      <path d="M28 78Q4 74 8 52 4 32 26 28 32 4 60 10 82 -4 98 16 122 14 122 38 134 58 114 70 104 88 80 80 54 92 28 78z" />
    </g>
  ),
}

export function ThingArt({ id }: { id: ThingId }) {
  return (
    <svg viewBox={`0 0 ${THINGS[id].join(' ')}`} aria-hidden="true" focusable="false">
      {ART[id]}
    </svg>
  )
}
