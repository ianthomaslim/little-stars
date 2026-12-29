/**
 * The places for her stickers, drawn in flat shapes so that the stickers
 * stand out. Two layers: hills, sea and streets are stretched over the whole
 * scene; a barn or a palm tree keeps its shape and stands on its spot.
 */
import { memo, type CSSProperties, type ReactNode } from 'react'
import type { PlaceId } from '../data/places'

type Prop = {
  /** Where its foot stands, in percent of the scene. */
  x: number
  y: number
  /** How wide it is, in percent of the shorter side. */
  w: number
  box: string
  art: ReactNode
  className?: string
}

const cloud = (
  <path
    d="M22 40a14 14 0 0 1 1-28 20 20 0 0 1 37-3 15 15 0 0 1 20 13 10 10 0 0 1-2 18z"
    fill="#fff"
    transform="translate(0 -1)"
  />
)
const clouds: Prop[] = [
  { x: 20, y: 17, w: 20, box: '0 0 100 42', art: cloud },
  { x: 80, y: 12, w: 15, box: '0 0 100 42', art: cloud },
]

const roundTree = (
  <>
    <rect x="43" y="62" width="14" height="58" rx="5" fill="#a9744f" />
    <circle cx="28" cy="50" r="24" fill="#5fb35a" />
    <circle cx="72" cy="50" r="24" fill="#5fb35a" />
    <circle cx="50" cy="32" r="30" fill="#6fc267" />
    <circle cx="50" cy="56" r="22" fill="#6fc267" />
  </>
)

const bush = <path d="M4 44a16 16 0 0 1 14-24 20 20 0 0 1 34-8 18 18 0 0 1 32 10 14 14 0 0 1 10 22z" fill="#63b45c" />

const farm: Prop[] = [
  ...clouds,
  {
    x: 23,
    y: 58,
    w: 40,
    box: '0 0 120 104',
    art: (
      <>
        <path d="M14 104V48L60 14l46 34v56z" fill="#d9534a" />
        <path d="M4 52 60 8l56 44-7 8L60 21 11 60z" fill="#7b4a3a" />
        <rect x="50" y="34" width="20" height="17" rx="3" fill="#fff4e0" />
        <rect x="36" y="62" width="48" height="42" fill="#b8403a" stroke="#fff4e0" strokeWidth="4" />
        <path d="M36 62l48 42M84 62l-48 42M60 62v42" stroke="#fff4e0" strokeWidth="4" />
      </>
    ),
  },
  { x: 84, y: 57, w: 24, box: '0 0 100 120', art: roundTree },
  {
    x: 58,
    y: 60,
    w: 15,
    box: '0 0 80 50',
    art: (
      <>
        <rect x="2" y="4" width="76" height="46" rx="8" fill="#f0c65a" />
        <path d="M24 4v46M56 4v46" stroke="#c99a2e" strokeWidth="4" />
        <path d="M34 16h12M8 26h10M36 36h10M62 18h10M62 36h8" stroke="#d9ac3c" strokeWidth="3" strokeLinecap="round" />
      </>
    ),
  },
]

