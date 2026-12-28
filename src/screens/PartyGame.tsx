/**
 * Party Time: friends come one by one and say what they would like to eat,
 * and she puts each of them on the graph. Then she reads the graph, and the
 * food most of them want is served to everybody.
 *
 * The votes are the first star; each question about the graph is one more.
 * After a wrong answer the lines to look at stand out, and after two they
 * are counted together.
 */
import { useRef, useState, type CSSProperties } from 'react'
import { Hand } from '../components/Hand'
import { Star } from '../components/Icon'
import { NumberPad } from '../components/NumberPad'
import { TopBar } from '../components/TopBar'
import { emojiName, emojiUrl } from '../data/emoji'
import { NUMBER_WORDS } from '../data/letters'
import { foodName, makeParty, wishOf, type Party } from '../games/party'
import { useAlive, useLater, useMount } from '../lib/hooks'
import { buzz, sfx, unlockAudio } from '../lib/sfx'
import { speak, voiceOn } from '../lib/speech'
import { getState, itemWeight, markGuided, needsGuide, outcomeFor, recordItem, type RoundResult } from '../lib/store'
import { useIdle, useNap, useSay } from '../lib/talk'

type Props = {
  onFinish: (result: RoundResult) => void
  onHome: () => void
}

const GUIDE = 'party'
/** With nothing done: the friend or the question again, then help. */
const IDLE_MS = [10000, 11000]
/** The answers rest this long after a wrong tap. */
const REST_MS = 1500
/** How soon after a friend or a question comes she may answer. */
const LISTEN_MS = 600
/** This many wrong taps in a round, and it was guessing: no stars for that. */
const WILD = 7
const COUNT_MS = 600
const PAD = 10

type Phase = 'hello' | 'vote' | 'ask' | 'right' | 'feast'

