/**
 * Honey Maze: a bear cub wants to get to the honey, a mole to its bed, and a
 * bee to its flower. She draws the way with one finger, and they trot after
 * it. At the ends of the wrong ways sit a sleeping hedgehog or a frog, so
 * that wrong ways are fun as well, and nothing ever has to be done again.
 *
 * At the end of the round all of them come to the honey pot for a party.
 */
import { useRef, useState } from 'react'
import { MazeJob } from '../components/maze/MazeJob'
import { WalkerArt } from '../components/maze/Walkers'
import { replay } from '../components/moles/play'
import { TopBar } from '../components/TopBar'
import { emojiUrl } from '../data/emoji'
import type { WalkerId } from '../data/mazePlaces'
import { heroesOf, makeMazeRound, PARTY_SAY } from '../games/maze'
import { useAlive, useLater, useMount } from '../lib/hooks'
import { sfx, unlockAudio } from '../lib/sfx'
import { getState, itemWeight, type RoundResult } from '../lib/store'
import { useSay } from '../lib/talk'
import { useJobs } from '../lib/task'
import '../styles/maze.css'

type Props = {
  onFinish: (result: RoundResult) => void
  onHome: () => void
}

export function MazeGame({ onFinish, onHome }: Props) {
  const [round] = useState(() => makeMazeRound(getState().games.maze.level, Math.random, itemWeight))
  const [result, setResult] = useState<RoundResult | null>(null)
  const jobs = useJobs(round.length, onHome, setResult)
  if (result) {
    return (
      <Party
        guests={heroesOf(round)}
        marks={jobs.marks}
        onHome={() => onFinish(result)}
        onDone={() => onFinish(result)}
      />
    )
  }
  return <MazeJob key={jobs.index} task={round[jobs.index]} {...jobs} />
}

/** They come in one after the other, this far apart. */
const NEXT_ONE_MS = 380
/** How long it takes one of them to get to its place. */
const WALK_MS = 1500
/** Time to play with them before the round is over. */
const PARTY_MS = 4600

type PartyProps = {
  guests: WalkerId[]
  marks: (boolean | null)[]
  onHome: () => void
  onDone: () => void
}

/** Everybody she has shown the way sits around the honey pot. They can all be tickled, and there is more than enough honey. */
function Party({ guests, marks, onHome, onDone }: PartyProps) {
  const [here, setHere] = useState(0)
  const { say, talking, caption } = useSay()
  const later = useLater()
  const alive = useAlive()
  /** The sentence that was started last. */
  const last = useRef<Promise<boolean> | null>(null)
  const pot = useRef(0)

  const tell = () => {
    last.current = say(PARTY_SAY, true)
  }

  /** She may have asked to hear it once more: that is heard to its end as well. */
  async function end() {
    let heard
    do {
      heard = last.current
      await heard
    } while (heard !== last.current)
    if (alive()) onDone()
  }

  useMount(() => {
    tell()
    guests.forEach((_, i) => {
      later(
        () => {
          setHere(i + 1)
          sfx.trot()
        },
        250 + i * NEXT_ONE_MS,
      )
      later(() => sfx.hop(i * 2), 250 + i * NEXT_ONE_MS + WALK_MS)
    })
    later(() => void end(), 250 + guests.length * NEXT_ONE_MS + PARTY_MS)
  })

  const again = () => {
    unlockAudio()
    tell()
  }

  return (
    <div className="screen maze">
      <TopBar marks={marks} onHome={onHome} talking={talking} caption={caption} onReplay={again} prompt={PARTY_SAY} />
      <div className="maze-body">
        <div className="maze-stage garden party">
          <div className="maze-ground" aria-hidden="true" />
          <button
            className="maze-pot"
            aria-label="Honey"
            onPointerDown={(e) => {
              unlockAudio()
              sfx.bell(pot.current++ % 8)
              replay(e.currentTarget, 'played')
            }}
          >
            <img src={emojiUrl('honey')} alt="" draggable={false} />
          </button>
          {guests.map((who, i) => {
            // Half of them come from the left, and the other half from the right.
            const turn = (Math.PI * 2 * (i + 0.5)) / guests.length - Math.PI / 2
            return (
              <button
                key={who}
                className={`maze-guest ${i < here ? 'here' : ''} ${Math.cos(turn) < 0 ? 'left' : 'right'}`}
                style={
                  {
                    '--x': Math.cos(turn).toFixed(3),
                    '--y': Math.sin(turn).toFixed(3),
                    zIndex: Math.sin(turn) > 0 ? 3 : 1,
                  } as React.CSSProperties
                }
                aria-label={who}
                onPointerDown={(e) => {
                  unlockAudio()
                  sfx.chuckle(i * 2)
                  replay(e.currentTarget, 'played')
                }}
              >
                <WalkerArt who={who} />
              </button>
            )
          })}
        </div>
      </div>
    </div>
  )
}
