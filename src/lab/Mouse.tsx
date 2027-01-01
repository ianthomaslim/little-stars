/** The mouse is asleep beside a metal tray. Something hard comes down with a bang, and something soft is not heard at all. */
import type { CSSProperties } from 'react'
import { emojiUrl } from '../data/emoji'
import type { Thing } from '../games/lab'
import { noises } from './noises'
import { Poke } from './Poke'
import { restStyle, sizeOf } from './poses'
import { ThingArt } from './Things'

const SIZE = 122

type Props = {
  things: Thing[]
  loud: boolean[]
  /** The one that has been dropped, and how many there have been. */
  now: number | null
  turn: number
  /** Wide awake: from the bang until it has been told about. */
  awake: boolean
  glad: boolean
}

/** Drawn, because it has to sleep and to wake up. */
function MouseArt({ awake }: { awake: boolean }) {
  return (
    <svg viewBox="0 0 170 130" aria-hidden="true" focusable="false">
      <path d="M128 96q34 6 36 -14q0 -12 -10 -10" fill="none" stroke="#e79aa4" strokeWidth={6} strokeLinecap="round" />
      <path d="M22 108q-6 -44 46 -50q62 -2 66 50z" fill="#b9b4c6" />
      <path d="M30 108q30 -20 100 -8l4 8z" fill="#a19bb2" />
      <g className="lab-mouse-head">
        <circle cx={34} cy={48} r={19} fill="#b9b4c6" />
        <circle cx={34} cy={48} r={12} fill="#f3b3bc" />
        <circle cx={82} cy={42} r={19} fill="#b9b4c6" />
        <circle cx={82} cy={42} r={12} fill="#f3b3bc" />
        <path d="M22 80q0 -30 34 -31q32 0 34 28q0 24 -34 25q-34 -1 -34 -22z" fill="#cac5d6" />
        {awake ? (
          <g fill="#2b2a4c">
            <circle cx={44} cy={72} r={5.4} />
            <circle cx={70} cy={71} r={5.4} />
            <circle cx={45.8} cy={70} r={1.9} fill="#fff" />
            <circle cx={71.8} cy={69} r={1.9} fill="#fff" />
          </g>
        ) : (
          <path
            d="M38 73q6 5 12 0M64 72q6 5 12 0"
            fill="none"
            stroke="#2b2a4c"
            strokeWidth={3.4}
            strokeLinecap="round"
          />
        )}
        <ellipse cx={57} cy={82} rx={6} ry={4.4} fill="#ef7f8f" />
        <path
          d={awake ? 'M50 89q7 9 14 0z' : 'M51 90q6 4 12 0'}
          fill={awake ? '#2b2a4c' : 'none'}
          stroke="#2b2a4c"
          strokeWidth={2.6}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M38 82l-14 -3M38 86l-14 3M76 81l14 -4M76 85l14 2"
          stroke="#8d87a0"
          strokeWidth={2}
          strokeLinecap="round"
        />
      </g>
    </svg>
  )
}

export function Mouse({ things, loud, now, turn, awake, glad }: Props) {
  const styleOf = (at: number) => {
    const { id } = things[at]
    return { '--x': 346, '--size': Math.round(SIZE * sizeOf(id, 1.1)), '--y': 62, ...restStyle(id) } as CSSProperties
  }
  const bang = now !== null && loud[now]

  return (
    <div className="lab-stage lab-mouse-set">
      <svg className="lab-art" viewBox="0 0 460 440" aria-hidden="true" focusable="false">
        <ellipse cx="124" cy="410" rx="120" ry="9" fill="#7a5130" opacity="0.22" />
        <ellipse cx="346" cy="411" rx="112" ry="8" fill="#7a5130" opacity="0.22" />
        <path d="M4 374q0 -32 120 -32t120 32q0 34 -120 34T4 374z" fill="#8f7be0" />
        <path d="M18 366q10 -17 106 -17t106 17q-9 17 -106 17T18 366z" fill="#b5a5f2" />
      </svg>
      <span key={bang ? `up-${turn}` : 'down'} className={`lab-mouse ${awake ? 'awake' : ''} ${bang ? 'bang' : ''}`}>
        <Poke label="Mouse" sound={awake ? noises.squeak : noises.murmur}>
          <MouseArt awake={awake} />
        </Poke>
      </span>
      <svg className="lab-blanket" viewBox="0 0 150 60" aria-hidden="true" focusable="false">
        <path d="M6 54q-4 -34 30 -38q54 -8 96 6q18 8 14 32q-70 10 -140 0z" fill="#ffd66b" />
        <path d="M6 54q-2 -14 3 -23q60 -12 132 0q5 8 5 23q-70 10 -140 0z" fill="#ffc23a" />
        <path
          d="M34 34l3 6.5 7 .8 -5.2 4.8 1.4 7 -6.2 -3.4 -6.2 3.4 1.4 -7 -5.2 -4.8 7 -.8zM96 32l3 6.5 7 .8 -5.2 4.8 1.4 7 -6.2 -3.4 -6.2 3.4 1.4 -7 -5.2 -4.8 7 -.8z"
          fill="#fff"
          opacity="0.85"
        />
      </svg>
      {awake ? (
        <span key={`!${turn}`} className="lab-alarm">
          {glad ? <img src={emojiUrl('cheese')} alt="" draggable={false} /> : '!'}
        </span>
      ) : (
        <span className="lab-snore">
          <b>z</b>
          <b>z</b>
          <b>z</b>
        </span>
      )}

      <span key={`tray-${turn}`} className={`lab-plate ${bang ? 'bang' : ''}`}>
        <svg viewBox="0 0 200 34" aria-hidden="true" focusable="false">
          <path d="M2 6h196l-10 22q-2 5 -8 5H20q-6 0 -8 -5z" fill="#9aa7bb" />
          <path d="M2 6h196l-3 7H5z" fill="#dfe7f1" />
          <path d="M22 20h100" stroke="#c3cddc" strokeWidth={5} strokeLinecap="round" />
        </svg>
      </span>
      {things.map((_, i) => (
        <i key={i} className="lab-drop" data-drop={i} style={styleOf(i)} />
      ))}
      {bang && (
        <svg key={`bang-${turn}`} className="lab-bang" viewBox="0 0 200 140" aria-hidden="true" focusable="false">
          <path
            d="M100 8l16 30 34 -20 -6 34 46 2 -32 26 36 26 -48 0 4 28 -34 -18 -16 22 -16 -22 -34 18 4 -28 -48 0 36 -26 -32 -26 46 -2 -6 -34 34 20z"
            fill="#ffd23f"
            stroke="#ff9d2e"
            strokeWidth={5}
            strokeLinejoin="round"
          />
        </svg>
      )}
      {now !== null && (
        <span key={turn} className={`lab-fallen ${loud[now] ? 'hard' : 'soft'}`} style={styleOf(now)}>
          <span className="lab-rests">
            <ThingArt thing={things[now]} />
          </span>
        </span>
      )}
      {now !== null && !loud[now] && (
        <span key={`puff-${turn}`} className="lab-puffs">
          <i />
          <i />
          <i />
        </span>
      )}
    </div>
  )
}
