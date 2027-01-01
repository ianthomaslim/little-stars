/** One room of the Little House, or its garden: what stands in it, and whoever is there. */
import type { CSSProperties, ReactNode } from 'react'
import { Figure } from '../books/Figure'
import { boxOf, type Pose } from '../books/people'
import { emojiUrl } from '../data/emoji'
import { ClockArt, LampArt, PieceArt, Ropes, WindowArt, type PieceState } from './HouseArt'
import {
  ON_TABLE,
  PIECES,
  TALL,
  piecesIn,
  poseAt,
  whoIsIn,
  type Food,
  type House,
  type Living,
  type PieceId,
  type Room,
  type Wish,
} from './house'

/** What somebody is doing for a moment, on top of being where they are. */
export type Act = 'cheer' | 'wave' | 'eat' | 'wash' | 'slide' | 'dress' | 'hop' | 'snore'
export type Acts = Partial<Record<Living['who'], { is: Act; n: number; food?: Food }>>

const units = (n: number) => `calc(var(--u) * ${n.toFixed(2)})`

/** The picture that stands for a wish: the thing itself, or what is to be had from it. */
function WishArt({ wish }: { wish: Wish }) {
  if (wish === 'table') return <img src={emojiUrl('soup')} alt="" draggable={false} />
  if (wish === 'wardrobe') return <img src={emojiUrl('dress')} alt="" draggable={false} />
  if (wish === 'swing') return <Ropes />
  const { w, h } = PIECES[wish]
  return (
    <span className="house-small" style={{ aspectRatio: w / h, [w > h ? 'width' : 'height']: '100%' }}>
      <PieceArt id={wish} layer="back" />
      <PieceArt id={wish} layer="front" />
    </span>
  )
}

/** Near the right wall a wish is on the other side of the head. */
const byTheWall = ({ at, seat, x }: Living['spot']): boolean =>
  (at ? PIECES[at].x + PIECES[at].seats[seat].dx * 0.7 : x) > 66

const POSE_OF: Partial<Record<Act, Pose>> = { cheer: 'cheer', wave: 'wave', slide: 'sit', eat: 'hold', dress: 'cheer' }

type OneProps = {
  one: Living
  /** In the dark nobody stands about: whoever is not in bed dozes where they are. */
  dark: boolean
  act?: Acts[Living['who']]
  wish: Wish | null
  dancing: boolean
  style: CSSProperties
}

/** Somebody, wherever they are. */
export function Friend({ one, dark, act, wish, dancing, style }: OneProps) {
  const own = poseAt(one.spot)
  const lying = own === 'sleep'
  const pose: Pose = lying ? own : ((act && POSE_OF[act.is]) ?? (dark ? 'doze' : own))
  const [width, height] = boxOf(pose)
  const asleep = lying || (dark && !act)
  return (
    <span
      className={`house-friend ${dancing && !asleep ? 'dancing' : ''}`}
      data-who={one.who}
      style={{ ...style, width: units((width * TALL) / 150), height: units((height * TALL) / 150) }}
    >
      <span key={act?.n ?? 0} className={`house-body ${act ? `is-${act.is}` : ''}`}>
        <Figure who={one.who} pose={pose} wears={one.wears} />
        {act?.food && <img className="house-bite" src={emojiUrl(act.food)} alt="" draggable={false} />}
        {act && (act.is === 'dress' || act.is === 'wash' || act.is === 'cheer') && (
          <span className={`house-burst ${act.is}`}>
            {Array.from({ length: 6 }, (_, i) => (
              <i key={i} />
            ))}
          </span>
        )}
      </span>
      {asleep && (
        <span className="house-zzz">
          <i>z</i>
          <i>z</i>
        </span>
      )}
      {wish && (
        <span className={`house-wish ${byTheWall(one.spot) ? 'left' : ''}`} data-wish={wish}>
          <WishArt wish={wish} />
        </span>
      )}
    </span>
  )
}

