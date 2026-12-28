/**
 * Fair Shares: friends at a picnic, and a pile of food to give out. She taps
 * a friend to give them one piece, taps a piece on a plate to take it back,
 * and taps the green button when everyone has what they should. Only then do
 * the friends look: the game never stops her when the plates are right.
 *
 * On later levels she says how many friends can come before the food is given
 * out, and builds 3 × 4 out of boxes: 3 groups of 4.
 *
 * What is not right is explained ("The bear has 4 and the cat has 2") and can
 * be put right. After two tries, or with "show me", they do it together.
 */
import { useRef, useState } from 'react'
import { Hand } from '../components/Hand'
import { Icon } from '../components/Icon'
import { TopBar } from '../components/TopBar'
import { emojiName, emojiPlural, emojiUrl, type EmojiId } from '../data/emoji'
import { NUMBER_WORDS } from '../data/letters'
import { PLACES, PLATE_MOST, checkGroups, checkGuests, checkPlates, makePicnics, type Picnic } from '../games/share'
import { useAlive, useLater, useMount } from '../lib/hooks'
import { buzz, sfx, unlockAudio } from '../lib/sfx'
import { speak } from '../lib/speech'
import { getState, itemWeight, markGuided, needsGuide, outcomeFor, recordItem, type RoundResult } from '../lib/store'
import { useIdle, useNap, useSay } from '../lib/talk'

type Props = {
  onFinish: (result: RoundResult) => void
  onHome: () => void
}

/** Each kind of picnic is done together the first time. Equal groups are given out in the same way as fair shares. */
const GUIDES: Record<Picnic['kind'], string> = {
  share: 'share',
  groups: 'share',
  friends: 'share-friends',
  times: 'share-times',
}
/** With nothing done: what to do again, then doing it together. */
const IDLE_MS = [13000, 15000]
/** This many picnics handed over wrong in a round, and it was guessing: no stars for that. */
const WILD = 6
/** The first time, if the opening words were cut short: how soon the hand comes anyway. */
const FIRST_SHOW_MS = 5000
/** A tap this soon after a piece lands on the same plate is the end of a double tap. */
const DOUBLE_TAP_MS = 450
/** How soon one friend is served after another. */
const SERVE_MS = 520

const sum = (plates: readonly number[]): number => plates.reduce((a, b) => a + b, 0)
const count = (n: number): string => NUMBER_WORDS[n] ?? String(n)

type Say = ReturnType<typeof useSay>['say']

/** What every picnic needs to know about the round it is in. */
type TableProps = {
  picnic: Picnic
  index: number
  marks: (boolean | null)[]
  onHome: () => void
  /** Handed over wrong. */
  onWrong: () => void
  /** It is right: `alone` when she needed no help. */
  onRight: (alone: boolean) => void
  /** The cheering is over: the next picnic, or the end. */
  onNext: () => void
}

export function ShareGame({ onFinish, onHome }: Props) {
  const [round] = useState<Picnic[]>(() => makePicnics(getState().games.share.level, Math.random, itemWeight))
  const [index, setIndex] = useState(0)
  const [marks, setMarks] = useState<(boolean | null)[]>(() => round.map(() => null))
  const now = useRef({ marks, wrong: 0 })

  const finish = () => {
    const clean = now.current.marks.filter(Boolean).length
    const wild = now.current.wrong >= WILD
    onFinish({
      asked: round.length,
      firstTry: clean,
      stars: wild ? 0 : clean,
      outcome: outcomeFor(round.length, clean),
      earned: !wild && clean * 5 >= round.length * 3,
    })
  }

  const table: TableProps = {
    picnic: round[index],
    index,
    marks,
    onHome,
    onWrong: () => now.current.wrong++,
    onRight: (alone) => {
      now.current.marks = now.current.marks.map((m, i) => (i === index ? alone : m))
      setMarks(now.current.marks)
    },
    onNext: () => (index + 1 < round.length ? setIndex(index + 1) : finish()),
  }
  switch (round[index].kind) {
    case 'friends':
      return <GuestTable key={index} {...table} />
    case 'times':
      return <GroupTable key={index} {...table} />
    default:
      return <PlateTable key={index} {...table} />
  }
}

/**
 * What the three kinds of picnic share: asking, waiting, doing it together,
 * and what follows when it is right or wrong. `coach` sets the table up to be
 * done together.
 */
