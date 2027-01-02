/** Two rows of things that belong together: she draws a line from one to the other. */
import { useRef, useState } from 'react'
import { emojiName } from '../../data/emoji'
import { yes } from '../../games/phrases'
import { SHEET_SAYS, type MatchTask } from '../../games/sheet'
import { useLater } from '../../lib/hooks'
import { sfx } from '../../lib/sfx'
import { useJob, type JobProps } from '../../lib/task'
import type { Pt } from '../../tracing/geometry'
import { isTap, joined } from '../../tracing/marks'
import { Desk, Paper } from './Desk'
import { ItemArt } from './ItemArt'
import { usePencil } from './usePencil'

const AGAIN_MS = 2200

export function MatchSheet({ task, ...round }: JobProps & { task: MatchTask }) {
  const [found, setFound] = useState<number[]>([])
  const s = useRef({ found: [] as number[], odd: 0, turn: 0 })
  const later = useLater()
  const { now, mood, say, wait, rest, enjoy, slip, bar } = useJob(task, round, (say) => {
    void say(task.show, true)
    later(teach, 900)
  })
  const sides = { left: task.left, right: task.right }
  const rects = (side: 'left' | 'right') => sides[side].map((_, i) => pencil.rectOf(`cell-${side}-${i}`))
  const way = (i: number): Pt[] => {
    const [a, b] = [pencil.rectOf(`dot-left-${i}`), pencil.rectOf(`dot-right-${task.pairs[i]}`)]
    return [
      { x: a.x + a.w / 2, y: a.y + a.h / 2 },
      { x: b.x + b.w / 2, y: b.y + b.h / 2 },
    ]
  }
  const pencil = usePencil({
    onStart: () => {
      if (now.current.busy) return false
      rest()
      s.current.turn++
      return true
    },
    onLine: (points, id) => read(points, id),
    onTurn: () => s.current.found.map(way),
  })

  function teach() {
    const next = task.left.findIndex((_, i) => !s.current.found.includes(i))
    if (next < 0 || !now.current.coaching || now.current.busy || pencil.drawing()) return
    const mine = ++s.current.turn
    void pencil.show([way(next)]).then((whole) => {
      if (whole) later(() => mine === s.current.turn && teach(), AGAIN_MS)
    })
  }
  const again = () => (now.current.coaching ? later(teach, 500) : wait())

  const read = (points: Pt[], id: number) => {
    const at = s.current
    const pair = isTap(points, 60) ? null : joined(points, rects('left'), rects('right'))
    if (!pair) {
      pencil.drop([id])
      if (++at.odd % 2 === 0) void say(SHEET_SAYS.join, true)
      again()
      return
    }
    const [from, to] = pair
    if (at.found.includes(from) || at.found.some((one) => task.pairs[one] === to)) {
      pencil.drop([id])
      sfx.tap()
      again()
      return
    }
    if (task.pairs[from] !== to) {
      pencil.drop([id])
      if (now.current.coaching) {
        sfx.boop()
        again()
      } else void slip(SHEET_SAYS.apart)
      return
    }
    pencil.keep([id], way(from))
    at.found = [...at.found, from]
    setFound(at.found)
    if (at.found.length === task.left.length) return enjoy(`${yes(Math.random)} ${task.done}`)
    sfx.chime(at.found.length)
    again()
  }

  const happy = mood === 'happy'
  return (
    <Desk bar={bar} text={task.say} mood={mood} planes={round.index + (happy ? 1 : 0)}>
      <Paper
        pencil={pencil}
        className="is-match"
        label={[...task.left, ...task.right]
          .map(({ pic, text, dots }) => (pic ? emojiName(pic) : (text ?? `${dots} dots`)))
          .join(', ')}
      >
        {(['left', 'right'] as const).map((side) => (
          <div key={side} className={`sheet-side is-${side}`}>
            {sides[side].map((item, i) => {
              const done = side === 'left' ? found.includes(i) : found.some((one) => task.pairs[one] === i)
              return (
                <div key={i} className={`sheet-half ${done ? 'is-found' : ''}`} data-at={`cell-${side}-${i}`}>
                  <ItemArt item={item} at={`${side}-${i}`} />
                  <i className="sheet-dot" data-at={`dot-${side}-${i}`} />
                </div>
              )
            })}
          </div>
        ))}
      </Paper>
    </Desk>
  )
}
