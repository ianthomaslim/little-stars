/** What stands and lies around the garden, drawn by hand: the tools, the packets of seeds, sky and hills, vase and basket. */
import { memo, type ReactNode } from 'react'
import { Ball, Bloom, Soft } from './BloomArt'
import type { Pick, Seed } from './garden'

const Svg = ({
  box,
  className,
  stretch,
  children,
}: {
  box: string
  className?: string
  stretch?: boolean
  children: ReactNode
}) => (
  <svg
    viewBox={box}
    className={className}
    preserveAspectRatio={stretch ? 'none' : undefined}
    aria-hidden="true"
    focusable="false"
  >
    {children}
  </svg>
)

// ------------------------------------------------------------------ tools and seeds

/** The water comes out at the left, at 7, 22. */
export const CanArt = () => (
  <Svg box="0 0 100 80">
    <path d="M72 30C98 24 100 62 74 62" fill="none" stroke="#1f7fa8" strokeWidth={7} strokeLinecap="round" />
    <path d="M42 24C46 4 76 4 78 24" fill="none" stroke="#1f7fa8" strokeWidth={6} strokeLinecap="round" />
    <path d="M44 54L16 26" stroke="#2590bd" strokeWidth={10} strokeLinecap="round" />
    <path d="M4 33L21 15" stroke="#ffc531" strokeWidth={9} strokeLinecap="round" />
    <path d="M5 29L17 16.4" stroke="#fff3c4" strokeWidth={2.4} strokeLinecap="round" strokeDasharray="0.1 5" />
    <Soft d="M40 26C50 22 70 22 80 26L84 68C72 76 48 76 36 68Z" fill="#36aede" />
    <ellipse cx={60} cy={26} rx={20} ry={4.4} fill="#1b6d92" />
    <path
      d="M60 40C63 36 69 38 68 43C67 48 61 51 60 53C59 51 53 48 52 43C51 38 57 36 60 40Z"
      fill="#fff"
      opacity={0.9}
    />
  </Svg>
)

/** Its point is at 30, 98. */
export const SpadeArt = () => (
  <Svg box="0 0 60 100">
    <path d="M30 14V62" stroke="#c98f52" strokeWidth={8} strokeLinecap="round" />
    <path d="M28.4 14V60" stroke="#e8b880" strokeWidth={2.4} strokeLinecap="round" />
    <path d="M17 7H43" stroke="#ef6a5a" strokeWidth={11} strokeLinecap="round" />
    <path d="M18 5H40" stroke="#ffb3a6" strokeWidth={3} strokeLinecap="round" />
    <Soft d="M12 56C12 52 48 52 48 56C50 78 42 92 30 98C18 92 10 78 12 56Z" fill="#b9c6d6" />
    <path d="M30 60V86" stroke="#8496ab" strokeWidth={3} strokeLinecap="round" opacity={0.6} />
  </Svg>
)

const PAPERS: Record<Seed, [paper: string, shade: string]> = {
  sunflower: ['#59b6f0', '#2f8ccb'],
  tulip: ['#b7e08a', '#86b957'],
  rose: ['#9fdccb', '#68b3a0'],
  strawberry: ['#ffe08a', '#e0b548'],
  carrot: ['#8fd0f5', '#5aa6d4'],
  tomato: ['#ffe9b0', '#dfc071'],
  corn: ['#a9d98c', '#78b057'],
  pumpkin: ['#c9b6f2', '#9a82d2'],
  apple: ['#bfe6f7', '#86bcd6'],
  magic: ['#7a5bd0', '#5639a3'],
}

/** How big the picture is on its packet. */
const PRINTED: Partial<Record<Seed, number>> = { pumpkin: 0.72, carrot: 0.74, sunflower: 0.8, corn: 0.8 }

export const PacketArt = ({ seed }: { seed: Seed }) => {
  const [paper, shade] = PAPERS[seed]
  const magic = seed === 'magic'
  return (
    <Svg box="0 0 60 70">
      <path
        d="M5 7L10 2 15 7 20 2 25 7 30 2 35 7 40 2 45 7 50 2 55 7V62C55 66 53 68 49 68H11C7 68 5 66 5 62Z"
        fill={paper}
      />
      <path d="M5 58H55V62C55 66 53 68 49 68H11C7 68 5 66 5 62Z" fill={shade} />
      <path d="M5 13H55" stroke={shade} strokeWidth={1.6} strokeDasharray="3 3" />
      <ellipse cx={30} cy={36} rx={21} ry={20} fill={magic ? '#9d83ec' : '#fffaf0'} />
      <g transform={`translate(30 36) scale(${PRINTED[seed] ?? 0.86})`}>
        {magic ? (
          <>
            <path d="M0 -23C3 -6 6 -3 23 0C6 3 3 6 0 23C-3 6 -6 3 -23 0C-6 -3 -3 -6 0 -23Z" fill="#ffd23f" />
            <path
              d="M15 -19C16 -14 17 -13 22 -12C17 -11 16 -10 15 -5C14 -10 13 -11 8 -12C13 -13 14 -14 15 -19Z"
              fill="#fff"
            />
            <path
              d="M-14 8C-13 12 -12 13 -8 14C-12 15 -13 16 -14 20C-15 16 -16 15 -20 14C-16 13 -15 12 -14 8Z"
              fill="#ffb0e0"
            />
          </>
        ) : (
          <Bloom seed={seed} look={0} />
        )}
      </g>
      <path d="M10 18V54" stroke="#fff" strokeWidth={2.6} strokeLinecap="round" opacity={0.45} />
    </Svg>
  )
}

