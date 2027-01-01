/**
 * The room of the Little Lab: Twinkle in her white coat on the shelf, with
 * six test tubes that fill one by one and a flask that bubbles, and below it
 * the bench, where each experiment has its own set.
 */
import { useRef, useState, type PointerEvent, type ReactNode, type RefObject } from 'react'
import { Mascot, type Mood } from '../components/Mascot'
import { TopBar } from '../components/TopBar'
import { sfx, unlockAudio } from '../lib/sfx'
import { TUBES } from './colours'
import { noises } from './noises'
import { Photos } from './Photos'
import type { Trying } from './useTrial'

/** Her white coat, and the goggles that she pulls down when something is tried out. */
export function Scientist({ mood, trying, news }: { mood: Mood; trying: boolean; news: boolean }) {
  return (
    <span className={`lab-twinkle ${trying ? 'trying' : ''} ${mood === 'cheer' ? 'glad' : ''}`}>
      <Mascot mood={mood} />
      <svg viewBox="0 0 100 96" aria-hidden="true" focusable="false">
        <path
          d="M38.5 65.5L29 59.5q-3 9 -5 17l-3.5 9q-1 6 5 5L50 77.5l24.5 13q6 1 5 -5l-3.5 -9q-2 -8 -5 -17L61.5 65.5L50 73z"
          fill="#fff"
          stroke="#cfdbe8"
          strokeWidth={1.6}
          strokeLinejoin="round"
        />
        <path d="M38.5 65.5L50 73l-3.5 8.5zM61.5 65.5L50 73l3.5 8.5z" fill="#e3ebf4" />
        <path d="M50 73v5" stroke="#cfdbe8" strokeWidth={1.6} />
        <path d="M61 78.5h8.5v5l-4 1.5 -4.5 -2z" fill="#e3ebf4" />
        <path d="M63.5 74.5v6M66.5 75.5v5" stroke="#4aa8f0" strokeWidth={1.8} strokeLinecap="round" />
        <path
          d="M10 33.5L21.5 32L23 51L12 44.5q-4 -6 -2 -11zM90 33.5L78.5 32L77 51L88 44.5q4 -6 2 -11z"
          fill="#fff"
          stroke="#cfdbe8"
          strokeWidth={1.6}
          strokeLinejoin="round"
        />
        <g className="lab-goggles">
          <path d="M31 27.5L22 33M69 27.5L78 33" stroke="#3c3a63" strokeWidth={3.6} strokeLinecap="round" />
          <circle cx={40} cy={27} r={9.5} fill="#bfe9ff" fillOpacity={0.55} stroke="#3c3a63" strokeWidth={3} />
          <circle cx={60} cy={27} r={9.5} fill="#bfe9ff" fillOpacity={0.55} stroke="#3c3a63" strokeWidth={3} />
          <path
            d="M35 24q1.5 -3 4.5 -3.5M55 24q1.5 -3 4.5 -3.5"
            fill="none"
            stroke="#fff"
            strokeWidth={2}
            strokeLinecap="round"
          />
        </g>
      </svg>
      {news && <span className="lab-news">!</span>}
    </span>
  )
}

/** The rack: one tube for each experiment of the round, filled when it is done. */
function Rack({ done, emptied, count }: { done: number; emptied: number; count: number }) {
  return (
    <span className="lab-rack">
      {Array.from({ length: count }, (_, i) => (
        <span key={i} className={`lab-tube ${i < done && i >= emptied ? 'full' : ''}`}>
          <i style={{ background: TUBES[i % TUBES.length] }} />
        </span>
      ))}
    </span>
  )
}

