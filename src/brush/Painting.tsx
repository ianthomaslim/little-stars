/**
 * The ink painting everything goes into: mountains in the mist, hills, and a pond. It hangs beside the paper while she
 * writes. At the end it is all there is, and everything in it can be touched.
 */
import { useImperativeHandle, useRef, useState, type CSSProperties, type Ref } from 'react'
import type { Life } from '../data/brush'
import { spotsFor } from '../games/brush'
import { Living } from './Living'
import { NOISES } from './noises'

/** Where a thing will be, for its flight from the paper. */
export type PaintingHandle = { boxOf: (at: number) => DOMRect | null }

type Props = {
  ref?: Ref<PaintingHandle>
  things: readonly Life[]
  /** How many of them are in it so far. */
  painted: number
  /** The round is over: one after the other moves, and a tap makes it say its name. */
  done: boolean
  /** She has put her red seal on it, as painters do. */
  signed: boolean
  names: readonly string[]
  onTouch: (at: number) => void
}

/** Ink on wet paper: dark at the top, and lost in the mist further down. */
const Wash = ({ id, color, strong }: { id: string; color: string; strong: number }) => (
  <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stopColor={color} stopOpacity={strong} />
    <stop offset="0.55" stopColor={color} stopOpacity={strong * 0.45} />
    <stop offset="1" stopColor={color} stopOpacity={0} />
  </linearGradient>
)

const Scene = () => (
  <>
    <svg className="brush-far" viewBox="0 0 400 200" preserveAspectRatio="none" aria-hidden="true">
      <defs>
        <Wash id="brush-wash-1" color="#6F8796" strong={0.5} />
        <Wash id="brush-wash-2" color="#4E6B73" strong={0.62} />
        <Wash id="brush-wash-3" color="#5F7F68" strong={0.7} />
      </defs>
      <path
        d="M0 112Q20 70 46 58 58 30 78 44 96 62 112 74 130 40 152 22 172 8 188 34 204 62 224 78 246 52 268 60 292 40 312 20 334 8 350 40 372 66 400 82V200H0z"
        fill="url(#brush-wash-1)"
      />
      <path
        d="M0 128Q34 96 58 104 84 78 110 88 130 112 160 118 196 92 222 96 244 72 262 82 284 104 312 112 350 92 400 118V200H0z"
        fill="url(#brush-wash-2)"
      />
      <path d="M0 156Q60 122 130 142T262 138T400 148V200H0z" fill="url(#brush-wash-3)" />
    </svg>
    <svg className="brush-near" viewBox="0 0 400 200" preserveAspectRatio="none" aria-hidden="true">
      <path d="M0 62Q70 28 150 48T300 42T400 54V200H0z" fill="#CBD6A4" />
      <path d="M0 92Q90 58 190 82T400 78V200H0z" fill="#B7C88C" />
      <path d="M0 128Q70 104 180 116T400 108V200H0z" fill="#9FC6CD" />
      <path d="M0 128Q70 104 180 116T400 108V116Q280 104 180 124T0 136z" fill="#7FA9A4" opacity={0.55} />
      <path
        d="M40 152h46M58 158h60M210 146h58M232 153h30M322 168h48M150 182h70M30 186h34"
        stroke="#F4FAF7"
        strokeWidth={2.2}
        strokeLinecap="round"
        opacity={0.75}
      />
    </svg>
    {/* These are not pulled out of shape with the rest. */}
    <svg className="brush-branch" viewBox="0 0 120 80" aria-hidden="true">
      <path
        d="M0 10q34 4 54 16t52 10M40 20q10 14 26 18M22 13q6 16 2 30"
        fill="none"
        stroke="#4A4238"
        strokeWidth={3.6}
        strokeLinecap="round"
      />
      {[
        [30, 42, 11],
        [66, 42, 12],
        [104, 38, 13],
        [56, 24, 10],
        [84, 30, 10],
      ].map(([x, y, r]) => (
        <g key={x} stroke="#3F6B52" strokeWidth={1.7} strokeLinecap="round" opacity={0.9}>
          {[-80, -50, -20, 10, 40, 70, 100].map((turn) => (
            <path key={turn} d={`M${x} ${y}l0 ${r}`} transform={`rotate(${turn - 10} ${x} ${y})`} />
          ))}
        </g>
      ))}
    </svg>
    <svg className="brush-lotus" viewBox="0 0 120 40" aria-hidden="true">
      <ellipse cx={34} cy={26} rx={28} ry={9} fill="#6E9F6A" />
      <ellipse cx={84} cy={31} rx={22} ry={7} fill="#82B077" />
      <path d="M34 26l22-7M84 31l-18-4" stroke="#9FC6CD" strokeWidth={3} />
      <path
        d="M36 24q-15-3-16-15 9 1 13 7 0-9 5-14 5 5 5 14 4-6 13-7-1 12-16 15z"
        fill="#F3A9B8"
        stroke="#D97C92"
        strokeWidth={1.2}
      />
    </svg>
  </>
)

export function Painting({ ref, things, painted, done, signed, names, onTouch }: Props) {
  const box = useRef<HTMLDivElement>(null)
  /** How often each was tapped, and whether she has done so since the painting was finished. */
  const [taps, setTaps] = useState(() => things.map(() => ({ count: 0, now: false })))
  useImperativeHandle(ref, () => ({
    boxOf: (at) => box.current?.querySelectorAll('.brush-spot')[at]?.getBoundingClientRect() ?? null,
  }))

  const touch = (at: number) => {
    setTaps((was) => was.map((tap, i) => (i === at ? { count: tap.count + 1, now: done } : tap)))
    NOISES[things[at].noise]()
    onTouch(at)
  }
  const spots = spotsFor(things)
  return (
    <section className={`brush-painting ${done ? 'done' : ''}`}>
      <div className="brush-view" ref={box}>
        <Scene />
        {signed && (
          <svg className="brush-seal" viewBox="0 0 40 40" aria-hidden="true">
            <rect x={3} y={3} width={34} height={34} rx={6} fill="#C8372D" />
            <rect x={6.5} y={6.5} width={27} height={27} rx={3.5} fill="none" stroke="#FBEFE0" strokeWidth={1.6} />
            <path d="m20 9 3.3 7.4 7.9.9-5.9 5.4 1.7 8-7-4.1-7 4.1 1.7-8-5.9-5.4 7.9-.9z" fill="#FBEFE0" />
          </svg>
        )}
        {spots.map(({ x, y, room, share }, at) => {
          const life = things[at]
          const style = {
            left: `${x}%`,
            top: `${y}%`,
            '--share': share,
            '--room': room,
            '--wait': `${done && !taps[at].now ? at * 0.35 : 0}s`,
          } as CSSProperties
          // It moves when it has just arrived, once more when all of it is there, and whenever it is tapped.
          const living = <Living life={life} go={at < painted ? 1 + taps[at].count + (done ? 1 : 0) : 0} />
          const name = `brush-spot ${life.band} ${(life.count ?? 1) > 1 ? 'many' : ''} ${at < painted ? 'there' : ''}`
          return done ? (
            <button key={at} className={name} style={style} onClick={() => touch(at)} aria-label={names[at]}>
              {living}
            </button>
          ) : (
            <span key={at} className={name} style={style} onPointerDown={() => at < painted && touch(at)}>
              {living}
            </span>
          )
        })}
      </div>
    </section>
  )
}
