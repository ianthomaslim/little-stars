/** The snow day, painted: the snowmen and all they can have on, the white garden, and the pictures on the buttons. */
import type { ReactNode } from 'react'
import type { PartId, Snowman } from './snow'

const DARK = '#3a3654'
const WOOD = '#8a5a3a'
const KNIT = {
  red: ['#ef5350', '#ffd3d0'],
  blue: ['#3f8fe0', '#cfe6ff'],
  green: ['#3fae6a', '#d3f5de'],
  pink: ['#f0679f', '#ffdbe9'],
} as const

// ---------------------------------------------------------------- snow

/** A ball of snow, lit from above on the left. */
export const Ball = ({ x, y, r }: { x: number; y: number; r: number }) => (
  <g>
    <circle cx={x} cy={y} r={r} fill="#c9ddf3" />
    <ellipse cx={x - r * 0.06} cy={y - r * 0.07} rx={r * 0.92} ry={r * 0.91} fill="#e6f1fc" />
    <ellipse cx={x - r * 0.16} cy={y - r * 0.2} rx={r * 0.72} ry={r * 0.69} fill="#f8fcff" />
  </g>
)

// ---------------------------------------------------------------- what they have on

const Star = ({ x, y, r, fill }: { x: number; y: number; r: number; fill: string }) => (
  <path
    d={Array.from({ length: 10 }, (_, i) => {
      const [a, far] = [(i * Math.PI) / 5 - Math.PI / 2, i % 2 ? r * 0.5 : r]
      return `${i ? 'L' : 'M'}${(x + far * Math.cos(a)).toFixed(1)} ${(y + far * Math.sin(a)).toFixed(1)}`
    }).join('')}
    fill={fill}
    stroke={fill}
    strokeWidth={1.6}
    strokeLinejoin="round"
  />
)

function Hat({ is }: { is: Snowman['hat'] }) {
  switch (is) {
    case 'topper':
      return (
        <g transform="rotate(-6 100 34)">
          <path d="M74 -6Q100 -14 126 -6L122 36H78Z" fill={DARK} />
          <path d="M77 22H123L122 36H78Z" fill="#ef5350" />
          <ellipse cx={100} cy={37} rx={42} ry={8} fill={DARK} />
        </g>
      )
    case 'beanie':
      return (
        <g>
          <path d="M64 42Q64 0 100 0t36 42Z" fill="#b07be8" />
          <path d="M78 8l6 30M100 1v37M122 8l-6 30" stroke="#d9c0fa" strokeWidth={5} strokeLinecap="round" />
          <rect x={60} y={32} width={80} height={16} rx={8} fill="#8a55cc" />
          <circle cx={100} cy={-6} r={12} fill="#fff" />
        </g>
      )
    case 'crown':
      return (
        <g>
          <path
            d="M68 38L62 2l19 15L100-6l19 23L138 2l-6 36Z"
            fill="#ffcb3d"
            stroke="#e9a91c"
            strokeWidth={2.5}
            strokeLinejoin="round"
          />
          <circle cx={100} cy={25} r={5.5} fill="#62c6f5" />
          <circle cx={81} cy={27} r={4} fill="#f0679f" />
          <circle cx={119} cy={27} r={4} fill="#f0679f" />
        </g>
      )
    case 'bucket':
      return (
        <g transform="rotate(7 100 34)">
          <path d="M70 38L77 0h46l7 38Z" fill="#4f9be8" />
          <ellipse cx={100} cy={0} rx={23} ry={5} fill="#3d7fc4" />
          <path d="M66 38h68" stroke="#9cccfa" strokeWidth={8} strokeLinecap="round" />
          <path d="M72 36Q70 66 100 70t28-34" fill="none" stroke="#9aa5b8" strokeWidth={3} />
        </g>
      )
    case 'muffs':
      return (
        <g>
          <path d="M60 58Q58 12 100 12t40 46" fill="none" stroke="#f0679f" strokeWidth={7} strokeLinecap="round" />
          <circle cx={60} cy={62} r={14} fill="#ff9cc4" />
          <circle cx={140} cy={62} r={14} fill="#ff9cc4" />
          <circle cx={57} cy={58} r={6} fill="#ffc9df" />
          <circle cx={137} cy={58} r={6} fill="#ffc9df" />
        </g>
      )
    case 'none':
      return null
  }
}

