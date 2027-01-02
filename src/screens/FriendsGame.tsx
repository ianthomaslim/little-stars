/**
 * Good Friends: little scenes at the school of the animals. Somebody is sad, or there is one swing for two. She says
 * what they can do, and sees what follows from it.
 */
import { useState } from 'react'
import { Hug } from '../friends/Hug'
import { Scene } from '../friends/Scene'
import { guestsOf, makeFriendsRound } from '../games/friends'
import { getState, itemWeight, type RoundResult } from '../lib/store'
import { useJobs } from '../lib/task'
import '../styles/friends.css'

type Props = {
  onFinish: (result: RoundResult) => void
  onHome: () => void
}

export function FriendsGame({ onFinish, onHome }: Props) {
  const [round] = useState(() => makeFriendsRound(getState().games.friends.level, Math.random, itemWeight))
  const [result, setResult] = useState<RoundResult | null>(null)
  const jobs = useJobs(round.length, onHome, setResult)

  return result ? (
    <Hug guests={guestsOf(round)} marks={jobs.marks} onHome={() => onFinish(result)} onDone={() => onFinish(result)} />
  ) : (
    <Scene key={jobs.index} task={round[jobs.index]} {...jobs} />
  )
}
