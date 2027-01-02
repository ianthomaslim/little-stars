/** Silly Photos: five notes to read and five photos to take, and then they all hang on a string. */
import { useState } from 'react'
import { PhotosJob } from '../components/photos/PhotosJob'
import { PhotoWall } from '../components/photos/PhotoWall'
import { makePhotoRound } from '../games/photos'
import { getState, itemWeight, type RoundResult } from '../lib/store'
import { useJobs } from '../lib/task'
import '../styles/photos.css'

type Props = {
  onFinish: (result: RoundResult) => void
  onHome: () => void
}

export function PhotosGame({ onFinish, onHome }: Props) {
  const [round] = useState(() => makePhotoRound(getState().games.photos.level, Math.random, itemWeight))
  const [result, setResult] = useState<RoundResult | null>(null)
  const jobs = useJobs(round.length, onHome, setResult)
  if (result)
    return (
      <PhotoWall round={round} marks={jobs.marks} onHome={() => onFinish(result)} onDone={() => onFinish(result)} />
    )
  return <PhotosJob key={jobs.index} task={round[jobs.index]} {...jobs} />
}
