/** A postcard of her own: somebody asks, she chooses what she thinks, and puts the words in order. Then an answer comes. */
import { useRef, useState } from 'react'
import { emojiUrl } from '../../data/emoji'
import { nameOf, sentenceOf, type Answer } from '../../data/post'
import { orderWhy, piecesOf, TELLS, type WriteTask } from '../../games/post'
import { shuffle } from '../../lib/random'
import { sfx, unlockAudio } from '../../lib/sfx'
import { getState, playerName } from '../../lib/store'
import { useJob, type JobProps, type Say } from '../../lib/task'
import { useNap } from '../../lib/talk'
import { Hand } from '../Hand'
import { TopBar } from '../TopBar'
import { noises } from './noises'
import { Neighbour } from './People'

const NAP_MS = 1400
/** What was not in its place goes back after so long. */
const BACK_MS = 1300

export type Card = { task: WriteTask; answer: Answer }
type Props = JobProps & { task: WriteTask; onWritten: (card: Card) => void }

/** The words, in any order but the right one. */
function mixed(pieces: readonly string[]): string[] {
  for (let i = 0; i < 20; i++) {
    const out = shuffle(Math.random, pieces)
    if (out.some((word, at) => word !== pieces[at]) && out[0] !== pieces[0]) return out
  }
  return [...pieces].reverse()
}

/** The card itself: a picture, what is written on it, and who it is from. */
export function Postcard({
  pic,
  children,
  signed,
}: {
  pic: Answer['pic'] | null
  children?: React.ReactNode
  signed?: boolean
}) {
  return (
    <div className="post-postcard">
      <span className="post-picture">{pic && <img src={emojiUrl(pic)} alt="" draggable={false} />}</span>
      <span className="post-written">{children}</span>
      <span className="post-love">{signed ? `Love, ${playerName(getState())}` : ''}</span>
    </div>
  )
}

