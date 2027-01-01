/** Will it float, or will it sink? One thing hangs over the tank, and she says where it will end up. */
import { useRef, useState } from 'react'
import type { GuessTask, Thing } from '../games/lab'
import type { JobProps } from '../lib/task'
import { Room } from './Room'
import { Tank } from './Tank'
import { ThingArt } from './Things'
import { Tray } from './Tray'
import { TRIES } from './tries'
import { useTrial } from './useTrial'

/** The tank in small, with the thing on the water or down on the sand. */
function Answer({ thing, floats }: { thing: Thing; floats: boolean }) {
  return (
    <span className={`lab-mini ${floats ? 'floats' : 'sinks'}`}>
      <svg viewBox="0 0 100 100" aria-hidden="true" focusable="false">
        <path d="M8 40h84v42q0 10 -10 10H18q-10 0 -10 -10z" fill="#7fcdf0" />
        <path d="M8 80q22 -7 42 -2t42 0v4q0 10 -10 10H18q-10 0 -10 -10z" fill="#f2d594" />
        <path d="M8 42q7 -5 14 0t14 0 14 0 14 0 14 0 14 0" fill="none" stroke="#fff" strokeWidth={3} />
        <path
          d="M6 12v68q0 14 14 14h60q14 0 14 -14V12"
          fill="none"
          stroke="#a9cbdc"
          strokeWidth={5}
          strokeLinecap="round"
        />
      </svg>
      <span>
        <ThingArt thing={thing} />
      </span>
    </span>
  )
}

export function Guess({ task, ...round }: { task: GuessTask } & JobProps) {
  const { thing, floats, fact } = task
  const { takes, heard, joy } = TRIES.tank
  const room = useRef<HTMLDivElement>(null)
  const [inside, setInside] = useState<readonly number[]>([])
  const right = floats ? 0 : 1

  const trying = useTrial(
    {
      task,
      guide: 'lab-guess',
      right,
      fact: () => fact,
      takes: () => takes[right],
      onTest: () => {
        setInside([0])
        heard(floats, trying.later)
      },
      shows: true,
      joy: joy - 600,
    },
    round,
  )

  return (
    <Room
      text={task.text}
      trying={trying}
      room={room}
      set="tank"
      choices={2}
      tray={
        <Tray
          choices={[
            { label: 'It floats', art: <Answer thing={thing} floats />, size: 1.3 },
            { label: 'It sinks', art: <Answer thing={thing} floats={false} />, size: 1.3 },
          ]}
          trying={trying}
          gone={() => false}
        />
      }
    >
      <Tank things={[thing]} floats={[floats]} inside={inside} held={0} glad={trying.solved} />
    </Room>
  )
}
