/**
 * What stands at the top of the question games in place of a row of stars: something to fill. Every question adds one
 * more, whoever found the answer; where she found it by herself there is a small golden star on it.
 */
import { useState, type PointerEvent, type ReactNode } from 'react'
import { emojiUrl, type EmojiId } from '../data/emoji'
import type { RideId } from '../data/rides'
import { calm } from '../lib/hooks'
import { sfx } from '../lib/sfx'
import { STAR } from './starPath'
import '../styles/ride.css'

type PlaceProps = { i: number; full: boolean }

/** Six colours that stand well side by side. */
const BRIGHT = ['#ff6b6b', '#ffa94d', '#ffd43b', '#51cf66', '#4dabf7', '#b197fc']
const DEEP = ['#d94848', '#e08520', '#dba900', '#2f9e44', '#2b82d0', '#8a68e0']
const DARK = '#3a3658'

const RIDERS: readonly EmojiId[] = ['rabbit', 'bear', 'cat', 'frog', 'panda', 'pig']
const HOMELY: readonly EmojiId[] = ['mouse', 'dog', 'owl', 'koala', 'fox', 'penguin']
const FLYERS: readonly EmojiId[] = ['monkey', 'cat', 'tiger', 'rabbit', 'hamster', 'lion']

const Pic = ({ id, x, y, size }: { id: EmojiId; x: number; y: number; size: number }) => (
  <image href={emojiUrl(id)} x={x} y={y} width={size} height={size} />
)

// Every place is drawn in a box of 40 by 44, with the ground at 40. What comes in is in a group that hops in.

function Wagon({ i, full }: PlaceProps) {
  return (
    <>
      {full && (
        <g className="ride-in">
          <Pic id={RIDERS[i % 6]} x={8} y={1} size={24} />
        </g>
      )}
      <path d="M34 31h9" stroke={DARK} strokeWidth={2.6} strokeLinecap="round" />
      <path d="M3.500 19h33v10q0 5-5 5h-23q-5 0-5-5z" fill={BRIGHT[i % 6]} />
      <path d="M2.500 17.500h35v4h-35z" fill={DEEP[i % 6]} />
      {[11.5, 28.5].map((x) => (
        <g key={x}>
          <circle cx={x} cy={36} r={4.6} fill={DARK} />
          <circle cx={x} cy={36} r={1.7} fill="#fff" />
        </g>
      ))}
    </>
  )
}

const EGG = 'M20 7.500c6.500 0 11 9.500 11 17 0 7-4.500 11.500-11 11.500S9 31.500 9 24.500c0-7.500 4.500-17 11-17z'

function Egg({ i, full }: PlaceProps) {
  const tint = BRIGHT[i % 6]
  return (
    <>
      {full ? (
        <>
          <g className="ride-in">
            <Pic id="chick" x={7.5} y={3} size={25} />
          </g>
          <path
            d="M8.600 24.500l3.800-3.700 3.800 3.700 3.800-3.700 3.800 3.700 3.800-3.700 3.800 3.700Q31.500 37 20 37T8.600 24.500z"
            fill="#fffaf0"
          />
          <circle cx={13.5} cy={29} r={1.9} fill={tint} />
          <circle cx={26.5} cy={29} r={1.9} fill={tint} />
        </>
      ) : (
        <>
          <path d={EGG} fill="#fffaf0" />
          <path d="M28 14c3 6 3.500 15-1 19 7-2 5-14 1-19z" fill="#eadfc8" />
          {[
            [15, 17, 2.4],
            [24, 15, 1.8],
            [20, 24, 2.6],
            [13, 28, 1.9],
          ].map(([x, y, r]) => (
            <circle key={x} cx={x} cy={y} r={r} fill={tint} />
          ))}
        </>
      )}
      <path d="M2 32q18 9 36 0 1 9-18 9T2 32z" fill="#dfa94a" />
      <path
        d="M5 35l8 2M12 38l9-1.500M21 39l8-3M28 38l7-3"
        stroke="#b9822b"
        strokeWidth={1.4}
        strokeLinecap="round"
        fill="none"
      />
    </>
  )
}

