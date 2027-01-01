/** What is drawn for Where Does the Rain Come From? Nothing here has a face: it is all as it really is. */
import type { ReactNode } from 'react'

/** Lines of falling rain, all slanting alike, in a field as wide and as high as this. */
const streaks = (width: number, height: number, step: number): string => {
  const lines: string[] = []
  for (let row = 0; row * 44 < height; row++)
    for (let x = ((row * 37) % step) + 8; x < width; x += step) {
      const y = row * 44 + ((x * 7 + row * 13) % 26)
      if (y + 20 < height) lines.push(`M${Math.round(x)} ${Math.round(y)}l-5 18`)
    }
  return lines.join('')
}
const falling = (width: number, height: number, step: number, tone: string) => (
  <path d={streaks(width, height, step)} stroke={tone} strokeWidth={3.6} strokeLinecap="round" opacity={0.85} />
)

const CLOUD = 'M34 92a27 27 0 0 1 4 -53A40 40 0 0 1 112 24A32 32 0 0 1 166 48A23 23 0 0 1 168 92z'
const cloud = (tone: string, light: string, shade: string) => (
  <>
    <path d={CLOUD} fill={tone} />
    <path d="M34 92a27 27 0 0 1 -18 -17Q60 86 100 82T183 73A23 23 0 0 1 168 92z" fill={shade} />
    <g fill={light}>
      <circle cx={74} cy={34} r={17} />
      <circle cx={134} cy={38} r={13} />
      <circle cx={34} cy={56} r={10} />
    </g>
  </>
)

/** A magnifying glass, and what is to be seen in it. */
const lens = (inside: ReactNode) => (
  <>
    <path d="M116 118L146 152" stroke="#8a5a3a" strokeWidth={15} strokeLinecap="round" />
    <path d="M106 106L118 120" stroke="#8f97ad" strokeWidth={11} strokeLinecap="round" />
    <circle cx={66} cy={66} r={62} fill="#fff" />
    <circle cx={66} cy={66} r={54} fill="#9fd4f5" />
    {inside}
    <path d="M26 50Q34 28 54 22" stroke="#fff" strokeWidth={6} strokeLinecap="round" opacity={0.8} fill="none" />
  </>
)
const drops = (list: readonly (readonly [x: number, y: number, r: number])[]) =>
  list.map(([x, y, r]) => (
    <g key={`${x}-${y}`}>
      <circle cx={x} cy={y} r={r} fill="#3f97dc" />
      <circle cx={x - r * 0.3} cy={y - r * 0.35} r={r * 0.3} fill="#e6f6ff" />
    </g>
  ))

/** An arrow head at its tip, pointing so many degrees round from the right. */
const tip = (x: number, y: number, turn: number, tone: string, s = 1) => (
  <path
    key={`${x}-${y}`}
    d="M-15 -12L4 0 -15 12z"
    transform={`translate(${x} ${y}) rotate(${turn}) scale(${s})`}
    fill={tone}
    stroke={tone}
    strokeWidth={4}
    strokeLinejoin="round"
  />
)

