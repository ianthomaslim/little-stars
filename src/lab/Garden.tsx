/**
 * What a plant needs. One is missing something, and she brings it. Then there
 * are two or three pots, and the days go by in a few seconds: only the one
 * that has water and light grows big.
 */
import { useRef, useState, type CSSProperties } from 'react'
import { Hand } from '../components/Hand'
import { emojiName, emojiUrl } from '../data/emoji'
import type { Gift, NeedTask, Pot, PotsTask } from '../games/lab'
import type { JobProps } from '../lib/task'
import { Hills } from './Hills'
import { noises } from './noises'
import { PlantPot, type Health } from './Plant'
import { Poke } from './Poke'
import { Room } from './Room'
import { Tray } from './Tray'
import { FLIGHT_MS, useFlights } from './useFlights'
import { useTrial } from './useTrial'
import { useWiggle } from './useWiggle'

export function WateringCan() {
  return (
    <svg viewBox="0 0 100 80" aria-hidden="true" focusable="false">
      <path d="M62 24q30 -12 30 12q0 20 -28 22" fill="none" stroke="#2f7fd0" strokeWidth={6} strokeLinecap="round" />
      <path d="M30 46L8 20" stroke="#3f97ea" strokeWidth={9} strokeLinecap="round" />
      <path d="M2 24L16 10l4 6L8 28z" fill="#2f7fd0" />
      <path d="M26 26h42v42q0 6 -6 6H32q-6 0 -6 -6z" fill="#3f97ea" />
      <path d="M56 26h12v42q0 6 -6 6h-6z" fill="#2f7fd0" />
      <ellipse cx={47} cy={26} rx={21} ry={5} fill="#8fd0ff" />
      <path d="M33 38v24" stroke="#a9dcff" strokeWidth={4} strokeLinecap="round" />
    </svg>
  )
}

const DROPS = [0, 1, 2, 3, 4]

/** The can over the pot, tipped, and drops coming out of it. */
function Watering() {
  return (
    <span className="lab-watering">
      <span>
        <WateringCan />
      </span>
      {DROPS.map((n) => (
        <i key={n} style={{ '--n': n } as CSSProperties} />
      ))}
    </span>
  )
}

function GiftArt({ gift }: { gift: Gift }) {
  if (gift === 'water') return <WateringCan />
  return <img src={emojiUrl(gift === 'light' ? 'sun' : gift)} alt="" draggable={false} />
}
const giftName = (gift: Gift) => (gift === 'water' ? 'water' : gift === 'light' ? 'sunlight' : emojiName(gift))

/** How long the plant takes to show what it thinks of a gift. */
const GIFT_MS = 2600

/** What does the plant need? */
export function Need({ task, ...round }: { task: NeedTask } & JobProps) {
  const { lacks, gifts, right, facts } = task
  const room = useRef<HTMLDivElement>(null)
  const flights = useFlights(room)
  /** What it has been given, in that order. */
  const [given, setGiven] = useState<readonly Gift[]>([])
  const [well, setWell] = useState(false)
  const has = (gift: Gift) => given.includes(gift)
  const light = lacks === 'water' || has('light')

  const trying = useTrial(
    {
      task,
      guide: 'lab-need',
      right,
      fact: (at) => facts[at],
      way: FLIGHT_MS,
      takes: () => GIFT_MS,
      onTest: (at) => {
        const gift = gifts[at]
        setGiven((list) => [...list, gift])
        if (gift === 'water') noises.pour(1.2)
        else if (gift === 'light') noises.day(true)
        else noises.puff()
        if (at !== right) return
        trying.later(() => {
          setWell(true)
          noises.growing()
        }, 1100)
      },
      joy: 3000,
    },
    round,
  )
  const { trial, solved } = trying
  const now = trial?.phase === 'test' ? gifts[trial.at] : null

  return (
    <Room
      text={task.text}
      trying={trying}
      room={room}
      set="need"
      choices={3}
      lightsOut={!light}
      tray={
        <>
          <Tray
            choices={gifts.map((gift) => ({ label: giftName(gift), art: <GiftArt gift={gift} /> }))}
            trying={trying}
            gone={(at) => has(gifts[at]) || trial?.at === at}
            onSend={(at, from) =>
              flights.send(gifts[at] === 'light' ? 'sky' : 'plant', <GiftArt gift={gifts[at]} />, from)
            }
          />
          {flights.flying}
        </>
      }
    >
      <div className={`lab-stage lab-garden ${light ? 'day' : 'night'} ${solved ? 'glad' : ''}`}>
        <div className="lab-window">
          <div className="lab-sky sun">
            <img className={`lab-gift-sun ${light ? 'shines' : ''}`} src={emojiUrl('sun')} alt="" draggable={false} />
            <Hills />
            <div className={`lab-curtain ${light ? 'open' : ''}`}>
              <i />
              <i />
            </div>
          </div>
        </div>
        <svg className="lab-art" viewBox="0 0 460 440" aria-hidden="true" focusable="false">
          <rect x="6" y="396" width="448" height="16" rx="8" fill="#fff" />
          <rect x="6" y="404" width="448" height="8" rx="4" fill="#d6e2ec" />
        </svg>
        <i className="lab-drop sky" data-drop="sky" />
        <i className="lab-drop plant" data-drop="plant" />
        <span className={`lab-patient ${now && gifts.indexOf(now) !== right ? 'shrugs' : ''}`}>
          <Poke label="Plant" sound={noises.rustle}>
            <PlantPot
              health={well ? 'strong' : lacks === 'water' ? 'dry' : 'pale'}
              was={lacks === 'water' ? 'dry' : 'pale'}
              wet={lacks === 'light' || has('water')}
            />
          </Poke>
        </span>
        {now === 'water' && <Watering />}
        {given.map(
          (gift) =>
            gift !== 'water' &&
            gift !== 'light' && (
              <span key={gift} className={`lab-present ${gift} ${well ? 'up' : ''}`}>
                <GiftArt gift={gift} />
              </span>
            ),
        )}
        {solved && (
          <span className="lab-bee">
            <img src={emojiUrl('bee')} alt="" draggable={false} />
          </span>
        )}
      </div>
    </Room>
  )
}

