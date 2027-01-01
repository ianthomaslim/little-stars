/**
 * What is drawn for The Ugly Duckling. Everybody looks to the right. The grey one has three curls on his head, and when
 * he is a swan he still has them: that is how his mother knows him, and whoever looks closely.
 */
import type { ReactNode } from 'react'

const WATER = '#53b9e2'
/** Whoever swims is only seen down to the water, which is at this height and laps at them as far as this. */
const afloat = (name: string, width: number, top: number, who: ReactNode) => (
  <>
    <clipPath id={`afloat-${name}`}>
      <path d={`M-40 -60H${width + 60}V${top}Q${width * 0.75} ${top + 7} ${width / 2} ${top + 5}T-40 ${top}z`} />
    </clipPath>
    <g clipPath={`url(#afloat-${name})`}>{who}</g>
    <path
      d={`M${width * 0.1} ${top + 7}h${width * 0.24}M${width * 0.46} ${top + 12}h${width * 0.28}`}
      stroke="#a6e2f7"
      strokeWidth={3}
      strokeLinecap="round"
    />
  </>
)

const webbed = (x: number, y: number, s = 1, tone = '#f39a2b') => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M0 -18V-2" stroke={tone} strokeWidth={6} strokeLinecap="round" />
    <path d="M-5 0Q-4 -7 3 -6L17 -2Q19 1 16 2H-3Q-6 2 -5 0z" fill={tone} />
  </g>
)

const openEye = (x: number, y: number, r = 6) => (
  <>
    <circle cx={x} cy={y} r={r} fill="#fff" />
    <circle cx={x + r * 0.2} cy={y + r * 0.1} r={r * 0.6} fill="#2b2233" />
    <circle cx={x + r * 0.4} cy={y - r * 0.2} r={r * 0.2} fill="#fff" />
  </>
)

/** Mother Duck is brown, as they are, with a blue patch on her wing. */
const motherDuck = (
  <>
    <path d="M30 70L2 50Q4 76 26 94z" fill="#96633b" />
    <path
      d="M24 84C22 62 48 60 66 62 82 62 88 52 88 36 90 20 104 12 118 16 134 20 138 36 132 50 126 64 132 80 126 94 116 114 92 118 70 118 42 118 26 106 24 84z"
      fill="#b98256"
    />
    <path d="M132 50C126 64 132 80 126 94 118 109 103 115 86 117 108 104 112 76 112 54z" fill="#d9b48a" />
    <path d="M90 32Q108 20 136 34 136 26 130 21 120 13 106 16 94 20 90 32z" fill="#96633b" />
    <path d="M34 84Q40 66 64 70 84 72 92 88 84 108 62 108 40 106 34 84z" fill="#96633b" />
    <path d="M46 93L72 88 84 95 58 105z" fill="#fff" />
    <path d="M50 94.500L72 90.500 80 95 58 102.500z" fill="#4b8dff" />
    <path d="M44 80q12 -6 24 0M58 78q12 -4 22 4" stroke="#b98256" strokeWidth={3.4} strokeLinecap="round" fill="none" />
    <path d="M132 32Q148 31 155 39 156 46 147 46 138 48 130 45z" fill="#f39a2b" />
    <path d="M134 40Q145 42 154 40" stroke="#c97413" strokeWidth={2.4} strokeLinecap="round" fill="none" />
    {openEye(118, 32, 6.5)}
  </>
)

type Down = { tone: string; wing: string; spots?: string }
const duckling = ({ tone, wing, spots }: Down) => (
  <>
    <path d="M18 54L2 42Q4 60 16 68z" fill={wing} />
    <ellipse cx={42} cy={60} rx={30} ry={22} fill={tone} />
    <circle cx={60} cy={28} r={21} fill={tone} />
    <path d="M57 8q-2 -8 4 -9M62 7q1 -7 8 -6" stroke={wing} strokeWidth={3.4} strokeLinecap="round" fill="none" />
    <path d="M22 56Q34 46 50 56 48 72 34 72 24 70 22 56z" fill={wing} />
    {spots && (
      <g fill={spots}>
        <circle cx={46} cy={20} r={5} />
        <circle cx={56} cy={12} r={3.6} />
        <circle cx={58} cy={60} r={5} />
        <circle cx={36} cy={48} r={4.4} />
        <circle cx={53} cy={72} r={4} />
        <circle cx={66} cy={50} r={3.4} />
      </g>
    )}
    <path d="M78 25Q89 24 94 30 94 36 87 36 80 37 76 34z" fill="#f39a2b" />
    {openEye(66, 25, 5.6)}
    <ellipse cx={60} cy={37} rx={5} ry={3.2} fill="#ff9d7a" opacity={0.75} />
  </>
)
const YELLOW: Down = { tone: '#ffd94f', wing: '#f2b92f' }
const SPOTTED: Down = { tone: '#e9c9a0', wing: '#c99a66', spots: '#8a5a3a' }

