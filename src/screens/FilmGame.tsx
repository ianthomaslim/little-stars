/** Film Studio: five scenes, and then the film is shown in the cinema. */
import { useState } from 'react'
import { ChooseJob } from '../components/film/ChooseJob'
import { GiveJob } from '../components/film/GiveJob'
import { MendJob } from '../components/film/MendJob'
import { Premiere } from '../components/film/Premiere'
import { makeFilmRound } from '../games/film'
import { getState, itemWeight, type RoundResult } from '../lib/store'
import { useJobs } from '../lib/task'
import '../styles/books.css'
import '../styles/film.css'

type Props = {
  onFinish: (result: RoundResult) => void
  onHome: () => void
}
export function FilmGame({ onFinish, onHome }: Props) {
  const [round] = useState(() => makeFilmRound(getState().games.film.level, Math.random, itemWeight))
  const [result, setResult] = useState<RoundResult | null>(null)
  const jobs = useJobs(round.length, onHome, setResult)
  if (result)
    return (
      <Premiere
        film={round.map(({ shot }) => shot)}
        marks={jobs.marks}
        onHome={() => onFinish(result)}
        onDone={() => onFinish(result)}
      />
    )
  const task = round[jobs.index]
  const film = round.map(({ shot }, i) => (i < jobs.index ? shot : null))
  switch (task.kind) {
    case 'choose':
      return <ChooseJob key={jobs.index} task={task} film={film} {...jobs} />
    case 'give':
      return <GiveJob key={jobs.index} task={task} film={film} {...jobs} />
    case 'mend':
      return <MendJob key={jobs.index} task={task} film={film} {...jobs} />
  }
}
