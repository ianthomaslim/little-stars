/** What is above the school: the plan for the day, something that was lost, or how many rooms there are to go to. */
import { emojiName, emojiUrl } from '../../data/emoji'
import { lessonOf, ROOMS, type TourTask } from '../../games/tour'
import { ClockArt } from '../../toys/HouseArt'

type Props = { task: TourTask; done: number; coaching: boolean }

export function PlanStrip({ task, done, coaching }: Props) {
  const { plan, thing, stops } = task
  if (thing)
    return (
      <div className="tour-strip">
        <div className="tour-lost">
          <img src={emojiUrl(thing)} alt={emojiName(thing)} draggable={false} />
        </div>
      </div>
    )
  if (!plan)
    return stops.length > 1 ? (
      <div className="tour-strip">
        {stops.map((_, i) => (
          <b key={i} className={`tour-stop ${i < done ? 'is-done' : ''} ${i === done ? 'is-next' : ''}`}>
            {i + 1}
          </b>
        ))}
      </div>
    ) : null
  return (
    <div className={`tour-strip as-${plan.as}`}>
      {plan.now !== null && (
        <div className="tour-clock">
          <ClockArt hours={plan.now} minutes={0} />
        </div>
      )}
      {plan.rooms.map((id, i) => (
        <div
          key={i}
          className={`tour-card ${plan.as === 'words' && i < done ? 'is-done' : ''} ${coaching && plan.now !== null && plan.hours[i] === plan.now ? 'is-now' : ''}`}
        >
          {plan.as === 'times' && <b>{plan.hours[i]}:00</b>}
          {plan.as === 'words' ? (
            <>
              <b>{i + 1}</b>
              <span className="tour-word">{ROOMS[id].sign}</span>
            </>
          ) : (
            <>
              <img src={emojiUrl(ROOMS[id].icon)} alt="" draggable={false} />
              <span>{lessonOf(id)}</span>
            </>
          )}
        </div>
      ))}
    </div>
  )
}