const beach: Prop[] = [
  ...clouds,
  {
    x: 62,
    y: 41,
    w: 22,
    box: '0 0 100 40',
    art: (
      <>
        <path d="M0 40Q22 20 46 24T100 40z" fill="#e9cf8f" />
        <path d="M10 32Q34 6 62 20T94 34q-40 6-84-2z" fill="#6fbf73" />
      </>
    ),
  },
  {
    x: 15,
    y: 74,
    w: 44,
    box: '0 0 120 150',
    art: (
      <>
        <path d="M54 150q-8-52 10-104l10 3q-14 50-3 101z" fill="#b98352" />
        <path
          d="M56 132l15-1M54 114l15 0M55 96l15 1M58 78l14 2M62 62l12 4"
          stroke="#9a6a3f"
          strokeWidth="3"
          strokeLinecap="round"
        />
        <g fill="#4fae5b">
          <path d="M68 46Q40 14 6 34q32-2 62 12z" />
          <path d="M68 46Q38 40 18 74q24-22 50-28z" />
          <path d="M68 46Q104 14 118 48q-24-10-50-2z" />
          <path d="M68 46q36 8 34 42Q90 62 68 46z" />
        </g>
        <path d="M68 46Q56 10 84 2q-6 20-16 44z" fill="#69c56b" />
        <circle cx="62" cy="52" r="6" fill="#8a5a36" />
        <circle cx="74" cy="53" r="6" fill="#8a5a36" />
      </>
    ),
  },
  {
    x: 85,
    y: 75,
    w: 32,
    box: '0 0 100 110',
    art: (
      <>
        <path d="M50 14v96" stroke="#f4efe6" strokeWidth="5" strokeLinecap="round" />
        <path d="M4 52a46 44 0 0 1 92 0z" fill="#ff6b6b" />
        <path d="M34 52Q34 20 50 8q16 12 16 44z" fill="#fff4e0" />
      </>
    ),
  },
  {
    x: 55,
    y: 70,
    w: 17,
    box: '0 0 80 60',
    art: (
      <>
        <path d="M6 60V30h8v-6h8v6h8V18h6v-6h8v6h6v12h8v-6h8v6h8v30z" fill="#e6ba66" />
        <path d="M32 60V48a8 8 0 0 1 16 0v12z" fill="#c99a47" />
        <path d="M40 12V0l12 5-12 5" fill="#ff6b6b" stroke="#a56" strokeWidth="1.5" />
      </>
    ),
  },
]

const city: Prop[] = [
  ...clouds,
  { x: 11, y: 69, w: 20, box: '0 0 100 120', art: roundTree },
  { x: 61, y: 68, w: 14, box: '0 0 100 120', art: roundTree },
  {
    x: 92,
    y: 72,
    w: 9,
    box: '0 0 40 110',
    art: (
      <>
        <rect x="17" y="50" width="6" height="60" fill="#5b6078" />
        <rect x="6" y="2" width="28" height="58" rx="9" fill="#454a63" />
        <circle cx="20" cy="14" r="7" fill="#ff6b6b" />
        <circle cx="20" cy="31" r="7" fill="#ffc531" />
        <circle cx="20" cy="48" r="7" fill="#53c27a" />
      </>
    ),
  },
]

const coral = (shade: string) => (
  <path
    d="M44 100V70Q18 66 16 38M44 76Q74 70 80 34M44 70V20M20 54Q8 46 8 30M74 54Q92 48 92 28M44 44Q58 38 58 22"
    fill="none"
    stroke={shade}
    strokeWidth="13"
    strokeLinecap="round"
  />
)
const weed = (
  <>
    <path d="M16 120q-14-22 0-44T16 32t2-28" fill="none" stroke="#2f9d74" strokeWidth="9" strokeLinecap="round" />
    <path d="M36 120q14-18 0-38t0-36 2-16" fill="none" stroke="#46b98a" strokeWidth="9" strokeLinecap="round" />
  </>
)

const sea: Prop[] = [
  { x: 14, y: 93, w: 26, box: '-2 6 104 96', art: coral('#ff8fa3') },
  { x: 90, y: 95, w: 22, box: '-2 6 104 96', art: coral('#ffb057') },
  { x: 33, y: 93, w: 11, box: '0 0 52 120', art: weed, className: 'sways' },
  { x: 73, y: 91, w: 9, box: '0 0 52 120', art: weed, className: 'sways' },
  {
    x: 55,
    y: 96,
    w: 22,
    box: '0 0 100 80',
    art: (
      <>
        <path d="M10 38V28a24 24 0 0 1 24-24h32a24 24 0 0 1 24 24v10z" fill="#a9683c" />
        <path d="M14 38l12-12 12 8 12-12 14 12 12-8 10 12z" fill="#ffd45e" />
        <rect x="6" y="38" width="88" height="42" rx="5" fill="#c07c48" />
        <path d="M6 54h88M26 38v42M74 38v42" stroke="#8b5431" strokeWidth="4" />
        <rect x="42" y="46" width="16" height="18" rx="3" fill="#ffd45e" />
        <circle cx="50" cy="54" r="3" fill="#8b5431" />
      </>
    ),
  },
  {
    x: 58,
    y: 40,
    w: 13,
    box: '0 0 60 110',
    className: 'floats',
    art: (
      <g fill="#ffffff" fillOpacity=".3" stroke="#fff" strokeOpacity=".7" strokeWidth="2.5">
        <circle cx="28" cy="96" r="9" />
        <circle cx="44" cy="66" r="6" />
        <circle cx="22" cy="44" r="12" />
        <circle cx="42" cy="14" r="8" />
      </g>
    ),
  },
]

