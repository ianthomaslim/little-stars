/** Tone Birds: five songs, and with each of them an egg in the nest cracks a little more. */
import { useState } from 'react'
import { Asked, Pictures, Wire, Written } from '../components/tones/Answers'
import { Hatch } from '../components/tones/Hatch'
import { NestArt } from '../components/tones/Nest'
import { Sky, type Letter } from '../components/tones/Sky'
import { useSong } from '../components/tones/useSong'
import { TopBar } from '../components/TopBar'
import { TONES } from '../data/tones'
import { makeToneRound, type ToneTask } from '../games/tones'
import { pick } from '../lib/random'
import { getState, itemWeight, type RoundResult } from '../lib/store'
import { useJobs, type JobProps } from '../lib/task'
import '../styles/tones.css'

type Props = {
  onFinish: (result: RoundResult) => void
  onHome: () => void
}

const PROMPT: Record<ToneTask['kind'], string> = {
  two: 'Who sang it?',
  three: 'Who sang it?',
  four: 'Who sang it?',
  draw: 'Draw the tune!',
  word: 'Which bird sings this word?',
  pair: 'Which one do you hear?',
  duet: 'Two birds! Who comes first, and who comes next?',
  read: 'Look at the mark. Which bird sings it?',
  mark: 'Write the mark over the letters.',
  choir: 'Call the birds in the same order.',
}

function OneSong({ task, ...round }: JobProps & { task: ToneTask }) {
  const song = useSong({ task, round })
  const { by, row, letters, kind } = task
  const over: Letter[] | undefined =
    letters && by === 'line'
      ? row[0].plain.map((text, i) => ({
          text: i < song.found ? row[0].marked[i] : text,
          state: i < song.found ? 'done' : i === song.found ? 'next' : 'waits',
        }))
      : undefined
  const done = round.marks.filter((mark) => mark !== null).length
  return (
    <div className="screen tones">
      <TopBar
        onHome={round.onHome}
        marks={round.marks}
        current={round.index}
        prompt={by === 'written' ? 'Which one has the right mark?' : PROMPT[kind]}
        caption={song.caption}
        talking={song.talking}
        onReplay={song.hear}
        onShowMe={song.showMe}
      />
      <main className={`tone-room by-${by}`}>
        <Sky
          lanes={by === 'picture' ? 2 : song.lanes}
          flights={song.flights}
          letters={over}
          along={song.along}
          leading={song.coaching}
          asleep={song.asleep}
          shaken={song.shaken?.id === 'sky' ? song.shaken.n : 0}
          {...(by === 'line' && { onLine: song.drawn })}
        />
        <Asked task={task} song={song} />
        {by === 'bird' ? (
          <Wire task={task} song={song} />
        ) : by === 'picture' ? (
          <Pictures task={task} song={song} />
        ) : by === 'written' ? (
          <Written task={task} song={song} />
        ) : null}
        <div className="tone-nest">
          <NestArt cracks={done} />
        </div>
      </main>
    </div>
  )
}

export function TonesGame({ onFinish, onHome }: Props) {
  const [round] = useState(() => makeToneRound(getState().games.tones.level, Math.random, itemWeight))
  const [chick] = useState(() => pick(Math.random, TONES))
  const [result, setResult] = useState<RoundResult | null>(null)
  const jobs = useJobs(round.length, onHome, setResult)
  if (result)
    return <Hatch chick={chick} marks={jobs.marks} onHome={() => onFinish(result)} onDone={() => onFinish(result)} />
  return <OneSong key={jobs.index} task={round[jobs.index]} {...jobs} />
}
