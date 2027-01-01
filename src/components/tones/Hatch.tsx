/** After the fifth song the egg opens. The little bird is there, and all of them sing together: every one that is tapped sings its tune. */
import { useRef, useState } from 'react'
import { heightAt, soundIn, TONES, type Tone } from '../../data/tones'
import { TONE_HATCHED } from '../../games/tones'
import { useAlive, useLater, useMount } from '../../lib/hooks'
import { hold, sfx, unlockAudio, whistle } from '../../lib/sfx'
import { useClips } from '../../lib/talk'
import type { JobProps } from '../../lib/task'
import { Confetti } from '../Confetti'
import { Icon } from '../Icon'
import { TopBar } from '../TopBar'
import { BirdArt } from './Bird'
import { NestArt } from './Nest'
import { FLY_MS, Sky, type Flight } from './Sky'

/** She can play with them for as long as she taps. */
const QUIET_MS = 9000
const GO_MS = 2600
/** "Two Tigers": the steps of the tune, each with how long it is. */
const SONG: [step: number, beats: number][] = [
  ...[0, 2, 4, 0, 0, 2, 4, 0].map((step): [number, number] => [step, 1]),
  [4, 1],
  [5, 1],
  [7, 2],
  [4, 1],
  [5, 1],
  [7, 2],
]
const BEAT = 0.24

type Props = { chick: Tone; marks: JobProps['marks']; onHome: () => void; onDone: () => void }

export function Hatch({ chick, marks, onHome, onDone }: Props) {
  const { tell, talking } = useClips()
  const later = useLater()
  const alive = useAlive()
  const [open, setOpen] = useState(false)
  const [go, setGo] = useState(false)
  const [flights, setFlights] = useState<Flight[]>([])
  const [away, setAway] = useState<Tone[]>([])
  const now = useRef({ over: false, quiet: 0, ids: 0 })

  const end = () => {
    if (now.current.over || !alive()) return
    now.current.over = true
    onDone()
  }
  const quiet = () => {
    const mine = ++now.current.quiet
    later(() => mine === now.current.quiet && end(), QUIET_MS)
  }

  useMount(() => {
    let stop = () => {}
    sfx.tock(1)
    later(() => sfx.tock(1), 300)
    later(() => {
      setOpen(true)
      sfx.win()
      void tell([500, TONE_HATCHED], TONE_HATCHED).then((through) => {
        if (!through || !alive()) return
        let at = 0
        stop = hold(
          SONG.map(([step, beats]) => {
            const note = { freq: 784 * 2 ** (step / 12), at, dur: beats * BEAT * 0.86, gain: 0.07 }
            at += beats * BEAT
            return note
          }),
        )
      })
    }, 700)
    later(() => setGo(true), GO_MS)
    quiet()
    return () => stop()
  })

  const call = (tone: Tone) => {
    unlockAudio()
    if (away.includes(tone)) return
    const id = ++now.current.ids
    setAway((was) => [...was, tone])
    setFlights((was) => [...was.slice(-3), { id, tone, lane: 0 }])
    whistle(
      Array.from({ length: 24 }, (_, i) => heightAt(tone, i / 23)),
      FLY_MS / 1000,
    )
    later(() => {
      setAway((was) => was.filter((one) => one !== tone))
      void tell([soundIn('ma', tone).clip])
    }, FLY_MS)
    later(() => setFlights((was) => was.filter((one) => one.id !== id)), FLY_MS + 1500)
    quiet()
  }

  return (
    <div className="screen tones">
      <TopBar
        marks={marks}
        onHome={onHome}
        talking={talking}
        prompt={TONE_HATCHED}
        onReplay={() => void tell([TONE_HATCHED], TONE_HATCHED)}
      />
      <main className="tone-room is-end">
        <Sky lanes={1} flights={flights} />
        <div className={`tone-big-nest ${open ? 'is-open' : ''}`}>
          <NestArt cracks={5} {...(open && { hatched: chick })} />
        </div>
        <div className="tone-wire has-4">
          {TONES.map((tone) => (
            <button
              key={tone}
              className={`tone-bird ${open ? 'is-glad' : ''} ${away.includes(tone) ? 'is-away' : ''}`}
              style={{ animationDelay: `${tone * 120}ms` }}
              aria-label={`Bird ${tone}`}
              onClick={() => call(tone)}
            >
              <svg viewBox="-2 -4 104 104" aria-hidden="true">
                <BirdArt tone={tone} open={open} />
              </svg>
            </button>
          ))}
        </div>
        {go && (
          <button className="tone-go" onClick={end} aria-label="Go on">
            <Icon name="next" />
          </button>
        )}
      </main>
      {open && <Confetti />}
    </div>
  )
}