const curls = (x: number, y: number, tone: string) => (
  <path
    d={`M${x} ${y}q-9 -8 -3 -14M${x + 4} ${y - 2}q-3 -12 5 -15M${x + 8} ${y}q4 -10 12 -8`}
    stroke={tone}
    strokeWidth={4.4}
    strokeLinecap="round"
    fill="none"
  />
)

/** The grey one: bigger than the others, with a longer neck. His head is drawn with its middle at 0, 0. */
const greyHead = (eye: ReactNode, curly = true) => (
  <>
    {curly && curls(-6, -20, '#8b8f9f')}
    <circle r={22} fill="#aeb2c0" />
    <path d="M16 -5Q30 -8 37 1 37 8 28 8 20 10 14 6z" fill="#565a6b" />
    <ellipse cx={0} cy={11} rx={6} ry={3.8} fill="#f0a3a0" opacity={0.7} />
    {eye}
  </>
)
const greyBody = (
  <>
    <path d="M20 84L0 70Q2 92 18 102z" fill="#8b8f9f" />
    <path
      d="M16 92C16 72 38 70 52 70 62 68 62 54 62 40L98 38C98 56 104 70 102 88 98 112 74 118 54 118 30 118 16 110 16 92z"
      fill="#aeb2c0"
    />
    <path d="M98 46C98 60 104 72 102 88 98 106 84 114 68 117 88 104 88 74 82 52z" fill="#d3d6e0" />
    <path d="M26 90Q36 76 56 82 70 86 74 96 64 110 46 108 30 106 26 90z" fill="#8b8f9f" />
    <path d="M36 92q10 -5 20 0" stroke="#aeb2c0" strokeWidth={3.4} strokeLinecap="round" fill="none" />
  </>
)
const TEARS = (
  <>
    {openEye(5, -5)}
    <path d="M-5 -13L10 -17" stroke="#6d7182" strokeWidth={3.4} strokeLinecap="round" />
    <path d="M4 3q6 9 0 12 -6 -3 0 -12z" fill="#62c3ff" />
  </>
)

/** The swans' wing, and their body on the water. */
const swanBody = (
  <>
    <path
      d="M30 128C4 120 -2 98 8 78 20 92 40 92 60 92H120C146 92 156 108 146 124 132 142 60 142 30 128z"
      fill="#fff"
    />
    <path d="M26 116C14 96 22 66 44 52 42 64 54 68 70 70 92 74 116 82 124 100 112 124 60 132 26 116z" fill="#e6ecf8" />
    <path
      d="M38 104Q36 84 48 70M56 110Q52 92 62 78M76 111Q72 96 82 85"
      stroke="#c6d1e8"
      strokeWidth={4}
      strokeLinecap="round"
      fill="none"
    />
  </>
)
/** The head of a swan with its middle at 0, 0. */
const swanHead = (curly: boolean, eye: ReactNode = openEye(3, -4, 5)) => (
  <>
    {curly && curls(-7, -14, '#fff')}
    <ellipse rx={18} ry={16} fill="#fff" />
    <path d="M9 -9Q17 -7 18 3L12 6Q6 0 9 -9z" fill="#3a3a48" />
    <path d="M14 -5Q34 -2 38 8 34 14 24 11 15 10 11 6z" fill="#ff9838" />
    {eye}
  </>
)
const swan = (curly: boolean) =>
  afloat(
    'swan',
    170,
    126,
    <>
      <path
        d="M130 112C156 104 158 82 146 64 134 46 138 26 156 24"
        stroke="#fff"
        strokeWidth={22}
        strokeLinecap="round"
        fill="none"
      />
      {swanBody}
      <g transform="translate(156 26)">{swanHead(curly)}</g>
    </>,
  )