type Props = {
  room: Room
  house: House
  /** Who is in her hand at the moment, and so not in the room. */
  held: Living['who'] | null
  /** Which piece of food is in her hand. */
  heldFood: number | null
  states: Partial<Record<PieceId, PieceState>>
  acts: Acts
  wish: { who: Living['who']; wish: Wish } | null
  /** The music plays. */
  dancing: boolean
  /** Goes up with each push. */
  pushed: number
  /** Her own newest painting, for the wall of the living room. */
  painting: string | null
  time: { hours: number; minutes: number }
}

export function HouseRoom(props: Props) {
  const { room, house, held, heldFood, states, acts, wish, dancing, pushed, painting, time } = props
  const { living, night, lamps, walls, food } = house
  const dark = night && !lamps[room]
  const there = living.filter((one) => one.spot.room === room && one.who !== held)

  const friend = (one: Living, style: CSSProperties) => (
    <Friend
      key={one.who}
      one={one}
      dark={dark}
      act={acts[one.who]}
      wish={wish?.who === one.who && !dark ? wish.wish : null}
      dancing={dancing}
      style={style}
    />
  )
  const inSeats = (id: PieceId, place: (dx: number, y: number) => CSSProperties): ReactNode =>
    PIECES[id].seats.map((seat, i) => {
      const one = whoIsIn(there, id, i)
      return one ? friend(one, place(seat.dx, seat.y)) : null
    })

  return (
    <section
      className={`house-room ${room} ${room === 'garden' ? '' : `wall-${walls[room]}`} ${dark ? 'dark' : ''}`}
      data-room={room}
    >
      {room === 'garden' ? <i className="house-lawn" /> : <i className="house-floor" />}
      {room === 'bedroom' && (
        <span className="house-window">
          <WindowArt night={night} />
        </span>
      )}
      {room === 'kitchen' && (
        <>
          <span className="house-clock">
            <ClockArt {...time} />
          </span>
          <span className="house-window">
            <WindowArt night={night} />
          </span>
        </>
      )}
      {room === 'lounge' && (
        <span className={`house-painting ${painting ? 'own' : ''}`} data-painting>
          <img src={painting ?? emojiUrl('rainbow')} alt="" draggable={false} />
        </span>
      )}
      {piecesIn(room).map((id) => {
        const { x, w, h, y } = PIECES[id]
        const state = { ...states[id], full: PIECES[id].seats.map((_, i) => !!whoIsIn(there, id, i)) }
        return (
          <span
            key={id}
            className={`house-piece is-${id} ${state.on ? 'on' : ''}`}
            data-piece={id}
            style={{ left: `${x}%`, bottom: units(y), width: units(w), height: units(h) }}
          >
            <PieceArt id={id} layer="back" state={state} />
            {id === 'swing' ? (
              <span key={pushed} className={`house-swing ${pushed ? 'pushed' : ''}`}>
                <Ropes />
                {inSeats(id, (_, up) => ({ left: '50%', bottom: units(up - 27) }))}
              </span>
            ) : (
              inSeats(id, (dx, up) => ({ left: `calc(50% + ${units(dx)})`, bottom: units(up - y) }))
            )}
            <PieceArt id={id} layer="front" state={state} />
            {id === 'table' &&
              food.map((one, i) =>
                i === heldFood ? null : (
                  <img
                    key={`${one}-${i}`}
                    className="house-food"
                    data-food={i}
                    src={emojiUrl(one)}
                    alt=""
                    draggable={false}
                    style={{ left: `calc(50% + ${units(ON_TABLE[i])})` }}
                  />
                ),
              )}
          </span>
        )
      })}
      {there
        .filter(({ spot }) => !spot.at)
        .sort((a, b) => (b.spot.y ?? 0) - (a.spot.y ?? 0))
        .map((one) => friend(one, { left: `${one.spot.x}%`, bottom: units(one.spot.y ?? 0) }))}
      <i className="house-dark" />
      <span className={`house-lamp ${lamps[room] && night ? 'on' : ''}`} data-lamp={room}>
        <LampArt on={lamps[room] && night} />
      </span>
    </section>
  )
}