function Candle({ i, full }: PlaceProps) {
  return (
    <>
      <g className="ride-part">
        <rect x={17} y={13} width={6} height={15} rx={1.5} fill={BRIGHT[i % 6]} />
        <path d="M17 18l6-3v3l-6 3zM17 24l6-3v3l-6 3z" fill="#fff" opacity={0.75} />
        <path d="M20 13v-3" stroke={DARK} strokeWidth={1.3} strokeLinecap="round" />
      </g>
      {full && (
        <g className="ride-in ride-flame">
          <circle cx={20} cy={6.5} r={8} fill="#ffe066" opacity={0.38} />
          <path d="M20-0.500c3.600 4 5 6 5 8.300a5 5 0 0 1-10 0c0-2.300 1.400-4.300 5-8.300z" fill="#ff922b" />
          <path
            d="M20 4.500c1.800 2 2.500 3 2.500 4.200a2.500 2.500 0 0 1-5 0c0-1.200.700-2.200 2.500-4.200z"
            fill="#ffec99"
          />
        </g>
      )}
      <path d="M-.500 26h41v15h-41z" fill="#f783ac" />
      <path
        d="M-.500 25.500h41v5.500q-2.560 4-5.120 0t-5.120 0-5.130 0-5.130 0-5.120 0-5.130 0-5.120 0-5.130 0z"
        fill="#fff"
      />
      <path d="M-.500 37.500h41V41h-41z" fill="#c2507d" opacity={0.4} />
    </>
  )
}

function Segment({ i, full }: PlaceProps) {
  const up = i % 2 ? 2 : -1
  return full ? (
    <g className="ride-in">
      <ellipse cx={13} cy={38 + up / 2} rx={3.6} ry={2.6} fill="#e8590c" />
      <ellipse cx={27} cy={38 + up / 2} rx={3.6} ry={2.6} fill="#e8590c" />
      <circle cx={20} cy={23 + up} r={16} fill={i % 2 ? '#69db7c' : '#a9e34b'} />
      <path
        d={`M9 ${33 + up}a16 16 0 0 0 23 0 15 15 0 0 1-23 0z`}
        fill={i % 2 ? '#2f9e44' : '#74b816'}
        opacity={0.55}
      />
      <circle cx={12.5} cy={15 + up} r={3} fill="#fff" opacity={0.5} />
    </g>
  ) : (
    <circle
      cx={20}
      cy={23 + up}
      r={14.5}
      fill="#fff"
      fillOpacity={0.35}
      stroke="#5c940d"
      strokeOpacity={0.55}
      strokeWidth={2}
      strokeDasharray="4 4.100"
    />
  )
}

function House({ i, full }: PlaceProps) {
  return (
    <>
      <path d="M4 20h32v21H4z" fill={['#e8d5ff', '#ffe3e3', '#d0ebff', '#fff3bf', '#d3f9d8', '#ffe8cc'][i % 6]} />
      <path d="M20 2.500L38.500 20.500h-37z" fill={DEEP[i % 6]} />
      <rect x={28} y={4} width={4.5} height={8} fill={DEEP[i % 6]} />
      <rect x={9.5} y={18.5} width={21} height={19} rx={3} fill="#fff" />
      <rect x={11.5} y={20.5} width={17} height={15} rx={1.5} fill={full ? '#ffe066' : '#3b4a86'} />
      {full ? (
        <g className="ride-in">
          <Pic id={HOMELY[i % 6]} x={11.5} y={20} size={17} />
        </g>
      ) : (
        <path d="M20 20.500v15M11.500 28h17" stroke="#fff" strokeWidth={1.4} />
      )}
    </>
  )
}

