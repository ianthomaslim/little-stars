/**
 * Dressing Up: where the friends are. Each place is 600 wide and 600 high, and is cut off at the sides or at the top as
 * the screen has it; somebody stands in the middle of it, so what there is to see is around that. Only plain
 * attributes here, no styles, because the places are in the photos too.
 */
import { memo, useId, type ReactNode } from 'react'
import { glintPath, starPath } from './dressshape'
import type { Place, Weather } from './dressup'

const SKY: Record<Weather, readonly [top: string, low: string]> = {
  sun: ['#6cc0ff', '#d9f2ff'],
  rain: ['#8297b4', '#cdd8e3'],
  snow: ['#a9c4e2', '#eef5fc'],
  wind: ['#86cdf0', '#e6f7fb'],
  night: ['#1b1e55', '#5350a5'],
}
/** What lies over the land in this weather. */
const VEIL: Partial<Record<Weather, readonly [colour: string, opacity: number]>> = {
  rain: ['#43587f', 0.24],
  snow: ['#ffffff', 0.3],
  night: ['#171b58', 0.5],
}

const many = (count: number, art: (i: number) => ReactNode) => Array.from({ length: count }, (_, i) => art(i))
/** The same scattered places every time. */
const scattered = (i: number, step: number, size: number) => ((i * step) % 97) * (size / 97)

const Cloud = ({ x, y, size = 1, colour = '#fff' }: { x: number; y: number; size?: number; colour?: string }) => (
  <g transform={`translate(${x} ${y}) scale(${size})`} fill={colour}>
    <path d="M-52 16C-68 16 -72 -6 -54 -8C-54 -28 -26 -34 -16 -20C-6 -42 32 -38 34 -12C54 -16 66 16 44 16Z" />
  </g>
)

/** The sky with what the weather puts in it. */
function Sky({ weather, ids }: { weather: Weather; ids: string }) {
  const grey = weather === 'rain' ? '#f0f4f8' : '#fff'
  return (
    <>
      <defs>
        <linearGradient id={`${ids}-sky`} x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor={SKY[weather][0]} />
          <stop offset="0.75" stopColor={SKY[weather][1]} />
        </linearGradient>
      </defs>
      <rect width={600} height={600} fill={`url(#${ids}-sky)`} />
      {weather === 'night' ? (
        <>
          <g fill="#fff6cf">
            {many(26, (i) => (
              <circle key={i} cx={scattered(i, 37, 600)} cy={scattered(i, 53, 330)} r={1.4 + (i % 3) * 0.9} />
            ))}
            <path d={glintPath(206, 66, 9)} />
            <path d={glintPath(452, 150, 7)} />
          </g>
          <path d="M424 62A42 42 0 1 0 462 122A34 34 0 1 1 424 62Z" fill="#ffe9a6" />
        </>
      ) : (
        <>
          {(weather === 'sun' || weather === 'wind') && (
            <g>
              <circle cx={440} cy={96} r={74} fill="#fff3b8" opacity={0.45} />
              <circle cx={440} cy={96} r={46} fill="#ffd94f" />
            </g>
          )}
          <g opacity={weather === 'sun' ? 0.9 : 1}>
            <Cloud x={190} y={100} size={1.15} colour={grey} />
            <Cloud x={470} y={weather === 'sun' ? 196 : 130} size={0.9} colour={grey} />
            {weather !== 'sun' && <Cloud x={330} y={70} size={1.25} colour={grey} />}
            {(weather === 'rain' || weather === 'snow') && <Cloud x={90} y={160} size={1.3} colour={grey} />}
          </g>
        </>
      )}
    </>
  )
}

/** Rain, snow or wind as it is in a photo: standing still in the air. */
export function Falling({ weather }: { weather: Weather }) {
  if (weather === 'rain')
    return (
      <g stroke="#d5ecff" strokeWidth={4} strokeLinecap="round" opacity={0.8}>
        {many(34, (i) => (
          <path key={i} d={`M${scattered(i, 37, 620)} ${scattered(i, 61, 580)}l-5 22`} />
        ))}
      </g>
    )
  if (weather === 'snow')
    return (
      <g fill="#fff">
        {many(44, (i) => (
          <circle key={i} cx={scattered(i, 41, 600)} cy={scattered(i, 59, 590)} r={3 + (i % 4) * 1.4} />
        ))}
      </g>
    )
  if (weather === 'wind')
    return (
      <>
        <g fill="none" stroke="#fff" strokeWidth={5} strokeLinecap="round" opacity={0.75}>
          <path d="M70 210H240C276 210 274 168 246 172C232 174 232 190 244 192" />
          <path d="M340 300H500C534 300 530 262 506 266" />
          <path d="M120 350H210" />
        </g>
        {many(7, (i) => (
          <path
            key={i}
            d="M-12 0C-6 -10 8 -10 13 0C8 9 -6 9 -12 0Z"
            transform={`translate(${scattered(i, 43, 560) + 20} ${scattered(i, 29, 420) + 60}) rotate(${i * 47})`}
            fill={['#f59b3c', '#e2703a', '#8fbf4c'][i % 3]}
          />
        ))}
      </>
    )
  return null
}