// ------------------------------------------------------------------ the sky and the land

export const SunRays = () => (
  <Svg box="-50 -50 100 100">
    {Array.from({ length: 12 }, (_, i) => (
      <path
        key={i}
        d={i % 2 ? 'M-4.4 -33L0 -44 4.4 -33Z' : 'M-6 -33L0 -49 6 -33Z'}
        fill="#ffcb3d"
        stroke="#ffcb3d"
        strokeWidth={2}
        strokeLinejoin="round"
        transform={`rotate(${i * 30})`}
      />
    ))}
  </Svg>
)

export const SunFace = () => (
  <Svg box="-50 -50 100 100">
    <circle r={29} fill="#ffd64a" />
    <circle r={29} fill="url(#gar-round)" opacity={0.6} />
    <circle cx={-15} cy={6} r={4.6} fill="#ff9a5a" opacity={0.55} />
    <circle cx={15} cy={6} r={4.6} fill="#ff9a5a" opacity={0.55} />
    <path d="M-9 -3h0M9 -3h0" stroke="#7a4310" strokeWidth={6} strokeLinecap="round" />
    <path d="M-8 6Q0 15 8 6" stroke="#7a4310" strokeWidth={3} strokeLinecap="round" fill="none" />
  </Svg>
)

export const MoonArt = () => (
  <Svg box="-50 -50 100 100">
    <circle r={33} fill="#fff6cf" />
    <circle r={33} fill="url(#gar-round)" opacity={0.45} />
    <circle cx={13} cy={-14} r={5} fill="#ead9a0" opacity={0.7} />
    <circle cx={-19} cy={12} r={3.6} fill="#ead9a0" opacity={0.7} />
    <circle cx={17} cy={16} r={2.8} fill="#ead9a0" opacity={0.7} />
    <path d="M-14 -2Q-9 3 -4 -2M4 -2Q9 3 14 -2" stroke="#8a7440" strokeWidth={3} strokeLinecap="round" fill="none" />
    <path d="M-5 11Q0 15 5 11" stroke="#8a7440" strokeWidth={2.8} strokeLinecap="round" fill="none" />
  </Svg>
)

const PUFFS = 'M22 58C8 58 4 42 16 37C14 22 34 16 42 26C50 10 76 14 77 32C92 30 96 54 80 58Z'
export const CloudArt = () => (
  <Svg box="0 0 100 66">
    <path d={PUFFS} fill="#d4e6f7" transform="translate(0 3)" />
    <path d={PUFFS} fill="#fff" />
    <path
      d="M22 58C8 58 4 42 16 37C17 48 30 50 42 47C56 54 76 52 90 40C92 50 88 56 80 58Z"
      fill="#cfe2f5"
      opacity={0.75}
    />
    <circle cx={33} cy={46} r={4} fill="#ffb3c9" opacity={0.6} />
    <circle cx={65} cy={46} r={4} fill="#ffb3c9" opacity={0.6} />
    <path d="M40 39h0M58 39h0" stroke="#4a5b7c" strokeWidth={5} strokeLinecap="round" />
    <path d="M44 45Q49 50 54 45" stroke="#4a5b7c" strokeWidth={2.4} strokeLinecap="round" fill="none" />
  </Svg>
)

export const RainbowArt = () => (
  <Svg box="0 0 200 100">
    <g fill="none" strokeWidth={6.4}>
      {['#ff6b6b', '#ffa64d', '#ffe066', '#6fd58a', '#5fb8ff', '#a98bf5'].map((colour, i) => (
        <path
          key={colour}
          d={`M${6 + i * 6} 104A${94 - i * 6} ${94 - i * 6} 0 0 1 ${194 - i * 6} 104`}
          stroke={colour}
        />
      ))}
    </g>
  </Svg>
)

