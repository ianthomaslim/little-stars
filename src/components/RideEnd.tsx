/** The end of a round of questions: the train leaves, the candles are blown out. A tap goes on at once. */
import { useRef } from 'react'
import { emojiUrl, type EmojiId } from '../data/emoji'
import type { Ride as Info, RideId } from '../data/rides'
import { useLater, useMount } from '../lib/hooks'
import { sfx } from '../lib/sfx'
import { useSay } from '../lib/talk'
import { Ride } from './Ride'

/** The shortest it takes, also when nothing is said. */
const SEE_MS = 3200
/** The tap that gave the last answer must not skip it. */
const AWAKE_MS = 700

const row = (at: number, apart: number, sound: (i: number) => void): [number, () => void][] =>
  Array.from({ length: 6 }, (_, i) => [at + i * apart, () => sound(i)])

/** What is heard, and when. */
const HEARD: Record<RideId, [number, () => void][]> = {
  train: [
    [350, sfx.toot],
    [1000, sfx.toot],
  ],
  eggs: row(300, 240, sfx.cheep),
  cake: [...row(200, 130, sfx.bell), [2000, sfx.puff]],
  caterpillar: [...row(200, 120, sfx.hop), [1250, sfx.star]],
  houses: row(250, 220, sfx.bell),
  flowers: row(250, 200, sfx.chime),
  rocket: [[2100, () => sfx.rocket(1.1)]],
  ducks: [
    [300, sfx.quack],
    [1300, sfx.quack],
  ],
}

/** What else there is to see: where, in hundredths of the screen, and how big, in hundredths of its shorter side. */
type Thing = [id: EmojiId, x: number, y: number, size: number]
const AROUND: Record<RideId, Thing[]> = {
  train: [
    ['sun', 84, 27, 17],
    ['cloud', 20, 30, 19],
    ['cloud', 58, 22, 13],
    ['tree', 12, 74, 25],
    ['tree', 88, 82, 32],
    ['cow', 42, 80, 17],
    ['sheep', 62, 90, 13],
  ],
  eggs: [
    ['sun', 14, 26, 16],
    ['sunflower', 10, 88, 20],
    ['sunflower', 90, 90, 24],
    ['corn', 70, 93, 13],
  ],
  cake: [
    ['balloon', 12, 32, 22],
    ['balloon', 88, 27, 26],
    ['balloon', 76, 40, 16],
    ['gift', 18, 86, 22],
    ['gift', 82, 89, 17],
    ['teddy', 50, 90, 20],
  ],
  caterpillar: [
    ['sun', 13, 26, 17],
    ['cloud', 86, 31, 19],
    ['snail', 64, 82, 14],
    ['mushroom', 16, 85, 19],
    ['blossom', 46, 91, 15],
    ['tulip', 84, 84, 23],
  ],
  houses: [
    ['glowstar', 16, 24, 11],
    ['star', 50, 31, 6],
    ['star', 90, 22, 8],
    ['pinetree', 9, 79, 25],
    ['pinetree', 91, 85, 31],
    ['cat', 48, 89, 14],
  ],
  flowers: [
    ['sun', 86, 24, 18],
    ['cloud', 18, 27, 19],
    ['snail', 24, 86, 15],
    ['mushroom', 78, 89, 16],
  ],
  rocket: [
    ['planet', 82, 28, 24],
    ['globe', 16, 86, 30],
    ['glowstar', 17, 31, 9],
    ['star', 62, 80, 6],
    ['star', 88, 66, 8],
    ['star', 38, 24, 5],
  ],
  ducks: [
    ['sun', 14, 25, 16],
    ['cloud', 70, 27, 20],
    ['sailboat', 82, 46, 16],
    ['frog', 20, 88, 18],
    ['fish', 68, 84, 13],
  ],
}

type Props = { ride: Info; marks: readonly (boolean | null)[]; onDone: () => void }

export function RideEnd({ ride, marks, onDone }: Props) {
  const { say } = useSay()
  const later = useLater()
  const state = useRef({ done: false, awake: false })

  const go = () => {
    if (state.current.done) return
    state.current.done = true
    onDone()
  }
  useMount(() => {
    later(() => (state.current.awake = true), AWAKE_MS)
    for (const [at, sound] of HEARD[ride.id]) later(() => !state.current.done && sound(), at)
    const seen = new Promise<void>((resolve) => later(resolve, SEE_MS))
    void Promise.all([say(ride.end, true), seen]).then(go)
  })

  return (
    <div className={`screen ride-end ride-end-${ride.id}`} onClick={() => state.current.awake && go()}>
      {AROUND[ride.id].map(([id, x, y, size], i) => (
        <img
          key={i}
          className="ride-thing"
          src={emojiUrl(id)}
          alt=""
          draggable={false}
          style={{ left: `${x}%`, top: `${y}%`, width: `${size}vmin` }}
        />
      ))}
      <div className="ride-stage">
        <Ride ride={ride.id} marks={marks} going />
        {ride.id === 'caterpillar' && (
          <img className="ride-butterfly" src={emojiUrl('butterfly')} alt="" draggable={false} />
        )}
      </div>
      {ride.id === 'flowers' &&
        (['butterfly', 'bee', 'ladybug'] as const).map((id) => (
          <img key={id} className={`ride-visitor is-${id}`} src={emojiUrl(id)} alt="" draggable={false} />
        ))}
      <p className="ride-says">{ride.end}</p>
    </div>
  )
}
