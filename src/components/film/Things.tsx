/** What is held, worn and built in the films. */
import type { Hue, Thing } from '../../games/film'
import type { FilmProp } from './boxes'

const HUE: Record<Hue, readonly [plain: string, deep: string]> = {
  red: ['#f0464d', '#c22d39'],
  blue: ['#3f86f5', '#2a62c4'],
  yellow: ['#ffd02e', '#e0a810'],
  green: ['#3fb765', '#2a8f4b'],
  pink: ['#ff8cc6', '#e0619f'],
}

/** A thing, drawn where somebody in Figure.tsx has it: in the picture of a figure, 100 by 150. */
export function HeldArt({ thing: { kind, hue } }: { thing: Thing }) {
  const [plain, deep] = HUE[hue]
  switch (kind) {
    case 'balloon':
      return (
        <g className="film-floats">
          <path d="M86 54Q92 30 88 8" stroke="#7a7f9c" strokeWidth={1.8} fill="none" />
          <path d="M84 10L88 4L92 10Z" fill={deep} />
          <ellipse cx={88} cy={-20} rx={21} ry={25} fill={plain} />
          <path
            d="M77 -30Q80 -38 88 -39"
            stroke="#fff"
            strokeWidth={4}
            strokeLinecap="round"
            fill="none"
            opacity={0.7}
          />
        </g>
      )
    case 'flag':
      return (
        <g>
          <path d="M86 62V-14" stroke="#8a5a3a" strokeWidth={3.6} strokeLinecap="round" />
          <path d="M87 -13Q100 -21 112 -13T134 -12V16Q122 8 111 15T87 15Z" fill={plain} />
          <path d="M87 9Q100 2 112 9T134 10V16Q122 8 111 15T87 15Z" fill={deep} opacity={0.5} />
        </g>
      )
    case 'ball':
      return (
        <g>
          <circle cx={50} cy={98} r={19} fill={plain} />
          <path d="M33 90Q50 104 67 90M50 79Q40 98 50 117" stroke="#fff" strokeWidth={4} fill="none" opacity={0.75} />
          <path d="M34 108Q50 124 66 108Q60 117 50 117T34 108Z" fill={deep} opacity={0.5} />
          <circle cx={31} cy={99} r={5.4} fill="#fff" opacity={0} />
        </g>
      )
    case 'hat':
      return (
        <g>
          <path d="M29 10Q50 20 71 10L53 -36Q50 -40 47 -36Z" fill={plain} />
          <path
            d="M34.500 -2Q50 6 65.500 -2L62 -12Q50 -5 38 -12ZM43 -25Q50 -21 57 -25L54.500 -32Q50 -29 45.500 -32Z"
            fill={deep}
          />
          <ellipse cx={50} cy={12} rx={22} ry={4.8} fill={deep} />
          <circle cx={50} cy={-38} r={6.5} fill="#fff" />
        </g>
      )
  }
}

/** The same thing by itself, to be given away. */
const LOOSE: Record<Thing['kind'], string> = {
  balloon: '52 -50 72 110',
  flag: '76 -28 66 96',
  ball: '27 75 46 46',
  hat: '22 -48 56 70',
}
export const ThingArt = ({ thing }: { thing: Thing }) => (
  <svg viewBox={LOOSE[thing.kind]} aria-hidden="true">
    <HeldArt thing={thing} />
  </svg>
)

const Block = ({ x, y, of, w = 30, h = 26 }: { x: number; y: number; of: Hue; w?: number; h?: number }) => (
  <g transform={`translate(${x} ${y})`}>
    <rect width={w} height={h} rx={3} fill={HUE[of][0]} />
    <rect y={h - 6} width={w} height={6} rx={3} fill={HUE[of][1]} />
  </g>
)
const Roof = ({ x, y }: { x: number; y: number }) => (
  <path
    d={`M${x} ${y}L${x + 17} ${y - 26}L${x + 34} ${y}Z`}
    fill={HUE.red[0]}
    stroke={HUE.red[1]}
    strokeWidth={2}
    strokeLinejoin="round"
  />
)
const Easel = ({ children }: { children?: React.ReactNode }) => (
  <>
    <path d="M30 20L10 146M90 20L110 146M60 10V140" stroke="#a8703f" strokeWidth={6} strokeLinecap="round" />
    <rect x={8} y={18} width={104} height={80} rx={3} fill="#fff" stroke="#d9dcea" strokeWidth={2.5} />
    {children}
    <rect x={4} y={98} width={112} height={8} rx={3} fill="#8a5a3a" />
  </>
)
const Ball = ({ x, y, r }: { x: number; y: number; r: number }) => (
  <g>
    <circle cx={x} cy={y} r={r} fill="#fff" stroke="#cfdcec" strokeWidth={2} />
    <path
      d={`M${x - r * 0.7} ${y + r * 0.5}Q${x} ${y + r * 1.1} ${x + r * 0.8} ${y + r * 0.4}`}
      stroke="#dbe6f3"
      strokeWidth={r * 0.2}
      fill="none"
      strokeLinecap="round"
    />
  </g>
)
const CAKE = (
  <>
    <ellipse cx={60} cy={82} rx={58} ry={8} fill="#dfe5f2" />
    <path d="M12 40H108V78Q60 90 12 78Z" fill="#f6c98b" />
    <path d="M12 56H108V64Q60 76 12 64Z" fill="#fff" />
    <path d="M12 34Q60 20 108 34V46Q102 56 96 46T82 48T68 50T52 50T38 48T24 46Q18 56 12 46Z" fill="#ff8cc6" />
  </>
)
const CANDLES = (
  <>
    {[36, 60, 84].map((x, i) => (
      <g key={x}>
        <rect
          x={x - 2.5}
          y={10 - (i === 1 ? 4 : 0)}
          width={5}
          height={22}
          rx={2}
          fill={['#3f86f5', '#ffd02e', '#3fb765'][i]}
        />
        <path d={`M${x} ${-4 - (i === 1 ? 4 : 0)}q6 7 0 12q-6 -5 0 -12z`} fill="#ff9f1c" />
      </g>
    ))}
  </>
)