export function PartyGame({ onFinish, onHome }: Props) {
  const [party] = useState<Party>(() => makeParty(getState().games.party.level, Math.random, itemWeight))
  /** What each friend says, chosen once so that it is the same every time it is heard. */
  const [wishes] = useState(() => party.friends.map(({ wants }) => wishOf(Math.random, party.foods[wants])))
  const [spoken] = useState(voiceOn)
  const steps = party.questions.length + 1
  const [phase, setPhase] = useState<Phase>('hello')
  /** The friends are still coming; after that come the questions. */
  const [voting, setVoting] = useState(true)
  /** How many friends are on the graph; the next of them is at the door. */
  const [voted, setVoted] = useState(party.early)
  const [index, setIndex] = useState(0)
  const [marks, setMarks] = useState<(boolean | null)[]>(() => Array.from({ length: steps }, () => null))
  const [shaken, setShaken] = useState<{ n: number; k: number } | null>(null)
  /** The lines to look at stand out from the others. */
  const [hinted, setHinted] = useState(false)
  /** How many have been counted together so far. */
  const [counted, setCounted] = useState(0)
  const [glow, setGlow] = useState(false)
  const [guiding, setGuiding] = useState(false)
  const { say, talking, caption } = useSay()
  const { watch, rest } = useIdle()
  const { asleep, dozing, sleep, wake } = useNap()
  const later = useLater()
  const alive = useAlive()

  const now = useRef({
    phase: 'hello' as Phase,
    voted: party.early,
    index: 0,
    clean: true,
    firstTime: false,
    misses: 0,
    wrong: 0,
    done: false,
    run: 0,
    shakes: 0,
    marks: Array.from({ length: steps }, () => null) as (boolean | null)[],
  })

  const question = () => party.questions[now.current.index]
  const pause = (ms: number) => new Promise<void>((resolve) => later(resolve, ms))
  const begin = () => {
    rest()
    return ++now.current.run
  }
  /** Nothing goes on once a newer script has begun, or she has gone home. */
  const live = (run: number) => alive() && now.current.run === run && !now.current.done
  const enter = (next: Phase) => {
    now.current.phase = next
    setPhase(next)
  }
  const mark = (step: number, alone: boolean) => {
    const s = now.current
    s.marks = s.marks.map((m, i) => (i === step ? alone : m))
    setMarks(s.marks)
  }
  const shake = (n: number) => setShaken({ n, k: ++now.current.shakes })

  const wait = (stage = 0) => {
    watch(
      () => {
        const s = now.current
        if (s.done || (s.phase !== 'vote' && s.phase !== 'ask')) return
        if (stage === 0) {
          void say(s.phase === 'vote' ? wishes[s.voted] : question().ask)
          wait(1)
          return
        }
        help()
      },
      IDLE_MS[Math.min(stage, IDLE_MS.length - 1)],
    )
  }

  // ------------------------------------------------------------ the votes

  const invite = (i: number) => {
    const s = now.current
    begin()
    enter('vote')
    s.voted = i
    s.misses = 0
    setVoted(i)
    setShaken(null)
    setGlow(false)
    setGuiding(s.firstTime)
    sleep(LISTEN_MS)
    void say(wishes[i])
    wait()
  }

  const vote = (food: number) => {
    const s = now.current
    const friend = party.friends[s.voted]
    if (food !== friend.wants) {
      if (!s.firstTime) s.clean = false
      s.misses++
      s.wrong++
      shake(food)
      sfx.wrong()
      sleep(REST_MS)
      if (s.misses >= 2) setGlow(true)
      void say(`Not ${foodName(party.foods[food])}. ${wishes[s.voted]}`, true)
      wait(s.misses >= 2 ? 1 : 0)
      return
    }
    begin()
    sleep(Infinity)
    s.voted++
    setVoted(s.voted)
    setGlow(false)
    setGuiding(false)
    setShaken(null)
    sfx.pop()
    buzz()
    if (s.firstTime) {
      markGuided(GUIDE)
      s.firstTime = false
    }
    if (s.voted < party.friends.length) {
      const next = s.voted
      later(() => invite(next), 380)
      return
    }
    const run = s.run
    mark(0, s.clean)
    enter('right')
    void (async () => {
      sfx.correct()
      await say('Everybody has a place! Now look at the graph.', true)
      await pause(300)
      if (live(run)) startQuestion(0)
    })()
  }

  // -------------------------------------------------------- the questions

  function startQuestion(i: number) {
    const s = now.current
    begin()
    enter('ask')
    setVoting(false)
    s.index = i
    s.clean = true
    s.misses = 0
    setIndex(i)
    setShaken(null)
    setHinted(false)
    setCounted(0)
    setGlow(false)
    sleep(LISTEN_MS + 500)
    void say(question().ask)
    wait()
  }

  /** The lines are counted together, and the answer lights up. */
  function help() {
    const s = now.current
    if (!s.firstTime) s.clean = false
    if (s.phase === 'vote') {
      setGlow(true)
      void say(wishes[s.voted], true)
      wait(1)
      return
    }
    const run = begin()
    const { count, hint, answer } = question()
    sleep(Infinity)
    setHinted(true)
    setCounted(0)
    void (async () => {
      await say(hint, true)
      if (!live(run)) return
      const total = count.reduce((sum, { food, from }) => sum + party.votes[food] - from, 0)
      for (let n = 1; n <= total; n++) {
        setCounted(n)
        sfx.pop()
        await Promise.all([speak(NUMBER_WORDS[n] ?? String(n)), pause(COUNT_MS)])
        if (!live(run)) return
      }
      setGlow(true)
      wake()
      void say(
        'number' in answer ? `Tap the number ${answer.number}.` : `Tap the ${foodName(party.foods[answer.food])}.`,
        true,
      )
      wait(1)
    })()
  }

  const right = () => {
    const s = now.current
    const run = begin()
    const { count, done, key } = question()
    enter('right')
    mark(s.index + 1, s.clean)
    recordItem(key, !s.clean)
    setGlow(false)
    setShaken(null)
    setHinted(true)
    setCounted(count.reduce((sum, { food, from }) => sum + party.votes[food] - from, 0))
    sfx.correct()
    buzz()
    void (async () => {
      await Promise.all([say(done, true), pause(1500)])
      await pause(350)
      if (!live(run)) return
      if (s.index + 1 < party.questions.length) startQuestion(s.index + 1)
      else feast()
    })()
  }

  const missed = (n: number) => {
    const s = now.current
    s.clean = false
    s.misses++
    s.wrong++
    shake(n)
    sfx.wrong()
    if (s.misses >= 2) {
      help()
      return
    }
    setHinted(true)
    sleep(REST_MS + 700)
    void say(question().hint, true)
    wait()
  }

  const chooseFood = (food: number) => {
    const s = now.current
    if (s.done || dozing()) return
    unlockAudio()
    if (s.phase === 'vote') {
      vote(food)
      return
    }
    if (s.phase !== 'ask') return
    const { answer } = question()
    if (!('food' in answer)) return
    if (answer.food === food) right()
    else missed(food)
  }

  const chooseNumber = (n: number) => {
    const s = now.current
    if (s.done || s.phase !== 'ask' || dozing()) return
    unlockAudio()
    const { answer } = question()
    if (!('number' in answer)) return
    if (answer.number === n) right()
    else missed(n)
  }

  // ------------------------------------------------------------- the party

  const feast = () => {
    const run = begin()
    const food = foodName(party.foods[party.winner])
    enter('feast')
    sfx.win()
    for (const at of [1300, 1900, 2500]) later(() => sfx.munch(), at)
    void Promise.all([
      say(`Most friends like ${food}. So it is ${food} for everybody! Enjoy the party!`, true),
      pause(3600),
    ]).then(() => {
      if (live(run)) finish()
    })
  }

  const finish = () => {
    const s = now.current
    s.done = true
    rest()
    const clean = s.marks.filter(Boolean).length
    const wild = s.wrong >= WILD
    onFinish({
      asked: steps,
      firstTry: clean,
      stars: wild ? 0 : clean,
      outcome: outcomeFor(steps, clean),
      earned: !wild && clean * 5 >= steps * 3,
    })
  }

  useMount(() => {
    const s = now.current
    s.firstTime = needsGuide(GUIDE)
    const run = begin()
    const coming = party.friends.length - party.early
    const hello = s.firstTime
      ? "It's party time! What shall we eat? Put every friend on the graph."
      : party.early > 0
        ? `Party time! ${party.early} friends are on the graph already. Here come ${coming} more.`
        : 'Party time! Here come the friends. What would they like to eat?'
    void say(hello, true).then(() => {
      if (live(run)) invite(party.early)
    })
  })

  const replay = () => {
    const s = now.current
    if (s.done) return
    unlockAudio()
    if (s.phase === 'vote') void say(wishes[s.voted])
    else if (s.phase === 'ask') void say(question().ask)
    else return
    wait()
  }

  const showMe = () => {
    const s = now.current
    if (s.done || (s.phase !== 'vote' && s.phase !== 'ask')) return
    unlockAudio()
    help()
  }

  const asked = party.questions[index]
  const guest = party.friends[Math.min(voted, party.friends.length - 1)]
  const wanted = voting
    ? voted < party.friends.length
      ? guest.wants
      : null
    : 'food' in asked.answer
      ? asked.answer.food
      : null
  const isNumber = !voting && 'number' in asked.answer
  const tapping = phase === 'vote' || (phase === 'ask' && !isNumber)
  const prompt = phase === 'hello' ? 'Party time!' : voting ? 'Where does this friend go?' : asked.ask

  if (phase === 'feast') {
    return (
      <div className="screen party">
        <TopBar
          onHome={onHome}
          prompt="Party time!"
          caption={caption}
          talking={talking}
          marks={marks}
          current={steps}
        />
        <Feast party={party} />
      </div>
    )
  }

  // The order in which the votes light up as they are counted: along one line, then the next.
  const places = new Map<string, number>()
  if (!voting) {
    for (const { food, from } of asked.count)
      for (let k = from; k < party.votes[food]; k++) places.set(`${food}-${k}`, places.size + 1)
  }
  const matched =
    !voting && (asked.kind === 'more' || asked.kind === 'fewer')
      ? Math.min(...asked.look.map((f) => party.votes[f]))
      : 0

  return (
    <div className="screen party">
      <TopBar
        onHome={onHome}
        prompt={prompt}
        caption={caption}
        onReplay={replay}
        talking={talking}
        onShowMe={showMe}
        marks={marks}
        current={voting ? 0 : index + 1}
      />
      <main className="party-body">
        <div
          className={`party-graph ${party.sideways ? 'sideways' : ''}`}
          style={{ ['--foods' as string]: party.foods.length, ['--tall' as string]: party.tall }}
        >
          {party.foods.map((food, f) => {
            const line = party.friends.slice(0, voted).filter((friend) => friend.wants === f)
            const looked = !hinted || asked.look.includes(f)
            return (
              <button
                key={shaken?.n === f && !isNumber ? `${f}-${shaken.k}` : f}
                className={`party-line ${looked ? '' : 'aside'} ${tapping && !asleep ? 'open' : ''} ${
                  shaken?.n === f && !isNumber ? 'shake' : ''
                } ${(glow || guiding) && wanted === f && !asleep ? 'lit' : ''}`}
                onClick={() => chooseFood(f)}
                aria-label={`${foodName(food)}: ${line.length}`}
              >
                <span className="party-votes">
                  {Array.from({ length: party.tall }, (_, k) => {
                    const friend = line[k]
                    const place = places.get(`${f}-${k}`)
                    const state = !friend
                      ? ''
                      : place !== undefined && counted >= place
                        ? 'counted'
                        : hinted && k < matched && looked
                          ? 'matched'
                          : ''
                    return (
                      <span key={k} className={`party-vote ${friend ? 'in' : ''} ${state}`}>
                        {friend &&
                          (party.stars ? <Star on /> : <img src={emojiUrl(friend.face)} alt="" draggable={false} />)}
                      </span>
                    )
                  })}
                </span>
                <span className="party-food">
                  <img src={emojiUrl(food)} alt="" draggable={false} />
                  {guiding && wanted === f && !asleep && <Hand className="words-hand" />}
                </span>
              </button>
            )
          })}
        </div>
        <div className="party-desk">
          {voting ? (
            phase === 'vote' && voted < party.friends.length ? (
              <div className="party-door" key={voted}>
                <img className="party-guest" src={emojiUrl(guest.face)} alt={emojiName(guest.face)} draggable={false} />
                <button
                  className={`party-wish ${talking ? 'talking' : ''}`}
                  onClick={replay}
                  aria-label="Hear it again"
                >
                  {party.words && spoken ? (
                    <b className={foodName(party.foods[guest.wants]).length > 8 ? 'long' : ''}>
                      {foodName(party.foods[guest.wants])}
                    </b>
                  ) : (
                    <img src={emojiUrl(party.foods[guest.wants])} alt="" draggable={false} />
                  )}
                </button>
                <span className="party-queue" aria-hidden="true">
                  {party.friends.slice(voted + 1, voted + 5).map((friend) => (
                    <img key={friend.face} src={emojiUrl(friend.face)} alt="" draggable={false} />
                  ))}
                </span>
              </div>
            ) : null
          ) : isNumber ? (
            <NumberPad
              to={PAD}
              onPick={chooseNumber}
              asleep={asleep && phase === 'ask'}
              lit={glow && 'number' in asked.answer ? asked.answer.number : null}
              shaken={shaken}
              right={phase === 'right' && 'number' in asked.answer ? asked.answer.number : null}
            />
          ) : (
            <div
              className={`party-foods ${asleep && phase === 'ask' ? 'asleep' : ''}`}
              style={foodCols(party.foods.length)}
            >
              {party.foods.map((food, f) => (
                <button
                  key={shaken?.n === f ? `${f}-${shaken.k}` : f}
                  className={`${shaken?.n === f ? 'shake' : ''} ${glow && wanted === f ? 'lit' : ''} ${
                    phase === 'right' && wanted === f ? 'right' : ''
                  }`}
                  onClick={() => chooseFood(f)}
                  aria-label={foodName(food)}
                >
                  <img src={emojiUrl(food)} alt="" draggable={false} />
                </button>
              ))}
            </div>
          )}
        </div>
      </main>
    </div>
  )
}

const foodCols = (foods: number): CSSProperties => ({ ['--foods' as string]: foods })

/** Everybody eats what most of them asked for. */
function Feast({ party }: { party: Party }) {
  const food = party.foods[party.winner]
  return (
    <main className="party-feast">
      <img className="party-dish" src={emojiUrl(food)} alt={foodName(food)} draggable={false} />
      <div className={`party-guests ${party.friends.length > 10 ? 'many' : ''}`}>
        {party.friends.map((friend, i) => (
          <span key={friend.face} style={{ ['--i' as string]: i }}>
            <img src={emojiUrl(friend.face)} alt="" draggable={false} />
            <img className="party-bite" src={emojiUrl(food)} alt="" draggable={false} />
          </span>
        ))}
      </div>
    </main>
  )
}
