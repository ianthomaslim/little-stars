/**
 * A hot day, or a freezing cold one: things are put on the window sill, and
 * the weather does the rest. Ice and chocolate run away in the sun, and in
 * the snow water turns into ice. All the others only get warm, or cold.
 */
import type { CSSProperties } from 'react'
import { emojiUrl } from '../data/emoji'
import type { Thing } from '../games/lab'
import { Hills } from './Hills'
import { noises } from './noises'
import { Poke } from './Poke'
import { MELTERS, waterArt, type MeltId, type WaterId } from './drawings'
import { restStyle } from './poses'
import { slotsFor } from './slots'
import { ThingArt } from './Things'

type Props = {
  weather: 'sun' | 'snow'
  things: Thing[]
  /** It melts in the sun, or freezes in the snow. */
  changes: boolean[]
  /** Those that have been put out, in that order. */
  inside: readonly number[]
  now: number | null
  glad: boolean
}

const isMelter = (id: string): id is MeltId => id in MELTERS
const isWater = (id: string): id is WaterId => id === 'glass' || id === 'bucket' || id === 'puddle'

/** Snow comes down in front of the window. Few of them, each a small thing by itself. */
const FLAKES = [214, 52, 338, 128, 396, 262, 86, 300, 170]

function Melting({ id }: { id: MeltId }) {
  const { goes, stays, puddle } = MELTERS[id]
  return (
    <>
      <svg className={`lab-puddle is-${id}`} viewBox="0 0 80 20" aria-hidden="true" focusable="false">
        <path d="M4 11q-2 -7 14 -7q18 -5 34 -1q24 -1 24 7q2 8 -19 7q-20 4 -34 1q-18 1 -19 -7z" fill={puddle} />
        <path d="M16 9q10 -3 22 -2" fill="none" stroke="#fff" strokeWidth={2} strokeLinecap="round" opacity={0.6} />
      </svg>
      <svg className="lab-goes" viewBox="0 0 64 64" aria-hidden="true" focusable="false">
        {goes}
      </svg>
      {stays && (
        <svg className={`lab-stays is-${id}`} viewBox="0 0 64 64" aria-hidden="true" focusable="false">
          {stays}
        </svg>
      )}
      <i className="lab-drip" style={{ '--n': 0, background: puddle } as CSSProperties} />
      <i className="lab-drip" style={{ '--n': 1, background: puddle } as CSSProperties} />
      <i className="lab-drip" style={{ '--n': 2, background: puddle } as CSSProperties} />
    </>
  )
}

function Freezing({ id }: { id: WaterId }) {
  return (
    <>
      <svg viewBox="0 0 64 64" aria-hidden="true" focusable="false">
        {waterArt(id, false)}
      </svg>
      <svg className="lab-ice" viewBox="0 0 64 64" aria-hidden="true" focusable="false">
        {waterArt(id, true)}
      </svg>
      {[0, 1, 2, 3].map((n) => (
        <svg key={n} className="lab-glint" style={{ '--n': n } as CSSProperties} viewBox="0 0 20 20" aria-hidden="true">
          <path d="M10 0l2 8 8 2 -8 2 -2 8 -2 -8 -8 -2 8 -2z" fill="#fff" />
        </svg>
      ))}
    </>
  )
}

