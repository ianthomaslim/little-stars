/** One block on the other: the same tower as in the picture, or what she hears. */
import { useState } from 'react'
import { yes } from '../../games/phrases'
import type { Brick, Tower } from '../../games/castle'
import { sfx } from '../../lib/sfx'
import { useJob, type JobProps } from '../../lib/task'
import { BrickArt, TowerArt } from './TowerArt'
import { Cards, Yard } from './Yard'

const FALL_MS = 900

export function TowerJob({ task, ...round }: JobProps & { task: Tower }) {
  const { bricks, tray, byEar, why } = task
  const [placed, setPlaced] = useState(0)
  const [wrong, setWrong] = useState<Brick | null>(null)
  const { now, coaching, mood, later, wait, settle, enjoy, slip, bar } = useJob(task, round, (say) => {
    void say(task.show, true)
  })
  const nextOne = (i: number) => tray[i].solid === bricks[placed].solid && tray[i].color === bricks[placed].color
  const tap = (i: number) => {
    const s = now.current
    if (s.busy || wrong || placed >= bricks.length) return
    if (nextOne(i)) {
      const count = placed + 1
      setPlaced(count)
      later(() => sfx.plank(count), 240)
      if (count < bricks.length) {
        if (!s.coaching) wait()
        return
      }
      settle()
      later(() => enjoy(`${yes(Math.random)} ${task.done}`, 2400), 900)
      return
    }
    if (s.coaching) return void sfx.tap()
    setWrong(tray[i])
    later(() => setWrong(null), FALL_MS)
    void slip(byEar ? why[tray[i].solid] : placed === 0 ? why.start : why.next, () =>
      tray[i].solid === 'sphere' ? sfx.boing() : sfx.wrong(),
    )
  }
  const pointed = coaching && placed < bricks.length ? tray.findIndex((_, i) => nextOne(i)) : null
  return (
    <Yard
      bar={bar}
      text={task.text}
      look={byEar ? 'is-tower is-ear' : 'is-tower'}
      parts={round.index + (mood === 'happy' ? 1 : 0)}
      happy={mood === 'happy'}
      tray={
        <Cards
          look="is-four"
          cards={tray}
          labelOf={({ solid, color }) => (byEar ? solid : color)}
          render={(brick) => <BrickArt brick={brick} />}
          pointed={pointed}
          onPick={tap}
        />
      }
    >
      <div className="castle-site">
        {!byEar && (
          <div className="castle-picture">
            <TowerArt bricks={bricks} plan={bricks} />
          </div>
        )}
        <div className={`castle-place ${mood === 'happy' ? 'is-done' : ''}`}>
          <TowerArt bricks={bricks.slice(0, placed)} plan={bricks} wrong={wrong} />
        </div>
      </div>
    </Yard>
  )
}
