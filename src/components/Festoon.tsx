/** What a special day hangs up along the top of the screen: flags, lanterns, stars or balloons, to suit the day. */
import type { FestiveId } from '../data/festive'
import '../styles/festive.css'

/** The colours of the day, one after another along the string. */
const COLOURS: Record<FestiveId, string[]> = {
  newyear: ['#ff5a5f', '#ffc531', '#4d96ff', '#34b36b', '#c06bff', '#ff8ad4'],
  imlek: ['#e0382b', '#f4b41a'],
  lebaran: ['#2e9e5b', '#f4b41a', '#7ccf6b'],
  kartini: ['#b23a6b', '#f4b41a', '#7a4fc0'],
  children: ['#ff5a5f', '#ffc531', '#4d96ff', '#34b36b'],
  merdeka: ['#e0202a', '#ffffff'],
  christmas: ['#d8262f', '#1f9d55', '#ffc531'],
  birthday: ['#ff5a5f', '#ffc531', '#4d96ff', '#34b36b', '#c06bff', '#ff8ad4'],
}

type Hanging = 'flag' | 'lantern' | 'ketupat' | 'ball' | 'balloon'
const HANGS: Record<FestiveId, Hanging> = {
  newyear: 'flag',
  imlek: 'lantern',
  lebaran: 'ketupat',
  kartini: 'flag',
  children: 'balloon',
  merdeka: 'flag',
  christmas: 'ball',
  birthday: 'balloon',
}

function Thing({ kind, colour }: { kind: Hanging; colour: string }) {
  const pale = 'rgba(255,255,255,0.45)'
  const edge = 'rgba(43,42,76,0.22)'
  switch (kind) {
    case 'flag':
      return <path d="M4 0h32L20 34z" fill={colour} stroke={edge} strokeWidth={1.2} strokeLinejoin="round" />
    case 'lantern':
      return (
        <>
          <path d="M20 0v7M20 32v8M16 35v7M24 35v7" stroke="#c98a10" strokeWidth={2} strokeLinecap="round" />
          <ellipse cx={20} cy={20} rx={15} ry={12.5} fill={colour} />
          <path d="M20 8v24M13 9.5q-5 10.5 0 21M27 9.5q5 10.5 0 21" stroke={pale} strokeWidth={1.6} fill="none" />
          <path d="M13 7.5h14M13 32.5h14" stroke="#c98a10" strokeWidth={3} strokeLinecap="round" />
        </>
      )
    case 'ketupat':
      return (
        <>
          <path d="M20 0v7M16 38v6M24 38v6" stroke="#5b9e3c" strokeWidth={2} strokeLinecap="round" />
          <path d="M20 6 34 22 20 38 6 22z" fill={colour} stroke={edge} strokeWidth={1.2} />
          <path
            d="M13 14 27 30M9.5 18 23.5 34M16.5 10 30.5 26M27 14 13 30M30.5 18 16.5 34M23.5 10 9.5 26"
            stroke={pale}
            strokeWidth={1.8}
          />
        </>
      )
    case 'ball':
      return (
        <>
          <path d="M20 0v9" stroke="#8c93a8" strokeWidth={1.8} />
          <rect x={16.5} y={7} width={7} height={5} rx={1.5} fill="#c98a10" />
          <circle cx={20} cy={24} r={13} fill={colour} />
          <path d="M11 22a10 10 0 0 1 7 -7" stroke={pale} strokeWidth={3} fill="none" strokeLinecap="round" />
        </>
      )
    default:
      return (
        <>
          <path d="M20 34q4 5 0 10" stroke="#8c93a8" strokeWidth={1.5} fill="none" />
          <path d="M20 4c9 0 14 7 14 14 0 8-7 15-14 16C13 33 6 26 6 18 6 11 11 4 20 4z" fill={colour} />
          <path d="M12 15a9 9 0 0 1 6 -7" stroke={pale} strokeWidth={3} fill="none" strokeLinecap="round" />
        </>
      )
  }
}

/** Enough for the widest screen: what does not fit is cut off at the side. */
const COUNT = 26

export function Festoon({ day }: { day: FestiveId }) {
  const colours = COLOURS[day]
  return (
    <div className={`festoon festoon-${HANGS[day]}`} aria-hidden="true">
      {Array.from({ length: COUNT }, (_, i) => (
        <svg key={i} viewBox="0 0 40 46" style={{ ['--dip' as string]: Math.sin((((i % 8) + 0.5) / 8) * Math.PI) }}>
          <Thing kind={HANGS[day]} colour={colours[i % colours.length]} />
        </svg>
      ))}
    </div>
  )
}
