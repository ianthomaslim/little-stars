/**
 * Detective: Twinkle has a cap and a magnifying glass, for somebody has eaten the cake. The little monsters sit in the
 * living room, and one of them has done it. She hears a clue and sends home everybody who cannot have been it: they
 * say why, and walk past the window, waving. The one who is left owns up.
 *
 * Later she finds the foot that fits a print in the mud, and in the end she asks the questions herself: the bear has
 * seen it all, but he only says yes or no.
 */
import { useCallback, useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import { Figure } from '../books/Figure'
import { ClueCard, CrimeScene, DetectiveStar, MonsterArt, SignArt, Sole, type Pose } from '../components/DetectiveArt'
import { Hand } from '../components/Hand'
import { TopBar } from '../components/TopBar'
import { emojiUrl } from '../data/emoji'
import {
  ASK,
  ASK_MORE,
  COLOURS,
  CRIMES,
  FOOT_FITS,
  FOOT_NO,
  GOOD,
  LOOK_PRINT,
  NEXT,
  NOBODY,
  PARTY,
  SEND,
  TAP_HERE,
  answerSay,
  answerTo,
  askSay,
  byeSay,
  homeward,
  makeDetectiveRound,
  notMeSay,
  openSay,
  openText,
  tickled,
  waitSay,
  type Case,
  type Clue,
  type CrimeId,
  type Monster,
} from '../games/detective'
import { useAlive, useLater, useMount } from '../lib/hooks'
import { sfx, unlockAudio } from '../lib/sfx'
import { speak } from '../lib/speech'
import { getState, itemWeight, type RoundResult } from '../lib/store'
import { useNap, useSay } from '../lib/talk'
import { useJob, useJobs, type JobProps, type Say } from '../lib/task'
import '../styles/detective.css'

type Props = {
  onFinish: (result: RoundResult) => void
  onHome: () => void
}

/** After a wrong one nobody can be sent home for a moment. */
const NAP_MS = 1500
/** How long the last one who goes is to be seen, before something new comes. */
const BYE_MS = 1100
/** How long a foot lies on the print that it fits. */
const FIT_MS = 1700
/** Now and then somebody cannot sit still. */
const STIR_MS = 2300
const OWN_UP_MS = 3400
const PARTY_MS = 6200
/** When the cake is cut, and how soon the next one gets a piece. */
const CUT_MS = 1500
const SLICE_MS = 260

const pause = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms))
const style = (vars: Record<string, string | number>): CSSProperties => vars as CSSProperties

/** Looks after one-off movements: the same thing touched twice moves twice. */
function useStir() {
  const [stir, setStir] = useState({ at: -1, times: 0 })
  const stirUp = useCallback((at: number) => setStir((now) => ({ at, times: now.times + 1 })), [])
  return { stir, stirUp }
}
/** Two ways to stir that take turns: that way it starts again without anything being drawn afresh. */
const stirred = (stir: { at: number; times: number }, at: number): string =>
  stir.at !== at ? '' : stir.times % 2 ? 'stir' : 'stir too'

/** Each has a voice of its own. */
const mumble = ({ colour, eyes }: Monster) => sfx.mumble((COLOURS.indexOf(colour) + (eyes - 1) / 3) / COLOURS.length)

/** What a monster is like, for whoever cannot see it. */
const describe = ({ name, colour, eyes, hat, glasses, coat, holds, number, foot }: Monster): string =>
  [
    name,
    colour,
    `${eyes} ${eyes === 1 ? 'eye' : 'eyes'}`,
    hat && 'a hat',
    glasses && 'glasses',
    coat !== 'plain' && coat,
    holds,
    number !== null && `number ${number}`,
    foot && `${foot} under its feet`,
  ]
    .filter(Boolean)
    .join(', ')

/** Something in the room that moves when it is touched, just for fun. */
function Bit({ className, sound, children }: { className: string; sound: () => void; children?: ReactNode }) {
  const { stir, stirUp } = useStir()
  return (
    <button
      className={`det-bit ${className}`}
      tabIndex={-1}
      aria-hidden="true"
      onClick={() => {
        unlockAudio()
        sound()
        stirUp(0)
      }}
    >
      <span className={stirred(stir, 0)}>{children}</span>
    </button>
  )
}

