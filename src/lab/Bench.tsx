/** Which one will it be? One thing from the tray is tried out at a time, and the set shows what comes of it. */
import { useRef, useState } from 'react'
import { about } from '../data/lab'
import type { TryTask } from '../games/lab'
import type { JobProps } from '../lib/task'
import { Magnet } from './Magnet'
import { Mouse } from './Mouse'
import { Ramp } from './Ramp'
import { Room } from './Room'
import { Tank } from './Tank'
import { ThingArt } from './Things'
import { Tray } from './Tray'
import { TRIES } from './tries'
import { restStyle } from './poses'
import { FLIGHT_MS, useFlights } from './useFlights'
import { useTrial } from './useTrial'
import { Weather } from './Weather'

/** When it is right, the others hop into the tank as well, one after the other, so that she sees what they do. */
const JOIN_MS = 900
const JOIN_STEP = 520
/** The mouse settles down again this long after a bang that was not meant to be. */
const SETTLES_MS = 2600

export function Bench({ task, ...round }: { task: TryTask } & JobProps) {
  const { set, things, does, facts, right } = task
  const { takes, heard, cheer, keeps, joy } = TRIES[set]
  const room = useRef<HTMLDivElement>(null)
  /** Those that have been in the set, in the order in which they got there. */
  const [inside, setInside] = useState<readonly number[]>([])
  const been = useRef<readonly number[]>([])
  /** Not on the tray at this moment. */
  const [away, setAway] = useState<readonly number[]>([])
  const [awake, setAwake] = useState(false)
  const flights = useFlights(room)
  const artOf = (at: number) => <ThingArt thing={things[at]} />
  /** On a table it lies down as it lands. Over the water, on the ramp and over the mouse it is still in the air. */
  const lands = set === 'magnet' || set === 'sun' || set === 'snow'
  const send = (at: number, from: DOMRect | undefined) =>
    flights.send(at, artOf(at), from, lands ? restStyle(things[at].id) : undefined)

  const enter = (at: number) => {
    been.current = [...been.current, at]
    setInside(been.current)
    heard(does[at], trying.later)
    if (set === 'mouse' && does[at]) {
      const count = been.current.length
      trying.later(() => setAwake(true), 340)
      // Meant to be woken it stays up, and has its breakfast.
      if (at !== right) trying.later(() => been.current.length === count && setAwake(false), SETTLES_MS)
    }
  }
  const join = () => {
    cheer?.(does[right], trying.later)
    if (set !== 'tank') return
    things
      .map((_, at) => at)
      .filter((at) => !been.current.includes(at))
      .forEach((at, nth) =>
        trying.later(
          () => {
            send(at, room.current?.querySelector(`[data-at="${at}"] .lab-pic`)?.getBoundingClientRect())
            setAway((list) => [...list, at])
            trying.later(() => enter(at), FLIGHT_MS)
          },
          JOIN_MS + nth * JOIN_STEP,
        ),
      )
  }

  const trying = useTrial(
    {
      task,
      guide: `lab-${set}`,
      right,
      fact: (at) => facts[at],
      way: FLIGHT_MS,
      takes: (at) => takes[does[at] ? 0 : 1],
      onTest: enter,
      onRight: join,
      joy,
    },
    round,
  )
  const { trial, solved } = trying
  const testing = trial?.phase === 'test' ? trial.at : null
  /** Where only one has room, it stays until the next one comes. */
  const last = trial?.phase === 'way' ? null : (inside.at(-1) ?? null)
  const turn = inside.length

  return (
    <Room
      text={task.text}
      trying={trying}
      room={room}
      set={set}
      choices={things.length}
      tray={
        <>
          <Tray
            choices={things.map((thing, i) => ({
              label: about(thing.id).name,
              art: artOf(i),
              size: about(thing.id).size,
            }))}
            trying={trying}
            gone={(at) => away.includes(at)}
            onSend={(at, from) => {
              setAway((list) => (keeps ? [...list, at] : [at]))
              send(at, from)
            }}
          />
          {flights.flying}
        </>
      }
    >
      {set === 'tank' ? (
        <Tank things={things} floats={does} inside={inside} glad={solved} />
      ) : set === 'magnet' ? (
        <Magnet things={things} iron={does} inside={inside} now={testing} glad={solved} />
      ) : set === 'ramp' ? (
        <Ramp things={things} rolls={does} now={last} turn={turn} glad={solved} />
      ) : set === 'mouse' ? (
        <Mouse things={things} loud={does} now={last} turn={turn} awake={awake} glad={solved} />
      ) : (
        <Weather weather={set} things={things} changes={does} inside={inside} now={testing} glad={solved} />
      )}
    </Room>
  )
}
