/**
 * The end of the round: this time there is post for her. A letter from everybody who got something, with all of them
 * and their presents on it. When she has written postcards herself, they hang on a line, and she can hear them again.
 */
import { useRef, useState } from 'react'
import { nameOf, sentenceOf, type Gift, type Who } from '../../data/post'
import { TELLS, type PostTask } from '../../games/post'
import { useAlive, useLater, useMount } from '../../lib/hooks'
import { sfx, unlockAudio } from '../../lib/sfx'
import { getState, playerName } from '../../lib/store'
import { useSay } from '../../lib/talk'
import { Hand } from '../Hand'
import { Icon } from '../Icon'
import { TopBar } from '../TopBar'
import { noises } from './noises'
import { Clerk, Neighbour } from './People'
import { Postcard, type Card } from './WriteJob'

/** Nobody has touched anything for so long: it is over. */
const QUIET_MS = 9000
/** The button to go on comes a little later, so that she looks first. */
const GO_MS = 1800

type Props = {
  tasks: readonly PostTask[]
  cards: readonly Card[]
  marks: (boolean | null)[]
  onHome: () => void
  onDone: () => void
}

/** Who writes to her: everybody who had to do with the post today, each of them once. */
function friendsOf(tasks: readonly PostTask[]): { who: Who; gift: Gift | null }[] {
  const all = tasks.map((task) => {
    switch (task.form) {
      case 'street':
        return { who: task.houses[task.answer].who, gift: task.gift }
      case 'stamps':
        return { who: task.to, gift: task.gift }
      case 'mend':
        return { who: task.from, gift: null }
      case 'write':
        return { who: task.to, gift: null }
    }
  })
  return all.filter(({ who }, i) => all.findIndex((one) => one.who === who) === i)
}

export function Thanks({ tasks, cards, marks, onHome, onDone }: Props) {
  const friends = friendsOf(tasks)
  const hung = cards.length > 0
  const [open, setOpen] = useState(hung)
  const [go, setGo] = useState(false)
  const [hops, setHops] = useState<readonly number[]>(() => friends.map(() => 0))
  const [read, setRead] = useState(-1)
  const { say, talking, caption } = useSay()
  const later = useLater()
  const alive = useAlive()
  const now = useRef({ quiet: 0, over: false })

  const end = () => {
    if (now.current.over || !alive()) return
    now.current.over = true
    onDone()
  }
  const quiet = () => {
    const mine = ++now.current.quiet
    later(() => mine === now.current.quiet && end(), QUIET_MS)
  }
  const tell = (words: string) => {
    now.current.quiet++
    return say(words, true).then((current) => {
      if (current) quiet()
      return current
    })
  }

  useMount(() => {
    sfx.win()
    void tell(hung ? TELLS.cards : TELLS.post)
    if (hung) later(() => setGo(true), GO_MS)
  })

  const unfold = () => {
    unlockAudio()
    if (open) return
    setOpen(true)
    noises.paper()
    later(() => setGo(true), GO_MS)
    void tell(TELLS.love)
  }
  const tickle = (at: number) => {
    unlockAudio()
    const { who, gift } = friends[at]
    if (gift) noises.gift(gift)
    else noises.voice(who)
    setHops((old) => old.map((n, i) => (i === at ? n + 1 : n)))
    quiet()
  }
  const hear = (at: number) => {
    unlockAudio()
    const { task, answer } = cards[at]
    setRead(at)
    noises.paper()
    void tell(sentenceOf(task.question, answer)).then(() => alive() && setRead((old) => (old === at ? -1 : old)))
  }

  return (
    <div className="screen post">
      <TopBar
        marks={marks}
        onHome={onHome}
        talking={talking}
        caption={caption}
        prompt={hung ? 'Your postcards' : open ? 'A letter for you' : 'Post for you!'}
        onReplay={() => {
          unlockAudio()
          if (!now.current.over) void tell(hung ? TELLS.cards : open ? TELLS.love : TELLS.post)
        }}
      />
      <main className={`post-room is-thanks ${open ? 'open' : ''}`}>
        {hung ? (
          <section className="post-line-of-cards">
            {cards.map(({ task, answer }, i) => (
              <button
                key={task.key}
                className={`post-hung ${read === i ? 'read' : ''}`}
                onClick={() => hear(i)}
                aria-label={sentenceOf(task.question, answer)}
              >
                <span className="post-peg" aria-hidden="true" />
                <Postcard pic={answer.pic} signed>
                  {sentenceOf(task.question, answer)}
                </Postcard>
              </button>
            ))}
          </section>
        ) : open ? (
          <section className="post-thanks">
            <p className="post-dear">
              <b>Dear {playerName(getState())},</b>
              <span>thank you for all the post!</span>
            </p>
            <div className={`post-friends of-${friends.length}`}>
              {friends.map(({ who, gift }, i) => (
                <button key={who} onClick={() => tickle(i)} aria-label={nameOf(who)} className="post-friend">
                  <span key={hops[i]} className={hops[i] > 0 ? 'post-hops' : ''}>
                    <Neighbour who={who} gift={gift} className="glad" />
                  </span>
                  <b>{nameOf(who)}</b>
                </button>
              ))}
            </div>
          </section>
        ) : (
          <button className="post-envelope" onClick={unfold} aria-label="A letter for you. Open it!">
            <svg viewBox="0 0 200 130" aria-hidden="true" focusable="false">
              <rect x={3} y={3} width={194} height={124} rx={9} fill="#FFFDF4" stroke="#D9C9A3" strokeWidth={3} />
              <path d="M5 124L82 66M195 124L118 66" stroke="#D9C9A3" strokeWidth={3} strokeLinecap="round" />
              <path d="M5 6L100 82L195 6Z" fill="#FFF3D0" stroke="#D9C9A3" strokeWidth={3} strokeLinejoin="round" />
              <path
                d="M100 92C82 80 84 62 94 62C98 62 100 66 100 68C100 66 102 62 106 62C116 62 118 80 100 92Z"
                fill="#E5484D"
              />
            </svg>
            <Hand className="post-hand" />
          </button>
        )}
        <Clerk mood="cheer" />
        {go && (
          <button className="post-go" onClick={end} aria-label="Go on">
            <Icon name="next" />
          </button>
        )}
      </main>
    </div>
  )
}