export function Weather({ weather, things, changes, inside, now, glad }: Props) {
  const hot = weather === 'sun'
  const slots = slotsFor(things, 34, 426, 104)
  const styleOf = (at: number) =>
    ({
      '--x': slots[at].x,
      '--size': slots[at].size,
      '--y': 400 - slots[at].size / 2,
      ...restStyle(things[at].id),
    }) as CSSProperties

  return (
    <div className={`lab-stage lab-weather ${glad ? 'glad' : ''}`}>
      <div className="lab-window">
        <div className={`lab-sky ${weather}`}>
          {hot ? (
            <>
              <i className="lab-cloud" />
              <i className="lab-cloud" />
              <Hills />
              {now !== null && <i key={now} className="lab-beam" style={styleOf(now)} />}
              <span className="lab-sun">
                <Poke label="Sun" sound={() => noises.giggle(0.7)}>
                  <svg viewBox="0 0 120 120" aria-hidden="true" focusable="false">
                    <g stroke="#ffb01f" strokeWidth={9} strokeLinecap="round">
                      {Array.from({ length: 12 }, (_, i) => (
                        <path key={i} d="M60 8v9" transform={`rotate(${i * 30} 60 60)`} />
                      ))}
                    </g>
                    <circle cx={60} cy={60} r={35} fill="#ffd23f" />
                    <circle cx={60} cy={60} r={35} fill="none" stroke="#ffb01f" strokeWidth={4} />
                    <ellipse cx={43} cy={68} rx={6} ry={4} fill="#ff9d5c" opacity={0.8} />
                    <ellipse cx={77} cy={68} rx={6} ry={4} fill="#ff9d5c" opacity={0.8} />
                    <circle cx={49} cy={57} r={3.8} fill="#2b2a4c" />
                    <circle cx={71} cy={57} r={3.8} fill="#2b2a4c" />
                    <path d="M49 69q11 10 22 0" fill="none" stroke="#2b2a4c" strokeWidth={3.4} strokeLinecap="round" />
                  </svg>
                  {glad && <img src={emojiUrl('sunglasses')} alt="" draggable={false} />}
                </Poke>
              </span>
            </>
          ) : (
            <>
              <svg className="lab-hills" viewBox="0 0 420 230" aria-hidden="true" focusable="false">
                <path d="M0 150q60 -70 140 -30t120 -10 160 6v114H0z" fill="#f4f9fe" />
                <path d="M60 128h12v20H60zM344 118h12v22h-12z" fill="#8a6549" />
                <path
                  d="M30 132l36 -56 36 56zM38 100l28 -48 28 48zM318 124l32 -50 32 50zM325 96l25 -42 25 42z"
                  fill="#4f957e"
                />
                <path
                  d="M50 79l16 -27 16 27q-8 7 -16 1q-8 6 -16 -1zM336 77l14 -23 14 23q-7 6 -14 1q-7 5 -14 -1z"
                  fill="#fff"
                />
                <path d="M0 186q90 -50 200 -18t220 -18v80H0z" fill="#dfecf8" />
              </svg>
              {FLAKES.map((x, n) => (
                <i key={n} className="lab-flake" style={{ '--x': x, '--n': n } as CSSProperties} />
              ))}
            </>
          )}
        </div>
      </div>
      <svg className="lab-art" viewBox="0 0 460 440" aria-hidden="true" focusable="false">
        <rect x="6" y="396" width="448" height="16" rx="8" fill="#fff" />
        <rect x="6" y="404" width="448" height="8" rx="4" fill="#d6e2ec" />
      </svg>

      {things.map((_, i) => (
        <i key={i} className="lab-drop" data-drop={i} style={styleOf(i)} />
      ))}
      {inside.map((at) => {
        const { id } = things[at]
        return (
          <span
            key={at}
            className={`lab-out ${hot ? 'hot' : 'cold'} ${changes[at] ? 'changes' : 'same'}`}
            style={styleOf(at)}
          >
            {changes[at] && isMelter(id) ? (
              <Melting id={id} />
            ) : changes[at] && isWater(id) ? (
              <Freezing id={id} />
            ) : (
              <>
                <span className="lab-same lab-rests">
                  <ThingArt thing={things[at]} />
                </span>
                {hot ? (
                  <svg className="lab-warm" viewBox="0 0 64 40" aria-hidden="true" focusable="false">
                    <path
                      d="M14 36q-8 -8 0 -16t0 -16M32 36q-8 -8 0 -16t0 -16M50 36q-8 -8 0 -16t0 -16"
                      fill="none"
                      stroke="#ff9f43"
                      strokeWidth={4.5}
                      strokeLinecap="round"
                    />
                  </svg>
                ) : (
                  <svg className="lab-snow-on" viewBox="0 0 64 22" aria-hidden="true" focusable="false">
                    <path
                      d="M6 17q-5 -9 8 -10q8 -10 20 -5q14 -4 17 6q11 2 6 10q-6 5 -12 1q-7 4 -14 0q-8 4 -13 0q-7 3 -12 -2z"
                      fill="#fff"
                      stroke="#c9dcf0"
                      strokeWidth={1.4}
                    />
                  </svg>
                )}
              </>
            )}
          </span>
        )
      })}
      {glad && !hot && (
        <span className="lab-skater">
          <img src={emojiUrl('penguin')} alt="" draggable={false} />
        </span>
      )}
    </div>
  )
}
