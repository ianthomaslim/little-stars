/**
 * Party Time: friends come one by one and say what they would like to eat,
 * and she puts each of them on the graph. Then she reads the graph, and the
 * food most of them want is served to everybody.
 *
 * The votes are the first star; each question about the graph is one more.
 * After a wrong answer the lines to look at stand out, and after two they
 * are counted together.
 *
 * On the later levels nobody comes to the door: she hears how many friends
 * like each food, or reads it in a table, and makes the lines herself. And on
 * the last one friends come two by two, with one star for both of them.
 */
import { useRef, useState, type CSSProperties } from 'react'
import { Hand } from '../components/Hand'
import { Icon, Star } from '../components/Icon'
import { NumberPad } from '../components/NumberPad'
import { TopBar } from '../components/TopBar'
import { emojiName, emojiUrl } from '../data/emoji'
import { NUMBER_WORDS } from '../data/letters'
import { foodName, friendsLike, makeKey, makeParty, wishOf, type Party } from '../games/party'
import { useAlive, useLater, useMount } from '../lib/hooks'
import { buzz, sfx, unlockAudio } from '../lib/sfx'
import { speak, voiceOn } from '../lib/speech'
import { getState, itemWeight, markGuided, needsGuide, outcomeFor, recordItem, type RoundResult } from '../lib/store'
import { useIdle, useNap, useSay } from '../lib/talk'

type Props = {
  onFinish: (result: RoundResult) => void
  onHome: () => void
}

/** The first party of each sort is begun together. */
const TABLE = 'Make the graph like the table.'
const guideOf = ({ make, each }: Party): string => (make ? `party-${make}` : each === 2 ? 'party-two' : 'party')
/** With nothing done: the friend or the question again, then help. */
const IDLE_MS = [10000, 11000]
/** The answers rest this long after a wrong tap. */
const REST_MS = 1500
/** How soon after a friend or a question comes she may answer. */
const LISTEN_MS = 600
/** This many wrong taps in a round, and it was guessing: no stars for that. */
const WILD = 7
const COUNT_MS = 600

type Phase = 'hello' | 'vote' | 'ask' | 'right' | 'feast'