function useTable({ picnic, onWrong, onRight, onNext }: TableProps, coach: (say: Say) => void) {
  const guide = GUIDES[picnic.kind]
  const [mood, setMood] = useState<'wait' | 'happy' | 'no'>('wait')
  /** Doing it together: a hand shows what to tap, and nothing else answers. */
  const [coaching, setCoaching] = useState(false)
  const talk = useSay()
  const { say } = talk
  const { watch, rest } = useIdle()
  const later = useLater()
  const alive = useAlive()
  const now = useRef({ clean: true, firstTime: false, coaching: false, busy: false, tries: 0, ask: picnic.say })

  const wait = (stage = 0, ms = IDLE_MS[Math.min(stage, IDLE_MS.length - 1)]) => {
    watch(() => {
      const s = now.current
      if (s.busy || s.coaching) return
      if (stage >= 1) {
        together()
        return
      }
      void say(s.ask)
      wait(stage + 1)
    }, ms)
  }

  function together() {
    const s = now.current
    if (s.busy) return
    rest()
    if (!s.firstTime) s.clean = false
    s.coaching = true
    setCoaching(true)
    setMood('wait')
    coach(say)
  }

  useMount(() => {
    const s = now.current
    s.firstTime = needsGuide(guide)
    void say(picnic.say).then((current) => {
      if (!alive() || !s.firstTime || s.coaching) return
      if (current) together()
      // The opening words were cut short (the speaker was tapped): it is still shown, a little later.
      else wait(1, FIRST_SHOW_MS)
    })
    if (!s.firstTime) wait()
  })

  /** It is right: the friends cheer, and the sum is said. */
  const enjoy = (words = picnic.done) => {
    const s = now.current
    s.busy = true
    rest()
    s.coaching = false
    setCoaching(false)
    setMood('happy')
    onRight(s.clean || s.firstTime)
    if (s.firstTime) markGuided(guide)
    else recordItem(picnic.key, !s.clean)
    sfx.correct()
    buzz()
    const pause = new Promise<void>((resolve) => later(resolve, 2600))
    void Promise.all([say(words, true), pause]).then(() => later(onNext, 500))
  }

  /** It is wrong: she hears why, and after the second time they do it together. */
  const slip = (why: string) => {
    const s = now.current
    if (!s.firstTime) s.clean = false
    s.tries++
    onWrong()
    setMood('no')
    sfx.wrong()
    later(() => {
      if (!now.current.busy) setMood('wait')
    }, 1600)
    const stuck = s.tries >= 2
    if (!stuck) wait()
    return say(why, true).then((current) => {
      if (current && stuck && !now.current.busy) together()
      return current
    })
  }

  /** The second half of the same picnic: another question, with its own two tries. */
  const goOn = (ask: string) => {
    rest()
    now.current.tries = 0
    now.current.ask = ask
  }

  const bar = {
    caption: talk.caption,
    talking: talk.talking,
    onReplay: () => {
      if (now.current.busy) return
      unlockAudio()
      void say(now.current.ask)
    },
    onShowMe: () => {
      unlockAudio()
      together()
    },
  }
  return { now, mood, coaching, say, wait, rest, later, alive, enjoy, slip, goOn, bar }
}

/** The green button, with a hand on it when it is time to tap it. */
function ReadyButton({ pointed, onClick, label }: { pointed: boolean; onClick: () => void; label: string }) {
  return (
    <button className={`feed-give ${pointed ? 'pointed' : ''}`} onClick={onClick} aria-label={label}>
      <Icon name="check" />
      {pointed && <Hand className="feed-hand" />}
    </button>
  )
}

/** The number sentence she has just made, on the levels that have the sign ×. */
const Sentence = ({ text }: { text: string }) => <p className="share-sentence">{text}</p>

