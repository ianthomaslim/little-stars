/** Owl School: five worksheets, done with the finger, and then they fly. */
import { useState } from 'react'
import { ColourSheet } from '../components/sheet/ColourSheet'
import { MarkSheet } from '../components/sheet/MarkSheet'
import { MatchSheet } from '../components/sheet/MatchSheet'
import { Planes } from '../components/sheet/Planes'
import { makeSheetRound } from '../games/sheet'
import { getState, itemWeight, type RoundResult } from '../lib/store'
import { useJobs } from '../lib/task'
import '../styles/sheet.css'

type Props = {
  onFinish: (result: RoundResult) => void
  onHome: () => void
}

export function SheetGame({ onFinish, onHome }: Props) {
  const [round] = useState(() => makeSheetRound(getState().games.sheet.level, Math.random, itemWeight))
  const [result, setResult] = useState<RoundResult | null>(null)
  const jobs = useJobs(round.length, onHome, setResult)
  if (result) return <Planes marks={jobs.marks} onHome={() => onFinish(result)} onDone={() => onFinish(result)} />
  const task = round[jobs.index]
  switch (task.kind) {
    case 'mark':
      return <MarkSheet key={jobs.index} task={task} {...jobs} />
    case 'colour':
      return <ColourSheet key={jobs.index} task={task} {...jobs} />
    case 'match':
      return <MatchSheet key={jobs.index} task={task} {...jobs} />
  }
}
