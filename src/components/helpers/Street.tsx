/** The street of Helper Town: sky and hills, whatever stands along it, and the road on which the helpers come. */
import type { ReactNode } from 'react'
import { HELPERS, picUrl, type HelperId, type Pic } from '../../data/helpers'
import type { useJob } from '../../lib/task'
import { TopBar } from '../TopBar'
import { spotStyle, type Spot } from './where'

type TopProps = ReturnType<typeof useJob>['bar']
type TownProps = {
  bar: Partial<TopProps> & Pick<TopProps, 'onHome'>
  text: string
  look?: string
  tray?: ReactNode
  children: ReactNode
}

/** The whole screen: the street, and below it what she answers with. */
export const Town = ({ bar, text, look = '', tray, children }: TownProps) => (
  <div className={`screen helper ${look}`}>
    <TopBar prompt={text} {...bar} />
    <main className="helper-town">
      <div className="helper-street">
        <svg viewBox="0 0 400 200" preserveAspectRatio="none" className="helper-sky" aria-hidden="true">
          <rect width={400} height={200} fill="#c7ebfc" />
          <path d="M0 120Q60 70 130 108T270 96T400 112V200H0Z" fill="#b7e2a4" />
          <path d="M0 142Q110 108 210 138T400 132V200H0Z" fill="#9dd588" />
        </svg>
        <i className="helper-cloud" aria-hidden="true" />
        <i className="helper-road is-upper" aria-hidden="true" />
        <i className="helper-road" aria-hidden="true" />
        {children}
      </div>
      {tray && <div className="helper-tray">{tray}</div>}
    </main>
  </div>
)

/** Somebody's car. It comes from the right, and looks to the left. */
export const Car = ({ who, spot }: { who: HelperId; spot: Spot }) => (
  <span className="helper-car" style={spotStyle(spot)}>
    <img src={picUrl(HELPERS[who].drives)} alt="" draggable={false} />
  </span>
)

/** The helper, out of the car. */
export const Person = ({ who, spot }: { who: HelperId; spot: Spot }) => (
  <span className="helper-person" style={spotStyle(spot)}>
    <img src={picUrl(`:${who}`)} alt="" draggable={false} />
  </span>
)

/** Who waits to be told where to go, with the car. */
export const Waiting = ({ who, gone }: { who: HelperId; gone: boolean }) => (
  <div className={`helper-who ${gone ? 'is-gone' : ''}`}>
    <span>
      <img src={picUrl(`:${who}`)} alt="" draggable={false} />
    </span>
    <img src={picUrl(HELPERS[who].drives)} alt="" draggable={false} />
  </div>
)

/** What is being told on the telephone, or asked. */
export const Bubble = ({ pics, good = false }: { pics: readonly Pic[]; good?: boolean }) => (
  <span key={good ? 'good' : 'bad'} className={`helper-bubble ${good ? 'is-good' : ''}`}>
    {pics.map((pic, i) => (
      <img key={i} src={picUrl(pic)} alt="" draggable={false} />
    ))}
  </span>
)