const castle: Prop[] = [
  ...clouds,
  {
    x: 50,
    y: 63,
    w: 70,
    box: '0 0 200 170',
    art: (
      <>
        <g fill="#f7ecff">
          <rect x="16" y="66" width="38" height="104" />
          <rect x="146" y="66" width="38" height="104" />
          <path d="M54 96h10v-9h12v9h12v-9h24v9h12v-9h12v9h10v74H54z" />
        </g>
        <rect x="76" y="50" width="48" height="60" fill="#fdf6ff" />
        <g fill="#c98be0">
          <path d="M10 68 35 24l25 44z" />
          <path d="M140 68l25-44 25 44z" />
        </g>
        <path d="M69 52 100 4l31 48z" fill="#ff8fc0" />
        <path d="M82 170v-30a18 18 0 0 1 36 0v30z" fill="#a9744f" />
        <path d="M100 122v48M91 126v44M109 126v44" stroke="#8b5a3a" strokeWidth="2.5" />
        <g fill="#8fb8f0">
          <path d="M28 104V94a7 7 0 0 1 14 0v10zM158 104V94a7 7 0 0 1 14 0v10zM91 86V74a9 9 0 0 1 18 0v12z" />
        </g>
        <g fill="#ffc531">
          <path d="M34 26V8l15 6-13 6zM164 26V8l15 6-13 6z" />
        </g>
      </>
    ),
  },
  { x: 11, y: 68, w: 24, box: '0 0 100 46', art: bush },
  { x: 90, y: 68, w: 24, box: '0 0 100 46', art: bush },
]

const space: Prop[] = [
  {
    x: 79,
    y: 33,
    w: 34,
    box: '0 0 140 90',
    art: (
      <>
        <circle cx="70" cy="45" r="32" fill="#ff9f6e" />
        <path d="M41 32q28 10 57-2M38 47q32 11 64 0M43 62q26 8 54 0" stroke="#f57f52" strokeWidth="5" fill="none" />
        <path
          d="M42 36C10 46 0 58 8 64c14 9 66-2 96-18 26-14 32-26 24-31-6-3-18-1-31 3"
          fill="none"
          stroke="#ffe08a"
          strokeWidth="6"
          strokeLinecap="round"
        />
      </>
    ),
  },
  {
    x: 17,
    y: 24,
    w: 18,
    box: '0 0 80 80',
    art: (
      <>
        <circle cx="40" cy="40" r="37" fill="#58b7f0" />
        <path
          d="M14 22q14-14 26-8 4 10-6 14 2 12-10 12-12-6-10-18zM46 40q14-8 26 2 0 18-16 26-10-2-6-12-10-6-4-16z"
          fill="#6fd08a"
        />
      </>
    ),
  },
  {
    x: 21,
    y: 85,
    w: 30,
    box: '0 0 120 70',
    art: (
      <>
        <path d="M12 70a48 58 0 0 1 96 0z" fill="#e8ecff" />
        <path d="M28 52a34 34 0 0 1 64 0z" fill="#8fd3ff" />
        <path d="M60 26v26M42 34l-6 18M78 34l6 18" stroke="#e8ecff" strokeWidth="4" />
        <rect x="4" y="62" width="112" height="8" rx="4" fill="#b9bfe6" />
      </>
    ),
  },
  {
    x: 72,
    y: 86,
    w: 12,
    box: '0 0 50 80',
    art: (
      <>
        <path d="M8 80V4" stroke="#e8ecff" strokeWidth="5" strokeLinecap="round" />
        <path d="M10 6h38l-9 13 9 13H10z" fill="#ff6b9a" />
        <circle cx="25" cy="19" r="6" fill="#fff" />
      </>
    ),
  },
]

