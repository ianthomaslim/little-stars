/**
 * The park the seesaw stands in. The sun, the clouds, the trees, the pond, the
 * flowers and the butterfly answer when they are touched: they have nothing to
 * do with the question, they are there for fun.
 */
import { useRef, useState, type CSSProperties, type ReactNode } from 'react'
import { emojiUrl } from '../../data/emoji'
import { sfx, unlockAudio } from '../../lib/sfx'
import { replay } from './sway'

/** Clouds take this long to drift there and back, in seconds. */
const DRIFT = [46, 61]

/**
 * A new job puts a new park on the screen, and the clouds would jump back to
 * where they began. So they start as far on as the clock is.
 */
const sinceLong = (seconds: number): CSSProperties => ({
  animationDuration: `${seconds}s`,
  animationDelay: `-${((performance.now() / 1000) % seconds).toFixed(2)}s`,
})

/** Something in the park that moves and makes a sound when it is touched. */
function Toy({
  name,
  className,
  style,
  sound,
  children,
}: {
  name: string
  className: string
  style?: CSSProperties
  sound: () => void
  children: ReactNode
}) {
  const me = useRef<HTMLButtonElement>(null)
  return (
    <button
      ref={me}
      className={`seesaw-thing ${className}`}
      style={style}
      tabIndex={-1}
      aria-label={name}
      onClick={() => {
        unlockAudio()
        sound()
        replay(me.current, 'played')
      }}
    >
      {children}
    </button>
  )
}

/** Where the butterfly likes to be, in hundredths of the plank from the middle, and above the grass: never behind a seat. */
const PLACES = [
  [-15, 46],
  [14, 55],
  [-3, 41],
  [17, 44],
]

function Butterfly() {
  const [at, setAt] = useState(0)
  const [x, y] = PLACES[at]
  return (
    <button
      className="seesaw-butterfly"
      tabIndex={-1}
      aria-label="Butterfly"
      style={{ '--x': x, '--y': y } as CSSProperties}
      onClick={() => {
        unlockAudio()
        sfx.flip()
        setAt((at + 1) % PLACES.length)
      }}
    >
      <img key={at} src={emojiUrl('butterfly')} alt="" draggable={false} />
    </button>
  )
}

/**
 * Where the flowers grow, in hundredths of the plank from the middle, and
 * their colours. Each has a note of its own, and from left to right they go up:
 * five flowers are something to play on.
 */
const BLOOMS: [x: number, note: number, petals: string, edge: string][] = [
  [-30, 1, '#FF8FB8', '#E0608F'],
  [27, 3.5, '#FFD23F', '#E5A912'],
  [-41, 0, '#B48BE8', '#8E5CCB'],
  [38, 4.5, '#FF9E5E', '#E07530'],
  [-19, 2, '#7FC4F8', '#3B8EE0'],
]

/** One for each job that is finished: at the end of the round the grass under the plank is in bloom. */
function Blooms({ count }: { count: number }) {
  /** Those that were there before this job: they do not grow again. */
  const [old] = useState(count)
  return BLOOMS.slice(0, count).map(([x, note, petals, edge], i) => (
    <Toy
      key={x}
      name="Flower"
      className={`seesaw-bloom ${i < old ? '' : 'new'}`}
      style={{ '--x': x } as CSSProperties}
      sound={() => sfx.hop(note)}
    >
      <svg viewBox="0 0 60 84" aria-hidden="true">
        <path d="M30 82V36" fill="none" stroke="#3F9142" strokeWidth={5} strokeLinecap="round" />
        <path d="M30 74C14 74 8 62 8 54c12 0 20 8 22 20zM30 68c14 0 20-10 20-18-11 0-18 7-20 18z" fill="#57B257" />
        <g fill={petals} stroke={edge} strokeWidth={1.6}>
          {[0, 60, 120, 180, 240, 300].map((turn) => (
            <ellipse key={turn} cx={30} cy={12} rx={8} ry={11} transform={`rotate(${turn} 30 25)`} />
          ))}
        </g>
        <circle cx={30} cy={25} r={7.5} fill="#FFF3C4" stroke={edge} strokeWidth={1.6} />
      </svg>
    </Toy>
  ))
}