const Veil = ({ weather }: { weather: Weather }) => {
  const veil = VEIL[weather]
  return veil && <rect width={600} height={600} fill={veil[0]} opacity={veil[1]} />
}

// ------------------------------------------------------------ inside

/** Her dressing room, with a big window on the weather. */
function Room({ weather, ids }: { weather: Weather; ids: string }) {
  const pane = 'M172 372V188A128 128 0 0 1 428 188V372Z'
  return (
    <>
      <defs>
        <clipPath id={`${ids}-pane`}>
          <path d={pane} />
        </clipPath>
        <linearGradient id={`${ids}-wall`} x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#ffe3d4" />
          <stop offset="1" stopColor="#ffd2cf" />
        </linearGradient>
      </defs>
      <rect width={600} height={470} fill={`url(#${ids}-wall)`} />
      <g fill="#fff" opacity={0.3}>
        {many(10, (i) => (
          <rect key={i} x={i * 62 + 6} width={26} height={470} />
        ))}
      </g>
      <g clipPath={`url(#${ids}-pane)`}>
        <Sky weather={weather} ids={ids} />
        <path d="M150 330C220 270 300 300 340 320C390 290 430 300 450 330V380H150Z" fill="#8fd06e" />
        <path d="M150 356C230 320 330 340 450 346V380H150Z" fill="#6fba55" />
        <Veil weather={weather} />
        <Falling weather={weather} />
      </g>
      <g fill="none" stroke="#fff" strokeLinecap="round">
        <path d={pane} strokeWidth={13} />
        <path d="M300 62V372M172 226H428" strokeWidth={7} />
      </g>
      <rect x={152} y={368} width={296} height={16} rx={8} fill="#fff" />
      <rect x={152} y={380} width={296} height={6} rx={3} fill="#e9b9b4" opacity={0.6} />
      {/* The curtains, drawn to the sides. */}
      <path
        d="M134 40H224C226 130 196 190 158 232C168 300 160 350 150 392H118C128 260 124 140 134 40Z"
        fill="#b58cf0"
      />
      <path
        d="M466 40H376C374 130 404 190 442 232C432 300 440 350 450 392H482C472 260 476 140 466 40Z"
        fill="#b58cf0"
      />
      <g fill="none" stroke="#9567dd" strokeWidth={4} opacity={0.6}>
        <path d="M160 48C164 130 152 190 140 232M196 48C196 110 176 170 150 214M140 246C148 300 142 350 136 390" />
        <path d="M440 48C436 130 448 190 460 232M404 48C404 110 424 170 450 214M460 246C452 300 458 350 464 390" />
      </g>
      <g fill="#ffd257">
        <rect x={124} y={220} width={40} height={14} rx={7} transform="rotate(-14 144 227)" />
        <rect x={436} y={220} width={40} height={14} rx={7} transform="rotate(14 456 227)" />
      </g>
      <rect x={104} y={28} width={392} height={14} rx={7} fill="#e0a24a" />
      <circle cx={104} cy={35} r={13} fill="#e0a24a" />
      <circle cx={496} cy={35} r={13} fill="#e0a24a" />
      {/* The floor, and a round rug. */}
      <rect y={462} width={600} height={138} fill="#dfa76c" />
      <g stroke="#c98d52" strokeWidth={3}>
        <path d="M0 492H600M0 530H600M0 574H600" />
        <path d="M90 462V492M330 462V492M520 462V492M200 492V530M440 492V530M60 530V574M310 530V574M560 530V574" />
      </g>
      <rect y={448} width={600} height={18} fill="#fff" />
      <rect y={464} width={600} height={5} fill="#b67a42" opacity={0.4} />
      <ellipse cx={300} cy={556} rx={196} ry={37} fill="#f78fb3" />
      <ellipse cx={300} cy={555} rx={164} ry={29} fill="#ffe1ec" />
      <ellipse cx={300} cy={555} rx={128} ry={21} fill="#ffb3cd" />
      {/* A plant on one side, and a box full of cloth on the other. */}
      <g transform="translate(90 466)">
        <path
          d="M-6 -40C-44 -70 -50 -116 -30 -130C-14 -110 -6 -80 0 -44C0 -96 14 -128 36 -130C44 -104 26 -62 6 -40Z"
          fill="#57b46b"
        />
        <path
          d="M0 -40C-20 -64 -52 -72 -62 -60C-54 -42 -24 -36 0 -36C22 -38 50 -48 56 -66C42 -76 16 -62 0 -40Z"
          fill="#3f9a58"
        />
        <path d="M-28 -42H28L20 10H-20Z" fill="#ff9d5c" />
        <rect x={-32} y={-48} width={64} height={14} rx={6} fill="#ffb480" />
      </g>
      <g transform="translate(508 474)">
        <path d="M-40 -40C-46 -66 -18 -76 -10 -54C-4 -80 30 -74 26 -50C44 -62 54 -44 44 -34Z" fill="#7cc8ff" />
        <path d="M-10 -54C-4 -80 30 -74 26 -50L20 -34H-8Z" fill="#ffd257" />
        <path d="M-50 -42H50L42 14H-42Z" fill="#c98d52" />
        <path d="M-50 -42H50L48 -28H-48Z" fill="#e0a86a" />
      </g>
    </>
  )
}