export function WriteJob({ task, onWritten, ...round }: Props) {
  const { question, answers, to } = task
  const [answer, setAnswer] = useState<Answer | null>(null)
  const [tiles, setTiles] = useState<readonly string[]>([])
  /** Which of the tiles are on the card, in order. */
  const [laid, setLaid] = useState<readonly number[]>([])
  const [solved, setSolved] = useState(false)
  const [replied, setReplied] = useState(false)
  const [no, setNo] = useState(0)
  const nap = useNap()
  const s = useRef({ over: false, laid, tiles })
  const wanted = answer ? piecesOf(question, answer) : []

  const job = useJob({ key: task.key, say: task.say, guide: task.guide, asked: () => nap.wake() }, round, (say) =>
    together(say),
  )
  function together(say: Say) {
    nap.wake()
    const now = s.current
    if (now.tiles.length > 0) putBack(now.laid.length)
    void say(now.tiles.length > 0 ? TELLS.capital : TELLS.choose, true)
  }
  /** The tile that comes next, and it need not be the same one when a word is there twice. */
  const next =
    job.coaching && !solved && answer
      ? tiles.findIndex((word, i) => !laid.includes(i) && word === wanted[laid.length])
      : -1

  const lay = (to: readonly number[]) => {
    s.current.laid = to
    setLaid(to)
  }
  /** What is right so far stays, and the rest goes back to the others. */
  function putBack(count: number) {
    const now = s.current
    const right = now.laid.findIndex((tile, i) => now.tiles[tile] !== wanted[i])
    lay(now.laid.slice(0, right < 0 ? count : right))
  }

  const choose = (one: Answer) => {
    unlockAudio()
    if (nap.dozing() || answer) return void sfx.tap()
    sfx.pop()
    const first = job.now.current.firstTime
    setAnswer(one)
    s.current.tiles = mixed(piecesOf(question, one))
    setTiles(s.current.tiles)
    const sentence = sentenceOf(question, one)
    job.goOn(`${TELLS.write} ${sentence}`, !first)
    if (!first) job.wait()
    nap.sleep(500)
    void job.say(`${TELLS.write} ${sentence}`)
  }

  const take = (tile: number) => {
    unlockAudio()
    const now = s.current
    if (now.over || nap.dozing() || now.laid.includes(tile) || (next >= 0 && tile !== next)) return void sfx.tap()
    noises.write()
    const all = [...now.laid, tile]
    lay(all)
    if (!job.now.current.coaching) job.wait()
    if (all.length < now.tiles.length) return
    const written = all.map((i) => now.tiles[i])
    if (written.every((word, i) => word === wanted[i])) return void finish()
    setNo(no + 1)
    nap.sleep(Math.max(NAP_MS, BACK_MS))
    void job.slip(orderWhy(written, wanted))
    job.later(() => now.over || putBack(all.length), BACK_MS)
  }
  const giveBack = (at: number) => {
    unlockAudio()
    const now = s.current
    if (now.over || nap.dozing() || job.now.current.coaching) return void sfx.tap()
    sfx.pop()
    lay(now.laid.filter((_, i) => i !== at))
    job.wait()
  }

  const finish = async () => {
    const now = s.current
    now.over = true
    job.settle()
    setSolved(true)
    onWritten({ task, answer: answer! })
    sfx.chime(4)
    // Her own sentence first, and then off with it.
    await job.say(sentenceOf(question, answer!), true)
    if (!job.alive()) return
    noises.paper()
    setReplied(true)
    job.later(() => noises.voice(to), 700)
    job.enjoy(question.reply, 3200)
  }

  return (
    <div className="screen post">
      <TopBar {...job.bar} prompt={answer && !solved ? 'Put the words in order' : task.text} />
      <main
        className={`post-room is-write ${nap.asleep ? 'asleep' : ''} ${answer ? 'writes' : 'chooses'} ${solved ? 'solved' : ''} ${replied ? 'replied' : ''}`}
      >
        <section className="post-asks">
          <button
            className="post-friend"
            aria-label={`${nameOf(to)} asks: ${question.ask}`}
            onClick={() => {
              unlockAudio()
              if (!s.current.over) noises.voice(to)
            }}
          >
            <Neighbour who={to} className={replied ? 'glad' : ''} />
          </button>
          <span key={replied ? 'reply' : 'ask'} className="post-bubble">
            {replied ? question.reply : question.ask}
          </span>
        </section>
        {!answer ? (
          <section className="post-pictures">
            {answers.map((one, i) => (
              <button key={one.word} className="post-pick" onClick={() => choose(one)} aria-label={one.word}>
                <img src={emojiUrl(one.pic)} alt="" draggable={false} />
                <b>{one.word}</b>
                {job.coaching && i === 0 && <Hand className="post-hand" />}
              </button>
            ))}
          </section>
        ) : (
          <section className="post-writes">
            <div className={`post-card-holder ${replied ? 'sent' : ''}`}>
              <Postcard pic={answer.pic} signed={solved}>
                {solved ? (
                  <span className="post-whole">{sentenceOf(question, answer)}</span>
                ) : (
                  <span key={no} className={`post-slots ${no > 0 && laid.length === tiles.length ? 'shakes' : ''}`}>
                    {tiles.map((_, i) => {
                      const word = laid[i] === undefined ? null : tiles[laid[i]]
                      return word === null ? (
                        <span key={i} className={`post-slot ${i === laid.length ? 'next' : ''}`} />
                      ) : (
                        <button
                          key={i}
                          className={`post-slot has ${word === '.' ? 'stop' : ''}`}
                          onClick={() => giveBack(i)}
                          aria-label={word === '.' ? 'Full stop' : word}
                        >
                          {word}
                        </button>
                      )
                    })}
                  </span>
                )}
              </Postcard>
            </div>
            <div className="post-tiles">
              {tiles.map((word, i) => (
                <button
                  key={i}
                  className={`post-tile ${laid.includes(i) ? 'used' : ''} ${word === '.' ? 'stop' : ''}`}
                  onClick={() => take(i)}
                  aria-label={word === '.' ? 'Full stop' : word}
                >
                  {word}
                  {next === i && <Hand className="post-hand" />}
                </button>
              ))}
            </div>
          </section>
        )}
      </main>
    </div>
  )
}
