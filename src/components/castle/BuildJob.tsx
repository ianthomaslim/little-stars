/** Block after block onto the board: the same as in the picture, the other half, or what the map says. */
import { useState } from 'react'
import { yes } from '../../games/phrases'
import { at, blocksIn, highest, type Build, type Plan } from '../../games/castle'
import { sfx, unlockAudio } from '../../lib/sfx'
import { useJob, type JobProps } from '../../lib/task'
import { Blocks, MapArt } from './Blocks'
import { Yard } from './Yard'

const FALL_MS = 800

/** The square that is built on next when it is done together: what stands at the back first, so that it can be seen. */
function nextSquare(plan: Plan, built: Plan): { x: number; y: number } | null {
  for (let y = plan.length - 1; y >= 0; y--)
    for (let x = 0; x < plan[0].length; x++) if (at(built, x, y) < at(plan, x, y)) return { x, y }
  return null
}

export function BuildJob({ task, ...round }: JobProps & { task: Build }) {
  const { plan, how } = task
  const [built, setBuilt] = useState<Plan>(task.given)
  const [wrong, setWrong] = useState<{ x: number; y: number } | null>(null)
  const { now, coaching, mood, later, wait, settle, enjoy, slip, bar } = useJob(task, round, (say) => {
    void say(task.show, true)
  })
  const missing = (x: number, y: number) => at(built, x, y) < at(plan, x, y)
  const tap = (x: number, y: number) => {
    unlockAudio()
    const s = now.current
    if (s.busy || wrong) return
    // Behind something that stands already nothing can be tapped: a tap on what is in front counts for it as well.
    let back = y
    while (back < plan.length - 1 && !missing(x, back) && at(built, x, back) > 0) back++
    if (missing(x, back)) {
      const next = built.map((row, j) => row.map((h, i) => (i === x && j === back ? h + 1 : h)))
      setBuilt(next)
      later(() => sfx.plank(blocksIn(next) - blocksIn(task.given)), 240)
      if (blocksIn(next) < blocksIn(plan)) {
        if (!s.coaching) wait()
        return
      }
      settle()
      later(() => enjoy(`${yes(Math.random)} ${task.done}`, 2400), 900)
      return
    }
    if (s.coaching) return void sfx.tap()
    setWrong({ x, y })
    later(() => setWrong(null), FALL_MS)
    void slip(at(plan, x, y) > 0 ? task.high : task.empty)
  }
  /** Above the blocks: whatever is still missing in that line, from the front to the back. */
  const tapAir = (x: number) =>
    tap(
      x,
      Math.max(
        0,
        plan.findIndex((_, y) => missing(x, y)),
      ),
    )
  const high = Math.max(2, highest(plan))
  return (
    <Yard
      bar={bar}
      text={task.text}
      look={`is-build is-${how}`}
      parts={round.index + (mood === 'happy' ? 1 : 0)}
      happy={mood === 'happy'}
    >
      <div className="castle-site">
        {how !== 'mirror' && (
          <div className="castle-picture">
            {how === 'map' ? <MapArt plan={plan} /> : <Blocks plan={plan} high={high} />}
          </div>
        )}
        <div className={`castle-place ${mood === 'happy' ? 'is-done' : ''}`}>
          <Blocks
            plan={built}
            high={high}
            wrong={wrong}
            pointed={coaching ? nextSquare(plan, built) : null}
            mirror={how === 'mirror' ? plan[0].length / 2 : undefined}
            onTap={tap}
            onAir={tapAir}
          />
        </div>
      </div>
    </Yard>
  )
}