const snowyPine = (
  <>
    <rect x="43" y="104" width="14" height="22" rx="4" fill="#9a6a48" />
    <path d="M50 44 88 108H12z" fill="#4c9a7d" />
    <path d="M50 24 80 76H20z" fill="#58ab8b" />
    <path d="M50 4 72 46H28z" fill="#66bc9a" />
    <path
      d="M50 4l12 23q-6 5-12 0-6 5-12 0zM50 34l19 32q-6 6-12 1-7 6-14 0-6 5-12-1zM24 88q8 8 15 1 11 8 22 0 8 7 15-1l12 20H12z"
      fill="#fff"
      opacity=".92"
    />
  </>
)

const snow: Prop[] = [
  ...clouds,
  {
    x: 50,
    y: 62,
    w: 38,
    box: '0 0 130 104',
    art: (
      <>
        <rect x="86" y="14" width="15" height="34" fill="#a5644a" />
        <rect x="83" y="9" width="21" height="9" rx="4" fill="#fff" />
        <rect x="18" y="50" width="94" height="54" fill="#c98256" />
        <path d="M18 63h94M18 77h94M18 91h94" stroke="#ab6a43" strokeWidth="3" />
        <path d="M4 58 65 10l61 48-8 9-53-41-53 41z" fill="#fff" />
        <path d="M65 26 23 58h84z" fill="#d99566" />
        <path d="M54 104V76a11 11 0 0 1 22 0v28z" fill="#8a5236" />
        <circle cx="71" cy="90" r="2" fill="#ffd25e" />
        <g fill="#ffe08a" stroke="#fff" strokeWidth="3">
          <rect x="28" y="68" width="16" height="16" rx="2" />
          <rect x="86" y="68" width="16" height="16" rx="2" />
        </g>
      </>
    ),
  },
  { x: 13, y: 66, w: 26, box: '0 0 100 126', art: snowyPine },
  { x: 83, y: 63, w: 19, box: '0 0 100 126', art: snowyPine },
  { x: 95, y: 69, w: 26, box: '0 0 100 126', art: snowyPine },
]

const hanging = (
  <>
    <path d="M20-10Q10 40 24 86M52-10q12 52-2 112M82-10q-8 34 2 62" stroke="#4d9a4a" strokeWidth="5" fill="none" />
    <g fill="#6cc05f">
      <path d="M18 20q-18-4-20 10 14 6 20-10zM17 44q16-4 20 9-14 7-20-9zM22 70q-18-2-18 12 14 4 18-12z" />
      <path d="M56 26q18-4 20 10-14 6-20-10zM58 58q-18-2-20 11 14 6 20-11zM52 86q16-2 18 11-14 5-18-11z" />
      <path d="M79 16q-16-3-18 9 12 6 18-9zM80 36q16-2 17 10-12 5-17-10z" />
    </g>
  </>
)

const fern = (
  <g fill="none" stroke="#3f9a53" strokeWidth="7" strokeLinecap="round">
    <path d="M50 60Q40 24 8 22M50 60Q34 40 6 48" />
    <path d="M50 60Q60 24 92 22M50 60q16-20 44-12" />
    <path d="M50 60Q48 28 50 6" stroke="#55b567" />
    <path d="M50 60Q42 30 26 10M50 60q8-30 24-50" stroke="#55b567" />
  </g>
)

