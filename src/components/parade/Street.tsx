/** The street where the monsters march, and what she answers with below it. */
import type { CSSProperties, ReactNode } from 'react'
import type { Each, Look, Part } from '../../games/parade'
import { unlockAudio } from '../../lib/sfx'
import type { useJob } from '../../lib/task'
import { Hand } from '../Hand'
import { MonsterArt } from '../MonsterArt'
import { TopBar } from '../TopBar'

type TopProps = ReturnType<typeof useJob>['bar']
type Props = {
  bar: Partial<TopProps> & Pick<TopProps, 'onHome'>
  text: string
  look?: string
  tray?: ReactNode
  children: ReactNode
}

const FLAGS = ['#ff6f91', '#ffc531', '#5cc9bd', '#b693ee', '#6fb8f2', '#ff8f6b']

export function Street({ bar, text, look = '', tray, children }: Props) {
  return (
    <div className="screen parade">
      <TopBar prompt={text} {...bar} />
      <main className={`parade-room ${look} ${tray ? 'has-tray' : ''}`}>
        <div className="parade-stage">
          <div className="parade-town" aria-hidden="true">
            <Houses />
            <Houses />
          </div>
          <div className="parade-road" aria-hidden="true" />
          <svg viewBox="0 0 300 40" preserveAspectRatio="none" className="parade-flags" aria-hidden="true">
            <path d="M0 3Q75 22 150 6T300 3" fill="none" stroke="#7a6a8a" strokeWidth={1.5} />
            {Array.from({ length: 14 }, (_, n) => {
              const x = 10 + n * 20.5
              const y = 3 + 9 * Math.sin((n / 13) * Math.PI * 2) * (n < 7 ? 1 : 0.2) + 3
              return <path key={n} d={`M${x - 7} ${y}H${x + 7}L${x} ${y + 17}Z`} fill={FLAGS[n % FLAGS.length]} />
            })}
          </svg>
          {children}
        </div>
        {tray && <div className="parade-tray">{tray}</div>}
      </main>
    </div>
  )
}

const Houses = () => (
  <svg viewBox="0 0 300 120" aria-hidden="true">
    <path d="M0 120V50L30 24L60 50V120Z" fill="#f4b8a4" />
    <path d="M60 120V36H112V120Z" fill="#a9d3ec" />
    <path d="M112 120V58L142 30L172 58V120Z" fill="#f7dc9a" />
    <path d="M172 120V44H232V120Z" fill="#cdb9ee" />
    <path d="M232 120V56L266 26L300 56V120Z" fill="#a8dcb9" />
    <path
      d="M22 60H38V78H22ZM72 50H84V66H72ZM92 50H104V66H92ZM134 66H150V84H134ZM184 58H198V74H184ZM206 58H220V74H206ZM258 62H274V80H258Z"
      fill="#fff"
      opacity={0.75}
    />
  </svg>
)

/** How many stand side by side, held upright and sideways, for so many of them. */
const UPRIGHT = [1, 1, 2, 2, 2, 3, 3, 3, 3, 3, 4]
const SIDEWAYS = [1, 1, 2, 3, 4, 5, 6, 4, 4, 5, 5]

type CrowdProps = {
  looks: readonly Look[]
  part: Part
  each: Each
  /** So many have come. */
  there?: number
  /** Over so many of them stands how much it is up to there. The last one may still be a question. */
  sums?: number
  asked?: boolean
  dance?: boolean
  counting?: boolean
}

export function Crowd({ looks, part, each, there = looks.length, sums = 0, asked, dance, counting }: CrowdProps) {
  const many = looks.length
  const [up, side] = [UPRIGHT[many], SIDEWAYS[many]]
  return (
    <div
      className={`parade-crowd ${dance ? 'is-dancing' : ''} ${counting ? 'is-counting' : ''}`}
      style={
        {
          '--up-c': up,
          '--up-r': Math.ceil(many / up),
          '--side-c': side,
          '--side-r': Math.ceil(many / side),
        } as CSSProperties
      }
    >
      {looks.map((look, n) => (
        <span key={n} className={`parade-monster ${n < there ? 'is-there' : ''}`} style={{ '--n': n } as CSSProperties}>
          <MonsterArt look={look} has={{ [part]: each }} />
          {n < sums && <b>{asked && n === many - 1 ? '?' : (n + 1) * each}</b>}
        </span>
      ))}
    </div>
  )
}

type ChoicesProps = {
  asleep: boolean
  choices: readonly number[]
  right: number | null
  wrong: number | null
  pointed: number | null
  onPick: (choice: number) => void
}

export function Numbers({ asleep, choices, right, wrong, pointed, onPick }: ChoicesProps) {
  return (
    <div className={`parade-choices ${asleep ? 'is-asleep' : ''}`}>
      {choices.map((choice) => (
        <button
          key={choice}
          className={`parade-choice ${right === choice ? 'is-right' : right !== null ? 'is-left' : ''} ${wrong === choice ? 'is-wrong' : ''}`}
          aria-disabled={asleep}
          onClick={() => {
            unlockAudio()
            onPick(choice)
          }}
        >
          <b>{choice}</b>
          {pointed === choice && <Hand className="parade-hand" />}
        </button>
      ))}
    </div>
  )
}

export const DrumArt = () => (
  <svg viewBox="0 0 120 90" aria-hidden="true">
    <path d="M12 30V66Q12 84 60 84T108 66V30Z" fill="#e8483f" />
    <path
      d="M12 34L30 78L48 42L62 84L78 42L92 78L108 34"
      stroke="#ffe066"
      strokeWidth={4}
      fill="none"
      strokeLinejoin="round"
    />
    <path d="M12 62V66Q12 84 60 84T108 66V62Q108 78 60 78T12 62Z" fill="#a92a25" />
    <ellipse cx={60} cy={28} rx={50} ry={18} fill="#c93a32" />
    <ellipse cx={60} cy={26} rx={45} ry={14} fill="#fff6e2" />
    <path d="M70 20L100 2M50 20L18 4" stroke="#a9713a" strokeWidth={6} strokeLinecap="round" />
    <circle cx={69} cy={21} r={6} fill="#d99a55" />
    <circle cx={51} cy={21} r={6} fill="#d99a55" />
  </svg>
)
