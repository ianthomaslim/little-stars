/** What is drawn for Stone Soup: a pot over a fire that gets fuller and fuller, a long table, and the village square. */
import type { ReactNode } from 'react'
import { emojiUrl, type EmojiId } from '../../data/emoji'

const pic = (id: EmojiId, x: number, y: number, size: number, turn = 0) => (
  <image
    key={`${id}-${x}-${y}`}
    href={emojiUrl(id)}
    width={size}
    height={size}
    transform={`translate(${x} ${y}) rotate(${turn} ${size / 2} ${size / 2})`}
  />
)

const IRON = '#4b4a68'
/** A pot on three legs over a fire, 180 wide and 180 high; its round top is at 62. */
const pot = (soup: string, shine: string, inside: ReactNode, over?: ReactNode) => (
  <>
    <path
      d="M30 168L74 156M150 168L106 156M52 174L128 158M128 174L52 158"
      stroke="#9a683c"
      strokeWidth={11}
      strokeLinecap="round"
    />
    <path
      d="M52 164Q38 140 54 122 58 134 66 136 62 112 82 98 82 116 94 122 96 108 108 104 106 120 118 128 122 124 122 118 142 140 128 164z"
      fill="#ff9d2e"
    />
    <path
      d="M70 164Q62 148 74 138 78 146 84 146 84 132 94 126 98 140 106 144 110 142 110 138 120 152 110 164z"
      fill="#ffd84a"
    />
    <path d="M44 128L32 166M136 128L148 166" stroke={IRON} strokeWidth={9} strokeLinecap="round" />
    <path d="M14 62Q6 140 62 146H118Q174 140 166 62z" fill="#5d5c80" />
    <path d="M14 62Q6 140 62 146H84Q34 130 36 72z" fill="#77769c" />
    <ellipse cx={90} cy={62} rx={82} ry={22} fill={IRON} />
    <ellipse cx={90} cy={63} rx={70} ry={16} fill="#33324c" />
    <ellipse cx={90} cy={66} rx={67} ry={13} fill={soup} />
    <path d="M40 65Q58 57 84 57" stroke={shine} strokeWidth={4} strokeLinecap="round" fill="none" />
    {inside}
    <path
      d="M9 70Q-6 88 10 100M171 70Q186 88 170 100"
      stroke={IRON}
      strokeWidth={7}
      strokeLinecap="round"
      fill="none"
    />
    {over}
  </>
)
const STONE = (
  <g key="stone">
    <path d="M66 68Q66 50 88 48 112 48 114 68z" fill="#9aa0b8" />
    <path d="M74 60Q78 53 90 52" stroke="#c3c8da" strokeWidth={4} strokeLinecap="round" fill="none" />
  </g>
)
const steam = (x: number, y: number) => (
  <path
    key={x}
    d={`M${x} ${y}q-9 -11 0 -21t0 -21`}
    stroke="#fff"
    strokeWidth={6}
    strokeLinecap="round"
    fill="none"
    opacity={0.85}
  />
)
const CARROTS = [
  <g key="c1" transform="translate(38 58) rotate(-14)">
    <path d="M0 0h26l6 5 -6 5H0q-4 -5 0 -10z" fill="#ff8a34" />
    <path d="M8 1v4M17 5v4" stroke="#e06c1c" strokeWidth={2} />
  </g>,
  <g key="c2" transform="translate(118 62) rotate(10)">
    <circle r={8} fill="#ff8a34" />
    <circle r={4} fill="#ffb166" />
  </g>,
]
const MORE = [
  <ellipse key="p1" cx={58} cy={70} rx={12} ry={8} fill="#f0d59a" />,
  <ellipse key="p2" cx={130} cy={70} rx={11} ry={7} fill="#f0d59a" />,
  <g key="o" transform="translate(104 72)">
    <ellipse rx={10} ry={6} fill="#f5e9f7" />
    <ellipse rx={5.5} ry={3} fill="none" stroke="#c9a7d4" strokeWidth={1.8} />
  </g>,
  <path key="k" d="M70 74l8 -7 7 4 -8 7zM142 62l7 -6 6 4 -7 6z" fill="#ffd94f" stroke="#e5b52c" strokeWidth={1.5} />,
]