function Face({ is }: { is: Snowman['face'] }) {
  return (
    <g fill="none" stroke={DARK} strokeWidth={4.4} strokeLinecap="round">
      {is === 'sleepy' ? (
        <path d="M78 58q7 5 14 0M108 58q7 5 14 0" />
      ) : (
        <>
          <circle cx={85} cy={55} r={4.8} fill={DARK} stroke="none" />
          {is === 'wink' ? (
            <path d="M108 56q7-7 14 0" />
          ) : (
            <circle cx={115} cy={55} r={4.8} fill={DARK} stroke="none" />
          )}
        </>
      )}
      {is === 'laugh' ? (
        <path d="M82 80q18 24 36 0Z" fill={DARK} strokeLinejoin="round" />
      ) : is === 'sleepy' ? (
        <circle cx={100} cy={88} r={4.5} fill={DARK} stroke="none" />
      ) : (
        <path d="M82 81q18 16 36 0" />
      )}
      <g fill="#ffb3c1" stroke="none" opacity={0.75}>
        <ellipse cx={73} cy={72} rx={7.5} ry={5} />
        <ellipse cx={127} cy={72} rx={7.5} ry={5} />
      </g>
    </g>
  )
}

function Nose({ is }: { is: Snowman['nose'] }) {
  switch (is) {
    case 'carrot':
      return (
        <g>
          <path d="M97 62q-3 6 0 13L137 74q3-2 0-4Z" fill="#ff8a2b" />
          <path d="M107 63.500v5M118 73.800v-4" stroke="#e06c10" strokeWidth={2} strokeLinecap="round" />
        </g>
      )
    case 'berry':
      return (
        <g>
          <path d="M100 82q-13-7-11-17 11-7 22 0 2 10-11 17Z" fill="#ec4352" />
          <path d="M90 64l5-5 5 4 5-4 5 5-10 3Z" fill="#54b96a" />
          <path d="M96 71v2M104 71v2M100 75.500v2" stroke="#ffd9a8" strokeWidth={1.8} strokeLinecap="round" />
        </g>
      )
    case 'cone':
      return (
        <g>
          <path d="M100 86q-13-9-10-21 10-7 20 0 3 12-10 21Z" fill="#9a6338" />
          <path d="M91 68q9 5 18 0M92 74q8 5 16 0M96 80q4 2 8 0" fill="none" stroke="#6f4322" strokeWidth={2.4} />
        </g>
      )
    case 'corn':
      return (
        <g transform="rotate(-8 100 70)">
          <path d="M96 62h28q12 0 12 7t-12 7H96Z" fill="#ffd23f" />
          <path d="M104 62v14M112 62v14M120 62v14M128 63v12M96 69h40" stroke="#eaae1e" strokeWidth={1.6} />
          <path d="M100 61q-8 1-9 8 1 7 9 8l8-3q-6-5 0-10Z" fill="#6cbf62" />
        </g>
      )
  }
}

function Scarf({ is }: { is: Snowman['scarf'] }) {
  const [wool, line] = KNIT[is]
  return (
    <g>
      <path d="M120 100l14 46-21 5-9-46Z" fill={wool} />
      <path d="M114 122l15-4M118 136l15-4" stroke={line} strokeWidth={4.4} />
      <path d="M114 152l-2 8M120 151l0 8M127 149l3 8M133 147l4 7" stroke={wool} strokeWidth={3} strokeLinecap="round" />
      <path d="M60 92Q100 116 140 92l3 15Q100 133 57 107Z" fill={wool} />
      <path d="M74 99l-3 15M92 104l-1 16M110 104l2 16M127 99l4 15" stroke={line} strokeWidth={4.4} />
    </g>
  )
}

function Arms({ is }: { is: Snowman['arms'] }) {
  return (
    <g fill="none" stroke={WOOD} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round">
      <path d="M52 146L14 118M26 127l-6-16M30 130L12 134" />
      <path d="M148 146L186 112M174 123l2-18M170 126l18 2" />
      {is === 'gloves' && (
        <g stroke="none">
          <path d="M4 126q-8-14 2-24 10-8 18 4l6-6q8 4 2 12-6 16-16 20Z" fill="#ef5350" />
          <path d="M196 120q8-14-2-24-10-8-18 4l-6-6q-8 4-2 12 6 16 16 20Z" fill="#ef5350" />
          <path d="M10 128l16-8M190 122l-16-8" stroke="#fff" strokeWidth={6} />
        </g>
      )}
      {is === 'broom' && (
        <g>
          <path d="M184 66V250" stroke="#b9834a" />
          <path d="M170 66q14-10 28 0l4-42q-18 14-36 0Z" fill="#f0c04f" stroke="none" />
          <path d="M176 60l-3-26M184 58V32M192 60l3-26" stroke="#c9962e" strokeWidth={3} />
          <path d="M170 66h28" stroke="#ef5350" strokeWidth={6} />
        </g>
      )}
    </g>
  )
}