const flying = (curly: boolean) => (
  <>
    <path d="M96 84C70 60 64 24 84 2 92 20 118 30 130 54 136 68 134 80 130 90z" fill="#d5def0" />
    <path d="M150 88Q180 86 204 78" stroke="#fff" strokeWidth={19} strokeLinecap="round" fill="none" />
    <path d="M36 92L4 82Q6 104 34 106z" fill="#e6ecf8" />
    <path d="M30 96C44 78 90 74 124 76 148 76 166 84 164 92 156 112 110 120 76 114 52 112 36 106 30 96z" fill="#fff" />
    <path d="M110 92C70 88 36 62 34 26 50 38 62 34 80 46 104 58 130 74 136 88z" fill="#fff" />
    <path
      d="M52 44Q66 62 88 74M76 52Q88 66 104 76"
      stroke="#c6d1e8"
      strokeWidth={4}
      strokeLinecap="round"
      fill="none"
    />
    <g transform="translate(210 74)">{swanHead(curly)}</g>
  </>
)

/** Somebody bends down and looks at the water: this is who looks up. */
const bowed = (
  <>
    <path
      d="M128 112C160 96 158 54 178 42 196 34 206 48 200 64"
      stroke="#fff"
      strokeWidth={21}
      strokeLinecap="round"
      fill="none"
    />
    {swanBody}
    <g transform="translate(198 66) rotate(44)">{swanHead(true, openEye(3, -4, 5.5))}</g>
  </>
)

/** Half a shell with a broken edge, this wide at the top. */
const shell = (tone: string, shade: string) => (
  <>
    <path d="M6 44L18 56 30 42 42 57 54 42 66 57 78 42 90 56 102 44C106 84 84 104 54 104S2 84 6 44z" fill={tone} />
    <path d="M14 76C20 96 40 104 54 104 84 104 104 84 102 50 98 80 60 100 14 76z" fill={shade} />
  </>
)
const cap = (tone: string) => (
  <path d="M-18 2L-10 -5 -3 3 5 -5 12 3 20 -3C20 -20 10 -28 0 -28S-20 -18 -18 2z" fill={tone} />
)

const STRAW = '#e6b53c'
const nest = (
  <>
    <path d="M6 66Q0 104 50 112H170Q220 104 214 66 110 96 6 66z" fill={STRAW} />
    <path
      d="M2 74L36 84M14 92L60 88M52 106L104 90M100 108L150 92M150 106L200 86M178 86L220 70M70 84L120 104M120 86L176 104M20 68L10 58M200 70L212 58M30 104L12 112M190 102L210 110"
      stroke="#c9922a"
      strokeWidth={4}
      strokeLinecap="round"
    />
    <path
      d="M30 76L74 98M84 86L96 108M140 84L128 108M168 82L190 96"
      stroke="#f6d676"
      strokeWidth={4}
      strokeLinecap="round"
    />
  </>
)

/** Sky, far bank, leaves, water, its light, near bank, reeds. */
type Season = {
  far: string
  near: string
  trees: readonly [string, string, string]
  water: string
  light: string
  bank: string
  reed: string
}
export const SEASONS = {
  spring: {
    far: '#b8e58f',
    near: '#93d36c',
    trees: ['#ffb3d1', '#8ccf7c', '#ffc9df'],
    water: WATER,
    light: '#86d3f0',
    bank: '#8bcb5c',
    reed: '#4f9a45',
  },
  autumn: {
    far: '#e8c985',
    near: '#d9b065',
    trees: ['#f08a4b', '#e9b23c', '#d9694a'],
    water: '#5aa9cf',
    light: '#8fcbe2',
    bank: '#c2a24f',
    reed: '#8f7434',
  },
  winter: {
    far: '#e9eefb',
    near: '#dbe4f6',
    trees: ['#a9b4cf', '#a9b4cf', '#a9b4cf'],
    water: '#c9e6f7',
    light: '#e8f6fd',
    bank: '#f6f9ff',
    reed: '#9a8f86',
  },
} satisfies Record<string, Season>