/** A theatre, with curtains and lights. */
function Theatre({ ids }: { ids: string }) {
  return (
    <>
      <defs>
        <linearGradient id={`${ids}-back`} x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#3c2280" />
          <stop offset="1" stopColor="#a25fdb" />
        </linearGradient>
        <linearGradient id={`${ids}-beam`} x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#fff4bd" stopOpacity={0.75} />
          <stop offset="1" stopColor="#fff4bd" stopOpacity={0.06} />
        </linearGradient>
      </defs>
      <rect width={600} height={600} fill={`url(#${ids}-back)`} />
      <g fill="#fff3b0" opacity={0.85}>
        {many(16, (i) => (
          <path key={i} d={starPath(110 + scattered(i, 37, 380), 90 + scattered(i, 53, 300), 5 + (i % 3) * 3)} />
        ))}
      </g>
      <rect y={468} width={600} height={132} fill="#c98a4e" />
      <g stroke="#a86d36" strokeWidth={3}>
        <path d="M70 468L10 600M170 468L130 600M260 468L246 600M340 468L354 600M430 468L470 600M530 468L590 600" />
      </g>
      <rect y={462} width={600} height={8} fill="#8a5527" />
      <ellipse cx={300} cy={550} rx={200} ry={38} fill="#fff0b8" opacity={0.5} />
      <path d="M150 20L210 20L330 560H90Z" fill={`url(#${ids}-beam)`} />
      <path d="M390 20L450 20L510 560H270Z" fill={`url(#${ids}-beam)`} />
      <path d="M270 10L330 10L440 570H160Z" fill={`url(#${ids}-beam)`} />
      {/* The curtain at both sides and along the top. */}
      {[1, -1].map((side) => (
        <g key={side} transform={side < 0 ? 'translate(600 0) scale(-1 1)' : undefined}>
          <path d="M-10 0H160C158 150 140 260 104 330C120 400 116 440 112 478H-10Z" fill="#e5484f" />
          <g fill="none" stroke="#b92f3d" strokeWidth={7} opacity={0.7}>
            <path d="M120 20C118 150 100 250 74 320M74 20C72 150 62 250 46 320M30 20V320M70 344C84 400 82 440 80 476M36 344C44 400 44 440 42 476" />
          </g>
          <rect x={-8} y={320} width={118} height={20} rx={10} fill="#ffc94a" />
        </g>
      ))}
      {many(7, (i) => (
        <g key={i} transform={`translate(${i * 100} 0)`}>
          <path d="M-52 -10H52V34Q0 88 -52 34Z" fill={i % 2 ? '#d93f49' : '#ef5860'} />
          <path d="M-52 34Q0 88 52 34" fill="none" stroke="#ffc94a" strokeWidth={7} />
        </g>
      ))}
      {many(6, (i) => (
        <g key={i} transform={`translate(${i * 110 + 25} 600)`}>
          <path d="M-20 0C-20 -26 20 -26 20 0Z" fill="#5a3a86" />
          <ellipse cy={-15} rx={13} ry={6} fill="#fff3b0" />
        </g>
      ))}
    </>
  )
}