function Flower({ i, full }: PlaceProps) {
  return (
    <>
      {full ? (
        <g className="ride-grow">
          <path d="M20 31V16" stroke="#2f9e44" strokeWidth={2.6} strokeLinecap="round" />
          <path d="M20 28q-8 0-9-7 8 0 9 7zM20 26q7 0 8-6-7 0-8 6z" fill="#51cf66" />
          {[0, 60, 120, 180, 240, 300].map((turn) => (
            <ellipse
              key={turn}
              cx={20}
              cy={5.5}
              rx={4.6}
              ry={5.5}
              fill={BRIGHT[(i * 5) % 6]}
              transform={`rotate(${turn} 20 12.500)`}
            />
          ))}
          <circle cx={20} cy={12.5} r={4.8} fill={i % 6 === 4 ? '#ff922b' : '#ffe066'} />
          <path
            d="M18.200 11.800v.600M21.800 11.800v.600M18.300 14q1.700 1.500 3.400 0"
            stroke="#5f3b14"
            strokeWidth={1}
            strokeLinecap="round"
            fill="none"
          />
        </g>
      ) : (
        <path
          d="M20 31v-5M20 27q-5 0-6-4.500 5.500 0 6 4.500zM20 26.500q4.500 0 5.500-4-5 0-5.500 4z"
          fill="#51cf66"
          stroke="#2f9e44"
          strokeWidth={1.2}
          strokeLinejoin="round"
        />
      )}
      <path d="M9.500 30h21L28 41H12z" fill="#e8814f" />
      <rect x={8} y={27.5} width={24} height={5} rx={1.6} fill="#cf6432" />
    </>
  )
}

function Porthole({ i, full }: PlaceProps) {
  return (
    <>
      <path d="M-.500 6h41v32h-41z" fill="#f8f9fa" />
      <path d="M-.500 31h41v7h-41z" fill="#ff6b6b" />
      <path d="M-.500 6h41v4h-41z" fill="#fff" />
      <path d="M.500 6v32" stroke="#ced4da" strokeWidth={1} />
      <g className="ride-part">
        <circle cx={20} cy={20.5} r={13} fill="#adb5bd" />
        <circle cx={20} cy={20.5} r={10.6} fill={full ? '#a5d8ff' : '#25306b'} />
      </g>
      {full ? (
        <g className="ride-in">
          <Pic id={FLYERS[i % 6]} x={10.5} y={11} size={19} />
        </g>
      ) : (
        <path
          d="M13 16q2-4 6-4.500"
          stroke="#fff"
          strokeOpacity={0.6}
          strokeWidth={2}
          strokeLinecap="round"
          fill="none"
        />
      )}
    </>
  )
}

/** A little yellow duck; its mother is the same, in white and bigger. */
function Duck({ body, wing, beak }: { body: string; wing: string; beak: string }) {
  return (
    <>
      <path
        d="M5 24q-3-5-1-8 4 4 9 4 3 0 5-2-4-4-4-8.500A9 9 0 0 1 32 9q0 4-2.500 7 6 4 5.500 11T22 36.500Q9 37 5 24z"
        fill={body}
      />
      <path d="M12 24q7 4 13-1-1 9-7 9-5 0-6-8z" fill={wing} />
      <path d="M31 7.500q7-1 8 1.500-2 3.500-8 3z" fill={beak} />
      <circle cx={26.2} cy={7.8} r={1.7} fill="#2b2a4c" />
    </>
  )
}

function Duckling({ full }: PlaceProps) {
  return full ? (
    <g className="ride-in">
      <g transform="translate(3.500 5) scale(.84)">
        <Duck body="#ffd43b" wing="#f5b301" beak="#ff922b" />
      </g>
    </g>
  ) : (
    <g fill="none" stroke="#fff" strokeWidth={2} strokeLinecap="round" opacity={0.75}>
      <path d="M11 32q4.500-3 9 0t9 0" />
      <path d="M15 27q2.500-2 5 0t5 0" opacity={0.6} />
    </g>
  )
}

const PLACES: Record<RideId, (props: PlaceProps) => ReactNode> = {
  train: Wagon,
  eggs: Egg,
  cake: Candle,
  caterpillar: Segment,
  houses: House,
  flowers: Flower,
  rocket: Porthole,
  ducks: Duckling,
}

