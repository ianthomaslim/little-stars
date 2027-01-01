/** The end of the show: "Thank you, everybody!" All five come back, and a tap plays what each of them said. */
import { useRef, useState } from 'react'
import { TALK, type Said } from '../../data/tv'
import type { Card, TvTask } from '../../games/tv'
import { loadLines } from '../../lib/clips'
import { useAlive, useLater, useMount } from '../../lib/hooks'
import { sfx, unlockAudio } from '../../lib/sfx'
import { useClips } from '../../lib/talk'
import type { JobProps } from '../../lib/task'
import { Icon } from '../Icon'
import { TopBar } from '../TopBar'
import { actOf, noises } from './noises'
import { Performer } from './Performer'
import { CardArt, Television } from './Studio'

/** She can look at it for as long as she taps; when nothing more happens the show is over. */
const QUIET_MS = 9000
const GO_MS = 1500

type Scene = { task: TvTask; card: Card | null }
type Props = {
  scenes: Scene[]
  marks: JobProps['marks']
  onHome: () => void
  onDone: () => void
}

const words = ({ hanzi, pinyin, means }: Said) => `${hanzi} ${pinyin} · ${means}`

export function Credits({ scenes, marks, onHome, onDone }: Props) {
  const { tell, talking } = useClips()
  const later = useLater()
  const alive = useAlive()
  const [on, setOn] = useState<number | null>(null)
  const [go, setGo] = useState(false)
  const [caption, setCaption] = useState(words(TALK.thanks))
  const now = useRef({ over: false, quiet: 0 })
  const { kind } = scenes[0].task
  const saidIn = ({ task, card }: Scene): Said => (kind === 'me' && card?.said ? card.said : task.says)

  const end = () => {
    if (now.current.over || !alive()) return
    now.current.over = true
    onDone()
  }
  const quiet = () => {
    const mine = ++now.current.quiet
    later(() => mine === now.current.quiet && end(), QUIET_MS)
  }
  const thank = () => {
    setOn(null)
    setCaption(words(TALK.thanks))
    void tell([TALK.thanks.clip, 260, TALK.bye.clip], words(TALK.thanks))
    quiet()
  }

  useMount(() => {
    loadLines(scenes.map((scene) => [saidIn(scene).clip]))
    sfx.win()
    later(noises.applause, 500)
    later(thank, 700)
    later(() => setGo(true), GO_MS)
  })

  const replay = (at: number) => {
    unlockAudio()
    const said = saidIn(scenes[at])
    const act = actOf((scenes[at].card ?? scenes[at].task.cards[0])?.word.id ?? '')
    setOn(at)
    setCaption(words(said))
    if (act) noises.act(act)
    else sfx.pop()
    void tell([act ? 500 : 120, said.clip], words(said)).then(
      () => alive() && setOn((old) => (old === at ? null : old)),
    )
    quiet()
  }

  return (
    <div className="screen tv">
      <TopBar
        marks={marks}
        onHome={onHome}
        talking={talking}
        prompt={caption}
        onReplay={() => {
          unlockAudio()
          if (!now.current.over) thank()
        }}
      />
      <main className="tv-room is-credits">
        <Television kind={kind} onAir>
          <span className="tv-confetti" aria-hidden="true">
            {Array.from({ length: 14 }, (_, i) => (
              <i key={i} />
            ))}
          </span>
          <div className="tv-bows">
            {scenes.map((scene, i) => {
              const { task, card } = scene
              const own = kind !== 'me' && kind !== 'family'
              const said = saidIn(scene)
              return (
                <button
                  key={i}
                  className={`tv-bow ${on === i ? 'on' : ''}`}
                  onClick={() => replay(i)}
                  aria-label={said.means}
                >
                  <span className={`tv-star ${on === i ? 'does-hop' : ''}`}>
                    {own ? <Performer who={task.guest} glad={on === i} /> : card && <CardArt card={card} />}
                  </span>
                  {own && task.kind !== 'who' && task.kind !== 'riddle' && (
                    <span className="tv-had">
                      {task.candles ? <b>{task.candles}</b> : card && <CardArt card={card} />}
                    </span>
                  )}
                </button>
              )
            })}
            {(kind === 'me' || kind === 'family') && (
              <span className="tv-bow is-girl">
                <span className="tv-star">
                  <Performer who="girl" glad mike />
                </span>
              </span>
            )}
          </div>
        </Television>
        {go && (
          <button className="tv-go" onClick={end} aria-label="Go on">
            <Icon name="next" />
          </button>
        )}
      </main>
    </div>
  )
}
