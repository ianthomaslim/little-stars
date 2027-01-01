/** The garden as it is kept on this device, and the steps in it that she can take back. */
import { useCallback, useRef, useState } from 'react'
import { cleanGarden, undone, type Garden, type Step } from './garden'
import { keepToy, loadToy } from './keep'

const MOST_STEPS = 60

export function useGarden() {
  const [garden, setGarden] = useState<Garden>(() => cleanGarden(loadToy('garden')))
  const [steps, setSteps] = useState<readonly Step[]>([])
  /** The garden as it is this moment, for what happens between two drawings. */
  const latest = useRef(garden)

  /** What has changed is kept at once. What can be taken back says how. */
  const change = useCallback((next: Garden, step?: Step) => {
    latest.current = next
    setGarden(next)
    keepToy('garden', next)
    if (step) setSteps((all) => [...all.slice(1 - MOST_STEPS), step])
  }, [])

  /** What has begun to grow is no longer a step that can be taken back. */
  const rooted = useCallback(
    (id: number) => setSteps((all) => all.filter((step) => step.did !== 'sow' || step.id !== id)),
    [],
  )

  /** Takes the last step back. One that cannot be taken back any more is passed over. */
  const takeBack = (): boolean => {
    for (let i = steps.length - 1; i >= 0; i--) {
      const next = undone(latest.current, steps[i])
      if (!next) continue
      change(next)
      setSteps(steps.slice(0, i))
      return true
    }
    setSteps([])
    return false
  }

  return { garden, latest, change, rooted, takeBack, canTakeBack: steps.length > 0 }
}