/** The living room. Whoever goes home walks past the window. */
function Room({
  passing,
  abreast = false,
  crime,
}: {
  passing: readonly Monster[]
  /** They all went at once, so there has to be some room between them. */
  abreast?: boolean
  crime?: CrimeId
}) {
  return (
    <>
      <div className="det-wall" aria-hidden="true" />
      <div className="det-window" aria-hidden="true">
        <svg viewBox="0 0 120 110" preserveAspectRatio="xMidYMax slice">
          <path d="M0 0H120V110H0Z" fill="#a9ddff" />
          <circle cx={97} cy={20} r={10} fill="#ffe27a" />
          <path d="M16 30a7 7 0 0 1 3-13a11 11 0 0 1 20-1a8 8 0 0 1 9 14z" fill="#fff" />
          <path d="M-5 84Q28 50 62 76T130 62V110H-5Z" fill="#a5dc8c" />
          <path d="M78 66v-20l13-12 13 12v20z" fill="#ffe3bd" />
          <path d="M74 48l17-17 17 17z" fill="#e5796b" />
          <path d="M87 66v-12h8v12z" fill="#a8733d" />
          <path d="M-5 92Q40 78 125 88V110H-5Z" fill="#7ec96a" />
          <path d="M-5 100Q60 88 125 97V110H-5Z" fill="#f1d9ae" />
        </svg>
        {passing.map((monster, i) => (
          <span key={monster.name} className="det-passer" style={style({ '--late': abreast ? i : 0 })}>
            <MonsterArt monster={monster} pose="wave" />
          </span>
        ))}
        <i />
      </div>
      {crime && (
        <Bit className="det-spot" sound={sfx.knock}>
          <CrimeScene crime={crime} />
        </Bit>
      )}
      <div className="det-floor" aria-hidden="true" />
      <div className="det-rug" aria-hidden="true" />
    </>
  )
}

/** She sleeps on the rug. When she is stroked she looks up for a moment. */
function Cat() {
  const [up, setUp] = useState(0)
  useEffect(() => {
    if (up === 0) return
    const timer = setTimeout(() => setUp(0), 2200)
    return () => clearTimeout(timer)
  }, [up])
  return (
    <button
      className="det-pet"
      tabIndex={-1}
      aria-hidden="true"
      onClick={() => {
        unlockAudio()
        sfx.purr()
        setUp(up + 1)
      }}
    >
      <Figure who="cat" pose={up > 0 ? 'sit' : 'sleep'} />
    </button>
  )
}

/** Where a monster sits: with the others in one row, or, on a high screen, half of them in front. */
function seat(i: number, count: number, inRow: boolean) {
  const back = inRow ? count : Math.ceil(count / 2)
  const front = i >= back
  return {
    front,
    vars: style({
      '--one': i - (count - 1) / 2,
      '--two': front ? i - back - (count - back - 1) / 2 : i - (back - 1) / 2,
      '--i': i,
    }),
  }
}
const seats = (count: number, inRow: boolean) => style({ '--n': count, '--back': inRow ? count : Math.ceil(count / 2) })

/** How everything stands. */
type View = {
  /** Comparing footprints, choosing a question, or sending them home. */
  phase: 'print' | 'ask' | 'send'
  /** What is known so far. The last one is what it is about. */
  known: readonly Clue[]
  /** Who has gone, in that order. */
  gone: readonly number[]
  /** Which questions have been asked. */
  asked: readonly number[]
  /** The foot that lies on the print. */
  foot: number | null
  /** What the bear has just said. */
  nod: boolean | null
  /** She has had help with a number: the row of numbers stays there. */
  counting: boolean
  found: boolean
}

