/** Prints in the sand: which block made this one? And what print does that one make? */
import { useState } from 'react'
import { yes } from '../../games/phrases'
import { PRINTS, type Press, type Print, type Stamp } from '../../games/castle'
import { useLater } from '../../lib/hooks'
import { sfx } from '../../lib/sfx'
import { useJob, type JobProps } from '../../lib/task'
import { useChoice } from '../juice/useChoice'
import { BrickArt } from './TowerArt'
import { Cards, Yard } from './Yard'

/** A print in the sand, seen from above. */
const PrintArt = ({ print, className = '' }: { print: Print | null; className?: string }) => (
  <svg viewBox="0 0 100 100" className={`castle-print ${className}`} aria-hidden="true">
    {print === 'square' && <rect x={21} y={21} width={58} height={58} rx={2} />}
    {print === 'rectangle' && <rect x={11} y={29} width={78} height={42} rx={2} />}
    {print === 'circle' && <circle cx={50} cy={50} r={31} />}
  </svg>
)
/** What is at the bottom of each, for the hint. */
const printOf = (why: string): Print => PRINTS.find((print) => why.endsWith(` ${print}.`)) ?? 'square'

export function PrintJob({ task, ...round }: JobProps & { task: Stamp | Press }) {
  const choice = useChoice()
  const later = useLater()
  const [hint, setHint] = useState(false)
  const [down, setDown] = useState(false)
  const { now, mood, coaching, settle, enjoy, slip, bar } = useJob({ ...task, asked: choice.wake }, round, (say) => {
    void say(task.show, true)
    choice.clear()
    setHint(true)
    later(choice.point, 1500)
  })
  const { right } = task
  const tap = (i: number) =>
    choice.answer(
      i,
      right,
      now.current,
      () => {
        settle()
        setDown(true)
        later(() => sfx.thump(0.6), 500)
        later(() => enjoy(`${yes(Math.random)} ${task.done}`, 2800), 1000)
      },
      () => void slip(task.why[i]),
    )
  const shared = {
    asleep: choice.asleep,
    right: choice.won ? right : null,
    wrong: choice.wrong,
    pointed: choice.pointed && coaching ? right : null,
    onPick: tap,
  }
  const own = printOf(task.done)
  const yard = {
    bar,
    text: task.text,
    look: 'is-print',
    parts: round.index + (mood === 'happy' ? 1 : 0),
    happy: mood === 'happy',
  }
  return (
    <Yard
      {...yard}
      tray={
        task.kind === 'stamp' ? (
          <Cards
            {...shared}
            cards={task.choices}
            labelOf={({ solid }) => solid}
            render={(brick, i) => (
              <>
                <BrickArt brick={brick} />
                {hint && <PrintArt print={printOf(task.why[i])} className="is-hint" />}
              </>
            )}
          />
        ) : (
          <Cards
            {...shared}
            look="is-sand"
            cards={task.choices}
            labelOf={(print) => print}
            render={(print) => <PrintArt print={print} />}
          />
        )
      }
    >
      <div className="castle-sandbox">
        {(task.kind === 'stamp' || down) && <PrintArt print={own} className={down ? 'is-new' : ''} />}
        {(task.kind === 'press' || down) && (
          <span className={`castle-stamp ${down ? 'is-down' : 'is-up'}`}>
            <BrickArt brick={task.brick} />
            {hint && !down && <PrintArt print={own} className="is-hint" />}
          </span>
        )}
      </div>
    </Yard>
  )
}