/** Where the golden star is on it. */
const STAR_AT: Record<RideId, [x: number, y: number]> = {
  train: [20, 27.5],
  eggs: [20, 36.5],
  cake: [20, 35],
  caterpillar: [20, 24],
  houses: [20, 12.5],
  flowers: [20, 36.5],
  rocket: [20, 34.5],
  ducks: [17, 30],
}

const Engine = () => (
  <svg viewBox="0 0 52 44">
    <rect x={2} y={8} width={19} height={26} rx={3.5} fill="#e03131" />
    <rect x={6} y={13} width={11} height={9} rx={2} fill="#dff3ff" />
    <rect x={0} y={5} width={23} height={5} rx={2.5} fill={DARK} />
    <rect x={18} y={18} width={28} height={16} rx={6} fill="#ff6b6b" />
    <rect x={33} y={8} width={7} height={11} rx={1.5} fill={DARK} />
    <rect x={31} y={5.5} width={11} height={4.5} rx={2} fill={DARK} />
    <circle cx={44} cy={23} r={2.6} fill="#ffe066" />
    <path d="M44 34h7l-4-6z" fill={DARK} />
    {[9, 24, 38].map((x) => (
      <g key={x}>
        <circle cx={x} cy={36} r={5} fill={DARK} />
        <circle cx={x} cy={36} r={2} fill="#fff" />
      </g>
    ))}
  </svg>
)

const CaterpillarHead = () => (
  <svg viewBox="0 0 48 44">
    <path d="M17 9Q14 1 8 2M28 8q2-7 9-7" stroke="#2f9e44" strokeWidth={2.6} strokeLinecap="round" fill="none" />
    <circle cx={8} cy={2.5} r={2.6} fill="#ff6b6b" />
    <circle cx={37} cy={2} r={2.6} fill="#ff6b6b" />
    <ellipse cx={15} cy={39} rx={3.8} ry={2.7} fill="#e8590c" />
    <ellipse cx={30} cy={39} rx={3.8} ry={2.7} fill="#e8590c" />
    <circle cx={22} cy={22.5} r={17.5} fill="#8ce99a" />
    <circle cx={16.5} cy={19} r={4.4} fill="#fff" />
    <circle cx={29.5} cy={19} r={4.4} fill="#fff" />
    <circle cx={17.6} cy={19.6} r={2.4} fill="#2b2a4c" />
    <circle cx={30.6} cy={19.6} r={2.4} fill="#2b2a4c" />
    <ellipse cx={11.5} cy={27} rx={3} ry={2} fill="#ff8787" opacity={0.7} />
    <ellipse cx={33.5} cy={27} rx={3} ry={2} fill="#ff8787" opacity={0.7} />
    <path d="M17 28q5.500 5 11.500 0" stroke="#2b2a4c" strokeWidth={2} strokeLinecap="round" fill="none" />
  </svg>
)

const Nose = () => (
  <svg viewBox="0 0 48 44">
    <path d="M-1 6h9q24 3 36 16-12 13-36 16h-9z" fill="#f8f9fa" />
    <path d="M14 7q20 4 30 15-10 11-30 15 6-15 0-30z" fill="#ff6b6b" />
    <path d="M14 7q20 4 30 15h-27.500q0-8-2.500-15z" fill="#ff8787" />
  </svg>
)

const Moon = () => (
  <svg viewBox="0 0 40 44">
    <circle cx={19} cy={17} r={13} fill="#ffe8a3" />
    <circle cx={13} cy={10.5} r={2} fill="#f5cf6b" />
    <circle cx={26} cy={24} r={2.4} fill="#f5cf6b" />
    <circle cx={15} cy={16} r={1.6} fill="#5f4b16" />
    <circle cx={23.5} cy={16} r={1.6} fill="#5f4b16" />
    <path d="M15.500 21q3.700 3 7.500 0" stroke="#5f4b16" strokeWidth={1.6} strokeLinecap="round" fill="none" />
  </svg>
)