const leafy = (x: number, y: number, s: number, tone: string, bare: boolean) => (
  <g key={x} transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M-6 0q3 -30 0 -50h12q-3 22 0 50z" fill="#9a6b47" />
    {bare ? (
      <>
        <path
          d="M0 -40V-92M0 -52L-26 -78M0 -60L26 -86M-14 -66L-16 -88M14 -74L14 -96M0 -76L-10 -98"
          stroke="#9a6b47"
          strokeWidth={6}
          strokeLinecap="round"
        />
        <path d="M-28 -81l6 1M12 -99l6 1M24 -90l6 1M-13 -101l6 1" stroke="#fff" strokeWidth={6} strokeLinecap="round" />
      </>
    ) : (
      <>
        <g fill={tone}>
          <circle cx={-22} cy={-62} r={23} />
          <circle cx={22} cy={-62} r={23} />
          <circle cx={0} cy={-86} r={28} />
          <circle cx={0} cy={-58} r={23} />
        </g>
        <circle cx={-10} cy={-94} r={12} fill="#fff" opacity={0.2} />
      </>
    )}
  </g>
)

/** The same lake in spring, in autumn and in winter: the years go by, and it stays where it is. */
export const lakeIn = (season: keyof typeof SEASONS) => {
  const { far, near, trees, water, light, bank, reed }: Season = SEASONS[season]
  const cold = season === 'winter'
  return (
    <>
      <path d="M0 116Q70 84 150 108T290 96T400 112V200H0z" fill={far} />
      {[
        [52, 136, 0.66],
        [122, 130, 0.5],
        [338, 134, 0.7],
      ].map(([x, y, s], i) => leafy(x, y, s, trees[i], cold))}
      <path d="M0 132Q120 116 230 130T400 128V170H0z" fill={near} />
      <path d="M0 148Q200 136 400 148V300H0z" fill={water} />
      <path d="M0 148Q200 136 400 148V156Q200 145 0 157z" fill={light} />
      <g stroke={light} strokeWidth={3} strokeLinecap="round">
        {cold ? (
          <path d="M60 190l34 -14 20 12M250 232l40 -18 12 10M300 186h44" fill="none" />
        ) : (
          <path d="M34 184h36M150 174h26M262 190h42M344 176h26M90 222h30M214 232h32M320 226h36" />
        )}
      </g>
      <path d="M0 268Q100 250 210 264T400 258V300H0z" fill={bank} />
      {cold && <path d="M0 282Q120 266 260 280T400 276V300H0z" fill="#e6ecfa" />}
      <g stroke={reed} strokeWidth={4} strokeLinecap="round" fill="none">
        <path d="M14 272Q16 236 10 206M26 272Q26 240 30 214M38 272Q40 250 48 236M366 268Q364 236 370 204M380 268Q382 240 376 216M392 268Q394 246 400 232" />
      </g>
      <g fill={cold ? '#b5a294' : '#8a5a3a'}>
        <rect x={6} y={190} width={9} height={24} rx={4.5} />
        <rect x={26} y={199} width={9} height={22} rx={4.5} />
        <rect x={365.5} y={188} width={9} height={24} rx={4.5} />
        <rect x={371.5} y={202} width={9} height={20} rx={4.5} />
      </g>
      {cold && (
        <g fill="#fff">
          <circle cx={10.5} cy={190} r={5} />
          <circle cx={30.5} cy={199} r={5} />
          <circle cx={370} cy={188} r={5} />
        </g>
      )}
    </>
  )
}

/** A farm: a red barn, a fence and hay. */
export const FARMYARD = (
  <>
    <path d="M0 170Q110 142 220 162T400 150V300H0z" fill="#b8e58f" />
    <g transform="translate(286 196)">
      <path d="M-74 0V-66L-50 -104 0 -126 50 -104 74 -66V0z" fill="#d9584c" />
      <path d="M-84 -62L-56 -108 0 -134 56 -108 84 -62 74 -58 50 -100 0 -121 -50 -100 -74 -58z" fill="#8f3a34" />
      <path d="M-26 0V-54H26V0z" fill="#b8433a" />
      <path d="M-26 0V-54H26V0M-26 -54L26 0M26 -54L-26 0M0 -54V0" stroke="#fff" strokeWidth={4} fill="none" />
      <rect x={-13} y={-98} width={26} height={22} rx={3} fill="#6b2b28" stroke="#fff" strokeWidth={4} />
    </g>
    <g stroke="#fff" strokeWidth={7} strokeLinecap="round">
      <path d="M-4 178H206M-4 194H206M16 166V208M62 166V208M108 166V208M154 166V208M200 166V208" />
    </g>
    <path d="M0 202Q200 188 400 200V300H0z" fill="#9ad26b" />
    <path d="M0 232Q190 214 400 230V300H0z" fill="#e3c48a" />
    <path d="M0 282Q190 268 400 280V300H0z" fill="#d3b072" />
    <g transform="translate(366 224)">
      <ellipse rx={34} ry={22} fill="#eec252" />
      <path
        d="M-26 -8q26 -12 52 0M-30 4q30 -12 60 0M-22 14q22 -8 44 0"
        stroke="#cf9c2e"
        strokeWidth={3}
        strokeLinecap="round"
        fill="none"
      />
    </g>
  </>
)

