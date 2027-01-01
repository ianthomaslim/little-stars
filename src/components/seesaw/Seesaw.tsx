/**
 * The seesaw: a plank on the back of a turtle, with a seat at each end and a
 * chick in the middle. The turtle looks to the side that is heavier, and
 * closes its eyes and smiles when both are the same. The chick slides to the
 * side that is down, so the seesaw can be read from its middle as well.
 *
 * Whatever is touched answers: the ends can be pushed down, the turtle hides,
 * the chick hops.
 */
import { useLayoutEffect, useRef, type ReactNode } from 'react'
import { emojiUrl } from '../../data/emoji'
import type { Side } from '../../games/seesaw'
import { useBlink } from '../../lib/hooks'
import { sfx, unlockAudio } from '../../lib/sfx'
import { replay, type Sway } from './sway'

/** How hard a finger pushes, in degrees a second. */
const PUSH = 62

type Props = {
  sway: Sway
  /** What sits on the left, and on the right. */
  seats: [ReactNode, ReactNode]
  /** It is right: the chick jumps for joy. */
  glad?: boolean
}

export function Seesaw({ sway, seats, glad }: Props) {
  const root = useRef<HTMLDivElement>(null)
  const plank = useRef<HTMLDivElement>(null)
  const chick = useRef<HTMLSpanElement>(null)
  const left = useRef<HTMLDivElement>(null)
  const right = useRef<HTMLDivElement>(null)
  const dustLeft = useRef<HTMLSpanElement>(null)
  const dustRight = useRef<HTMLSpanElement>(null)

  useLayoutEffect(() => {
    sway.attach({
      root: root.current!,
      plank: plank.current!,
      chick: chick.current!,
      seats: [left.current!, right.current!],
      dust: [dustLeft.current!, dustRight.current!],
    })
    return () => sway.attach(null)
  }, [sway])

  const push = (side: Side) => {
    unlockAudio()
    sfx.tap()
    sway.push(side, PUSH)
  }

  return (
    <div className={`seesaw-toy ${glad ? 'glad' : ''}`} ref={root}>
      <span className="seesaw-shade" />
      <Turtle />
      <div className="seesaw-plank" ref={plank}>
        <span className="seesaw-board" />
        <span className="seesaw-grip left" />
        <span className="seesaw-grip right" />
        <button
          className="seesaw-perch"
          tabIndex={-1}
          aria-label="Chick"
          onClick={() => {
            unlockAudio()
            sfx.squeak(1)
            replay(chick.current?.firstElementChild as HTMLElement | null, 'hop')
          }}
        />
        <span className="seesaw-chick" ref={chick}>
          <span className="seesaw-bob">
            <img src={emojiUrl('chick')} alt="" draggable={false} />
          </span>
        </span>
        <button className="seesaw-push left" tabIndex={-1} aria-label="Push the left side" onClick={() => push(0)} />
        <button className="seesaw-push right" tabIndex={-1} aria-label="Push the right side" onClick={() => push(1)} />
        <div className="seesaw-seat left">
          <div className="seesaw-on" ref={left}>
            {seats[0]}
          </div>
        </div>
        <div className="seesaw-seat right">
          <div className="seesaw-on" ref={right}>
            {seats[1]}
          </div>
        </div>
      </div>
      <span className="seesaw-dust left" ref={dustLeft}>
        <i />
        <i />
        <i />
      </span>
      <span className="seesaw-dust right" ref={dustRight}>
        <i />
        <i />
        <i />
      </span>
    </div>
  )
}

/** It carries the plank. Which way it looks is set by the seesaw (`data-lean`, see seesaw.css). */
function Turtle() {
  const eyes = useBlink()
  const me = useRef<HTMLButtonElement>(null)
  return (
    <button
      className="seesaw-turtle"
      ref={me}
      tabIndex={-1}
      aria-label="Turtle"
      onClick={() => {
        unlockAudio()
        sfx.peekaboo()
        replay(me.current, 'hide')
      }}
    >
      <svg viewBox="0 0 120 73.2" aria-hidden="true">
        <path d="M50 9a10 9 0 0 1 20 0z" fill="#FFD23F" />
        <ellipse cx={23} cy={65} rx={16} ry={7} fill="#A9CF4F" transform="rotate(-10 23 65)" />
        <ellipse cx={97} cy={65} rx={16} ry={7} fill="#A9CF4F" transform="rotate(10 97 65)" />
        <path d="M7 60C7 30 31 7 60 7s53 23 53 53q-53 13-106 0z" fill="#1E8C7C" />
        <path
          d="M47 13h26l8 12-9 12H48l-9-12zM35 18l-5 9 9 13-16 9-11-1c1-13 11-25 23-30zM85 18l5 9-9 13 16 9 11-1c-1-13-11-25-23-30z"
          fill="#35B39F"
        />
        <path d="M7 60q53 13 106 0l-2-9q-51 12-102 0z" fill="#62CDB8" />
        <g className="seesaw-equal" stroke="#fff" strokeWidth={4.2} strokeLinecap="round">
          <path d="M52 20.500h16M52 28.500h16" />
        </g>
        <ellipse cx={60} cy={54} rx={16} ry={14} fill="#0E5C51" />
        <g className="seesaw-peep" fill="#fff">
          <circle cx={54} cy={53} r={3.4} />
          <circle cx={66} cy={53} r={3.4} />
        </g>
        <g className="seesaw-face">
          <path d="M60 34c12 0 20 8 20 19s-8 18-20 18-20-7-20-18 8-19 20-19z" fill="#CDE86F" />
          <path d="M41 58c2 8 9 13 19 13s17-5 19-13c-4 6-11 9-19 9s-15-3-19-9z" fill="#A9CF4F" />
          <ellipse cx={46.5} cy={58} rx={4} ry={2.8} fill="#FF9E8A" />
          <ellipse cx={73.5} cy={58} rx={4} ry={2.8} fill="#FF9E8A" />
          <g className="seesaw-eyes" ref={eyes}>
            <circle cx={52} cy={48} r={6.6} fill="#fff" />
            <circle cx={68} cy={48} r={6.6} fill="#fff" />
            <g className="seesaw-pupils" fill="#2B2A4C">
              <circle cx={52} cy={48} r={3.6} />
              <circle cx={68} cy={48} r={3.6} />
            </g>
          </g>
          <path
            className="seesaw-content"
            d="M46.500 49.500q5.500-6.500 11 0M62.500 49.500q5.500-6.500 11 0"
            fill="none"
            stroke="#2B2A4C"
            strokeWidth={2.8}
            strokeLinecap="round"
          />
          <path d="M53 59q7 6 14 0" fill="none" stroke="#2B2A4C" strokeWidth={2.6} strokeLinecap="round" />
        </g>
      </svg>
    </button>
  )
}
