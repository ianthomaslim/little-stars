/** The film studio: the strip with what is finished along the top, and the scene that is being made below it. */
import type { ReactNode } from 'react'
import type { Shot as ShotOf } from '../../games/film'
import type { useJob } from '../../lib/task'
import { TopBar } from '../TopBar'
import { Shot } from './Shot'

type TopProps = ReturnType<typeof useJob>['bar']
type Props = {
  bar: Partial<TopProps> & Pick<TopProps, 'onHome'>
  text: string
  /** What is in the can, and which scene this is. */
  film: readonly (ShotOf | null)[]
  index: number
  look?: string
  tray?: ReactNode
  children: ReactNode
}
export const Studio = ({ bar, text, film, index, look = '', tray, children }: Props) => (
  <div className={`screen film ${look}`}>
    <TopBar prompt={text} {...bar} />
    <div className="film-strip" aria-hidden="true">
      {film.map((shot, i) => (
        <span key={i} className={i === index ? 'is-now' : ''}>
          {shot ? <Shot scene={shot.scene} still /> : <b>{i + 1}</b>}
        </span>
      ))}
    </div>
    <main className="film-set">
      <div className="film-stage">{children}</div>
      {tray && <div className="film-tray">{tray}</div>}
    </main>
  </div>
)

/** The board that is clapped before a scene. */
export const Clapper = ({ scene, clap = false }: { scene?: number; clap?: boolean }) => (
  <svg viewBox="0 0 120 104" className={`film-clapper ${clap ? 'is-clap' : ''}`} aria-hidden="true">
    <rect x={6} y={34} width={108} height={66} rx={7} fill="#2b2a4c" />
    <path d="M6 56H114" stroke="#fff" strokeWidth={2} opacity={0.5} />
    {scene !== undefined && (
      <text x={60} y={90} textAnchor="middle" fontSize={34} fontWeight={800} fill="#fff">
        {scene}
      </text>
    )}
    <Bar y={34} />
    <g className="film-arm">
      <Bar y={18} />
    </g>
  </svg>
)
const Bar = ({ y }: { y: number }) => (
  <g transform={`translate(6 ${y})`}>
    <rect width={108} height={15} rx={4} fill="#fff" />
    <path d="M8 0H26L16 15H0V11ZM44 0H62L52 15H34ZM80 0H98L88 15H70Z" fill="#2b2a4c" />
  </g>
)

/** The scene is being filmed: it fills the stage, the board claps, and everybody in it does what they should. */
export const Take = ({ shot, scene }: { shot: ShotOf; scene: number }) => (
  <div className="film-take">
    <Shot scene={shot.scene} />
    <i className="film-rec" aria-hidden="true" />
    <Clapper scene={scene} clap />
  </div>
)
