/**
 * Fair Shares: friends at a picnic, and a pile of food to give out. She taps
 * a friend to give them one piece, taps a piece on a plate to take it back,
 * and taps the green button when everyone has what they should. Only then do
 * the friends look: the game never stops her when the plates are right.
 *
 * Plates that are not right are explained ("The bear has 4 and the cat has
 * 2") and can be put right. After two tries, or with "show me", they share
 * together: one for each friend in turn.
 */
import { useRef, useState } from 'react'
import { Hand } from '../components/Hand'
import { Icon } from '../components/Icon'
import { TopBar } from '../components/TopBar'
import { emojiName, emojiPlural, emojiUrl } from '../data/emoji'
import { NUMBER_WORDS } from '../data/letters'
import { PLATE_MOST, checkPlates, makePicnics, type Picnic } from '../games/share'
import { useLater, useMount } from '../lib/hooks'
import { buzz, sfx, unlockAudio } from '../lib/sfx'
import { speak } from '../lib/speech'
import { getState, itemWeight, markGuided, needsGuide, outcomeFor, recordItem, type RoundResult } from '../lib/store'
import { useIdle, useSay } from '../lib/talk'

type Props = {
  onFinish: (result: RoundResult) => void
  onHome: () => void
}

const GUIDE = 'share'
/** With nothing done: what to do again, then sharing together. */
const IDLE_MS = [13000, 15000]
/** This many picnics handed over wrong in a round, and it was guessing: no stars for that. */
const WILD = 6
/** The first time, if the opening words were cut short: how soon the hand comes anyway. */
const FIRST_SHOW_MS = 5000
/** A tap this soon after a piece lands on the same plate is the end of a double tap. */
const DOUBLE_TAP_MS = 450

const empty = (picnic: Picnic): number[] => picnic.friends.map(() => 0)
const sum = (plates: readonly number[]): number => plates.reduce((a, b) => a + b, 0)