/** Sharing the pile out, or giving each friend a set number: one piece at a tap. */
function PlateTable(props: TableProps) {
  const { picnic, index, marks, onHome } = props
  /** How many pieces each friend has. */
  const [plates, setPlates] = useState<number[]>(() => picnic.friends.map(() => 0))
  /** The friends who have less than they should, after plates were handed over wrong. */
  const [short, setShort] = useState<number[]>([])
  const given = useRef({ friend: -1, at: 0 })
  const on = useRef(plates)

  const keep = (next: number[]) => {
    on.current = next
    setPlates(next)
    setShort([])
  }
  const left = () => picnic.pile - sum(on.current)

  /** Sharing together goes round the friends in turn: the next is the first of those with the least. */
  const nextFriend = (): number | null => {
    const least = Math.min(...on.current)
    return least >= picnic.each ? null : on.current.indexOf(least)
  }

  const { now, mood, coaching, say, wait, enjoy, slip, bar } = useTable(props, (say) => {
    keep(picnic.friends.map(() => 0))
    void say("Let's do it together. One for each friend in turn: tap the friend the hand shows.", true)
  })

  const give = (friend: number) => {
    const s = now.current
    if (s.busy) return
    unlockAudio()
    if (s.coaching && nextFriend() !== friend) return
    if (left() <= 0) {
      void say(`There are no more ${emojiPlural(picnic.food)}. Tap one on a plate to take it back.`, true)
      return
    }
    if (on.current[friend] >= PLATE_MOST) {
      void say('That plate is full.', true)
      return
    }
    keep(on.current.map((n, i) => (i === friend ? n + 1 : n)))
    given.current = { friend, at: Date.now() }
    sfx.pop()
    if (s.coaching) {
      if (nextFriend() === null) void say(`Everyone has ${picnic.each}. Now tap the green button.`, true)
      else void speak(`One for the ${emojiName(picnic.friends[friend])}.`)
      return
    }
    void speak(count(on.current[friend]))
    wait()
  }

  const takeBack = (friend: number) => {
    const s = now.current
    if (s.busy || s.coaching || on.current[friend] <= 0) return
    // The second tap of a double tap lands on the piece just given: it is not a change of mind.
    if (given.current.friend === friend && Date.now() - given.current.at < DOUBLE_TAP_MS) return
    unlockAudio()
    keep(on.current.map((n, i) => (i === friend ? n - 1 : n)))
    sfx.tap()
    void speak(on.current[friend] === 0 ? 'None' : count(on.current[friend]))
    wait()
  }

  const hand = () => {
    const s = now.current
    if (s.busy) return
    unlockAudio()
    if (s.coaching && nextFriend() !== null) return
    if (sum(on.current) === 0) {
      void say(`The plates are empty. ${picnic.say}`, true)
      wait()
      return
    }
    const result = checkPlates(picnic, on.current, left())
    if (result.ok) {
      setShort([])
      enjoy()
      return
    }
    setShort(result.short)
    void slip(result.say)
  }

  const inPile = picnic.pile - sum(plates)
  const least = Math.min(...plates)
  const pointed = coaching && least < picnic.each ? plates.indexOf(least) : null

  return (
    <div className="screen share">
      <TopBar onHome={onHome} prompt={picnic.text} marks={marks} current={index} {...bar} />
      <main className="share-body">
        <section
          className={`share-friends of-${picnic.friends.length}`}
          style={{ ['--n' as string]: picnic.friends.length }}
        >
          {picnic.friends.map((friend, i) => (
            <div
              key={i}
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
                      <img src={emojiUrl(picnic.food)} alt="" draggable={false} />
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
          {mood === 'happy' && picnic.sentence ? (
            <Sentence text={picnic.sentence} />
          ) : (
            <div className="share-pile" role="img" aria-label={`${inPile} left to give`}>
              {Array.from({ length: picnic.pile }, (_, k) => (
                <img
                  key={k}
                  className={k < inPile ? '' : 'given'}
                  src={emojiUrl(picnic.food)}
                  alt=""
                  draggable={false}
                />
              ))}
            </div>
          )}
          <ReadyButton pointed={coaching && pointed === null} onClick={hand} label="Everyone is ready" />
        </section>
      </main>
    </div>
  )
}

/**
 * 12 apples, 3 for each friend: how many can come? She asks friends to sit
 * down, and only when she says it is ready is the food given out. Then the
 * pile runs out, or there is some left, or it is just right.
 */
function GuestTable(props: TableProps) {
  const { picnic, index, marks, onHome } = props
  /** Who has sat down, by place. */
  const [here, setHere] = useState<boolean[]>(() => picnic.friends.map(() => false))
  /** How many friends have their food: those who sit first are served first. */
  const [served, setServed] = useState(0)
  const [serving, setServing] = useState(false)
  /** The pile laid out in threes, to see how many friends it is enough for. */
  const [inGroups, setInGroups] = useState(false)
  const at = useRef({ here, serving: false, sat: -1, when: 0 })

  const seat = (next: boolean[]) => {
    at.current.here = next
    setHere(next)
    setServed(0)
  }
  const guests = () => at.current.here.filter(Boolean).length

  const { now, mood, coaching, say, wait, rest, later, enjoy, slip, bar } = useTable(props, (say) => {
    at.current.serving = false
    setServing(false)
    setInGroups(true)
    seat(picnic.friends.map(() => false))
    void say(`Let's do it together. Here are groups of ${picnic.each}: one friend for each group.`, true)
  })

  const tap = (place: number) => {
    const s = now.current
    if (s.busy || at.current.serving) return
    unlockAudio()
    const sitting = at.current.here[place]
    if (s.coaching && (sitting || guests() >= picnic.many)) return
    if (sitting && at.current.sat === place && Date.now() - at.current.when < DOUBLE_TAP_MS) return
    seat(at.current.here.map((h, i) => (i === place ? !h : h)))
    at.current.sat = place
    at.current.when = Date.now()
    if (sitting) sfx.tap()
    else sfx.pop()
    if (s.coaching) {
      if (guests() === picnic.many) void say('One friend for each group. Now tap the green button.', true)
      else void speak(count(guests()))
      return
    }
    void speak(guests() === 0 ? 'None' : count(guests()))
    wait()
  }

  const ready = () => {
    const s = now.current
    if (s.busy || at.current.serving) return
    unlockAudio()
    if (s.coaching && guests() !== picnic.many) return
    if (guests() === 0) {
      void say('Nobody is here yet. Tap a place to ask a friend.', true)
      wait()
      return
    }
    rest()
    at.current.serving = true
    setServing(true)
    const enough = Math.min(guests(), picnic.pile / picnic.each)
    const serve = (n: number) => {
      if (!at.current.serving) return
      setServed(n)
      sfx.pop()
      void speak(count(n))
      later(() => (n < enough ? serve(n + 1) : look()), SERVE_MS + (n === enough ? 500 : 0))
    }
    later(() => serve(1), 250)
  }

  /** Everyone has been served, or the food ran out. */
  const look = () => {
    if (!at.current.serving) return
    const result = checkGuests(picnic, guests())
    if (result.ok) {
      enjoy()
      return
    }
    void slip(result.say).then((current) => {
      if (!current || now.current.busy || now.current.coaching) return
      // The food goes back to the pile, laid out so that the groups can be seen.
      at.current.serving = false
      setServing(false)
      setServed(0)
      setInGroups(true)
    })
  }

  const sitting = here.filter(Boolean).length
  const inPile = picnic.pile - Math.min(served * picnic.each, picnic.pile)
  const pointed = coaching && !serving && sitting < picnic.many ? here.indexOf(false) : null
  const turn = (place: number) => here.slice(0, place).filter(Boolean).length
  const hungry = (place: number) => mood === 'no' && here[place] && turn(place) >= picnic.many

  return (
    <div className="screen share">
      <TopBar onHome={onHome} prompt={picnic.text} marks={marks} current={index} {...bar} />
      <main className="share-body">
        <section className="share-friends share-seats">
          {picnic.friends.map((friend, i) => (
            <button
              key={i}
              className={`share-friend share-place ${here[i] ? 'here' : ''} ${mood === 'happy' ? 'happy' : ''} ${hungry(i) ? 'short' : ''}`}
              onClick={() => tap(i)}
              aria-label={here[i] ? `The ${emojiName(friend)}. Tap to send home` : 'Ask a friend to come'}
            >
              <span className="share-face">
                {here[i] ? (
                  <img src={emojiUrl(friend)} alt="" draggable={false} />
                ) : (
                  <span className="share-ask">
                    <Icon name="plus" />
                  </span>
                )}
                {pointed === i && <Hand className="feed-hand" />}
              </span>
              <Row food={picnic.food} n={here[i] && turn(i) < served ? picnic.each : 0} of={picnic.each} />
            </button>
          ))}
        </section>
        <section className="share-table">
          {mood === 'happy' && picnic.sentence ? (
            <Sentence text={picnic.sentence} />
          ) : (
            <div
              className={`share-pile ${inGroups ? 'in-groups' : ''}`}
              style={{ ['--each' as string]: picnic.each }}
              role="img"
              aria-label={`${inPile} left`}
            >
              {Array.from({ length: inGroups ? picnic.many : 1 }, (_, g) => (
                <span key={g} className={inGroups ? 'share-ring' : 'share-loose'}>
                  {Array.from({ length: inGroups ? picnic.each : picnic.pile }, (_, k) => (
                    <img
                      key={k}
                      className={g * picnic.each + k >= picnic.pile - inPile ? '' : 'given'}
                      src={emojiUrl(picnic.food)}
                      alt=""
                      draggable={false}
                    />
                  ))}
                </span>
              ))}
            </div>
          )}
          <ReadyButton
            pointed={coaching && !serving && pointed === null}
            onClick={ready}
            label="Everyone who can come is here"
          />
        </section>
      </main>
    </div>
  )
}

/** The plate of a friend who comes: a place for each piece. */
function Row({ food, n, of }: { food: EmojiId; n: number; of: number }) {
  return (
    <span className="share-row" style={{ ['--of' as string]: of }}>
      {Array.from({ length: of }, (_, k) => (
        <i key={k}>{k < n && <img src={emojiUrl(food)} alt="" draggable={false} />}</i>
      ))}
    </span>
  )
}

/** Pieces of food in rows of up to five, as on a ten frame. */
function Pack({ food, n }: { food: EmojiId; n: number }) {
  return (
    <span className={`share-pack ${n > 5 ? 'wide' : ''} of-${n}`}>
      {Array.from({ length: n }, (_, k) => (
        <img key={k} src={emojiUrl(food)} alt="" draggable={false} />
      ))}
    </span>
  )
}

/**
 * 3 × 4: she taps the box with 4 in it three times, and then says how many
 * that makes. A group on the table is taken away with a tap.
 */
function GroupTable(props: TableProps) {
  const { picnic, index, marks, onHome } = props
  /** The size of each group on the table. */
  const [groups, setGroups] = useState<number[]>([])
  /** Building the groups, or saying how many that makes. */
  const [step, setStep] = useState<'build' | 'total'>('build')
  /** How many of the groups have been counted up, with the total so far on each. */
  const [counted, setCounted] = useState(0)
  /** The answer lights up, with a hand on it. */
  const [shown, setShown] = useState(false)
  const [shaken, setShaken] = useState<{ n: number; k: number } | null>(null)
  const { asleep, dozing, sleep, wake } = useNap()
  const at = useRef({ groups, step: 'build' as 'build' | 'total', counting: 0, when: 0 })
  const things = emojiPlural(picnic.food)
  const total = picnic.many * picnic.each

  const keep = (next: number[]) => {
    at.current.groups = next
    setGroups(next)
  }

  const { now, mood, coaching, say, wait, alive, enjoy, slip, goOn, bar } = useTable(props, (say) => {
    if (at.current.step === 'total') {
      countUp(say)
      return
    }
    keep([])
    void say(`Let's do it together. Tap the box of ${picnic.each}, ${picnic.many} times.`, true)
  })

  const add = (size: number) => {
    const s = now.current
    if (s.busy || at.current.step !== 'build') return
    unlockAudio()
    if (s.coaching && (size !== picnic.each || at.current.groups.length >= picnic.many)) return
    if (at.current.groups.length >= PLACES) {
      void say('The table is full. Tap a group to take it away.', true)
      return
    }
    keep([...at.current.groups, size])
    at.current.when = Date.now()
    sfx.pop()
    const n = at.current.groups.length
    if (s.coaching && n === picnic.many) {
      void say(`${picnic.many} groups of ${picnic.each}. Now tap the green button.`, true)
      return
    }
    void speak(count(n))
    if (!s.coaching) wait()
  }

  const takeAway = (place: number) => {
    const s = now.current
    if (s.busy || s.coaching || at.current.step !== 'build') return
    if (Date.now() - at.current.when < DOUBLE_TAP_MS) return
    unlockAudio()
    keep(at.current.groups.filter((_, i) => i !== place))
    sfx.tap()
    void speak(at.current.groups.length === 0 ? 'None' : count(at.current.groups.length))
    wait()
  }

  const ready = () => {
    const s = now.current
    if (s.busy || at.current.step !== 'build') return
    unlockAudio()
    if (s.coaching && at.current.groups.length !== picnic.many) return
    const result = checkGroups(picnic, at.current.groups)
    if (!result.ok) {
      void slip(result.say)
      return
    }
    sfx.star()
    at.current.step = 'total'
    setStep('total')
    const ask = `${picnic.many} groups of ${picnic.each}. How many ${things} altogether?`
    goOn(ask)
    sleep(Infinity)
    void say(ask).then((current) => {
      if (!alive()) return
      if (s.coaching) countUp(say)
      else {
        wake()
        if (current) wait()
      }
    })
  }

  /** Counts on from group to group: 4, 8, 12. */
  function countUp(say: Say) {
    const mine = ++at.current.counting
    // Tapping the speaker cuts a number short, but the counting goes on; tapping "show me" starts it afresh.
    const going = () => alive() && at.current.counting === mine
    sleep(Infinity)
    setShown(false)
    const next = (n: number) => {
      setCounted(n)
      sfx.tap()
      void say(String(n * picnic.each), true).then(() => {
        if (!going()) return
        if (n < picnic.many) {
          next(n + 1)
          return
        }
        setShown(true)
        wake()
        void say(`${total} ${things} altogether. Tap ${total}.`, true)
      })
    }
    next(1)
  }

  const pickTotal = (n: number) => {
    const s = now.current
    if (s.busy || dozing()) return
    unlockAudio()
    if (n === total) {
      setShown(false)
      setCounted(picnic.many)
      enjoy()
      return
    }
    if (s.coaching) return
    setShaken({ n, k: Date.now() })
    sleep(2200)
    // The groups light up with the first one counted: go on from there.
    setCounted(1)
    void slip(`Not ${n}. Count on from group to group: ${picnic.each}, and ${picnic.each} more.`)
  }

  const building = step === 'build'
  const pointBox = coaching && building && groups.length < picnic.many
  return (
    <div className="screen share">
      <TopBar
        onHome={onHome}
        prompt={building ? picnic.text : `How many ${things} altogether?`}
        marks={marks}
        current={index}
        {...bar}
      />
      <main className="share-body times">
        <section className="share-friends share-seats">
          {Array.from({ length: PLACES }, (_, i) => {
            const size = groups[i]
            if (!size) return <span key={i} className={`share-place empty ${building ? '' : 'unused'}`} />
            return (
              <button
                key={i}
                className={`share-place full ${mood === 'happy' ? 'happy' : ''} ${i < counted ? 'counted' : ''}`}
                onClick={() => takeAway(i)}
                aria-label={`A group of ${size}. Tap to take it away`}
              >
                <Pack food={picnic.food} n={size} />
                {i < counted && <b className="share-so-far">{(i + 1) * size}</b>}
              </button>
            )
          })}
        </section>
        <section className="share-table">
          <p className={`share-sentence ${building ? '' : 'asking'}`}>
            <b>{picnic.many}</b> × <b>{picnic.each}</b>
            {!building && <> = {mood === 'happy' ? <b>{total}</b> : <i>?</i>}</>}
          </p>
          {building ? (
            <div className="share-boxes">
              {picnic.boxes.map((size) => (
                <button
                  key={size}
                  className={`share-box ${pointBox && size === picnic.each ? 'lit' : ''}`}
                  onClick={() => add(size)}
                  aria-label={`A box of ${size}`}
                >
                  <Pack food={picnic.food} n={size} />
                  {pointBox && size === picnic.each && <Hand className="words-hand" />}
                </button>
              ))}
            </div>
          ) : (
            <div className={`share-totals ${asleep ? 'asleep' : ''} ${mood === 'happy' ? 'solved' : ''}`}>
              {picnic.totals.map((n) => (
                <button
                  key={shaken?.n === n ? `${n}-${shaken.k}` : n}
                  className={`numkey ${shaken?.n === n ? 'shake' : ''} ${shown && n === total ? 'lit' : ''} ${mood === 'happy' && n === total ? 'right' : ''}`}
                  onClick={() => pickTotal(n)}
                >
                  {n}
                  {shown && n === total && <Hand className="words-hand" />}
                </button>
              ))}
            </div>
          )}
          {building && <ReadyButton pointed={coaching && !pointBox} onClick={ready} label="The groups are ready" />}
        </section>
      </main>
    </div>
  )
}