/** Days that go by, and how long each of them takes. */
const DAYS = 4
const DAY_MS = 900

/** Which plant will grow? Two or three pots on the sill, and the sun goes round. */
export function Pots({ task, ...round }: { task: PotsTask } & JobProps) {
  const { pots, right, facts } = task
  const room = useRef<HTMLDivElement>(null)
  /** 0 before it has begun, and then the day it is. */
  const [day, setDay] = useState(0)

  const trying = useTrial(
    {
      task,
      guide: 'lab-pots',
      right,
      fact: (at) => facts[at],
      takes: () => DAYS * DAY_MS + 700,
      onTest: () => {
        for (let n = 0; n < DAYS; n++)
          trying.later(() => {
            setDay(n + 1)
            noises.day(true)
            trying.later(() => noises.day(false), DAY_MS / 2)
          }, n * DAY_MS)
        trying.later(noises.growing, 2 * DAY_MS)
      },
      shows: true,
      joy: 2800,
    },
    round,
  )
  const { lit, pick, solved, trial, asleep } = trying
  const wiggle = useWiggle()
  const running = trial !== null
  const healthOf = ({ water, light }: Pot): Health => (!water ? 'dry' : light ? 'strong' : 'pale')

  return (
    <Room text={task.text} trying={trying} room={room} set="pots" choices={pots.length}>
      <div className={`lab-stage lab-garden pots-${pots.length} ${running ? 'runs' : ''} ${asleep ? 'asleep' : ''}`}>
        <div className="lab-window">
          <div className="lab-sky sun">
            <div className="lab-nightfall" />
            <div className="lab-heaven">
              <img src={emojiUrl('sun')} alt="" draggable={false} />
              <img src={emojiUrl('moon')} alt="" draggable={false} />
            </div>
            <Hills look="bare" />
            <Hills look="night" />
          </div>
        </div>
        <svg className="lab-art" viewBox="0 0 460 440" aria-hidden="true" focusable="false">
          <rect x="6" y="396" width="448" height="16" rx="8" fill="#fff" />
          <rect x="6" y="404" width="448" height="8" rx="4" fill="#d6e2ec" />
        </svg>
        {pots.map((pot, i) => (
          <button
            key={i}
            data-at={i}
            className={`lab-place ${pot.light ? '' : 'boxed'} ${lit === i ? 'lit' : ''} ${wiggle.of(i)} ${solved && i === right ? 'glad' : ''}`}
            style={{ '--x': 230 + (i - (pots.length - 1) / 2) * (pots.length === 2 ? 200 : 150) } as CSSProperties}
            onClick={() => pick(i) || wiggle.start(i)}
            aria-label={`A plant ${pot.water ? 'with' : 'without'} water, ${pot.light ? 'in the light' : 'in the dark'}`}
          >
            {!pot.light && <i className="lab-box" />}
            <span className="lab-pot-art">
              <PlantPot health={day >= 2 ? healthOf(pot) : 'young'} was="young" wet={pot.water} />
            </span>
            {pot.water && running && day > 0 && <Watering key={day} />}
            <span className="lab-signs">
              <span className={pot.light ? '' : 'none'}>
                <img src={emojiUrl('sun')} alt="" draggable={false} />
              </span>
              <span className={pot.water ? '' : 'none'}>
                <img src={emojiUrl('water')} alt="" draggable={false} />
              </span>
            </span>
            {lit === i && <Hand className="lab-hand" />}
          </button>
        ))}
      </div>
    </Room>
  )
}