/** A hall in a castle: high windows, flags, and a carpet. */
function Castle({ weather, ids }: { weather: Weather; ids: string }) {
  const panes = [118, 482]
  return (
    <>
      <defs>
        <clipPath id={`${ids}-pane`}>
          {panes.map((x) => (
            <path key={x} d={`M${x - 46} 330V150Q${x - 46} 90 ${x} 56Q${x + 46} 90 ${x + 46} 150V330Z`} />
          ))}
        </clipPath>
        <linearGradient id={`${ids}-wall`} x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#c9c6ee" />
          <stop offset="1" stopColor="#ece7fb" />
        </linearGradient>
      </defs>
      <rect width={600} height={480} fill={`url(#${ids}-wall)`} />
      <g fill="none" stroke="#b3aedd" strokeWidth={3} opacity={0.55}>
        {many(9, (row) => (
          <path
            key={row}
            d={`M0 ${row * 54}H600${many(6, (i) => `M${i * 120 + (row % 2) * 60} ${row * 54}v54`).join('')}`}
          />
        ))}
      </g>
      <g clipPath={`url(#${ids}-pane)`}>
        <Sky weather={weather} ids={ids} />
        <Falling weather={weather} />
      </g>
      {panes.map((x) => (
        <g key={x} fill="none" stroke="#fff" strokeWidth={9} strokeLinejoin="round">
          <path d={`M${x - 46} 330V150Q${x - 46} 90 ${x} 56Q${x + 46} 90 ${x + 46} 150V330Z`} />
          <path d={`M${x} 60V330M${x - 46} 190H${x + 46}M${x - 46} 260H${x + 46}`} strokeWidth={4} />
        </g>
      ))}
      {/* A great arch in the middle, with a flag on each side of it. */}
      <path d="M194 476V214Q194 90 300 90Q406 90 406 214V476Z" fill="#9a8fd6" />
      <path d="M212 476V220Q212 110 300 110Q388 110 388 220V476Z" fill="#7d70c4" />
      <path d="M212 476V220Q212 110 300 110V476Z" fill="#8a7dce" />
      {[204, 396].map((x) => (
        <g key={x} transform={`translate(${x} 118)`}>
          <path d="M-24 0H24V104L0 84L-24 104Z" fill="#f0628f" />
          <path d="M-24 0H24V10H-24Z" fill="#ffc94a" />
          <path d={starPath(0, 46, 15)} fill="#ffe08a" />
        </g>
      ))}
      <rect y={474} width={600} height={126} fill="#d8d2f2" />
      <g stroke="#bfb7e4" strokeWidth={3}>
        <path d="M0 510H600M0 556H600M100 474L40 600M500 474L560 600" />
      </g>
      <path d="M218 474H382L470 600H130Z" fill="#e5484f" />
      <path d="M232 474H244L176 600H154ZM356 474H368L446 600H424Z" fill="#ffc94a" />
    </>
  )
}

// ------------------------------------------------------------ outside

const Flower = ({ x, y, colour, size = 1 }: { x: number; y: number; colour: string; size?: number }) => (
  <g transform={`translate(${x} ${y}) scale(${size})`}>
    <path d="M0 8V40" stroke="#4d9a3e" strokeWidth={4} strokeLinecap="round" />
    <path d="M0 30C-12 28 -16 20 -16 16C-6 16 0 22 0 30Z" fill="#5fb04b" />
    <g fill={colour}>
      {many(5, (i) => (
        <ellipse key={i} cx={0} cy={-9} rx={6.5} ry={9} transform={`rotate(${i * 72})`} />
      ))}
    </g>
    <circle r={6} fill="#ffd34f" />
  </g>
)

