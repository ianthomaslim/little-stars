/**
 * Jungle Drums: the elephant drums, and she drums it back, finds its footprints, and at last reads them. After each
 * rhythm somebody joins the band, and at the end they all play together while she drums along.
 */
import { useRef, useState } from 'react'
import { DrumJob } from '../components/drums/DrumJob'
import { HerDrum } from '../components/drums/HerDrum'
import { Jungle } from '../components/drums/Jungle'
import { useDrummer } from '../components/drums/useDrummer'
import { TopBar } from '../components/TopBar'
import { TELLS, hitsOf, makeDrumRound, songOf, type DrumTask } from '../games/drums'
import { useAlive, useLater, useMount } from '../lib/hooks'
import { sfx, unlockAudio } from '../lib/sfx'
import { getState, itemWeight, type RoundResult } from '../lib/store'
import { useSay } from '../lib/talk'
import { useJobs } from '../lib/task'
import '../styles/drums.css'

type Props = {
  onFinish: (result: RoundResult) => void
  onHome: () => void
}

export function DrumsGame({ onFinish, onHome }: Props) {
  const [round] = useState(() => makeDrumRound(getState().games.drums.level, Math.random, itemWeight))
  const [result, setResult] = useState<RoundResult | null>(null)
  const jobs = useJobs(round.length, onHome, setResult)
  const band = round.map(({ friend }) => friend)
  if (!result) return <DrumJob key={jobs.index} task={round[jobs.index]} band={band.slice(0, jobs.index)} {...jobs} />
  return <Finale round={round} marks={jobs.marks} onHome={() => onFinish(result)} onDone={() => onFinish(result)} />
}

const SONG_BEAT_MS = 440

type FinaleProps = {
  round: readonly DrumTask[]
  marks: (boolean | null)[]
  onHome: () => void
  onDone: () => void
}

/** All the rhythms of the round, one after the other, make a song. It ends by itself. */
function Finale({ round, marks, onHome, onDone }: FinaleProps) {
  const [song] = useState(() => songOf(round, Math.random))
  const drummer = useDrummer()
  const [all, setAll] = useState(0)
  const [mine, setMine] = useState(0)
  const { say, talking, caption } = useSay()
  const later = useLater()
  const alive = useAlive()
  const quiet = useRef(() => {})

  async function play() {
    await say(TELLS.party, true)
    if (!alive()) return
    const hits = hitsOf(song.rhythm)
    quiet.current = sfx.marimba(hits.map((hit, i) => ({ ms: 250 + hit * SONG_BEAT_MS, step: song.tune[i] })))
    await drummer.play(song.rhythm, SONG_BEAT_MS, -1, () => setAll((n) => n + 1))
    if (alive()) {
      sfx.win()
      later(onDone, 1300)
    }
  }
  useMount(() => {
    void play()
    return () => quiet.current()
  })
  const drum = () => {
    unlockAudio()
    setMine((n) => n + 1)
    sfx.tomtom(0.6)
  }
  return (
    <div className="screen drums">
      <TopBar marks={marks} onHome={onHome} talking={talking} caption={caption} prompt={TELLS.party} />
      <main className="drums-room party">
        <Jungle
          band={round.map(({ friend }) => friend)}
          hits={drummer.hits}
          all={all}
          onElephant={drum}
          label="The elephant"
          onFriend={(_, i) => {
            unlockAudio()
            sfx.hop(i)
          }}
        />
        <HerDrum hits={mine} awake hand={false} onHit={drum} />
      </main>
    </div>
  )
}