const jungle: Prop[] = [
  { x: 20, y: 29, w: 26, box: '0 0 100 110', art: hanging },
  { x: 78, y: 24, w: 22, box: '0 0 100 110', art: hanging },
  {
    x: 52,
    y: 66,
    w: 40,
    box: '0 0 130 110',
    art: (
      <>
        <path d="M6 110q-2-56 24-74 34-28 70-2 28 18 24 76z" fill="#8f9a94" />
        <path d="M6 110q-2-56 24-74 12-10 26-13-30 26-28 87z" fill="#a7b1ab" />
        <path d="M44 34h42l-3 76H47z" fill="#8fdcf5" />
        <path
          d="M54 36l-1 72M65 36v72M76 36l1 72"
          stroke="#e4f9ff"
          strokeWidth="4"
          strokeDasharray="14 9"
          strokeLinecap="round"
        />
        <path d="M30 38q2-20 18-18 8-14 22-6 16-8 22 8 14 0 12 14-18 8-34 2-22 8-40 0z" fill="#64b95d" />
        <ellipse cx="65" cy="107" rx="34" ry="6" fill="#e4f9ff" />
      </>
    ),
  },
  { x: 12, y: 74, w: 28, box: '0 0 100 62', art: fern },
  { x: 90, y: 72, w: 32, box: '0 0 100 62', art: fern },
]

const flags = (
  <>
    <path d="M0 4q50 26 100 0" fill="none" stroke="#a97" strokeWidth="1.4" />
    {['#ff6b6b', '#ffc531', '#4fb6ec', '#7ccb62', '#c98be0', '#ff8fc0', '#ffa04d'].map((colour, i) => {
      const x = 6 + i * 13.4
      const y = 4 + 26 * 0.02 * x * (1 - x / 100)
      return <path key={colour} d={`M${x - 4} ${y}h9l-4.5 11z`} fill={colour} />
    })}
  </>
)

const fair: Prop[] = [
  { x: 25, y: 15, w: 52, box: '0 0 100 28', art: flags },
  { x: 76, y: 12, w: 52, box: '0 0 100 28', art: flags },
  {
    x: 28,
    y: 66,
    w: 50,
    box: '0 0 160 130',
    art: (
      <>
        <path d="M22 62h116l8 68H14z" fill="#fff4e4" />
        <path d="M22 62h17l-7 68H14zM56 62h16l-2 68H50zM88 62h16l6 68H90zM121 62h17l8 68h-18z" fill="#ff7b7b" />
        <path
          d="M80 16q18 34 68 46-8 10-18 4-8 10-17 0-8 10-17 0-8 10-16 0-8 10-16 0-9 10-17 0-9 10-17 0-10 6-18-4 50-12 68-46z"
          fill="#ff6b6b"
        />
        <path d="M80 16q8 34 28 48-6 6-12 2-8 10-16 0-8 10-16 0-6 4-12-2 20-14 28-48z" fill="#fff4e4" />
        <path d="M80 130q-22-22-14-52h28q8 30-14 52z" fill="#7a4a6b" />
        <path d="M80 18V2l18 7-16 7z" fill="#ffc531" stroke="#c98e1a" strokeWidth="1.5" />
      </>
    ),
  },
  {
    x: 80,
    y: 68,
    w: 32,
    box: '0 0 110 112',
    art: (
      <>
        <path d="M10 34v78M100 34v78" stroke="#b98352" strokeWidth="6" />
        <rect x="8" y="72" width="94" height="40" rx="4" fill="#5cb8e8" />
        <path d="M22 72v40M46 72v40M70 72v40M94 72v40" stroke="#86d0f5" strokeWidth="6" />
        <path d="M2 40 14 14h82l12 26z" fill="#ffc531" />
        <path d="M28 14 20 40h18l3-26zM56 14v26h18l-5-26zM96 14H83l7 26h18z" fill="#fff4e4" />
        <path
          d="M2 40a9 9 0 0 0 18 0 9 9 0 0 0 18 0 9 9 0 0 0 18 0 9 9 0 0 0 18 0 9 9 0 0 0 17 0 9 9 0 0 0 17 0z"
          fill="#ff9d5c"
        />
        <g>
          <circle cx="32" cy="66" r="8" fill="#ff8fc0" />
          <circle cx="54" cy="64" r="9" fill="#c98be0" />
          <circle cx="77" cy="66" r="8" fill="#7ccb62" />
        </g>
      </>
    ),
  },
]