const Garden = ({ weather, ids }: { weather: Weather; ids: string }) => (
  <>
    <Sky weather={weather} ids={ids} />
    <path d="M0 400C110 320 220 340 320 386C420 330 520 330 600 380V600H0Z" fill="#a4dc7c" />
    <g transform="translate(108 404)">
      <path d="M-12 0C-8 -40 -10 -70 -14 -96H14C8 -70 10 -40 14 0Z" fill="#a8703f" />
      <path
        d="M0 -232C38 -234 52 -206 48 -190C78 -182 78 -140 54 -132C54 -104 18 -92 0 -104C-22 -92 -56 -106 -54 -134C-80 -144 -76 -184 -48 -190C-52 -212 -34 -234 0 -232Z"
        fill="#5fb655"
      />
      <path d="M-4 -222C18 -224 30 -208 24 -196C10 -202 -8 -198 -18 -186C-40 -190 -30 -220 -4 -222Z" fill="#86d072" />
      <g fill="#f0555b">
        <circle cx={-34} cy={-150} r={9} />
        <circle cx={18} cy={-166} r={9} />
        <circle cx={36} cy={-126} r={9} />
        <circle cx={-8} cy={-122} r={9} />
      </g>
    </g>
    {/* The fence. */}
    <g fill="#fff" stroke="#dfe7ee" strokeWidth={2}>
      <rect x={-10} y={392} width={620} height={11} rx={3} />
      <rect x={-10} y={424} width={620} height={11} rx={3} />
      {many(16, (i) => (
        <path key={i} d={`M${i * 40 + 2} 450V376L${i * 40 + 13} 362L${i * 40 + 24} 376V450Z`} />
      ))}
    </g>
    <path d="M0 448C160 428 420 430 600 446V600H0Z" fill="#7ecb5e" />
    <path d="M0 520C160 498 440 500 600 516V600H0Z" fill="#6dbd50" />
    <Flower x={60} y={462} colour="#ff8fbe" size={1.1} />
    <Flower x={104} y={490} colour="#fff" />
    <Flower x={148} y={456} colour="#b58cf0" size={0.9} />
    <Flower x={452} y={458} colour="#ffb13c" size={0.95} />
    <Flower x={500} y={490} colour="#ff8fbe" />
    <Flower x={548} y={460} colour="#fff" size={1.1} />
    <Veil weather={weather} />
  </>
)

const Beach = ({ weather, ids }: { weather: Weather; ids: string }) => (
  <>
    <Sky weather={weather} ids={ids} />
    <rect y={310} width={600} height={140} fill="#35b6d8" />
    <rect y={310} width={600} height={36} fill="#279fc6" />
    <g fill="none" stroke="#fff" strokeWidth={4} strokeLinecap="round" opacity={0.7}>
      <path d="M30 340q14 -9 28 0t28 0M170 362q14 -9 28 0t28 0M420 346q14 -9 28 0t28 0M520 376q14 -9 28 0t28 0M70 388q14 -9 28 0t28 0" />
    </g>
    <g transform="translate(462 318)">
      <path d="M-34 0H34L24 16H-24Z" fill="#f0555b" />
      <path d="M0 -4V-62L32 -12Z" fill="#fff" />
      <path d="M-4 -8V-48L-26 -12Z" fill="#ffe08a" />
    </g>
    <path d="M0 424C150 402 260 440 380 424C470 412 540 418 600 430V600H0Z" fill="#fff" opacity={0.85} />
    <path d="M0 436C150 414 260 452 380 436C470 424 540 430 600 442V600H0Z" fill="#ffe2a3" />
    <path d="M0 530C180 508 420 512 600 528V600H0Z" fill="#fbd489" />
    <g fill="#e9bb68">
      {many(22, (i) => (
        <circle key={i} cx={scattered(i, 41, 600)} cy={462 + scattered(i, 23, 130)} r={2.4} />
      ))}
    </g>
    {/* A palm tree, a bucket, a shell and a starfish. */}
    <g transform="translate(116 470)">
      <path d="M-14 0C-4 -70 -14 -140 8 -214L26 -208C8 -140 18 -70 16 0Z" fill="#b57b45" />
      <g stroke="#8f5b2c" strokeWidth={4} fill="none">
        <path d="M-9 -40L16 -36M-9 -80L14 -76M-6 -120L14 -116M0 -160L18 -156" />
      </g>
      <g fill="#4db36a">
        <path d="M16 -214C-20 -262 -70 -254 -92 -214C-60 -230 -26 -224 16 -214Z" />
        <path d="M16 -214C0 -182 -40 -160 -74 -166C-50 -186 -22 -210 16 -214Z" />
        <path d="M16 -214C60 -262 108 -250 126 -208C94 -226 60 -222 16 -214Z" />
        <path d="M16 -214C40 -182 76 -168 110 -180C84 -196 56 -214 16 -214Z" />
        <path d="M16 -214C6 -260 20 -290 50 -298C46 -270 36 -240 16 -214Z" />
      </g>
      <circle cx={10} cy={-206} r={10} fill="#8f5b2c" />
      <circle cx={28} cy={-202} r={10} fill="#a56c38" />
    </g>
    <g transform="translate(480 506)">
      <path d="M-26 -22C-26 -60 26 -60 26 -22" fill="none" stroke="#fff" strokeWidth={5} />
      <path d="M-30 -24H30L22 26H-22Z" fill="#4d96ff" />
      <path d="M-30 -24H30L28 -12H-28Z" fill="#8cbcff" />
      <path d={starPath(0, 8, 11)} fill="#ffe08a" />
    </g>
    <path d={starPath(86, 528, 20, 12)} fill="#ff8f6b" />
    <g transform="translate(452 566)">
      <path d="M0 14L-20 -4C-14 -22 14 -22 20 -4Z" fill="#ffc0d4" />
      <path d="M0 12L-10 -14M0 12V-17M0 12L10 -14" stroke="#f08db0" strokeWidth={2.5} />
    </g>
    <Veil weather={weather} />
  </>
)