export function ShareGame({ onFinish, onHome }: Props) {
  const [round] = useState<Picnic[]>(() => makePicnics(getState().games.share.level, Math.random, itemWeight))
  const [index, setIndex] = useState(0)
  /** How many pieces each friend has. */
  const [plates, setPlates] = useState<number[]>(() => empty(round[0]))
  const [marks, setMarks] = useState<(boolean | null)[]>(() => round.map(() => null))
  const [mood, setMood] = useState<'wait' | 'happy' | 'no'>('wait')
  /** The friends who have less than they should, after plates were handed over wrong. */
  const [short, setShort] = useState<number[]>([])
  /** Sharing together: a hand shows the friend to tap, and nothing else answers. */
  const [coaching, setCoaching] = useState(false)
  const { say, talking, caption } = useSay()
  const { watch, rest } = useIdle()
  const later = useLater()

  const given = useRef({ friend: -1, at: 0 })
  const now = useRef({
    index: 0,
    plates,
    marks: round.map(() => null) as (boolean | null)[],
    clean: true,
    firstTime: false,
    coaching: false,
    /** The friends are eating, or the next picnic is on its way. */
    busy: false,
    done: false,
    tries: 0,
    wrong: 0,
  })

  const keep = (next: number[]) => {
    now.current.plates = next
    setPlates(next)
  }
  const picnic = () => round[now.current.index]
  const left = () => picnic().pile - sum(now.current.plates)

  /** Sharing together goes round the friends in turn: the next is the first of those with the least. */
  const nextFriend = (of: Picnic, on: readonly number[]): number | null => {
    const least = Math.min(...on)
    return least >= of.each ? null : on.indexOf(least)
  }

  const wait = (stage = 0, ms = IDLE_MS[Math.min(stage, IDLE_MS.length - 1)]) => {
    watch(() => {
      const s = now.current
      if (s.done || s.busy || s.coaching) return
      if (stage >= 1) {
        coach()
        return
      }
      void say(picnic().say)
      wait(stage + 1)
    }, ms)
  }

  /** Shares with her: the plates are cleared, and a hand shows each friend in turn, then the button. */
  function coach() {
    const s = now.current
    if (s.done || s.busy) return
    rest()
    if (!s.firstTime) s.clean = false
    s.coaching = true
    setCoaching(true)
    setMood('wait')
    setShort([])
    keep(empty(picnic()))
    void say("Let's do it together. One for each friend in turn: tap the friend the hand shows.", true)
  }

  const start = (i: number) => {
    const s = now.current
    s.index = i
    s.clean = true
    s.tries = 0
    s.busy = false
    s.coaching = false
    setIndex(i)
    setCoaching(false)
    setMood('wait')
    setShort([])
    keep(empty(round[i]))
    void say(round[i].say).then((current) => {
      if (s.done || !s.firstTime || s.index !== i || s.coaching) return
      if (current) coach()
      // The opening words were cut short (the speaker was tapped): it is still shown, a little later.
      else wait(1, FIRST_SHOW_MS)
    })
    if (!s.firstTime) wait()
  }

  useMount(() => {
    now.current.firstTime = needsGuide(GUIDE)
    start(0)
  })

  const finish = () => {
    const s = now.current
    s.done = true
    const clean = s.marks.filter(Boolean).length
    const wild = s.wrong >= WILD
    onFinish({
      asked: round.length,
      firstTry: clean,
      stars: wild ? 0 : clean,
      outcome: outcomeFor(round.length, clean),
      earned: !wild && clean * 5 >= round.length * 3,
    })
  }

  /** Everyone has the same: the friends cheer, and the sum is said. */
  const enjoy = () => {
    const s = now.current
    s.busy = true
    rest()
    s.coaching = false
    setCoaching(false)
    setMood('happy')
    setShort([])
    s.marks = s.marks.map((m, i) => (i === s.index ? s.clean || s.firstTime : m))
    setMarks(s.marks)
    if (s.firstTime) {
      markGuided(GUIDE)
      s.firstTime = false
    } else {
      recordItem(round[s.index].key, !s.clean)
    }
    sfx.correct()
    buzz()
    const pause = new Promise<void>((resolve) => later(resolve, 2600))
    void Promise.all([say(picnic().done, true), pause]).then(() => {
      if (s.done) return
      later(() => {
        if (s.index + 1 < round.length) start(s.index + 1)
        else finish()
      }, 500)
    })
  }

  const give = (friend: number) => {
    const s = now.current
    if (s.done || s.busy) return
    unlockAudio()
    if (s.coaching && nextFriend(picnic(), s.plates) !== friend) return
    if (left() <= 0) {
      void say(`There are no more ${emojiPlural(picnic().food)}. Tap one on a plate to take it back.`, true)
      return
    }
    if (s.plates[friend] >= PLATE_MOST) {
      void say('That plate is full.', true)
      return
    }
    keep(s.plates.map((n, i) => (i === friend ? n + 1 : n)))
    given.current = { friend, at: Date.now() }
    setShort([])
    sfx.pop()
    const name = emojiName(picnic().friends[friend])
    if (s.coaching) {
      if (nextFriend(picnic(), s.plates) === null) {
        void say(`Everyone has ${picnic().each}. Now tap the green button.`, true)
      } else {
        void speak(`One for the ${name}.`)
      }
      return
    }
    void speak(NUMBER_WORDS[s.plates[friend]] ?? String(s.plates[friend]))
    wait()
  }

  const takeBack = (friend: number) => {
    const s = now.current
    if (s.done || s.busy || s.coaching || s.plates[friend] <= 0) return
    // The second tap of a double tap lands on the piece just given: it is not a change of mind.
    if (given.current.friend === friend && Date.now() - given.current.at < DOUBLE_TAP_MS) return
    unlockAudio()
    keep(s.plates.map((n, i) => (i === friend ? n - 1 : n)))
    setShort([])
    sfx.tap()
    void speak(s.plates[friend] === 0 ? 'None' : (NUMBER_WORDS[s.plates[friend]] ?? String(s.plates[friend])))
    wait()
  }

  const hand = () => {
    const s = now.current
    if (s.done || s.busy) return
    unlockAudio()
    if (s.coaching && nextFriend(picnic(), s.plates) !== null) return
    if (sum(s.plates) === 0) {
      void say(`The plates are empty. ${picnic().say}`, true)
      wait()
      return
    }
    const result = checkPlates(picnic(), s.plates, left())
    if (result.ok) {
      enjoy()
      return
    }
    if (!s.firstTime) s.clean = false
    s.tries++
    s.wrong++
    setMood('no')
    setShort(result.short)
    sfx.wrong()
    later(() => {
      if (!now.current.busy) setMood('wait')
    }, 1600)
    const stuck = s.tries >= 2
    void say(result.say, true).then((current) => {
      if (current && stuck && !now.current.busy) coach()
    })
    if (!stuck) wait()
  }

  const replay = () => {
    if (now.current.done || now.current.busy) return
    unlockAudio()
    void say(picnic().say)
  }

  const showMe = () => {
    unlockAudio()
    coach()
  }

  const current = round[index]
  const inPile = current.pile - sum(plates)
  const pointed = coaching ? nextFriend(current, plates) : null
  const pointGive = coaching && pointed === null

  return (
    <div className="screen share">
      <TopBar
        onHome={onHome}
        prompt={current.text}
        caption={caption}
        onReplay={replay}
        talking={talking}
        onShowMe={showMe}
        marks={marks}
        current={index}
      />
      <main className="share-body">
        <section className="share-friends" style={{ ['--n' as string]: current.friends.length }}>
          {current.friends.map((friend, i) => (
            <div
              key={`${index}-${i}`}
              className={`share-friend ${mood === 'happy' ? 'happy' : ''} ${short.includes(i) ? 'short' : ''}`}
            >
              <button
                className="share-face"
                onClick={() => give(i)}
                aria-label={`Give one to the ${emojiName(friend)}`}
              >
                <img src={emojiUrl(friend)} alt="" draggable={false} />
                {pointed === i && <Hand className="feed-hand" />}
              </button>
              <div className="share-plate" role="group" aria-label={`The ${emojiName(friend)} has ${plates[i]}`}>
                {Array.from({ length: PLATE_MOST }, (_, k) =>
                  k < plates[i] ? (
                    <button key={k} className="share-item" onClick={() => takeBack(i)} aria-label="Take one back">
                      <img src={emojiUrl(current.food)} alt="" draggable={false} />
                    </button>
                  ) : (
                    <button key={k} className="share-gap" onClick={() => give(i)} tabIndex={-1} aria-hidden="true" />
                  ),
                )}
              </div>
            </div>
          ))}
        </section>
        <section className="share-table">
          <div className="share-pile" role="img" aria-label={`${inPile} left to give`}>
            {Array.from({ length: current.pile }, (_, k) => (
              <img
                key={k}
                className={k < inPile ? '' : 'given'}
                src={emojiUrl(current.food)}
                alt=""
                draggable={false}
              />
            ))}
          </div>
          <button className={`feed-give ${pointGive ? 'pointed' : ''}`} onClick={hand} aria-label="Everyone is ready">
            <Icon name="check" />
            {pointGive && <Hand className="feed-hand" />}
          </button>
        </section>
      </main>
    </div>
  )
}
