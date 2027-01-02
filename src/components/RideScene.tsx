/** What is around the train, the nest or the ducks at the top of the question games: a small picture, as wide as the screen. */
import type { ReactNode } from 'react'
import type { RideId } from '../data/rides'

// Every picture is 400 by 110 and stands on the ground: where there is less room, the sky is cut off.

const Cloud = ({ x, y, by = 1 }: { x: number; y: number; by?: number }) => (
  <path
    d="M0 12q-9 0-9-7t9-7q2-9 12-9 8 0 11 6 11-1 12 8 0 9-10 9z"
    fill="#fff"
    opacity={0.92}
    transform={`translate(${x} ${y}) scale(${by})`}
  />
)
const Sun = ({ x, y, r = 11 }: { x: number; y: number; r?: number }) => (
  <>
    <circle cx={x} cy={y} r={r * 1.7} fill="#ffe27a" opacity={0.3} />
    <circle cx={x} cy={y} r={r} fill="#ffd43b" />
  </>
)
const Tree = ({ x, y, by = 1, tint = '#4fa35a' }: { x: number; y: number; by?: number; tint?: string }) => (
  <g transform={`translate(${x} ${y}) scale(${by})`}>
    <path d="M-2.5 0v-14h5v14z" fill="#8a5a36" />
    <circle cy={-22} r={12} fill={tint} />
    <circle cx={-8} cy={-15} r={8} fill={tint} />
    <circle cx={8} cy={-15} r={8} fill={tint} />
    <circle cx={-4} cy={-26} r={4} fill="#fff" opacity={0.18} />
  </g>
)
const Bloom = ({ x, y, tint }: { x: number; y: number; tint: string }) => (
  <g transform={`translate(${x} ${y})`}>
    <path d="M0 0v-9" stroke="#3f8f45" strokeWidth={1.8} />
    {[0, 72, 144, 216, 288].map((turn) => (
      <circle key={turn} cy={-13.5} r={2.7} fill={tint} transform={`rotate(${turn} 0 -10.5)`} />
    ))}
    <circle cy={-10.5} r={2.1} fill="#ffe27a" />
  </g>
)
const Balloon = ({ x, y, tint }: { x: number; y: number; tint: string }) => (
  <g transform={`translate(${x} ${y})`}>
    <path d="M0 13q-4 10 0 20t-2 18" stroke="#b58aa0" strokeWidth={1} fill="none" />
    <ellipse rx={9.5} ry={12} fill={tint} />
    <path d="M-2.5 13h5L0 10z" fill={tint} />
    <path d="M-5-3q1-5 5-6" stroke="#fff" strokeWidth={2} strokeLinecap="round" fill="none" opacity={0.7} />
  </g>
)
const stars = (places: readonly (readonly [number, number, number])[]) =>
  places.map(([x, y, r]) => <circle key={`${x}-${y}`} cx={x} cy={y} r={r} fill="#fff" opacity={0.9} />)