const Pine = ({ x, y, size = 1 }: { x: number; y: number; size?: number }) => (
  <g transform={`translate(${x} ${y}) scale(${size})`}>
    <rect x={-8} y={-16} width={16} height={22} fill="#97683f" />
    {[0, 1, 2].map((i) => (
      <g key={i} transform={`translate(0 ${-16 - i * 38}) scale(${1 - i * 0.2})`}>
        <path d="M-54 0L0 -72L54 0Q28 10 0 4Q-28 10 -54 0Z" fill="#3c9a74" />
        <path d="M0 -72L22 -43Q10 -38 4 -46Q-4 -36 -10 -44Q-16 -38 -22 -43Z" fill="#fff" />
      </g>
    ))}
  </g>
)

const Hill = ({ weather, ids }: { weather: Weather; ids: string }) => (
  <>
    <Sky weather={weather} ids={ids} />
    <path d="M-20 420L110 210L210 340L330 180L470 350L540 270L640 420Z" fill="#9db8dd" />
    <path
      d="M110 210L152 264L128 258L112 276L92 258L72 272ZM330 180L376 236L348 232L330 252L308 232L282 246ZM540 270L568 308L546 302L534 314L514 302Z"
      fill="#fff"
    />
    <path d="M0 410C130 350 300 380 600 372V600H0Z" fill="#dcebfa" />
    <Pine x={74} y={430} size={1.1} />
    <Pine x={148} y={410} size={0.75} />
    <Pine x={548} y={426} size={1.15} />
    <Pine x={474} y={404} size={0.8} />
    <path d="M0 440C180 408 420 420 600 446V600H0Z" fill="#f6fbff" />
    <path d="M0 530C200 504 420 510 600 534V600H0Z" fill="#e6f1fc" />
    {/* A snowman who waves. */}
    <g transform="translate(126 524)">
      <ellipse cy={26} rx={52} ry={8} fill="#b9cfe8" opacity={0.7} />
      <circle r={36} cy={-6} fill="#fff" stroke="#d3e2f3" strokeWidth={2} />
      <circle r={25} cy={-56} fill="#fff" stroke="#d3e2f3" strokeWidth={2} />
      <g stroke="#97683f" strokeWidth={5} strokeLinecap="round" fill="none">
        <path d="M-30 -20L-58 -48M-50 -40L-62 -36M30 -18L54 -4" />
      </g>
      <path d="M-22 -40Q0 -28 22 -40L24 -30Q0 -18 -24 -30Z" fill="#f0555b" />
      <circle cx={-8} cy={-60} r={3.2} fill="#33304f" />
      <circle cx={8} cy={-60} r={3.2} fill="#33304f" />
      <path d="M0 -55L16 -50L0 -48Z" fill="#ff9440" />
      <path
        d="M-26 -74H26M-15 -76V-98H15V-76Z"
        stroke="#4b4366"
        strokeWidth={7}
        strokeLinejoin="round"
        fill="#4b4366"
      />
    </g>
    <Veil weather={weather === 'snow' ? 'sun' : weather} />
  </>
)

