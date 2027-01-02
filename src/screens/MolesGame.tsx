/**
 * Word Moles: a vegetable garden at noon. Moles come up out of their hills,
 * each with a word on a sign: "the", "was", "said". She hears a word and
 * gives the mole that has it a soft boop on the nose. They love it.
 *
 * A new word is shown by one mole first. Later on a word is missing in a
 * sentence on the fence, two of the moles cannot spell, and at last she reads
 * the sentence by herself and looks for its picture.
 */
import { useRef, useState } from 'react'
import { Basket, type Harvest } from '../components/moles/Basket'
import { Garden } from '../components/moles/Garden'
import { Hill } from '../components/moles/Hill'
import { MoleJob } from '../components/moles/MoleJob'
import { FLY_MS, replay, type Spot } from '../components/moles/play'
import { TopBar } from '../components/TopBar'
import { ALL_UP, HATS, HILLS, makeMolesRound, wordsMet, type MoleTask } from '../games/moles'
import { useAlive, useLater, useMount } from '../lib/hooks'
import { sfx, unlockAudio } from '../lib/sfx'
import { voiceOn } from '../lib/speech'
import { getState, itemWeight, type RoundResult } from '../lib/store'
import { useSay } from '../lib/talk'
import { useJobs } from '../lib/task'
import '../styles/books.css'
import '../styles/moles.css'

type Props = {
  onFinish: (result: RoundResult) => void
  onHome: () => void
}

export function MolesGame({ onFinish, onHome }: Props) {
  const [round] = useState(() => makeMolesRound(getState().games.moles.level, Math.random, voiceOn(), itemWeight))
  const [harvest, setHarvest] = useState<Harvest>({ treats: [], from: null })
  const [result, setResult] = useState<RoundResult | null>(null)
  const later = useLater()
  const jobs = useJobs(round.length, onHome, setResult)
  if (result) {
    return (
      <Finale
        round={round}
        harvest={harvest}
        marks={jobs.marks}
        onHome={() => onFinish(result)}
        onDone={() => onFinish(result)}
      />
    )
  }
  const task = round[jobs.index]
  const onHarvest = (from: Spot | null) => {
    setHarvest(({ treats }) => ({ treats: [...treats, task.treat], from }))
    later(() => {
      sfx.knock()
      // It has landed: it does not fly in once more with the next job.
      setHarvest(({ treats }) => ({ treats, from: null }))
    }, FLY_MS)
  }
  return <MoleJob key={jobs.index} task={task} harvest={harvest} onHarvest={onHarvest} {...jobs} />
}

/** They come up one after the other, this far apart. */
const NEXT_ONE_MS = 260
/** Time to play with them before the round is over. */
const PARTY_MS = 4200

type FinaleProps = {
  round: MoleTask[]
  harvest: Harvest
  marks: (boolean | null)[]
  onHome: () => void
  onDone: () => void
}

/** The end of the round: all the moles come up with words of hers and dance. Every one of them can be tickled, and each laughs on a note of its own. */
function Finale({ round, harvest, marks, onHome, onDone }: FinaleProps) {
  const [words] = useState(() => wordsMet(round))
  const [up, setUp] = useState(0)
  const { say, talking, caption } = useSay()
  const later = useLater()
  const alive = useAlive()
  /** The sentence that was started last. */
  const last = useRef<Promise<boolean> | null>(null)

  const tell = () => {
    last.current = say(ALL_UP, true)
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
    for (let i = 0; i < HILLS; i++) {
      later(
        () => {
          setUp(i + 1)
          sfx.burrow(i * 2)
        },
        200 + i * NEXT_ONE_MS,
      )
    }
    later(() => void end(), 200 + HILLS * NEXT_ONE_MS + PARTY_MS)
  })

  const again = () => {
    unlockAudio()
    tell()
  }

  const tickle = (hill: number, el: HTMLElement) => {
    if (hill >= up) return false
    sfx.boop()
    later(() => sfx.chuckle(hill * 2), 120)
    replay(el, 'rolled')
    return true
  }

  return (
    <div className="screen moles">
      <TopBar marks={marks} onHome={onHome} talking={talking} caption={caption} onReplay={again} prompt={ALL_UP} />
      <div className="moles-body">
        <div className="moles-stage open finale">
          <Garden />
          <Basket {...harvest} />
          {Array.from({ length: HILLS }, (_, hill) => (
            <Hill key={hill} at={hill} up={hill < up} sign={words[hill] ?? null} hat={HATS[hill]} onTap={tickle} />
          ))}
        </div>
      </div>
    </div>
  )
}