const PROPS: Record<PlaceId, Prop[]> = { farm, beach, city, sea, castle, space, snow, jungle, fair }

/** A row of buildings, each `[left, top, width, colour]`, with rows of windows. */
const houses = (rows: [number, number, number, string][]) =>
  rows.map(([x, top, width, colour]) => (
    <g key={x}>
      <rect x={x} y={top} width={width} height={64 - top} fill={colour} />
      {Array.from({ length: Math.floor((58 - top) / 7) }, (_, r) =>
        [0.16, 0.42, 0.68].map((at) => (
          <rect
            key={`${r}${at}`}
            x={x + width * at}
            y={top + 3.5 + r * 7}
            width={width * 0.17}
            height={3.6}
            fill="#fff8dd"
            opacity={(r * 3 + x) % 5 === 0 ? 0.45 : 0.95}
          />
        )),
      )}
    </g>
  ))

/** What is stretched to fill the scene, drawn on a square of 100 by 100. */
const LAND: Record<PlaceId, ReactNode> = {
  farm: (
    <>
      <path d="M0 47Q18 35 40 44T74 42t26 4v54H0z" fill="#b4e08a" />
      <path d="M0 55Q30 47 62 54t38-2v48H0z" fill="#93d165" />
      <path d="M0 72Q40 65 100 74v26H0z" fill="#80c550" />
      <ellipse cx="80" cy="91" rx="17" ry="5" fill="#8fd6f5" stroke="#6cb442" strokeWidth=".8" />
    </>
  ),
  beach: (
    <>
      <rect y="40" width="100" height="26" fill="#45b8e6" />
      <path d="M0 47q6-2 12 0t12 0 12 0 12 0 12 0 12 0 12 0 16 0v20H0z" fill="#5cc8ef" />
      <path d="M0 55q8-2 16 0t16 0 16 0 16 0 16 0 20 0v20H0z" fill="#7ad6f4" />
      <path d="M0 62q14 4 30 0t34 1 36-1v38H0z" fill="#fff" />
      <path d="M0 64q14 4 30 0t34 1 36-1v36H0z" fill="#ffe2a6" />
      <path d="M0 84q30-5 60 0t40-1v17H0z" fill="#fbd58c" />
    </>
  ),
  city: (
    <>
      <path d="M0 64V36h9V28h10v10h9V24h11v14h10V30h9v-8h11v14h10v-8h10v10h11v26z" fill="#d3dcf0" />
      {houses([
        [0, 30, 17, '#ff9d8a'],
        [18, 40, 16, '#7fc4e8'],
        [35, 26, 15, '#c9a4e6'],
        [51, 38, 17, '#ffcf70'],
        [69, 28, 15, '#8fd3a6'],
        [85, 36, 15, '#f7a8c4'],
      ])}
      <rect y="64" width="100" height="10" fill="#e4e0da" />
      <rect y="73" width="100" height="1.6" fill="#c4bfb6" />
      <rect y="74.6" width="100" height="25.4" fill="#7d8399" />
      <path d="M2 88h10M22 88h10M42 88h10M62 88h10M82 88h10" stroke="#fff" strokeWidth="1.4" />
    </>
  ),
  sea: (
    <>
      <path d="M12 0h12L10 78H-8zM42 0h14l-4 82H30zM74 0h12l12 78H80z" fill="#fff" opacity=".13" />
      <path d="M0 80q20-8 42-3t58-3v26H0z" fill="#3f86bd" opacity=".55" />
      <path d="M0 89q24-7 50-2t50-2v15H0z" fill="#f5dca4" />
      <path d="M0 95q30-4 60 0t40-1v6H0z" fill="#ecca85" />
    </>
  ),
  castle: (
    <>
      <path d="M0 52Q16 36 34 48T68 45t32 6v49H0z" fill="#cdb6f0" />
      <path d="M0 60q50-8 100 0v40H0z" fill="#a8dd90" />
      <path d="M46 62h8q-2 8 8 15t14 23H26q0-12 12-22t8-16z" fill="#f8e3bd" />
      <path d="M0 80q14-5 30 0l-6 20H0zM70 82q16-5 30-1v19H76z" fill="#95d17c" />
    </>
  ),
  space: (
    <>
      <path d="M0 80q26-10 52-5t48-3v28H0z" fill="#a9a5d6" />
      <path d="M0 85q30-8 60-3t40-3v21H0z" fill="#c9c6ea" />
      <g fill="#aeaad9">
        <ellipse cx="44" cy="91" rx="7" ry="2.2" />
        <ellipse cx="86" cy="93" rx="6" ry="2" />
        <ellipse cx="12" cy="95" rx="5" ry="1.7" />
        <ellipse cx="62" cy="96" rx="3.4" ry="1.2" />
      </g>
    </>
  ),
  snow: (
    <>
      <path d="M-6 56 20 20 34 40 52 12 76 44 88 30 110 58v12H-6z" fill="#a9c3ec" />
      <path
        d="M20 20 34 40l-6 2-6-5-6 6-6-6zM52 12l17 23-7 1-6-6-6 8-6-7-5 2zM88 30l10 14-5 1-5-4-5 4-4-2z"
        fill="#fff"
      />
      <path d="M0 56Q24 46 50 55t50-4v49H0z" fill="#eaf4ff" />
      <path d="M0 68Q34 60 64 68t36-2v34H0z" fill="#fff" />
      <path d="M0 84q30-6 58 0t42-2v18H0z" fill="#e9f2ff" />
      <ellipse cx="70" cy="80" rx="20" ry="4.5" fill="#bfe4fa" stroke="#d9f0fd" strokeWidth="1" />
    </>
  ),
  jungle: (
    <>
      <path d="M0 30q8-14 18-6 8-14 20-4 10-12 22 0 10-12 22 0 10-8 18 4v50H0z" fill="#a5dba0" />
      <path d="M0 44q10-12 22-3 12-12 26 0 12-10 26 0 14-10 26 1v40H0z" fill="#7cc47c" />
      <path d="M0 64Q30 56 60 63t40-2v39H0z" fill="#6bbd62" />
      <path d="M52 66q14 4 6 12t10 22H34q-4-12 6-20t4-14z" fill="#8fdcf5" />
      <path d="M0 80q22-4 30 7t4 13H0zM68 100q2-16 14-18t18-1v19z" fill="#58ad55" />
    </>
  ),
  fair: (
    <>
      <path d="M0 58Q20 46 44 54t56-4v50H0z" fill="#bfe59a" />
      <path d="M0 65q50-7 100 0v35H0z" fill="#a4d97e" />
      <path d="M46 61.6h8q0 10 11 19t15 20H20q2-12 14-20t12-19z" fill="#fbe5bd" />
    </>
  ),
}

/** Fills the box it is put in, which must be a size container (see .scenery-box in app.css). */
export const Scenery = memo(function Scenery({ place }: { place: PlaceId }) {
  return (
    <div className={`scenery scenery-${place}`} aria-hidden="true">
      <svg className="scenery-land" viewBox="0 0 100 100" preserveAspectRatio="none" focusable="false">
        {LAND[place]}
      </svg>
      {PROPS[place].map((prop, i) => (
        <svg
          key={i}
          className={`scenery-prop ${prop.className ?? ''}`}
          viewBox={prop.box}
          style={{ left: `${prop.x}%`, top: `${prop.y}%`, '--w': `${prop.w}cqmin` } as CSSProperties}
          focusable="false"
        >
          {prop.art}
        </svg>
      ))}
    </div>
  )
})