export function PartyGame({ onFinish, onHome }: Props) {
  const [party] = useState<Party>(() => makeParty(getState().games.party.level, Math.random, itemWeight))
  /** What each friend says, chosen once so that it is the same every time it is heard. */
  const [wishes] = useState(() =>
    party.friends.map(({ wants, with: other }) => wishOf(Math.random, party.foods[wants], other !== undefined)),
  )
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
  /** Making the graph herself: how long each line is so far, which food was said, and whether its number is shown. */
  const [built, setBuilt] = useState<number[]>(() => party.votes.map(() => 0))
  const [group, setGroup] = useState(0)
  const [told, setTold] = useState(false)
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
    built: party.votes.map(() => 0),
    /** The foods in the order she put the stars, to take them back again. */
    put: [] as number[],
    group: 0,
    /** The line is being made together: only the place the hand shows answers. */
    coaching: false,
    marks: Array.from({ length: steps }, () => null) as (boolean | null)[],
  })

  const question = () => party.questions[now.current.index]
  /** What is told while she makes the graph: "3 friends like pizza." */
  const telling = (food: number): string =>
    party.make === 'table' ? TABLE : friendsLike(party.votes[food], foodName(party.foods[food]))
  /** What is being asked for before the questions. */
  const wish = (): string => (party.make ? telling(now.current.group) : wishes[now.current.voted])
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
          void say(s.phase === 'vote' ? wish() : question().ask)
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
    if (party.make) {
      putStar(food)
      return
    }
    const friend = party.friends[s.voted]
    if (food !== friend.wants) {
      if (!s.firstTime) s.clean = false
      s.misses++
      s.wrong++
      shake(food)
      sfx.wrong()
      sleep(REST_MS)
      if (s.misses >= 2) setGlow(true)
      void say(`Not ${foodName(party.foods[food])}. ${wish()}`, true)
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
    if (s.firstTime && party.each === 1) {
      markGuided(guideOf(party))
      s.firstTime = false
    }
    if (s.voted < party.friends.length) {
      const next = s.voted
      later(() => invite(next), 380)
      return
    }
    graphDone()
  }

  /** Everybody is on the graph: now it is read. */
  const graphDone = () => {
    const s = now.current
    const run = begin()
    sleep(Infinity)
    mark(0, s.clean || (party.make !== undefined && s.firstTime))
    enter('right')
    void (async () => {
      sfx.correct()
      await say('Everybody has a place! Now look at the graph.', true)
      await pause(300)
      if (live(run)) startQuestion(0)
    })()
  }

  // ------------------------------------------- a graph that she makes herself

  /** The line to put a star on while it is made together; null when the lines are ready. */
  const missing = (): number | null => {
    const s = now.current
    const lines = party.make === 'table' ? party.foods.map((_, f) => f) : [s.group]
    return lines.find((f) => s.built[f] < party.votes[f]) ?? null
  }
  const setLines = (lines: number[]) => {
    now.current.built = lines
    setBuilt(lines)
  }

  /** The next food is said, or the table is shown. */
  const tellGroup = (i: number) => {
    const s = now.current
    begin()
    enter('vote')
    s.group = i
    s.misses = 0
    s.put = []
    s.coaching = false
    setGroup(i)
    setTold(false)
    setShaken(null)
    setGlow(false)
    setGuiding(false)
    sleep(LISTEN_MS)
    void say(wish())
    if (s.firstTime) coach()
    else wait()
  }

  /** The line is made together: a hand shows where every star goes, and then the button. */
  const coach = () => {
    const s = now.current
    s.coaching = true
    s.put = []
    setLines(s.built.map((n, f) => (n > party.votes[f] || (party.make === 'said' && f === s.group) ? 0 : n)))
    setGuiding(true)
    setTold(true)
    wait()
  }

  const putStar = (food: number) => {
    const s = now.current
    if (s.coaching && food !== missing()) return
    if (party.make === 'said' && food !== s.group) {
      s.clean = s.clean && s.firstTime
      s.misses++
      s.wrong++
      shake(food)
      sfx.wrong()
      sleep(REST_MS)
      setTold(true)
      void say(`Not ${foodName(party.foods[food])}. ${wish()}`, true)
      if (s.misses >= 2) coach()
      else wait()
      return
    }
    if (s.built[food] >= party.tall) {
      shake(food)
      return
    }
    const next = s.built.map((n, f) => (f === food ? n + 1 : n))
    s.put.push(food)
    setLines(next)
    sfx.pop()
    if (s.coaching && s.firstTime && party.make === 'table' && next[food] === party.votes[food]) {
      // The first line together, and then the others are hers.
      markGuided(guideOf(party))
      s.firstTime = false
      s.coaching = false
      setGuiding(false)
      void say('Now you make the other lines.', true)
    } else if (s.coaching && missing() === null) void say('Now tap the green button.', true)
    else void speak(NUMBER_WORDS[next[food]])
    wait()
  }

  const takeBack = () => {
    const s = now.current
    if (s.done || s.phase !== 'vote' || s.coaching || dozing()) return
    unlockAudio()
    const food = s.put.pop()
    if (food === undefined) return
    setLines(s.built.map((n, f) => (f === food ? n - 1 : n)))
    sfx.tap()
    wait()
  }

  /** She says that it is ready, and only then is it looked at. */
  const ready = () => {
    const s = now.current
    if (s.done || s.phase !== 'vote' || dozing()) return
    unlockAudio()
    const lines = party.make === 'table' ? party.foods.map((_, f) => f) : [s.group]
    const wrong = lines.find((f) => s.built[f] !== party.votes[f])
    if (wrong === undefined) {
      buzz()
      if (party.make === 'said' && s.group + 1 < party.foods.length) {
        // Only the first line is made together.
        if (s.firstTime) {
          markGuided(guideOf(party))
          s.firstTime = false
        }
        sfx.pop()
        tellGroup(s.group + 1)
        return
      }
      if (s.firstTime) markGuided(guideOf(party))
      recordItem(makeKey(party.make!), !s.clean && !s.firstTime)
      setGuiding(false)
      graphDone()
      s.firstTime = false
      return
    }
    if (s.coaching) return
    if (s.built.every((n) => n === 0)) {
      void say(wish())
      wait()
      return
    }
    s.clean = false
    s.misses++
    s.wrong++
    shake(wrong)
    sfx.wrong()
    sleep(REST_MS)
    setTold(true)
    // Taking back begins with the line that is not right.
    s.put = [...s.put.filter((f) => f !== wrong), ...s.put.filter((f) => f === wrong)]
    const has = s.built[wrong]
    const more = has > party.votes[wrong] ? 'Too many! ' : ''
    void say(`That is ${has}. ${more}${friendsLike(party.votes[wrong], foodName(party.foods[wrong]))}`, true)
    if (s.misses >= 2) coach()
    else wait()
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
    if (s.firstTime) {
      // One star for two friends is new: the first question is counted together.
      const run = s.run
      sleep(Infinity)
      void say(question().ask, true).then(() => {
        if (live(run)) help()
      })
      return
    }
    void say(question().ask)
    wait()
  }

  /** The lines are counted together, and the answer lights up. */
  function help() {
    const s = now.current
    if (!s.firstTime) s.clean = false
    if (s.phase === 'vote' && party.make) {
      void say(wish(), true)
      coach()
      return
    }
    if (s.phase === 'vote') {
      setGlow(true)
      void say(wish(), true)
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
        const friends = n * party.each
        await Promise.all([speak(NUMBER_WORDS[friends] ?? String(friends)), pause(COUNT_MS * party.each)])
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
    mark(s.index + 1, s.clean || s.firstTime)
    if (s.firstTime) {
      markGuided(guideOf(party))
      s.firstTime = false
    } else {
      recordItem(key, !s.clean)
    }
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
    if (!s.firstTime) s.clean = false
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
      say(`The most friends like ${food}. So it is ${food} for everybody! Enjoy the party!`, true),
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
      wild,
      outcome: outcomeFor(steps, clean),
      earned: !wild && clean * 5 >= steps * 3,
    })
  }
  /** Going home when everything is done is the end of a round that is over: its stars are hers. */
  const home = () => (now.current.marks.includes(null) ? onHome() : finish())

  useMount(() => {
    const s = now.current
    s.firstTime = needsGuide(guideOf(party))
    const run = begin()
    const coming = party.friends.length - party.early
    const hello = party.make
      ? "Party time! Make the graph, and we'll see what they like."
      : party.each === 2
        ? 'Party time! Now one star is 2 friends.'
        : s.firstTime
          ? "It's party time! What shall we eat? Put every friend on the graph."
          : party.early > 0
            ? `Party time! ${party.early} friends are on the graph already. Here come ${coming} more.`
            : 'Party time! Here come the friends. What would they like to eat?'
    void say(hello, true).then(() => {
      if (!live(run)) return
      if (party.make) tellGroup(0)
      else invite(party.early)
    })
  })

  const replay = () => {
    const s = now.current
    if (s.done) return
    unlockAudio()
    if (s.phase === 'vote') void say(wish())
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
  const lines = party.make === 'table' ? party.foods.map((_, f) => f) : [group]
  const short = lines.find((f) => built[f] < party.votes[f]) ?? null
  const wanted =
    voting && party.make
      ? short
      : voting
        ? voted < party.friends.length
          ? guest.wants
          : null
        : 'food' in asked.answer
          ? asked.answer.food
          : null
  const isNumber = !voting && 'number' in asked.answer
  const tapping = phase === 'vote' || (phase === 'ask' && !isNumber)
  const prompt =
    phase === 'hello'
      ? 'Party time!'
      : !voting
        ? asked.ask
        : party.make === 'said' && spoken && !told
          ? 'Listen, and make the line'
          : party.make
            ? telling(group)
            : party.each === 2
              ? 'Where do these 2 friends go?'
              : 'Where does this friend go?'

  if (phase === 'feast') {
    return (
      <div className="screen party">
        <TopBar onHome={home} prompt="Party time!" caption={caption} talking={talking} marks={marks} current={steps} />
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
        onHome={home}
        prompt={prompt}
        caption={caption}
        onReplay={replay}
        talking={talking}
        onShowMe={showMe}
        marks={marks}
        current={voting ? 0 : index + 1}
      />
      <main className={`party-body ${party.pad > 10 ? 'deep' : ''}`}>
        <div className={`party-paper ${party.each === 2 ? 'keyed' : ''}`}>
          {party.each === 2 && (
            <div className="party-key" role="img" aria-label="One star is 2 friends">
              <Star on />
              <b>=</b>
              <img src={emojiUrl(party.friends[0].face)} alt="" draggable={false} />
              <img src={emojiUrl(party.friends[0].with!)} alt="" draggable={false} />
            </div>
          )}
          <div
            className={`party-graph ${party.sideways ? 'sideways' : ''}`}
            style={{ ['--foods' as string]: party.foods.length, ['--tall' as string]: party.tall }}
          >
            {party.foods.map((food, f) => {
              const line = party.make
                ? Array.from({ length: built[f] }, () => party.friends[0])
                : party.friends.slice(0, voted).filter((friend) => friend.wants === f)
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
        </div>
        <div className="party-desk">
          {voting && party.make ? (
            phase === 'vote' && (
              <div className={`party-make ${party.make}`}>
                {party.make === 'table' ? (
                  <Table party={party} built={guiding ? built : null} />
                ) : (
                  <button
                    className={`party-wish ${talking ? 'talking' : ''}`}
                    onClick={replay}
                    aria-label="Hear it again"
                    key={group}
                  >
                    <span className="party-order">
                      {told || !spoken ? <b>{party.votes[group]}</b> : <Icon name="speaker" />}
                      <img src={emojiUrl(party.foods[group])} alt="" draggable={false} />
                    </span>
                  </button>
                )}
                <button
                  className="party-undo"
                  onClick={takeBack}
                  disabled={guiding || built.every((n) => n === 0)}
                  aria-label="Take the last one back"
                >
                  <Icon name="undo" />
                </button>
                <button
                  className={`feed-give ${guiding && short === null ? 'pointed' : ''}`}
                  onClick={ready}
                  aria-label="It is ready"
                >
                  <Icon name="check" />
                  {guiding && short === null && <Hand className="feed-hand" />}
                </button>
              </div>
            )
          ) : voting ? (
            phase === 'vote' && voted < party.friends.length ? (
              <div className="party-door" key={voted}>
                {guest.with ? (
                  <span className="party-guest two">
                    <img src={emojiUrl(guest.face)} alt={emojiName(guest.face)} draggable={false} />
                    <img src={emojiUrl(guest.with)} alt={emojiName(guest.with)} draggable={false} />
                  </span>
                ) : (
                  <img
                    className="party-guest"
                    src={emojiUrl(guest.face)}
                    alt={emojiName(guest.face)}
                    draggable={false}
                  />
                )}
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
              to={party.pad}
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

/** How many friends like each food, in numbers. While they make the graph together, what is done is ticked off. */
function Table({ party, built }: { party: Party; built: number[] | null }) {
  return (
    <div className="party-table" style={foodCols(party.foods.length)}>
      {party.foods.map((food, f) => (
        <span key={food} className={built && built[f] === party.votes[f] ? 'made' : ''}>
          <img src={emojiUrl(food)} alt={foodName(food)} draggable={false} />
          <b>{party.votes[f]}</b>
        </span>
      ))}
    </div>
  )
}

const foodCols = (foods: number): CSSProperties => ({ ['--foods' as string]: foods })

/** Everybody eats what most of them asked for. */
function Feast({ party }: { party: Party }) {
  const food = party.foods[party.winner]
  const faces = party.friends.flatMap((friend) => (friend.with ? [friend.face, friend.with] : [friend.face]))
  return (
    <main className="party-feast">
      <img className="party-dish" src={emojiUrl(food)} alt={foodName(food)} draggable={false} />
      <div className={`party-guests ${faces.length > 10 ? 'many' : ''}`}>
        {faces.map((face, i) => (
          <span key={face} style={{ ['--i' as string]: i }}>
            <img src={emojiUrl(face)} alt="" draggable={false} />
            <img className="party-bite" src={emojiUrl(food)} alt="" draggable={false} />
          </span>
        ))}
      </div>
    </main>
  )
}