const PICTURES: Record<RideId, ReactNode> = {
  train: (
    <>
      <path d="M0-60h400v170H0z" fill="#c4e9fd" />
      <Sun x={338} y={20} />
      <Cloud x={96} y={20} />
      <Cloud x={232} y={12} by={0.8} />
      <path d="M0 74q50-34 112-16t120-8 168 16v44H0z" fill="#b5dfa0" />
      <path d="M0 88q70-24 150-8t250-12v42H0z" fill="#93cd78" />
      <Tree x={24} y={90} by={0.9} />
      <Tree x={300} y={86} by={0.75} tint="#5db068" />
      <g transform="translate(178 86)">
        <path d="M-15 0v-17h30V0z" fill="#fff3e0" />
        <path d="M-19-16L0-30l19 14z" fill="#e2675f" />
        <path d="M-4 0v-9h8v9z" fill="#a8693f" />
        <path d="M-12-13h6v6h-6zM6-13h6v6H6z" fill="#8fd0f0" />
      </g>
      <path d="M0 98h400v12H0z" fill="#d9bd8c" />
      <path
        d="M6 102v7M22 102v7M38 102v7M54 102v7M70 102v7M86 102v7M102 102v7M118 102v7M134 102v7M150 102v7M166 102v7M182 102v7M198 102v7M214 102v7M230 102v7M246 102v7M262 102v7M278 102v7M294 102v7M310 102v7M326 102v7M342 102v7M358 102v7M374 102v7M390 102v7"
        stroke="#9a6b40"
        strokeWidth={5}
      />
      <path d="M0 104h400" stroke="#6d7587" strokeWidth={2.6} />
    </>
  ),
  eggs: (
    <>
      <path d="M0-60h400v170H0z" fill="#ffe9c2" />
      <Sun x={122} y={24} />
      <Cloud x={196} y={18} by={0.85} />
      <path d="M0 70q90-30 200-10t200-6v56H0z" fill="#d9e59b" />
      <g transform="translate(330 84)">
        <path d="M-32 0v-30h64V0z" fill="#d8574e" />
        <path d="M-38-28L-20-52H20L38-28z" fill="#a83c36" />
        <path d="M-12 0v-20h24V0z" fill="#fff3e0" />
        <path d="M-12-20L12 0M12-20L-12 0" stroke="#d8574e" strokeWidth={2.5} />
        <circle cy={-37} r={5} fill="#fff3e0" />
      </g>
      <path
        d="M0 72h272M0 82h272M14 64v28M50 64v28M86 64v28M122 64v28M158 64v28M194 64v28M230 64v28M266 64v28"
        stroke="#fffaf0"
        strokeWidth={4.5}
        strokeLinecap="round"
      />
      <path d="M0 90h400v20H0z" fill="#e9c477" />
      <path
        d="M12 100l12-4M52 106l11-5M98 98l12 3M152 104l12-4M206 99l11 4M262 105l12-5M318 99l12 3M368 105l12-4"
        stroke="#c89a48"
        strokeWidth={2}
        strokeLinecap="round"
      />
    </>
  ),
  cake: (
    <>
      <path d="M0-60h400v170H0z" fill="#ffe3ee" />
      {[20, 60, 100, 140, 180, 220, 260, 300, 340, 380].map((x) => (
        <path key={x} d={`M${x} -60v160`} stroke="#fff" strokeWidth={12} opacity={0.45} />
      ))}
      <path d="M52 2Q130 30 208 6T400 4" stroke="#c98aa4" strokeWidth={1.6} fill="none" />
      {(
        [
          [78, 11, '#ff8787'],
          [104, 17, '#ffd43b'],
          [130, 19, '#74c0fc'],
          [156, 16, '#8ce99a'],
          [182, 11, '#b197fc'],
          [232, 3, '#ff8787'],
          [258, 6, '#ffd43b'],
          [284, 10, '#74c0fc'],
          [310, 11, '#8ce99a'],
          [336, 9, '#b197fc'],
        ] as const
      ).map(([x, y, tint]) => (
        <path key={x} d={`M${x - 8} ${y}h16l-8 14z`} fill={tint} />
      ))}
      <Balloon x={366} y={36} tint="#74c0fc" />
      <Balloon x={386} y={24} tint="#ff8787" />
      <path d="M0 98h400v12H0z" fill="#eeb58d" />
      <path d="M0 98h400v3H0z" fill="#fff" opacity={0.4} />
    </>
  ),
  caterpillar: (
    <>
      <path d="M0-60h400v170H0z" fill="#dcf6c8" />
      <circle cx={330} cy={26} r={26} fill="#fff6b0" opacity={0.7} />
      <path d="M-10 90Q30 10 96 30Q84 84-10 90z" fill="#9fd879" />
      <path d="M-10 90Q40 54 92 32" stroke="#7cc055" strokeWidth={2.4} fill="none" />
      <path d="M410 92Q392 18 306 40Q316 88 410 92z" fill="#a9df84" />
      <path d="M410 92Q356 62 310 42" stroke="#7cc055" strokeWidth={2.4} fill="none" />
      <path d="M150 96Q156 40 214 32Q220 84 150 96z" fill="#b9e898" />
      <path d="M150 96Q186 70 212 34" stroke="#8fcd69" strokeWidth={2.2} fill="none" />
      <Bloom x={126} y={100} tint="#ff8fb5" />
      <Bloom x={252} y={100} tint="#8fa8ff" />
      <Bloom x={284} y={100} tint="#ffab5e" />
      <path d="M0 99q100-6 200 0t200 0v11H0z" fill="#a97a4a" />
      <path d="M20 104h50M110 106h70M240 104h60M330 106h50" stroke="#8a5f36" strokeWidth={1.8} strokeLinecap="round" />
    </>
  ),
  houses: (
    <>
      <defs>
        <linearGradient id="ride-dusk" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#46539f" />
          <stop offset="0.65" stopColor="#8a7ccd" />
          <stop offset="1" stopColor="#f0a9bb" />
        </linearGradient>
      </defs>
      <path d="M0-60h400V0H0z" fill="#46539f" />
      <path d="M0 0h400v110H0z" fill="url(#ride-dusk)" />
      {stars([
        [70, 14, 1.6],
        [104, 32, 1.1],
        [140, 9, 1.4],
        [186, 24, 1.8],
        [226, 8, 1.1],
        [262, 30, 1.4],
        [306, 14, 1.9],
        [340, 34, 1.1],
        [382, 12, 1.5],
      ])}
      <path d="M0 84q60-34 130-14t130-10 140 14v36H0z" fill="#6a62b0" opacity={0.75} />
      <Tree x={16} y={102} by={0.9} tint="#3f6f58" />
      <path d="M0 98h400v12H0z" fill="#5f8c5b" />
      <path d="M0 104h400" stroke="#7fb072" strokeWidth={2} strokeDasharray="14 10" />
    </>
  ),
  flowers: (
    <>
      <path d="M0-60h400v170H0z" fill="#cdeffe" />
      <Sun x={350} y={18} />
      <Cloud x={92} y={18} />
      <Cloud x={248} y={24} by={0.75} />
      <path
        d="M0 74q24-16 48 0 24-16 48 0 24-16 48 0 24-16 48 0 24-16 48 0 24-16 48 0 24-16 48 0 24-16 48 0 12-8 24-8v44H0z"
        fill="#8fd07f"
      />
      {[10, 34, 58, 82, 106, 130, 154, 178, 202, 226, 250, 274, 298, 322, 346, 370, 394].map((x) => (
        <path key={x} d={`M${x - 6} 100V72l6-7 6 7v28z`} fill="#fff" stroke="#dbe7ee" strokeWidth={1} />
      ))}
      <path d="M0 80h400v5H0zM0 92h400v5H0z" fill="#fff" stroke="#dbe7ee" strokeWidth={0.8} />
      <path d="M0 98q50-4 100 0t100 0 100 0 100 0v12H0z" fill="#86c764" />
    </>
  ),
  rocket: (
    <>
      <path d="M0-60h400v170H0z" fill="#232b62" />
      {stars([
        [66, 12, 1.6],
        [92, 44, 1.2],
        [130, 20, 2],
        [168, 8, 1.2],
        [204, 36, 1.5],
        [240, 14, 1.8],
        [276, 40, 1.1],
        [300, 8, 1.5],
        [318, 56, 1.3],
        [388, 60, 1.6],
        [20, 70, 1.3],
      ])}
      <circle cx={352} cy={26} r={17} fill="#f0a35c" />
      <path d="M338 18q14 5 28-3M336 29q16 6 32-2" stroke="#d98238" strokeWidth={3} fill="none" strokeLinecap="round" />
      <ellipse
        cx={352}
        cy={27}
        rx={29}
        ry={6}
        fill="none"
        stroke="#ffe0a8"
        strokeWidth={3.4}
        transform="rotate(-14 352 27)"
      />
      <path d="M336 22a17 17 0 0 1 32 2q-14 6-32-2z" fill="#f0a35c" />
      <circle cx={112} cy={34} r={8} fill="#7fc9c0" />
      <circle cx={109} cy={31} r={2.2} fill="#5aa59c" />
      <path d="M182 30l18-7" stroke="#fff" strokeWidth={1.8} strokeLinecap="round" opacity={0.6} />
      <path d="M0 110q200-22 400 0z" fill="#4a5296" />
    </>
  ),
  ducks: (
    <>
      <path d="M0-60h400v170H0z" fill="#d3f1ff" />
      <Sun x={120} y={20} />
      <Cloud x={200} y={16} by={0.85} />
      <path d="M0 62q80-26 180-8t220-8v20H0z" fill="#a9dc8e" />
      <Tree x={318} y={62} by={0.95} />
      <Tree x={348} y={64} by={0.7} tint="#63b56b" />
      <path d="M0 62h400v48H0z" fill="#7fd0ee" />
      <path d="M0 62h400v4H0z" fill="#fff" opacity={0.45} />
      <path
        d="M60 76q8-4 16 0t16 0M164 72q8-4 16 0t16 0M262 78q8-4 16 0t16 0M110 98q8-4 16 0t16 0M220 100q8-4 16 0t16 0M330 98q8-4 16 0t16 0"
        stroke="#fff"
        strokeWidth={2}
        fill="none"
        strokeLinecap="round"
        opacity={0.6}
      />
      <g fill="none" strokeLinecap="round">
        <path d="M376 82V40M388 86V32M366 84V54" stroke="#5a9a4a" strokeWidth={2.6} />
        <path d="M376 40v10M388 32v11M366 54v8" stroke="#8a5a36" strokeWidth={6} />
      </g>
      <ellipse cx={26} cy={80} rx={15} ry={4.5} fill="#5fb06a" />
      <circle cx={28} cy={76} r={3.4} fill="#ff9ec1" />
    </>
  ),
}

export const RideScene = ({ id, children }: { id: RideId; children: ReactNode }) => (
  <div className={`ride-scene is-${id}`}>
    <svg viewBox="0 0 400 110" preserveAspectRatio="xMidYMax slice" className="ride-around" aria-hidden="true">
      {PICTURES[id]}
    </svg>
    {children}
  </div>
)