const MotherDuck = () => (
  <svg viewBox="0 0 42 44">
    <g transform="translate(0 1.500) scale(1.050)">
      <Duck body="#fff" wing="#e3ecf5" beak="#ff922b" />
    </g>
  </svg>
)

const HEADS: Record<RideId, () => ReactNode> = {
  train: Engine,
  eggs: () => <img src={emojiUrl('chicken')} alt="" draggable={false} />,
  cake: () => <img src={emojiUrl('party')} alt="" draggable={false} />,
  caterpillar: CaterpillarHead,
  houses: Moon,
  flowers: () => <img src={emojiUrl('bee')} alt="" draggable={false} />,
  rocket: Nose,
  ducks: MotherDuck,
}

/** What the friends say when they are touched. */
const VOICES: Record<RideId, (i: number) => void> = {
  train: sfx.hop,
  eggs: () => sfx.cheep(),
  cake: sfx.chime,
  caterpillar: sfx.hop,
  houses: sfx.chime,
  flowers: sfx.chime,
  rocket: () => sfx.beep(),
  ducks: () => sfx.quack(),
}

type Props = {
  ride: RideId
  /** One for each question: true = found by herself, false = with help, null = still to come. */
  marks: readonly (boolean | null)[]
  /** The question in play. */
  current?: number
  /** It is full, and off it goes. */
  going?: boolean
}

export function Ride({ ride, marks, current, going }: Props) {
  const Place = PLACES[ride]
  const Head = HEADS[ride]
  const [x, y] = STAR_AT[ride]
  /** How it was when this question came up: only what is new hops in. */
  const [was] = useState(marks)

  /** A touch makes somebody hop. */
  const touch = (event: PointerEvent) => {
    const slot = (event.target as Element).closest<HTMLElement>('.ride-slot.full')
    if (!slot || going) return
    VOICES[ride](Number(slot.dataset.i))
    if (!calm())
      slot.animate([{ transform: 'none' }, { transform: 'translateY(-28%)', offset: 0.4 }, { transform: 'none' }], {
        duration: 420,
        easing: 'ease-out',
      })
  }

  return (
    <div
      className={`ride ride-${ride} ${going ? 'going' : ''}`}
      role="img"
      aria-label={`Question ${(current ?? marks.length - 1) + 1} of ${marks.length}`}
      onPointerDown={touch}
    >
      {ride === 'rocket' && (
        <span className="ride-tail">
          <svg viewBox="0 0 22 44">
            <path d="M22 4L6 0q-3 9 4 14h12zM22 40L6 44q-3-9 4-14h12z" fill="#e03131" />
            <path d="M12 13h11v18H12q-3-9 0-18z" fill="#868e96" />
          </svg>
          <i className="ride-fire" />
        </span>
      )}
      {marks.map((mark, i) => (
        <span
          key={i}
          data-i={i}
          className={[
            'ride-slot',
            mark !== null && 'full',
            i === current && 'here',
            mark !== null && was[i] === null && 'in',
            mark === true && was[i] !== true && 'won',
          ]
            .filter(Boolean)
            .join(' ')}
          style={{ ['--i' as string]: i }}
        >
          <svg viewBox="0 0 40 44">
            <Place i={i} full={mark !== null} />
            {mark === true && (
              <g className="ride-star">
                <path
                  d={STAR}
                  transform={`translate(${x - 7.2} ${y - 7}) scale(.144)`}
                  fill="#ffc531"
                  stroke="#fff"
                  strokeWidth={10}
                  strokeLinejoin="round"
                  paintOrder="stroke"
                />
              </g>
            )}
          </svg>
        </span>
      ))}
      <span className="ride-head">
        <Head />
        {ride === 'train' && (
          <>
            <i className="ride-smoke" />
            <i className="ride-smoke" />
            <i className="ride-smoke" />
          </>
        )}
      </span>
    </div>
  )
}