const PLACES = [136, 160, 190, 216] as const
function Buttons({ is }: { is: Snowman['buttons'] }) {
  return (
    <g>
      {PLACES.map((y, i) =>
        is === 'stones' ? (
          <circle key={y} cx={100} cy={y} r={5.5} fill={DARK} />
        ) : is === 'berries' ? (
          <circle key={y} cx={100} cy={y} r={6.2} fill={i % 2 ? '#4f7be8' : '#ec4352'} />
        ) : is === 'stars' ? (
          <Star key={y} x={100} y={y} r={9} fill="#ffcb3d" />
        ) : (
          <g key={y}>
            <circle cx={100} cy={y} r={7.5} fill="#d99a55" />
            <circle cx={97.5} cy={y - 2} r={1.5} fill="#7a4a26" />
            <circle cx={102.5} cy={y - 1} r={1.5} fill="#7a4a26" />
            <circle cx={100} cy={y + 3} r={1.5} fill="#7a4a26" />
          </g>
        ),
      )}
    </g>
  )
}

/** A whole snowman, in a box of 200 by 290 with room for his hat above. */
export function SnowmanArt({ look, className }: { look: Snowman; className?: string }) {
  return (
    <svg className={className} viewBox="-4 -24 208 300" aria-hidden="true" focusable="false">
      <ellipse cx={100} cy={262} rx={82} ry={11} fill="#a9c4e4" opacity={0.6} />
      {look.arms === 'broom' ? null : <Arms is={look.arms} />}
      <Ball x={100} y={204} r={60} />
      <Ball x={100} y={134} r={46} />
      {look.arms === 'broom' && <Arms is="broom" />}
      <Buttons is={look.buttons} />
      <Ball x={100} y={68} r={41} />
      <Scarf is={look.scarf} />
      <Face is={look.face} />
      <Nose is={look.nose} />
      <Hat is={look.hat} />
    </svg>
  )
}

/** One part alone, for its button. */
const VIEW: Record<PartId, string> = {
  hat: '48 -24 104 92',
  face: '56 34 88 76',
  nose: '86 50 56 38',
  scarf: '50 82 100 84',
  arms: '-6 88 76 66',
  buttons: '66 122 68 54',
}
/** What sticks out to one side is not in the middle of the picture. */
const viewOf = (part: PartId, look: Snowman): string =>
  part === 'arms' && look.arms === 'broom'
    ? '140 14 74 84'
    : part === 'nose' && (look.nose === 'berry' || look.nose === 'cone')
      ? '82 54 36 36'
      : VIEW[part]
export function PartArt({ part, look }: { part: PartId; look: Snowman }) {
  return (
    <svg viewBox={viewOf(part, look)} aria-hidden="true" focusable="false">
      {part === 'hat' && (look.hat === 'none' ? <Hat is="beanie" /> : <Hat is={look.hat} />)}
      {part === 'face' && (
        <>
          <Ball x={100} y={68} r={41} />
          <Face is={look.face} />
        </>
      )}
      {part === 'nose' && <Nose is={look.nose} />}
      {part === 'scarf' && <Scarf is={look.scarf} />}
      {part === 'arms' && <Arms is={look.arms} />}
      {part === 'buttons' && <Buttons is={look.buttons} />}
      {part === 'hat' && look.hat === 'none' && (
        <path d="M58 56L142-12" stroke="#ef5350" strokeWidth={9} strokeLinecap="round" />
      )}
    </svg>
  )
}

// ---------------------------------------------------------------- the white garden

const Fir = ({ x, y, s }: { x: number; y: number; s: number }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x={-8} y={-16} width={16} height={20} fill="#8a5a3a" />
    <path d="M0-170L34-112H18L50-62H30L62-12H-62L-30-62H-50L-18-112H-34Z" fill="#4f9d83" />
    <path d="M0-170L34-112Q20-122 10-110 2-122-8-110-20-122-34-112Z" fill="#fff" />
    <path d="M18-112L50-62Q34-74 22-60 10-74-4-60-18-74-30-60-40-70-50-62L-26-98Q-8-86 18-112Z" fill="#fff" />
    <path d="M30-62L62-12Q44-26 30-10 14-26-2-10-18-26-34-10-48-22-62-12L-36-50Q-6-34 30-62Z" fill="#fff" />
  </g>
)