const Moon = ({ ids }: { ids: string }) => (
  <>
    <defs>
      <linearGradient id={`${ids}-sky`} x1="0" x2="0" y1="0" y2="1">
        <stop offset="0" stopColor="#14164a" />
        <stop offset="1" stopColor="#5a3f9e" />
      </linearGradient>
    </defs>
    <rect width={600} height={600} fill={`url(#${ids}-sky)`} />
    <g fill="#fff8dc">
      {many(44, (i) => (
        <circle key={i} cx={scattered(i, 37, 600)} cy={scattered(i, 59, 430)} r={1.2 + (i % 4) * 0.8} />
      ))}
      <path d={glintPath(190, 90, 11)} />
      <path d={glintPath(404, 210, 9)} />
      <path d={glintPath(330, 46, 8)} />
    </g>
    {/* The Earth, far away, and a planet with a ring. */}
    <g transform="translate(454 110)">
      <circle r={54} fill="#8fd4ff" opacity={0.25} />
      <circle r={44} fill="#4aa8f0" />
      <path
        d="M-32 -28C-14 -44 8 -36 4 -20C-4 -10 -20 -14 -24 2C-36 6 -44 -10 -32 -28ZM10 4C26 -6 42 2 38 18C28 36 12 36 8 24C12 14 4 12 10 4ZM-18 20C-8 16 -2 26 -8 36C-18 36 -24 28 -18 20Z"
        fill="#6fca72"
      />
      <path d="M-40 18A44 44 0 0 0 44 4A46 46 0 0 1 -40 18Z" fill="#14164a" opacity={0.25} />
    </g>
    <g transform="translate(146 190) rotate(-16)">
      <circle r={25} fill="#ffb26b" />
      <path d="M-24 -6Q0 4 24 -6M-22 8Q0 18 22 8" stroke="#f28f4a" strokeWidth={5} fill="none" />
      <path
        d="M-22 -8C-60 -2 -52 18 0 14C52 10 62 -10 22 -12"
        fill="none"
        stroke="#ffe3a6"
        strokeWidth={6}
        strokeLinecap="round"
      />
    </g>
    <path d="M0 440C160 392 430 396 600 436V600H0Z" fill="#d9d6ea" />
    <path d="M0 524C200 494 420 500 600 520V600H0Z" fill="#c8c4df" />
    <g>
      {[
        [70, 486, 40],
        [520, 478, 46],
        [180, 452, 22],
        [430, 446, 18],
        [90, 566, 30],
        [500, 560, 34],
      ].map(([x, y, size]) => (
        <g key={`${x}`}>
          <ellipse cx={x} cy={y} rx={size} ry={size * 0.34} fill="#b0abcf" />
          <ellipse cx={x} cy={y + size * 0.07} rx={size * 0.84} ry={size * 0.24} fill="#9f99c2" />
        </g>
      ))}
    </g>
    {/* The rocket that brought everybody here. */}
    <g transform="translate(126 436) rotate(-5)">
      <path d="M-24 -6L-40 24H-16ZM24 -6L40 24H16Z" fill="#f0555b" />
      <path d="M0 -128C34 -96 34 -30 22 14H-22C-34 -30 -34 -96 0 -128Z" fill="#fff" />
      <path d="M0 -128C17 -112 25 -90 28 -68H-28C-25 -90 -17 -112 0 -128Z" fill="#f0555b" />
      <circle cy={-40} r={14} fill="#7cc8ff" stroke="#8d88b4" strokeWidth={5} />
      <path d="M-16 14H16L10 26H-10Z" fill="#8d88b4" />
    </g>
    <g transform="translate(470 462)">
      <path d="M0 0V-92" stroke="#8d88b4" strokeWidth={6} strokeLinecap="round" />
      <path d="M0 -92C16 -104 32 -80 50 -92V-52C32 -40 16 -64 0 -52Z" fill="#ffc94a" />
      <path d={starPath(24, -72, 11)} fill="#fff" />
    </g>
  </>
)

const ART: Record<Place, (props: { weather: Weather; ids: string }) => ReactNode> = {
  room: Room,
  garden: Garden,
  stage: Theatre,
  beach: Beach,
  castle: Castle,
  hill: Hill,
  moon: Moon,
}

/** A place as it is in this weather. */
export const PlaceArt = memo(function PlaceArt({ place, weather }: { place: Place; weather: Weather }) {
  const ids = `p${useId().replace(/\W/g, '')}`
  const Art = ART[place]
  return <Art weather={weather} ids={ids} />
})