/** `blooms`: how many flowers have grown. */
export function Park({ blooms }: { blooms: number }) {
  const [drift] = useState(() => DRIFT.map(sinceLong))
  return (
    <div className="seesaw-park">
      <Toy name="Sun" className="seesaw-sun" sound={sfx.star}>
        <svg className="seesaw-rays" viewBox="0 0 100 100" aria-hidden="true">
          <g stroke="#FFC531" strokeWidth={7} strokeLinecap="round">
            {Array.from({ length: 12 }, (_, i) => (
              <path key={i} d="M50 5v9" transform={`rotate(${i * 30} 50 50)`} />
            ))}
          </g>
        </svg>
        <svg viewBox="0 0 100 100" aria-hidden="true">
          <circle cx={50} cy={50} r={29} fill="#FFD23F" />
          <path d="M50 21a29 29 0 0 1 0 58 34 34 0 0 0 0-58z" fill="#FFC21F" opacity={0.55} />
          <circle cx={41} cy={47} r={3.4} fill="#8A5A00" />
          <circle cx={59} cy={47} r={3.4} fill="#8A5A00" />
          <path d="M41 57q9 9 18 0" fill="none" stroke="#8A5A00" strokeWidth={3.4} strokeLinecap="round" />
          <ellipse cx={34} cy={55} rx={4} ry={3} fill="#FF9E5E" opacity={0.7} />
          <ellipse cx={66} cy={55} rx={4} ry={3} fill="#FF9E5E" opacity={0.7} />
        </svg>
      </Toy>
      {drift.map((style, i) => (
        <span key={i} className={`seesaw-drift nth-${i + 1}`} style={style}>
          <Toy name="Cloud" className="seesaw-cloud" sound={sfx.pop}>
            <svg viewBox="0 0 120 64" aria-hidden="true">
              <path
                d="M28 58C13 58 4 49 4 38s9-19 20-18C28 9 39 3 52 4c13 0 22 7 26 17 4-2 8-3 12-3 14 0 26 9 26 21 0 11-10 19-22 19z"
                fill="#fff"
              />
              <path d="M28 58c-9 0-17-4-21-10 14 5 30 1 42 1 20 0 45 7 66-4-3 8-11 13-21 13z" fill="#DDF0FB" />
            </svg>
          </Toy>
        </span>
      ))}
      <svg className="seesaw-hills" viewBox="0 0 1200 220" preserveAspectRatio="none" aria-hidden="true">
        <path d="M0 120C140 30 290 40 430 110c110-80 260-110 420-20 110-60 240-60 350 0v130H0z" fill="#C6E9BE" />
        <path d="M0 170c170-70 330-60 500-10 200-70 430-60 700 0v60H0z" fill="#AEDF9C" />
      </svg>
      <Tree side="left" />
      <Tree side="right" />
      <div className="seesaw-meadow">
        <svg className="seesaw-mown" viewBox="0 0 1200 500" preserveAspectRatio="none" aria-hidden="true">
          <path d="M0 60q600-70 1200 0v70q-600-70-1200 0z" fill="#fff" opacity={0.1} />
          <path d="M0 230q600-90 1200 0v90q-600-90-1200 0z" fill="#fff" opacity={0.09} />
        </svg>
        <Daisies />
      </div>
      <Blooms count={blooms} />
      <Pond />
      <Flowers side="left" />
      <Flowers side="right" />
      <Butterfly />
    </div>
  )
}

/** Only where there is room for it, see seesaw.css. When it is touched, a fish jumps out. */
function Pond() {
  return (
    <Toy name="Pond" className="seesaw-pond" sound={sfx.splash}>
      <svg viewBox="0 0 160 64" aria-hidden="true">
        <path d="M4 33C4 13 38 4 80 4s76 9 76 29-34 28-76 28S4 53 4 33z" fill="#DCC48E" />
        <path d="M11 32C11 16 42 9 80 9s69 7 69 23-31 23-69 23S11 48 11 32z" fill="#58B9E8" />
        <path d="M11 32C11 16 42 9 80 9s69 7 69 23c-6-11-34-17-69-17s-63 6-69 17z" fill="#3E9ED2" />
        <g className="seesaw-ripples" fill="none" stroke="#C9ECFB" strokeWidth={2.4}>
          <ellipse cx={84} cy={36} rx={14} ry={5} />
          <ellipse cx={84} cy={36} rx={27} ry={10} />
        </g>
        <path d="M66 36q8-7 18-1l7-4-1 8-6-2q-10 6-18-1z" fill="#2C86BA" opacity={0.75} />
        <g>
          <path d="M31 37a12 5.500 0 1 1 9 4l-3-4z" fill="#5DB65A" />
          <circle cx={43} cy={31} r={3.4} fill="#FFB3CF" />
          <circle cx={43} cy={31} r={1.4} fill="#FFE08A" />
          <path d="M119 26a10 4.500 0 1 1-8-3l2 3z" fill="#6CC465" />
        </g>
      </svg>
      <img className="seesaw-fish" src={emojiUrl('fish')} alt="" draggable={false} />
    </Toy>
  )
}