/** What is eaten, built and painted in the films: before, meanwhile and after. */
export function FilmPropArt({ id }: { id: FilmProp }) {
  switch (id) {
    case 'filmcake':
      return (
        <>
          {CAKE}
          {CANDLES}
        </>
      )
    case 'filmcut':
      return (
        <>
          {CAKE}
          <path d="M46 18L70 86L120 90V14Z" fill="#dfe5f2" />
          <path d="M46 18L70 86L120 90V14Z" fill="#fff6e6" />
          <path d="M50 29L50 83.500L74 82L62 30Z" fill="#fbe0b3" />
          <path d="M50 57L50 67L71 67L68 57Z" fill="#fff" />
        </>
      )
    case 'filmblocks':
      return (
        <>
          <Block x={6} y={34} of="blue" />
          <Block x={42} y={34} of="yellow" />
          <Block x={22} y={8} of="green" />
          <Block x={82} y={34} of="pink" />
          <Roof x={128} y={60} />
        </>
      )
    case 'filmhalf':
      return (
        <>
          <Block x={22} y={82} of="blue" />
          <Block x={22} y={56} of="yellow" />
          <Block x={22} y={30} of="green" />
          <Block x={70} y={82} of="pink" />
          <Roof x={110} y={108} />
        </>
      )
    case 'filmtower':
      return (
        <>
          <Block x={4} y={160} w={62} of="blue" h={28} />
          <Block x={20} y={134} of="yellow" />
          <Block x={20} y={108} of="green" />
          <Block x={20} y={82} of="pink" />
          <Block x={20} y={56} of="blue" />
          <Block x={20} y={30} of="yellow" />
          <Roof x={18} y={30} />
        </>
      )
    case 'filmcanvas':
      return <Easel />
    case 'filmsketch':
      return (
        <Easel>
          <path d="M10 76Q34 66 62 74V96H10Z" fill="#8ccf6a" />
          <path d="M30 76V52L44 38L58 52V74" fill="#ffd9a0" stroke="#c2763a" strokeWidth={2.5} strokeLinejoin="round" />
          <path
            d="M70 84H96M84 30a8 8 0 1 0 .1 0"
            stroke="#c5cada"
            strokeWidth={2.5}
            fill="none"
            strokeLinecap="round"
          />
        </Easel>
      )
    case 'filmpainting':
      return (
        <Easel>
          <rect x={10} y={20} width={100} height={76} fill="#a8dcf7" />
          <circle cx={88} cy={36} r={10} fill="#ffd02e" />
          <path d="M10 76Q34 64 62 74T110 70V96H10Z" fill="#8ccf6a" />
          <rect x={30} y={50} width={28} height={28} fill="#ffd9a0" />
          <path d="M26 52L44 34L62 52Z" fill="#f0464d" />
          <rect x={39} y={62} width={10} height={16} fill="#a8703f" />
          <path d="M84 90V72" stroke="#3f9b4b" strokeWidth={3} />
          <circle cx={84} cy={69} r={7} fill="#ff8cc6" />
          <circle cx={84} cy={69} r={2.8} fill="#ffd02e" />
        </Easel>
      )
    case 'filmsnow':
      return (
        <path
          d="M4 58Q10 26 42 30Q62 2 92 18Q128 12 134 38Q156 42 156 58Z"
          fill="#fff"
          stroke="#cfdcec"
          strokeWidth={2}
        />
      )
    case 'filmballs':
      return (
        <>
          <Ball x={56} y={62} r={44} />
          <Ball x={122} y={84} r={24} />
        </>
      )
  }
}
