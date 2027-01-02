/** Panda TV: five guests, one after the other, and at the end everybody takes a bow. */
import { useState } from 'react'
import { Credits } from '../components/tv/Credits'
import { Studio } from '../components/tv/Studio'
import { Table } from '../components/tv/Table'
import { useShow } from '../components/tv/useShow'
import { TopBar } from '../components/TopBar'
import { makeTvRound, type Card, type TvTask } from '../games/tv'
import { getState, itemWeight, type RoundResult } from '../lib/store'
import { useJobs, type JobProps } from '../lib/task'
import '../styles/tv.css'

type Props = {
  onFinish: (result: RoundResult) => void
  onHome: () => void
}

function OneGuest({
  task,
  album,
  onAir,
  ...round
}: JobProps & { task: TvTask; album: readonly Card[]; onAir: (card: Card) => void }) {
  const show = useShow({ task, round, onAir })
  const { line } = show
  // What it means in English: the question at once, and what the guest says when she has found it out by ear.
  const told = line && line.who !== 'star' && (line.told || show.phase === 'act') ? line.means : null
  return (
    <div className="screen tv">
      <TopBar
        onHome={round.onHome}
        marks={round.marks}
        current={round.index}
        prompt={told ?? (task.kind === 'answer' ? 'Which answer fits?' : task.ask.means)}
        caption={line?.who === 'star' ? line.means : null}
        talking={show.talking}
        onReplay={show.hear}
        onShowMe={show.showMe}
      />
      <main className="tv-room">
        <Studio task={task} show={show} album={album} />
        <Table task={task} show={show} />
      </main>
    </div>
  )
}

export function TvGame({ onFinish, onHome }: Props) {
  const [round] = useState(() => makeTvRound(getState().games.tv.level, Math.random, itemWeight))
  const [result, setResult] = useState<RoundResult | null>(null)
  const [aired, setAired] = useState<Record<number, Card>>({})
  const jobs = useJobs(round.length, onHome, setResult)
  if (result)
    return (
      <Credits
        scenes={round.map((task, i) => ({ task, card: aired[i] ?? null }))}
        marks={jobs.marks}
        onHome={() => onFinish(result)}
        onDone={() => onFinish(result)}
      />
    )
  const album = Object.values(aired).filter((card, i, all) => all.findIndex(({ id }) => id === card.id) === i)
  return (
    <OneGuest
      key={jobs.index}
      task={round[jobs.index]}
      album={album}
      onAir={(card) => setAired((was) => (was[jobs.index] ? was : { ...was, [jobs.index]: card }))}
      {...jobs}
    />
  )
}