/** Far behind stands a castle of ice. In front of it there is room for the snowmen. */
export function SnowLand({ onTree, children }: { onTree?: (n: number) => void; children?: ReactNode }) {
  return (
    <div className="snow-land" aria-hidden={onTree ? undefined : true}>
      <svg className="snow-far" viewBox="0 0 1200 500" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
        <path d="M0 330L150 190 270 290 420 150 590 300 760 170 920 290 1060 200 1200 310V500H0Z" fill="#d5e2f8" />
        <path
          d="M420 150L468 196 440 214 412 196 386 218 372 196ZM760 170L806 214 778 226 752 210 730 226 716 210ZM150 190L194 232 168 240 148 226 126 240 110 228Z"
          fill="#fff"
        />
        <g fill="#bcd3f6">
          <path d="M540 330V214l22-52 22 52v116ZM616 330V214l22-52 22 52v116ZM500 330v-76l16-40 16 40v76ZM668 330v-76l16-40 16 40v76Z" />
          <path d="M572 330V176l28-80 28 80v154Z" fill="#cfe0fb" />
          <path d="M522 330v-60h156v60Z" fill="#cfe0fb" />
        </g>
        <path d="M588 330v-32a12 12 0 0 1 24 0v32Z" fill="#8fb4ea" />
        <path
          d="M594 200a6 6 0 0 1 12 0v22h-12ZM556 236a5 5 0 0 1 10 0v18h-10ZM634 236a5 5 0 0 1 10 0v18h-10Z"
          fill="#fff2b8"
        />
        <path d="M0 360Q240 300 500 334T900 320 1200 350V500H0Z" fill="#e9f2fd" />
        <path d="M0 420Q300 370 620 404T1200 400V500H0Z" fill="#f8fcff" />
      </svg>
      {children}
      {[0, 1].map((n) =>
        onTree ? (
          <button key={n} className={`snow-tree is-${n}`} onClick={() => onTree(n)} aria-label="A tree with snow on it">
            <FirArt />
          </button>
        ) : (
          <span key={n} className={`snow-tree is-${n}`}>
            <FirArt />
          </span>
        ),
      )}
    </div>
  )
}
const FirArt = () => (
  <svg viewBox="0 0 130 184" aria-hidden="true">
    <Fir x={65} y={178} s={1} />
  </svg>
)

/** Snow that falls and falls, without any hurry. */
export const Falling = () => (
  <div className="snow-falls" aria-hidden="true">
    <i />
    <i />
    <i />
  </div>
)

// ---------------------------------------------------------------- buttons

export function SnowIcon({ name }: { name: 'ball' | 'scissors' | 'garden' | 'sun' | 'open' | 'paper' }) {
  return (
    <svg viewBox="0 0 48 48" aria-hidden="true" focusable="false">
      {name === 'ball' && (
        <>
          <Ball x={24} y={33} r={13} />
          <Ball x={24} y={15} r={9.5} />
          <circle cx={21} cy={13.5} r={1.5} fill={DARK} />
          <circle cx={27} cy={13.5} r={1.5} fill={DARK} />
          <path d="M23.500 16.500L31 18l-7.500 1.500Z" fill="#ff8a2b" />
          <path d="M14 7.500H34M18 7V1h12v6" stroke={DARK} strokeWidth={2.6} fill={DARK} strokeLinecap="round" />
        </>
      )}
      {name === 'scissors' && (
        <>
          <path d="M30 6L18.500 31M18 6L29.500 31" stroke="#9aa5b8" strokeWidth={4.6} strokeLinecap="round" />
          <circle cx={24} cy={19.5} r={2} fill="#fff" />
          <circle cx={15} cy={37} r={6.5} fill="none" stroke="#f0679f" strokeWidth={4.6} />
          <circle cx={33} cy={37} r={6.5} fill="none" stroke="#f0679f" strokeWidth={4.6} />
        </>
      )}
      {name === 'garden' && (
        <>
          <circle cx={24} cy={24} r={23} fill="#9cc4f4" />
          <path d="M3 34q21-9 42 0A23 23 0 0 1 3 34Z" fill="#eef6ff" />
          <g transform="translate(15 40) scale(0.19)">
            <Fir x={0} y={0} s={1} />
          </g>
          <Ball x={33} y={34} r={7.5} />
          <Ball x={33} y={24} r={5} />
        </>
      )}
      {name === 'sun' && (
        <>
          <circle cx={24} cy={24} r={10} fill="#ffcb3d" />
          <path
            d="M24 4v6M24 38v6M4 24h6M38 24h6M10 10l4 4M34 34l4 4M38 10l-4 4M14 34l-4 4"
            stroke="#ffae1f"
            strokeWidth={4}
            strokeLinecap="round"
          />
        </>
      )}
      {(name === 'open' || name === 'paper') && (
        <g stroke={name === 'open' ? '#fff' : '#62b5ea'} strokeWidth={3.4} strokeLinecap="round" fill="none">
          {[0, 60, 120, 180, 240, 300].map((turn) => (
            <path key={turn} d="M24 24V5M24 12l-5-5M24 12l5-5" transform={`rotate(${turn} 24 24)`} />
          ))}
        </g>
      )}
    </svg>
  )
}