/** A round flask over a little flame. It bubbles, and burps when it is tapped. */
function Flask({ burp }: { burp: number }) {
  return (
    <span className="lab-flask">
      <svg viewBox="0 0 64 84" aria-hidden="true" focusable="false">
        <path d="M8 82L20 54M56 82L44 54M12 72h40" stroke="#8d97a8" strokeWidth={3.4} strokeLinecap="round" />
        <path d="M26 78h12v5H26z" fill="#6a738d" />
        <path d="M32 62q6 7 3.5 12q-1.5 4 -3.5 4t-3.5 -4q-2.5 -5 3.5 -12z" fill="#ff9f43" />
        <path d="M32 68q3 4 1.5 7q-.5 2 -1.5 2t-1.5 -2q-1.5 -3 1.5 -7z" fill="#ffe48f" />
        <path d="M27 5h10v19a19 19 0 1 1 -10 0z" fill="#eaf7ff" opacity={0.9} />
        <path d="M14.5 38h35a18 18 0 1 1 -35 0z" fill="#b58cf2" />
        <path d="M14.5 38q9 -4 17.5 0t17.5 0l.5 4h-36z" fill="#d0b3fa" />
        <path d="M27 5h10v19a19 19 0 1 1 -10 0z" fill="none" stroke="#9db7cc" strokeWidth={2.4} />
        <rect x={24} y={2} width={16} height={4.5} rx={2.2} fill="#c5d8e6" />
        <path d="M19 34q2 -6 7 -8" fill="none" stroke="#fff" strokeWidth={3} strokeLinecap="round" />
      </svg>
      <i className="lab-bubble" />
      <i className="lab-bubble" />
      <i className="lab-bubble" />
      {burp > 0 && (
        <span key={burp} className="lab-burp">
          <i />
          <i />
          <i />
          <i />
        </span>
      )}
    </span>
  )
}

type Props = {
  text: string
  trying: Pick<Trying, 'bar' | 'mood' | 'trial' | 'asleep'>
  room: RefObject<HTMLDivElement | null>
  /** The name of the set, for its own styles, and how many things there are to choose from. */
  set: string
  choices: number
  /** What there is to choose from. Some sets have it on the bench itself. */
  tray?: ReactNode
  /** For what can only be seen in the dark. */
  lightsOut?: boolean
  /** At the end the tubes are poured out, one after the other. */
  emptied?: number
  children: ReactNode
}

export function Room({
  text,
  trying: { bar, mood, trial, asleep },
  room,
  set,
  choices,
  tray,
  lightsOut = false,
  emptied = 0,
  children,
}: Props) {
  const done = bar.marks.filter((mark) => mark !== null).length
  /** Tapped for fun: each time it does its trick again. */
  const [tickled, setTickled] = useState(0)
  const [burp, setBurp] = useState(0)
  const last = useRef(0)
  /** A tap beside everything: a ring where the finger was. */
  const [touch, setTouch] = useState({ x: 0, y: 0, turn: 0 })
  const touched = (e: PointerEvent<HTMLDivElement>) => {
    if ((e.target as Element).closest('button, .movable')) return
    unlockAudio()
    sfx.tap()
    const { left, top } = e.currentTarget.getBoundingClientRect()
    setTouch(({ turn }) => ({ x: e.clientX - left, y: e.clientY - top, turn: turn + 1 }))
  }
  const tickle = () => {
    unlockAudio()
    // Not in the middle of its last trick.
    if (Date.now() - last.current < 500) return
    last.current = Date.now()
    setTickled((n) => n + 1)
    noises.giggle()
  }

  return (
    <div className="screen lab">
      <TopBar prompt={text} {...bar} />
      <main className="lab-body">
        <div
          ref={room}
          className={`lab-room in-${set} of-${choices} ${tray ? '' : 'no-tray'} ${lightsOut ? 'lights-out' : ''} ${asleep ? 'dozing' : ''}`}
          data-index={bar.current}
          onPointerDown={touched}
        >
          <div className="lab-shelf">
            <button className="lab-me" onClick={tickle} aria-label="Twinkle">
              <span key={tickled} className={tickled > 0 ? 'lab-tickled' : ''}>
                <Scientist mood={mood === 'happy' ? 'cheer' : 'happy'} trying={trial !== null} news={mood === 'no'} />
              </span>
            </button>
            <Rack done={done} emptied={emptied} count={bar.marks.length} />
            <button
              className="lab-flask-button"
              onClick={() => {
                unlockAudio()
                setBurp((n) => n + 1)
                noises.bubbles(6, 0.5)
              }}
              aria-label="Bubbles"
            >
              <Flask burp={burp} />
            </button>
          </div>
          <Photos marks={bar.marks} current={bar.current} />
          <section className="lab-set">
            <div className="lab-bench" />
            {children}
          </section>
          {tray}
          {touch.turn > 0 && <i key={touch.turn} className="lab-touch" style={{ left: touch.x, top: touch.y }} />}
        </div>
      </main>
    </div>
  )
}