function CaseJob({ one, ...round }: JobProps & { one: Case }) {
  const { kind, line, culprit, clues, questions, print, crime, inRow } = one
  const [view, setView] = useState<View>(() => ({
    phase: print ? 'print' : kind === 'ask' ? 'ask' : 'send',
    known: print ? [] : clues.slice(0, 1),
    gone: [],
    asked: [],
    foot: null,
    nod: null,
    counting: false,
    found: false,
  }))
  const at = useRef(view)
  /** Something is under way, and then it goes on by itself. */
  const moving = useRef(false)
  const { stir, stirUp } = useStir()
  /** Who has just been sent home wrongly: shakes its head. */
  const [no, setNo] = useState(-1)
  const { asleep, dozing, sleep, wake } = useNap()
  const { now, mood, coaching, say, wait, rest, alive, enjoy, slip, goOn, bar } = useJob(
    { key: one.key, say: openSay(one, round.index === 0), guide: one.guide, asked: () => wake() },
    round,
    (say) => together(say),
  )

  const turn = (next: Partial<View>) => {
    at.current = { ...at.current, ...next }
    setView(at.current)
  }
  const there = ({ gone }: View): number[] => line.map((_, i) => i).filter((i) => !gone.includes(i))
  /** Who can go home, as far as is known. */
  const going = (then: View): number[] => {
    const clue = then.known.at(-1)
    return clue && then.phase === 'send' ? homeward(clue, line, there(then)) : []
  }
  /** The question that sends home most of those who are left. */
  const bestQuestion = (then: View): number => {
    const left = there(then)
    const gain = questions.map((asked, i) =>
      then.asked.includes(i) ? -1 : homeward(answerTo(asked, line, culprit), line, left).length,
    )
    return gain.indexOf(Math.max(...gain))
  }

  function together(say: Say) {
    wake()
    // It goes on in a moment, and then the hand is there.
    if (moving.current) return
    turn({ foot: null, counting: true })
    const { phase, known } = at.current
    const words = phase === 'print' ? LOOK_PRINT : phase === 'ask' ? ASK : known.at(-1)!.say
    void say(`${words} ${TAP_HERE}`, true)
  }

  /** Something new to listen to. Nobody can be tapped until it has been heard. */
  const listen = (words: string, again = words) => {
    moving.current = false
    goOn(again)
    if (now.current.coaching) {
      together(say)
      return
    }
    sleep(Infinity)
    void say(words).then(() => {
      if (alive()) wake()
    })
    wait()
  }

  const ownUp = () => {
    moving.current = true
    turn({ found: true, nod: null })
    sfx.peekaboo()
    enjoy(CRIMES[crime].mine, OWN_UP_MS)
  }

  const nextClue = () => {
    const clue = clues[at.current.known.length]
    turn({ known: [...at.current.known, clue], counting: false })
    sfx.star()
    listen(`${NEXT} ${askSay(kind, clue)}`, askSay(kind, clue))
  }

  const sendHome = async (i: number) => {
    const clue = at.current.known.at(-1)!
    turn({ gone: [...at.current.gone, i] })
    sfx.trot()
    const heard = say(byeSay(clue, line, i), true)
    if (going(at.current).length > 0) {
      if (!now.current.coaching) wait()
      return
    }
    moving.current = true
    rest()
    await Promise.all([heard, pause(BYE_MS)])
    if (!alive()) return
    if (there(at.current).length === 1) ownUp()
    else if (kind === 'ask') {
      turn({ phase: 'ask', nod: null })
      listen(ASK_MORE)
    } else nextClue()
  }

  /** With one clue she says who it was, and everybody else can go. */
  const accuse = (i: number) => {
    const clue = at.current.known[0]
    if (i === culprit) {
      turn({ gone: line.map((_, k) => k).filter((k) => k !== culprit) })
      sfx.trot()
      ownUp()
      return
    }
    sleep(NAP_MS)
    turn({ gone: [...at.current.gone, i] })
    void slip(notMeSay(clue, line, i))
  }

  const tapMonster = (i: number) => {
    const s = now.current
    unlockAudio()
    if (at.current.gone.includes(i)) return
    const { phase, known, found } = at.current
    const quiet = found || moving.current || phase !== 'send' || (!s.coaching && dozing())
    const expected = kind === 'one' ? culprit : going(at.current)[0]
    if (quiet || (s.coaching && i !== expected)) {
      // Not now: it says something in its own language, and stays.
      mumble(line[i])
      stirUp(i)
      return
    }
    if (kind === 'one') {
      accuse(i)
      return
    }
    const clue = known.at(-1)!
    if (!clue.fits(line, i)) {
      void sendHome(i)
      return
    }
    sleep(NAP_MS)
    setNo(i)
    turn({ counting: true })
    void slip(waitSay(clue, line, i))
  }

  const tryFoot = async (i: number) => {
    const s = now.current
    unlockAudio()
    if (moving.current || at.current.foot !== null || (s.coaching ? print!.feet[i] !== print!.foot : dozing())) {
      sfx.tap()
      return
    }
    turn({ foot: i })
    if (print!.feet[i] !== print!.foot) {
      sleep(Infinity)
      await slip(FOOT_NO)
      if (!alive() || s.coaching) return
      turn({ foot: null })
      wake()
      return
    }
    moving.current = true
    rest()
    sfx.star()
    await Promise.all([say(FOOT_FITS, true), pause(FIT_MS)])
    if (!alive()) return
    turn({ phase: 'send', known: clues.slice(0, 1), foot: null })
    listen(askSay(kind, clues[0]))
  }

  const askIt = async (i: number) => {
    const s = now.current
    unlockAudio()
    const { phase, known, asked } = at.current
    const answered = known[asked.indexOf(i)]
    if (answered) {
      // She wants to hear once more what the bear said.
      tell(answered.say)
      return
    }
    if (
      moving.current ||
      phase !== 'ask' ||
      asked.includes(i) ||
      (s.coaching ? i !== bestQuestion(at.current) : dozing())
    ) {
      sfx.tap()
      return
    }
    moving.current = true
    rest()
    sfx.flip()
    turn({ asked: [...asked, i], nod: null })
    await Promise.all([say(questions[i].ask, true), pause(600)])
    if (!alive()) return
    const answer = answerTo(questions[i], line, culprit)
    const yes = answer === questions[i].yes
    turn({ known: [...known, answer], nod: yes, phase: 'send' })
    if (yes) sfx.star()
    else sfx.knock()
    const out = going(at.current).length
    if (out > 0) {
      const good = out > 1 && out * 2 >= there(at.current).length ? `${GOOD} ` : ''
      listen(`${answerSay(questions[i], answer)} ${good}${SEND}`, askSay(kind, answer))
      return
    }
    await say(`${answerSay(questions[i], answer)} ${NOBODY}`, true)
    if (!alive()) return
    turn({ phase: 'ask', nod: null })
    listen(ASK_MORE)
  }

  // Now and then somebody cannot sit still. Only for a moment at a time: an endless wriggle would tire the eyes.
  const still = mood === 'happy' || coaching
  useEffect(() => {
    if (still) return
    const timer = setInterval(() => {
      const left = line.map((_, i) => i).filter((i) => !at.current.gone.includes(i))
      stirUp(left[Math.floor(Math.random() * left.length)])
    }, STIR_MS)
    return () => clearInterval(timer)
  }, [still, stirUp, line])

  /** Says something short that belongs to the picture, but never into a question. */
  const tell = (words: string) => {
    unlockAudio()
    sfx.tap()
    if (now.current.busy || now.current.coaching || moving.current || dozing()) return
    void speak(words)
    wait()
  }

  const { phase, known, gone, asked, foot, nod, counting, found } = view
  const clue = known.at(-1)
  const pointed = !coaching || phase !== 'send' || found ? -1 : kind === 'one' ? culprit : (going(view)[0] ?? -1)
  const text = phase === 'print' ? LOOK_PRINT : phase === 'ask' ? ASK : (clue?.say ?? openText(one))
  const pose = (i: number): Pose => (gone.includes(i) ? 'wave' : found && i === culprit ? 'shy' : 'sit')
  return (
    <div className="screen det">
      <TopBar prompt={text} {...bar} />
      <main className="det-body">
        <div
          className={`det-scene ${inRow ? 'line' : 'rows'} ${kind === 'ask' ? 'asks' : kind === 'number' ? 'counts' : ''} ${asleep ? 'hush' : ''}`}
          style={seats(line.length, inRow)}
        >
          <Room passing={gone.map((i) => line[i])} abreast={kind === 'one'} crime={crime} />
          <div className={`det-board ${kind === 'ask' ? 'asking' : ''}`}>
            {kind === 'ask'
              ? questions.map((one, i) => {
                  const order = asked.indexOf(i)
                  const yes = order >= 0 && order < known.length ? known[order] === one.yes : null
                  const hand = coaching && phase === 'ask' && bestQuestion(view) === i
                  return (
                    <button
                      key={one.ask}
                      className={`det-card ${order >= 0 ? 'used' : ''} ${hand ? 'pointed' : ''} ${phase === 'ask' && order < 0 ? 'open' : ''}`}
                      onClick={() => void askIt(i)}
                      aria-label={one.ask}
                    >
                      <SignArt sign={{ pics: one.sign.pics }} />
                      {yes !== null && <b className={yes ? 'yes' : 'no'}>{yes ? '✓' : '✗'}</b>}
                      {hand && <Hand className="det-hand" />}
                    </button>
                  )
                })
              : clues.map((one, i) =>
                  i < known.length ? (
                    <ClueCard key={i} clue={one} lit={i === known.length - 1 && !found} onTap={() => tell(one.say)} />
                  ) : (
                    <span key={i} className="det-card empty" />
                  ),
                )}
          </div>
          <div className="det-sofa" aria-hidden="true" />
          {line.map((monster, i) => {
            const { front, vars } = seat(i, line.length, inRow)
            const off = gone.includes(i)
            return (
              <button
                key={monster.name}
                className={`det-mon ${front ? 'front' : 'back'} ${off ? 'off' : ''} ${pointed === i ? 'pointed' : ''} ${found && i === culprit ? 'mine' : ''}`}
                style={vars}
                data-who={i}
                onClick={() => tapMonster(i)}
                disabled={off}
                aria-label={describe(monster)}
              >
                <i className="det-pouf" />
                <span className={`det-who ${no === i && mood === 'no' ? 'no' : stirred(stir, i)}`}>
                  <MonsterArt monster={monster} pose={pose(i)} took={crime} />
                </span>
                {pointed === i && <Hand className="det-hand" />}
              </button>
            )
          })}
          <div className="det-case">
            <Bit className="det-star" sound={() => sfx.mumble(1)}>
              <DetectiveStar mood={found ? 'cheer' : mood === 'no' ? 'think' : 'happy'} />
            </Bit>
            <button
              className={`det-missing ${found || (counting && clue?.test) ? 'over' : ''}`}
              onClick={() => tell(CRIMES[crime].say)}
              aria-label={CRIMES[crime].say}
            >
              <img src={emojiUrl(CRIMES[crime].emoji)} alt="" draggable={false} />
              <b>?</b>
            </button>
          </div>
          {kind !== 'ask' && !(counting && clue?.test) && <Cat />}
          {kind === 'ask' && (
            <div className={`det-bear ${nod === null ? '' : nod ? 'yes' : 'no'}`}>
              <Figure who="bear" pose={nod ? 'cheer' : 'stand'} wears="shirt-blue" />
              {nod !== null && <b className={nod ? 'yes' : 'no'}>{nod ? '✓' : '✗'}</b>}
            </div>
          )}
          {counting && clue?.test && !found && (
            <Numbers test={clue.test} upTo={line.some((m) => m.number! > 10) ? 20 : 10} />
          )}
          {phase === 'print' && print && (
            <div className="det-lens">
              <div className="det-ring">
                <span className="det-print" style={style({ '--turn': `${print.turn}deg` })}>
                  <svg viewBox="-3 -3 106 106" aria-hidden="true">
                    <Sole foot={print.foot} mud />
                  </svg>
                </span>
                {foot !== null && (
                  <span
                    key={foot}
                    className={`det-print over ${print.feet[foot] === print.foot ? 'fits' : 'not'}`}
                    style={style({ '--turn': `${print.turn}deg` })}
                  >
                    <svg viewBox="-3 -3 106 106" aria-hidden="true">
                      <Sole foot={print.feet[foot]} />
                    </svg>
                  </span>
                )}
              </div>
              <div className="det-feet">
                {print.feet.map((one, i) => {
                  const hand = coaching && one === print.foot && foot === null
                  return (
                    <button
                      key={one}
                      className={`det-foot ${foot === i ? 'away' : ''} ${hand ? 'pointed' : ''}`}
                      onClick={() => void tryFoot(i)}
                      aria-label={`Foot ${i + 1}: ${one}`}
                    >
                      <svg viewBox="-3 -3 106 106" aria-hidden="true">
                        <Sole foot={one} />
                      </svg>
                      {hand && <Hand className="det-hand" />}
                    </button>
                  )
                })}
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  )
}

/** All numbers in their order, and those it could be stand out. */
const Numbers = ({ test, upTo }: { test: (n: number) => boolean; upTo: number }) => (
  <div className={`det-numbers ${upTo > 10 ? 'two' : ''}`} aria-hidden="true">
    {Array.from({ length: upTo }, (_, i) => i + 1).map((n) => (
      <i key={n} className={test(n) ? 'on' : ''}>
        {n}
      </i>
    ))}
  </div>
)

/** The end: nobody is cross, and there is a new cake for everybody. */
function Party({
  round,
  marks,
  onHome,
  onDone,
}: {
  round: readonly Case[]
  marks: (boolean | null)[]
  onHome: () => void
  onDone: () => void
}) {
  const { say, talking, caption } = useSay()
  const alive = useAlive()
  const later = useLater()
  const { stir, stirUp } = useStir()
  /** How many have their piece. */
  const [served, setServed] = useState(0)
  const guests = round.map(({ line, culprit }): Monster => ({ ...line[culprit], number: null, foot: null }))
  useMount(() => {
    sfx.win()
    guests.forEach((_, i) =>
      later(
        () => {
          setServed(i + 1)
          sfx.pop()
        },
        CUT_MS + i * SLICE_MS,
      ),
    )
    later(sfx.munch, CUT_MS + guests.length * SLICE_MS + 500)
    void Promise.all([say(PARTY, true), pause(PARTY_MS)]).then(() => {
      if (alive()) onDone()
    })
  })
  return (
    <div className="screen det">
      <TopBar
        onHome={onHome}
        prompt={PARTY}
        caption={caption}
        talking={talking}
        onReplay={() => void say(PARTY, true)}
        marks={marks}
        current={round.length}
      />
      <main className="det-body">
        <div className="det-scene rows party" style={seats(guests.length, false)}>
          <Room passing={[]} />
          {(['duck', 'sailboat'] as const).map((picture, i) => (
            <Bit key={picture} className={`det-frame ${picture}`} sound={() => sfx.hop(3 + i)}>
              <svg viewBox="0 0 80 74">
                <path d="M40 2L26 16M40 2L54 16" stroke="#9a6a38" strokeWidth={2.5} />
                <rect x={4} y={16} width={72} height={56} rx={5} fill="#fff8e8" stroke="#c98d3f" strokeWidth={6} />
                <image href={emojiUrl(picture)} x={21} y={25} width={38} height={38} />
              </svg>
            </Bit>
          ))}
          <div className="det-bunting" aria-hidden="true">
            {['#ff8fab', '#ffd34f', '#7cc4ff', '#8fd97a', '#c5a3ff', '#ff9c50', '#ff8fab', '#ffd34f', '#7cc4ff'].map(
              (paint, i) => (
                <i key={i} style={style({ '--paint': paint })} />
              ),
            )}
          </div>
          <div className="det-sofa" aria-hidden="true" />
          {guests.map((monster, i) => {
            const { front, vars } = seat(i, guests.length, false)
            return (
              <button
                key={i}
                className={`det-mon ${front ? 'front' : 'back'} glad`}
                style={vars}
                onClick={() => {
                  unlockAudio()
                  mumble(monster)
                  stirUp(i)
                  void speak(tickled(monster))
                }}
                aria-label={describe(monster)}
              >
                <i className="det-pouf" />
                <span className={`det-who ${stirred(stir, i)}`}>
                  <MonsterArt monster={monster} pose="wave" />
                </span>
                {served > i && (
                  <span className="det-slice">
                    <Slice />
                  </span>
                )}
              </button>
            )
          })}
          <div className="det-case">
            <Bit className="det-star" sound={() => sfx.mumble(1)}>
              <DetectiveStar mood="cheer" />
            </Bit>
          </div>
          <Bit className="det-cake" sound={sfx.pop}>
            <Cake />
          </Bit>
        </div>
      </main>
    </div>
  )
}

/** A piece for each of them, on a plate. */
const Slice = () => (
  <svg viewBox="0 0 80 56">
    <ellipse cx={40} cy={47} rx={37} ry={8} fill="#fff" stroke="#b9c3da" strokeWidth={2.5} />
    <path d="M12 24L66 12Q72 20 68 30V46H12Z" fill="#ffd98a" stroke="#c98d3f" strokeWidth={2} strokeLinejoin="round" />
    <path d="M12 33h56v5H12z" fill="#ff9dbb" />
    <path d="M10 26L66 11Q74 19 69 27z" fill="#fff6ea" stroke="#e0c9ae" strokeWidth={2} strokeLinejoin="round" />
    <circle cx={50} cy={13} r={6} fill="#e5485d" />
  </svg>
)

const Cake = () => (
  <svg viewBox="0 0 160 150">
    <ellipse cx={80} cy={138} rx={74} ry={10} fill="#e4e9f5" stroke="#b9c3da" strokeWidth={2.5} />
    <path d="M18 92h124v40q-62 14-124 0z" fill="#ffb3c7" />
    <path d="M18 92h124v14q-8 12-16 0t-16 0-16 0-16 0-16 0-16 0-16 0-12-2z" fill="#fff6ea" />
    <path d="M38 52h84v36q-42 10-84 0z" fill="#ffd98a" />
    <path d="M38 52h84v11q-7 11-14 0t-14 0-14 0-14 0-14 0-14 0z" fill="#fff6ea" />
    <ellipse cx={80} cy={52} rx={42} ry={8} fill="#fffaf2" />
    <ellipse cx={80} cy={91} rx={62} ry={9} fill="#fffaf2" opacity={0.5} />
    {[50, 70, 90, 110].map((x, i) => (
      <g key={x}>
        <path
          d={`M${x} 50V28`}
          stroke={['#7cc4ff', '#ff8fab', '#8fd97a', '#c5a3ff'][i]}
          strokeWidth={6}
          strokeLinecap="round"
        />
        <path d={`M${x} 24q-6-7 0-15 6 8 0 15z`} fill="#ffb52e" />
      </g>
    ))}
    {[34, 58, 82, 106, 130].map((x) => (
      <circle key={x} cx={x} cy={119} r={6} fill="#e5485d" />
    ))}
  </svg>
)

export function DetectiveGame({ onFinish, onHome }: Props) {
  const [round] = useState(() => makeDetectiveRound(getState().games.detective.level, Math.random, itemWeight))
  const [over, setOver] = useState(false)
  const result = useRef<RoundResult | null>(null)
  const jobs = useJobs(round.length, onHome, (done) => {
    result.current = done
    setOver(true)
  })
  /** Once only: the party goes on behind the celebration. Going home from it is the end of a round that is over. */
  const done = () => {
    if (!result.current) return
    onFinish(result.current)
    result.current = null
  }
  if (over) return <Party round={round} marks={jobs.marks} onHome={done} onDone={done} />
  return <CaseJob key={jobs.index} one={round[jobs.index]} {...jobs} />
}