/** Where the daisies are, and the tufts of grass between them. */
const DAISIES = [
  [38, 74, 1],
  [86, 132, 1.3],
  [318, 66, 1],
  [352, 118, 1.2],
  [292, 172, 1.4],
  [128, 212, 1.6],
  [24, 170, 1.4],
  [230, 236, 1.7],
]
const TUFTS = [
  [62, 96, 1],
  [334, 92, 1.1],
  [116, 160, 1.3],
  [262, 128, 1.1],
  [200, 196, 1.4],
  [320, 214, 1.6],
  [54, 232, 1.7],
]

function Daisies() {
  return (
    <svg className="seesaw-daisies" viewBox="0 0 400 280" preserveAspectRatio="xMidYMin slice" aria-hidden="true">
      <g fill="none" stroke="#5BAA4C" strokeWidth={2} strokeLinecap="round">
        {TUFTS.map(([x, y, size]) => (
          <path key={x} d="M0 0q-1-6-5-8M1 0q0-7 1-11M2 0q2-6 6-7" transform={`translate(${x} ${y}) scale(${size})`} />
        ))}
      </g>
      {DAISIES.map(([x, y, size]) => (
        <g key={x} transform={`translate(${x} ${y}) scale(${size})`}>
          <g fill="#fff">
            {[0, 60, 120, 180, 240, 300].map((turn) => (
              <circle key={turn} cy={-2.4} r={1.7} transform={`rotate(${turn})`} />
            ))}
          </g>
          <circle r={1.6} fill="#FFC531" />
        </g>
      ))}
    </svg>
  )
}

/** Its crown shakes, and a bird calls. */
function Tree({ side }: { side: 'left' | 'right' }) {
  return (
    <span className={`seesaw-tree ${side}`}>
      <svg className="seesaw-trunk" viewBox="0 0 100 150" aria-hidden="true">
        <path d="M44 60h13l3 84q8 3 12 6H30q5-4 11-6z" fill="#A9774C" />
        <path d="M52 60h5l3 84q8 3 12 6H52z" fill="#8D5F3A" />
      </svg>
      <Toy name="Tree" className="seesaw-crown" sound={() => sfx.squeak(1.15)}>
        <svg viewBox="0 0 100 92" aria-hidden="true">
          <g fill="#63B95F">
            <circle cx={28} cy={58} r={26} />
            <circle cx={73} cy={57} r={26} />
            <circle cx={50} cy={34} r={31} />
            <circle cx={50} cy={66} r={25} />
          </g>
          <g fill="#7CCB70">
            <circle cx={24} cy={50} r={17} />
            <circle cx={45} cy={27} r={21} />
            <circle cx={68} cy={48} r={16} />
          </g>
          <g fill="#94DA83">
            <circle cx={40} cy={20} r={10} />
            <circle cx={20} cy={45} r={8} />
            <circle cx={65} cy={43} r={7} />
          </g>
        </svg>
        {side === 'right' && <img className="seesaw-bird" src={emojiUrl('bird')} alt="" draggable={false} />}
      </Toy>
    </span>
  )
}

const PETALS = ['#fff', '#FFD0E1', '#FFE08A']

function Flowers({ side }: { side: 'left' | 'right' }) {
  return (
    <svg className={`seesaw-flowers ${side}`} viewBox="0 0 120 70" aria-hidden="true">
      <path
        d="M10 68q-2-14-8-20M14 68q0-16 6-26M20 68q3-10 10-14M64 68q-2-12-9-17M68 68q0-15 5-24M74 68q3-10 11-13M104 68q-1-10-6-15M107 68q1-11 7-17"
        fill="none"
        stroke="#4F9E45"
        strokeWidth={3}
        strokeLinecap="round"
      />
      {[
        [36, 34, 9, 0],
        [52, 50, 7, 1],
        [92, 40, 8, 2],
        [14, 52, 6, 2],
      ].map(([x, y, r, tint]) => (
        <g key={`${x},${y}`}>
          <path d={`M${x} ${y}V70`} stroke="#4F9E45" strokeWidth={2.6} strokeLinecap="round" />
          <g fill={PETALS[tint]}>
            {[0, 72, 144, 216, 288].map((turn) => (
              <circle key={turn} cx={x} cy={y - r * 0.72} r={r * 0.56} transform={`rotate(${turn} ${x} ${y})`} />
            ))}
          </g>
          <circle cx={x} cy={y} r={r * 0.42} fill={tint === 2 ? '#F08A24' : '#FFC531'} />
        </g>
      ))}
    </svg>
  )
}