/** A house with half-timbering, its feet in the middle at 0, 0. */
const house = (x: number, y: number, s: number, roof: string, deep: string, lit: boolean, open = false) => (
  <g key={x} transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M-44 0V-56H44V0z" fill={lit ? '#c8a98e' : '#fff3d8'} />
    <path
      d="M-44 -28H44M-22 -56V-28L-44 -56M22 -56V-28L44 -56M0 -56V-28"
      stroke={lit ? '#7c5a48' : '#a9744a'}
      strokeWidth={4}
      fill="none"
    />
    <path d="M-54 -52L0 -104 54 -52z" fill={roof} />
    <path d="M-54 -52L0 -104 7 -97 -38 -52z" fill={deep} />
    <path d="M22 -96v-16h13v28z" fill={lit ? '#7c5a58' : '#c07a62'} />
    <path d="M-12 0v-20q0 -7 12 -7t12 7V0z" fill={open ? '#ffe28a' : lit ? '#6b4634' : '#8a5a36'} />
    <path d="M-36 -22h15v14h-15zM21 -22h15v14H21z" fill={lit ? '#ffe28a' : '#9bd6ef'} />
    <path d="M-28.500 -22v14M28.500 -22v14" stroke={lit ? '#7c5a48' : '#fff'} strokeWidth={2} />
  </g>
)
const square = (lit: boolean) => (
  <>
    <path d="M0 170Q90 128 190 156T400 142V300H0z" fill={lit ? '#35508a' : '#b9e29a'} />
    {house(58, 196, 1.02, lit ? '#7d4a63' : '#e2735f', lit ? '#6a3c55' : '#c95a48', lit)}
    {house(342, 194, 1.06, lit ? '#3f5f8a' : '#5f9fd0', lit ? '#345078' : '#4a86b8', lit)}
    {house(156, 184, 0.78, lit ? '#6d6a4f' : '#e8b04a', lit ? '#5a5841' : '#cf9634', lit)}
    {house(246, 182, 0.72, lit ? '#4f7063' : '#6fb583', lit ? '#405d52' : '#58a06d', lit)}
    <path d="M0 192Q200 176 400 192V300H0z" fill={lit ? '#565a8e' : '#ecd9b4'} />
    <path
      d="M24 222q14 -7 28 0M92 210q12 -6 24 0M176 216q14 -7 28 0M262 208q12 -6 24 0M340 220q14 -7 28 0M60 262q16 -8 32 0M150 270q16 -8 32 0M244 258q16 -8 32 0M322 270q16 -8 32 0"
      stroke={lit ? '#6f73a8' : '#d6bd8e'}
      strokeWidth={4}
      strokeLinecap="round"
      fill="none"
    />
  </>
)
export const SQUARE = square(false)
/** In the evening, with a string of lanterns from house to house. */
export const SQUARE_LIT = (
  <>
    {square(true)}
    <path d="M58 84Q150 138 246 104T342 82" stroke="#2b2f5c" strokeWidth={2.5} fill="none" />
    {(
      [
        [92, 104, '#ff7a6b'],
        [128, 116, '#ffd34f'],
        [166, 120, '#7fd6a0'],
        [206, 116, '#ffb1d6'],
        [250, 105, '#8fd0ff'],
        [296, 96, '#ffd34f'],
      ] as const
    ).map(([x, y, colour]) => (
      <g key={x}>
        <circle cx={x} cy={y + 9} r={15} fill={colour} opacity={0.25} />
        <ellipse cx={x} cy={y + 9} rx={7} ry={8.5} fill={colour} />
      </g>
    ))}
  </>
)

const bowl = (x: number) => (
  <g key={x}>
    <path d={`M${x - 20} 20h40q0 20 -14 20h-12q-14 0 -14 -20z`} fill="#6aa9d8" />
    <ellipse cx={x} cy={20} rx={20} ry={6} fill="#4d8fc0" />
    <ellipse cx={x} cy={20.5} rx={16} ry={4} fill="#f0a24a" />
  </g>
)
export const SOUP_ART = {
  potwater: pot('#a9def2', '#fff', null),
  potstone: pot('#c9dfe2', '#fff', STONE, [steam(66, 40), steam(112, 38)]),
  potcarrot: pot('#f4d08a', '#fff3cf', [STONE, ...CARROTS], [steam(66, 40), steam(112, 38)]),
  potveg: pot('#f2b660', '#ffe2ac', [STONE, ...CARROTS, ...MORE], [steam(50, 40), steam(90, 34), steam(130, 40)]),
  potfull: pot(
    '#f0a24a',
    '#ffdca0',
    [
      ...CARROTS,
      ...MORE,
      <path
        key="h"
        d="M82 60q8 -10 14 -2M124 58q8 -8 12 0"
        stroke="#4fa557"
        strokeWidth={5}
        strokeLinecap="round"
        fill="none"
      />,
    ],
    [steam(40, 40), steam(68, 32), steam(96, 28), steam(124, 32), steam(148, 42)],
  ),
  longtable: (
    <>
      <path d="M34 50V96M286 50V96" stroke="#8f5d35" strokeWidth={10} strokeLinecap="round" />
      <path
        d="M4 36H316V74Q300 84 284 74 268 84 252 74 236 84 220 74 204 84 188 74 172 84 156 74 140 84 124 74 108 84 92 74 76 84 60 74 44 84 28 74 14 84 4 74z"
        fill="#fff"
      />
      <path d="M4 60H316" stroke="#f0777a" strokeWidth={5} />
      <rect x={0} y={33} width={320} height={9} rx={4} fill="#fdf6e8" />
      {[48, 118, 202, 272].map(bowl)}
      {pic('bread', 138, -2, 44)}
    </>
  ),
}