/** Soft hills as wide as the picture. */
export const Hills = memo(function Hills() {
  return (
    <Svg box="0 0 400 100" stretch>
      <path d="M0 52C50 22 110 18 168 44C220 66 280 20 330 22C360 22 385 32 400 42V100H0Z" fill="#a6dca0" />
      <path d="M0 78C60 44 120 62 180 72C250 82 310 46 400 68V100H0Z" fill="#8ccf80" />
    </Svg>
  )
})

/** Trees far away. */
export const FarTrees = memo(function FarTrees() {
  return (
    <Svg box="0 0 100 60">
      <path d="M26 58V40M62 58V34M82 58V44" stroke="#8a6a4a" strokeWidth={4} strokeLinecap="round" />
      <Ball x={26} y={30} r={15} fill="#6dbf6a" />
      <ellipse cx={62} cy={24} rx={12} ry={19} fill="#5bb060" />
      <ellipse cx={62} cy={24} rx={12} ry={19} fill="url(#gar-round)" />
      <Ball x={82} y={38} r={11} fill="#7ccb72" />
    </Svg>
  )
})

/** The bed: narrower at the back, with furrows from side to side. */
export const BedArt = memo(function BedArt() {
  const edge = 'M84 10C300 0 700 0 916 10C950 14 992 330 994 372C994 404 6 404 6 372C8 330 50 14 84 10Z'
  return (
    <Svg box="0 0 1000 400" stretch>
      <defs>
        <linearGradient id="gar-soil" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#7c4e30" />
          <stop offset="1" stopColor="#a9734a" />
        </linearGradient>
      </defs>
      <path d={edge} fill="#5d3820" transform="translate(0 8)" />
      <path d={edge} fill="url(#gar-soil)" />
      <g fill="none" strokeLinecap="round">
        {[
          [70, 74],
          [150, 56],
          [238, 40],
          [330, 28],
        ].map(([y, x], i) => (
          <g key={y}>
            <path
              d={`M${x} ${y}C300 ${y - 16} 700 ${y - 16} ${1000 - x} ${y}`}
              stroke="#5f3a22"
              strokeWidth={16 + i * 4}
              opacity={0.3}
            />
            <path
              d={`M${x} ${y + 18 + i * 3}C300 ${y + 2 + i * 3} 700 ${y + 2 + i * 3} ${1000 - x} ${y + 18 + i * 3}`}
              stroke="#d39f6f"
              strokeWidth={8 + i * 2}
              opacity={0.28}
            />
          </g>
        ))}
      </g>
    </Svg>
  )
})

/** A tuft of grass, and some of them with a small flower. */
export const Tuft = ({ flower }: { flower?: string }) => (
  <Svg box="0 0 40 30">
    <path
      d="M6 29C5 20 3 14 1 11C7 14 9 20 11 29ZM13 29C12 17 12 9 14 3C18 10 18 19 18 29ZM20 29C21 18 24 11 29 6C29 14 27 22 26 29ZM28 29C30 22 34 17 39 15C37 20 35 25 33 29Z"
      fill="#5fb653"
    />
    <path d="M13 29C12 17 12 9 14 3C15 11 15 20 15 29ZM20 29C21 18 24 11 29 6C26 13 23 21 23 29Z" fill="#8ad36e" />
    {flower && (
      <g transform="translate(25 8)">
        <path
          d="M0 -3.6h0M3.4 -1.1h0M2.1 2.9h0M-2.1 2.9h0M-3.4 -1.1h0"
          stroke={flower}
          strokeWidth={5}
          strokeLinecap="round"
        />
        <circle r={2} fill="#ffc531" />
      </g>
    )}
  </Svg>
)

// ------------------------------------------------------------------ on the window sill

/** Where the flowers stand in the vase, one after the other: the first in the middle of the front. */
const STANDS: readonly [x: number, y: number][] = [
  [70, 66],
  [44, 62],
  [96, 62],
  [57, 40],
  [84, 40],
  [28, 46],
  [112, 46],
  [70, 18],
  [42, 22],
  [98, 22],
  [18, 70],
  [122, 70],
]
const MOUTH = { x: 70, y: 104 }