export const DUCKLING_ART = {
  motherduck: (
    <>
      {webbed(66, 130)}
      {webbed(92, 130)}
      {motherDuck}
    </>
  ),
  motherduckswim: afloat('mother', 160, 104, motherDuck),
  duckling: (
    <>
      {webbed(36, 92, 0.72)}
      {webbed(52, 92, 0.72)}
      {duckling(YELLOW)}
    </>
  ),
  ducklingswim: afloat('duckling', 96, 70, duckling(YELLOW)),
  /** One that is not like the others, either. */
  ducklingspotted: afloat('duckling', 96, 70, duckling(SPOTTED)),
  /** Three have come out, and the biggest egg is still shut. */
  ducknest: (
    <>
      <ellipse cx={172} cy={50} rx={27} ry={35} fill="#d6dae6" />
      <path d="M160 34q5 -11 14 -12" stroke="#f4f6fc" strokeWidth={6} strokeLinecap="round" fill="none" />
      {[14, 62, 110].map((x, i) => (
        <g key={x} transform={`translate(${x} ${i % 2 ? 12 : 22}) scale(0.58)`}>
          {duckling(YELLOW)}
          <g transform={`translate(${i % 2 ? 54 : 60} ${i % 2 ? 6 : 7}) rotate(${i % 2 ? 12 : -10}) scale(0.9)`}>
            {cap('#fff8e6')}
          </g>
        </g>
      ))}
      {nest}
    </>
  ),
  /** Out he comes. */
  cygnethatch: (
    <>
      <path d="M36 40L72 38 82 84 26 84z" fill="#aeb2c0" />
      <g transform="translate(54 34)">
        {greyHead(openEye(5, -5, 6.5), false)}
        <g transform="translate(-6 -17) rotate(-16)">{cap('#d6dae6')}</g>
      </g>
      <g transform="translate(0 32)">{shell('#d6dae6', '#bcc2d3')}</g>
    </>
  ),
  cygnet: (
    <>
      {webbed(46, 134, 1, '#6d7182')}
      {webbed(70, 134, 1, '#6d7182')}
      {greyBody}
      <g transform="translate(80 32)">{greyHead(openEye(5, -5))}</g>
    </>
  ),
  cygnetsad: (
    <>
      {webbed(46, 134, 1, '#6d7182')}
      {webbed(70, 134, 1, '#6d7182')}
      {greyBody}
      <g transform="translate(86 44) rotate(20)">{greyHead(TEARS)}</g>
    </>
  ),
  cygnetswim: afloat(
    'cygnet',
    120,
    104,
    <>
      {greyBody}
      <g transform="translate(80 32)">{greyHead(openEye(5, -5))}</g>
    </>,
  ),
  cygnetswan: swan(true),
  cygnetfly: flying(true),
  /** He looks into the water, and somebody looks back. */
  cygnetbow: (
    <>
      <g transform="translate(0 250) scale(1 -0.84)" opacity={0.5}>
        {bowed}
      </g>
      <g stroke="#a6e2f7" strokeWidth={4} strokeLinecap="round">
        <path d="M6 152h34M70 176h50M150 158h30M20 192h24M130 200h40" />
      </g>
      <path d="M6 134Q86 120 170 134 160 148 88 148T6 134z" fill="#3f9fcb" opacity={0.5} />
      {bowed}
    </>
  ),
  swan: swan(false),
  swanfly: flying(false),
}