export const RAIN_ART = {
  /** Rain all over the picture, under a dark sky. */
  downpour: (
    <>
      <path d="M-10 -20H410V330H-10z" fill="#56698f" opacity={0.36} />
      <g transform="translate(0 15)">
        {' '}
        <path
          d="M-10 -20H410V86Q388 100 364 90 346 114 316 100 296 122 266 104 244 122 216 104 194 120 166 106 142 122 116 102 92 118 68 100 42 114 26 94 8 102 -10 88z"
          fill="#7c8aa8"
        />
        <path
          d="M-10 -20H410V50Q386 70 360 58 342 78 312 64 290 82 262 66 238 82 212 66 190 82 160 66 136 82 110 64 88 78 62 62 38 74 20 58 8 64 -10 54z"
          fill="#95a2bd"
        />
      </g>{' '}
      <g transform="translate(0 128)">{falling(400, 190, 34, '#d8efff')}</g>
    </>
  ),
  /** ...and just a piece of it, to hang under a cloud. */
  raincurtain: falling(200, 160, 25, '#3f8ed2'),
  bigcloud: cloud('#ffffff', '#ffffff', '#dfe9f6'),
  greycloud: cloud('#b3bfd4', '#c8d2e3', '#98a6c0'),
  darkcloud: cloud('#7f8dab', '#95a2bd', '#66749a'),
  /** Water going up into the air. Nobody can see it: that is why it is so faint. */
  vapour: (
    <g opacity={0.85}>
      {[
        [22, 20],
        [66, 2],
        [110, 26],
        [154, 8],
        [198, 22],
      ].map(([x, top]) => (
        <g key={x}>
          <path
            d={`M${x} 138q-12 -14 0 -28t0 -28 0 -28V${top + 16}`}
            stroke="#fff"
            strokeWidth={6}
            strokeLinecap="round"
            strokeDasharray="1 12"
            fill="none"
          />
          {tip(x, top + 6, -90, '#fff', 0.55)}
        </g>
      ))}
    </g>
  ),
  tinydrops: lens(
    drops([
      [34, 62, 4],
      [46, 42, 3.4],
      [52, 72, 4.4],
      [64, 30, 3.6],
      [68, 54, 4.4],
      [78, 84, 4],
      [84, 40, 4],
      [92, 64, 4.4],
      [60, 96, 3.6],
      [40, 88, 3.4],
      [102, 50, 3.4],
      [98, 86, 3.6],
      [76, 106, 3.2],
      [30, 76, 3],
      [56, 54, 3],
      [80, 66, 3.2],
      [68, 76, 2.8],
    ]),
  ),
  /** The same, when they have run into each other. */
  bigdrops: lens(
    <>
      {drops([
        [44, 50, 11],
        [90, 44, 8],
        [54, 92, 8],
        [32, 74, 3.4],
        [68, 28, 3.6],
        [104, 76, 4],
        [70, 58, 3.2],
      ])}
      <path d="M68 76a11 11 0 0 1 17 -8 12 12 0 1 1 1 22 11 11 0 0 1 -18 -14z" fill="#3f97dc" />
      <circle cx={75} cy={73} r={3.2} fill="#e6f6ff" />
      <circle cx={91} cy={73} r={3.6} fill="#e6f6ff" />
    </>,
  ),
  puddle: (
    <>
      <path
        d="M8 24Q4 8 42 9 64 0 102 6 150 0 168 12 198 14 190 28 176 42 118 38 76 46 48 38 14 40 8 24z"
        fill="#7cc8ee"
      />
      <path
        d="M34 18q22 -8 46 -4M112 16q24 -6 44 2"
        stroke="#d3effc"
        strokeWidth={4}
        strokeLinecap="round"
        fill="none"
      />
      <path d="M84 28h26" stroke="#d3effc" strokeWidth={3.4} strokeLinecap="round" />
    </>
  ),
  /** The way round, from the sea into the sky, over the land, and back. */
  roundabout: (
    <>
      <g fill="none" stroke="#fff" strokeWidth={10} strokeLinecap="round">
        <path d="M58 204Q36 158 56 112" />
        <path d="M206 62Q222 56 240 60" />
        <path d="M352 146Q368 172 352 198" />
        <path d="M296 250Q232 286 160 262" />
      </g>
      {tip(59, 106, -66, '#fff')}
      {tip(248, 62, 14, '#fff')}
      {tip(348, 206, 116, '#fff')}
      {tip(152, 259, 198, '#fff')}
    </>
  ),
}

/** High up, where the clouds are. */
export const HIGHSKY = (
  <>
    <path
      d="M0 238Q40 212 84 228 116 196 168 218 204 190 250 214 296 196 330 222 372 206 400 228V300H0z"
      fill="#fff"
      opacity={0.55}
    />
    <path d="M0 266Q44 240 96 256 140 232 190 252 236 232 282 254 334 238 400 260V300H0z" fill="#fff" opacity={0.9} />
    <g stroke="#fff" strokeWidth={4} strokeLinecap="round" opacity={0.5} fill="none">
      <path d="M28 58q26 -10 54 0t50 -2M262 40q26 -10 50 0t44 -2M206 96q20 -8 38 0" />
    </g>
  </>
)