/** A bunch in a glass vase. Each flower keeps its place when the next one comes. */
export const VaseArt = memo(function VaseArt({ picks }: { picks: readonly Pick[] }) {
  const shown = picks.slice(-STANDS.length)
  const standing = shown.map((one, i) => ({ one, at: STANDS[i] })).reverse()
  return (
    <Svg box="0 0 140 170">
      {standing.map(({ at: [x, y] }) => (
        <path
          key={`${x} ${y}`}
          d={`M${MOUTH.x + (70 - x) * 0.24} 150C${MOUTH.x} 130 ${x} 110 ${x} ${y}`}
          fill="none"
          stroke="#4f9f45"
          strokeWidth={4}
          strokeLinecap="round"
        />
      ))}
      {standing.map(({ one, at: [x, y] }) => (
        <g key={`${x} ${y}`} transform={`translate(${x} ${y})`}>
          <g className="gar-stands">
            <g transform={`rotate(${(x - 70) * 0.28}) scale(${one.seed === 'sunflower' ? 0.86 : 0.9})`}>
              <Bloom {...one} />
            </g>
          </g>
        </g>
      ))}
      <path
        d="M46 102C48 116 38 124 38 142C38 160 48 166 70 166C92 166 102 160 102 142C102 124 92 116 94 102Z"
        fill="#9fdcf5"
        opacity={0.55}
      />
      <path
        d="M40 132C52 128 88 136 101 131C103 156 96 166 70 166C44 166 37 156 40 132Z"
        fill="#4fb4e6"
        opacity={0.5}
      />
      <path
        d="M46 102C48 116 38 124 38 142C38 160 48 166 70 166C92 166 102 160 102 142C102 124 92 116 94 102Z"
        fill="url(#gar-round)"
        opacity={0.6}
      />
      <ellipse cx={70} cy={102} rx={24.6} ry={5} fill="none" stroke="#e9faff" strokeWidth={3.4} />
      <path
        d="M48 128C45 138 46 150 51 156"
        fill="none"
        stroke="#fff"
        strokeWidth={4.6}
        strokeLinecap="round"
        opacity={0.8}
      />
    </Svg>
  )
})

const HEAPED: readonly [x: number, y: number, turn: number][] = [
  [80, 78, 0],
  [52, 76, -14],
  [108, 76, 14],
  [66, 50, 10],
  [95, 50, -10],
  [40, 54, -24],
  [120, 55, 22],
  [80, 31, 4],
  [56, 36, -18],
  [105, 35, 16],
  [34, 72, -30],
  [126, 74, 30],
]

/** A basket that fills up. */
export const BasketArt = memo(function BasketArt({ picks }: { picks: readonly Pick[] }) {
  const lying = picks
    .slice(-HEAPED.length)
    .map((one, i) => ({ one, at: HEAPED[i] }))
    .reverse()
  return (
    <Svg box="0 0 160 170">
      <path d="M28 96C20 20 140 20 132 96" fill="none" stroke="#a8743c" strokeWidth={8} strokeLinecap="round" />
      <path d="M28 94C22 22 138 22 132 94" fill="none" stroke="#dcaa6c" strokeWidth={3} strokeLinecap="round" />
      <ellipse cx={80} cy={96} rx={58} ry={13} fill="#8a5c2e" />
      <g transform="translate(0 16)">
        {lying.map(({ one, at: [x, y, turn] }) => (
          <g key={`${x} ${y}`} transform={`translate(${x} ${y})`}>
            <g className="gar-stands">
              <g transform={`rotate(${turn}) scale(${one.seed === 'pumpkin' ? 1.04 : 0.88})`}>
                <Bloom {...one} />
              </g>
            </g>
          </g>
        ))}
      </g>
      <Soft d="M20 94C30 108 130 108 140 94L128 154C124 166 36 166 32 154Z" fill="#d8a262" />
      <g fill="none" stroke="#a8743c" strokeWidth={2.6} strokeLinecap="round" opacity={0.55}>
        <path d="M26 114C50 124 110 124 134 114M29 130C52 140 108 140 131 130M33 146C54 155 106 155 127 146" />
        <path d="M44 106L50 160M62 109L65 163M80 110V164M98 109L95 163M116 106L110 160" />
      </g>
      <path d="M20 95C40 110 120 110 140 95" fill="none" stroke="#edc68f" strokeWidth={8} strokeLinecap="round" />
      <path
        d="M20 95C40 110 120 110 140 95"
        fill="none"
        stroke="#a8743c"
        strokeWidth={8}
        strokeDasharray="3 9"
        opacity={0.45}
      />
    </Svg>
  )
})

/** What a plant waits for, shown over it: a drop, or the sun. */
export const NeedArt = ({ need }: { need: 'water' | 'sun' }) => (
  <Svg box="0 0 60 66">
    <path d="M30 2C47 2 58 13 58 28C58 42 48 51 37 53L30 64 23 53C12 51 2 42 2 28C2 13 13 2 30 2Z" fill="#fff" />
    {need === 'water' ? (
      <Soft d="M30 10C36 19 43 25 43 33C43 41 37 45.4 30 45.4C23 45.4 17 41 17 33C17 25 24 19 30 10Z" fill="#4bb4f0" />
    ) : (
      <g transform="translate(30 28)">
        {Array.from({ length: 8 }, (_, i) => (
          <path
            key={i}
            d="M0 -14V-19"
            stroke="#ffb51f"
            strokeWidth={4}
            strokeLinecap="round"
            transform={`rotate(${i * 45})`}
          />
        ))}
        <circle r={10.5} fill="#ffcb3d" />
      </g>
    )}
  </Svg>
)