/** The sea on the left, hills on the right, and the river that runs from the one into the other. */
export const SEA_AND_HILLS = (
  <>
    <path d="M130 176Q170 128 206 132 232 84 262 108 292 44 332 84 366 62 400 96V220H130z" fill="#8fc3a0" />
    <path d="M150 182Q196 150 226 158 268 104 306 132 350 98 400 130V230H140z" fill="#74b97a" />
    <path d="M0 168H210V300H0z" fill="#46b8e6" />
    <path d="M0 168H210V178H0z" fill="#86d3f0" />
    <path d="M150 180Q260 156 400 168V300H196Q150 268 128 250 104 228 128 204 136 190 150 180z" fill="#ffe0a3" />
    <path d="M164 180Q270 158 400 170V300H214Q168 268 146 248 124 226 146 204 152 190 164 180z" fill="#9ad26b" />
    <path d="M236 224Q320 200 400 214V300H222Q186 270 236 224z" fill="#86c958" />
    <linearGradient id="river-mouth" gradientUnits="userSpaceOnUse" x1={96} x2={190} y1={0} y2={0}>
      <stop offset={0} stopColor="#46b8e6" />
      <stop offset={1} stopColor="#5cc4ec" />
    </linearGradient>
    {/* the river, narrow in the hills and wide at the sea */}
    <path
      d="M309 120Q300 150 318 168 336 188 296 198 236 208 226 220 212 234 176 230 146 224 118 206 92 210 96 236 104 264 150 268 194 272 222 260 246 250 250 234 256 220 308 210 366 196 334 164 314 146 315 120z"
      fill="url(#river-mouth)"
    />
    <path
      d="M150 246q20 6 40 2M262 212q20 -6 36 -8"
      stroke="#bfeafa"
      strokeWidth={3}
      strokeLinecap="round"
      fill="none"
    />
    <g fill="#5fa85c">
      <circle cx={356} cy={190} r={11} />
      <circle cx={372} cy={196} r={12} />
      <circle cx={270} cy={182} r={9} />
      <circle cx={256} cy={186} r={8} />
      <circle cx={380} cy={246} r={14} />
      <circle cx={360} cy={254} r={12} />
    </g>
    <g stroke="#bfeafa" strokeWidth={3} strokeLinecap="round">
      <path d="M16 196h30M68 190h22M28 226h26M76 214h20M10 262h34M70 272h30M120 284h26" />
    </g>
  </>
)

/** Little streams that run down a hill and meet. */
export const HILLSTREAM = (
  <>
    <path d="M0 130Q60 60 128 84 176 30 236 72 300 24 400 96V300H0z" fill="#9fd3a0" />
    <path d="M0 160Q90 104 170 128 250 92 400 138V300H0z" fill="#83c878" />
    <path d="M0 214Q110 176 200 190T400 178V300H0z" fill="#74bd5f" />
    <g fill="#5cc4ec">
      <path d="M60 116Q84 140 76 158 70 180 120 194 160 206 178 232L196 222Q180 196 136 182 96 172 92 156 92 136 70 114z" />
      <path d="M214 92Q206 120 218 138 230 158 206 178 188 200 190 226H206Q204 206 222 188 246 162 232 136 222 118 224 94z" />
      <path d="M350 122Q318 142 322 160 326 182 268 194 226 206 204 232L220 242Q240 216 284 206 344 190 338 160 336 146 358 128z" />
      <path d="M176 220Q200 206 222 226 236 250 282 268 330 284 340 300H150Q140 276 168 252 180 238 176 220z" />
    </g>
    <g stroke="#c9eefb" strokeWidth={3.4} strokeLinecap="round" fill="none">
      <path d="M84 168q10 14 30 20M226 142q2 14 -10 28M326 172q-14 12 -34 16M190 254q-10 12 -10 26M222 258q16 14 36 22" />
    </g>
    <g fill="#a9b0bf">
      <ellipse cx={152} cy={262} rx={16} ry={10} />
      <ellipse cx={262} cy={244} rx={14} ry={9} />
      <ellipse cx={104} cy={206} rx={10} ry={6} />
      <ellipse cx={304} cy={212} rx={10} ry={6} />
    </g>
  </>
)
