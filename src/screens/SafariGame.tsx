/**
 * Animal Safari: Twinkle's jeep stops where animals look out from behind
 * the bushes. There is a clue, she taps the animal it is about, and it is
 * a photo for the album. An animal that is not the one says why not.
 */
import { useRef, useState, type CSSProperties } from 'react'
import { Hand } from '../components/Hand'
import { Jeep } from '../components/Jeep'
import { TopBar } from '../components/TopBar'
import { emojiName, emojiUrl, type EmojiId } from '../data/emoji'
import { yes } from '../games/phrases'
import { ALBUM_SAY, ONE_MORE, PHOTOS, makeSafari, notThatOneSay, type Sight } from '../games/safari'
import { useLater, useMount } from '../lib/hooks'
import { buzz, sfx, unlockAudio } from '../lib/sfx'
import { getState, itemWeight, markGuided, needsGuide, outcomeFor, recordItem, type RoundResult } from '../lib/store'
import { useIdle, useNap, useSay } from '../lib/talk'
import '../styles/safari.css'

type Props = {
  onFinish: (result: RoundResult) => void
  onHome: () => void
}

const IDLE_MS = [11000, 12000]
/** The animals hide at least this long after a wrong one. */
const NAP_MS = 1500
/** This many wrong animals in a round, and it was tapping them all: no stars for that. */
const WILD = 7
/** The photo is looked at for this long, at least. */
const PHOTO_MS = 1700
const STORE_MS = 480
const DRIVE_MS = 950

/** Where flat-topped trees stand on the furthest hill, in the measures of its drawing. */
const TREES = [
  [60, 66, 0.8],
  [270, 74, 1],
  [430, 90, 0.75],
  [560, 48, 0.9],
  [800, 74, 1],
  [950, 104, 0.75],
  [1050, 44, 0.9],
]

const Hills = () => (
  <div className="safari-hills" aria-hidden="true">
    <svg viewBox="0 0 1200 300" preserveAspectRatio="none">
      <path d="M0 90Q120 20 260 70T520 60T800 74T1040 50T1200 80V300H0z" fill="#c9dd8c" />
    </svg>
    {TREES.map(([x, y, size]) => (
      <svg
        key={x}
        className="safari-tree"
        viewBox="-40 0 80 100"
        style={{ left: `${x / 12}%`, bottom: `${100 - (y + 8) / 3}%`, '--tree': size } as CSSProperties}
      >
        <path d="M0 100V48M0 66l-14 -18M0 60l13 -16" stroke="#9a7348" strokeWidth={5} strokeLinecap="round" />
        <ellipse cx={-10} cy={42} rx={28} ry={10} fill="#7fb04c" />
        <ellipse cx={11} cy={35} rx={28} ry={11} fill="#8dbd57" />
      </svg>
    ))}
    <svg viewBox="0 0 1200 300" preserveAspectRatio="none">
      <path d="M0 150Q160 100 330 140T660 130T960 146T1200 128V300H0z" fill="#b3d17a" />
      <path d="M0 214Q200 180 420 208T820 200T1200 212V300H0z" fill="#9fc566" />
    </svg>
  </div>
)

const Bush = () => (
  <svg className="spot-cover" viewBox="0 0 120 52" aria-hidden="true">
    <path d="M6 48Q-2 30 16 26 18 10 36 15 46 2 62 11 78 2 88 16 106 12 107 28 122 34 114 48z" fill="#5fa845" />
    <path d="M16 48Q12 38 26 36 32 26 46 31 58 22 72 31 86 26 92 37 106 38 104 48z" fill="#4c9336" />
    <ellipse cx={60} cy={48} rx={56} ry={4} fill="#3f7d2c" opacity={0.35} />
  </svg>
)

const Pond = () => (
  <svg className="spot-cover" viewBox="0 0 120 52" aria-hidden="true">
    <path d="M2 34Q4 18 30 20 60 12 92 20 118 20 118 34 114 50 60 51 6 50 2 34z" fill="#53b3e6" />
    <path
      d="M22 34q8 -5 16 0t16 0M64 41q8 -5 16 0t16 0"
      fill="none"
      stroke="#c6ebff"
      strokeWidth={3}
      strokeLinecap="round"
    />
  </svg>
)

/** The crocodile is drawn from above with its head down, which a bush would hide. */
const Animal = ({ id, named = false }: { id: EmojiId; named?: boolean }) => (
  <img
    src={emojiUrl(id)}
    alt={named ? emojiName(id) : ''}
    className={id === 'crocodile' ? 'head-up' : undefined}
    draggable={false}
  />
)

function Photo({ of, className = '' }: { of: EmojiId[]; className?: string }) {
  return (
    <figure className={`photo has-${of.length} ${className}`}>
      <div className="photo-picture">
        {of.map((id) => (
          <Animal key={id} id={id} />
        ))}
      </div>
      <figcaption>{of.map(emojiName).join(' + ')}</figcaption>
    </figure>
  )
}

export function SafariGame({ onFinish, onHome }: Props) {
  const [round] = useState<Sight[]>(() => makeSafari(getState().games.safari.level, Math.random, itemWeight))
  const [index, setIndex] = useState(0)
  const [found, setFound] = useState<number[]>([])
  const [wrong, setWrong] = useState<number | null>(null)
  const [flash, setFlash] = useState(0)
  const [photo, setPhoto] = useState<'none' | 'up' | 'stored'>('none')
  const [album, setAlbum] = useState<EmojiId[][]>([])
  const [driving, setDriving] = useState(false)
  const [shown, setShown] = useState(false)
  const [marks, setMarks] = useState<(boolean | null)[]>(() => Array.from({ length: PHOTOS }, () => null))
  const [glow, setGlow] = useState(false)
  const [guiding, setGuiding] = useState(false)
  const { say, talking, caption } = useSay()
  const { asleep, dozing, sleep, wake } = useNap()
  const { watch, rest } = useIdle()
  const later = useLater()

  const now = useRef({
    index: 0,
    found: [] as number[],
    clean: true,
    firstTime: false,
    misses: 0,
    wrong: 0,
    busy: true,
    done: false,
    marks: Array.from({ length: PHOTOS }, () => null) as (boolean | null)[],
  })

  const sight = () => round[now.current.index]
  const guideOf = (one: Sight) => `safari-${one.kind}`
  const wait = (stage = 0) => {
    watch(
      () => {
        const s = now.current
        if (s.done || s.busy) return
        if (stage >= 1) {
          if (!s.firstTime) s.clean = false
          setGlow(true)
        }
        void say(stage >= 1 ? sight().hint : sight().say)
        wait(stage + 1)
      },
      IDLE_MS[Math.min(stage, IDLE_MS.length - 1)],
    )
  }

  const start = (i: number) => {
    const s = now.current
    s.index = i
    s.found = []
    s.clean = true
    s.misses = 0
    s.busy = false
    s.firstTime = needsGuide(guideOf(round[i]))
    setIndex(i)
    setFound([])
    setWrong(null)
    setPhoto('none')
    setDriving(false)
    setGlow(false)
    setGuiding(s.firstTime)
    sleep(Infinity)
    void say(round[i].say).then(() => {
      if (!s.done && s.index === i && !s.busy) wake()
    })
    wait()
  }

  useMount(() => start(0))

  const finish = () => {
    const s = now.current
    s.done = true
    rest()
    const clean = s.marks.filter(Boolean).length
    const wild = s.wrong >= WILD
    onFinish({
      asked: PHOTOS,
      firstTry: clean,
      stars: wild ? 0 : clean,
      wild,
      outcome: outcomeFor(PHOTOS, clean),
      earned: !wild && clean * 5 >= PHOTOS * 3,
    })
  }
  /** Going home when everything is done is the end of a round that is over: its stars are hers. */
  const home = () => (now.current.marks.includes(null) ? onHome() : finish())

  /** The photo goes into the album, and the jeep goes on. */
  const onwards = () => {
    const s = now.current
    const one = sight()
    setPhoto('stored')
    later(() => {
      setAlbum((was) => [...was, one.right.map((at) => one.animals[at])])
      sfx.pop()
      setPhoto('none')
      if (s.index + 1 < round.length) {
        setDriving(true)
        later(() => start(s.index + 1), DRIVE_MS)
        return
      }
      setShown(true)
      sfx.star()
      const looked = new Promise<void>((resolve) => later(resolve, 2600))
      void Promise.all([say(ALBUM_SAY), looked]).then(finish)
    }, STORE_MS)
  }

  /** All that were asked for are in the picture. */
  const develop = (last: number) => {
    const s = now.current
    const one = sight()
    s.busy = true
    rest()
    sleep(Infinity)
    setGlow(false)
    setGuiding(false)
    s.marks = s.marks.map((m, i) => (i === s.index ? s.clean || s.firstTime : m))
    setMarks(s.marks)
    if (s.firstTime) markGuided(guideOf(one))
    else recordItem(one.key, !s.clean)
    later(() => {
      setPhoto('up')
      sfx.correct()
      buzz()
    }, 420)
    const seen = new Promise<void>((resolve) => later(resolve, 420 + PHOTO_MS))
    void Promise.all([say(`${yes(Math.random)} ${one.facts[last]}`, true), seen]).then(onwards)
  }

  const tap = (at: number) => {
    const s = now.current
    if (s.done || s.busy || dozing() || s.found.includes(at)) return
    unlockAudio()
    const one = sight()
    if (one.right.includes(at)) {
      s.found = [...s.found, at]
      s.misses = 0
      setFound(s.found)
      setFlash((n) => n + 1)
      setWrong(null)
      setGlow(false)
      sfx.shutter()
      if (s.found.length === one.right.length) {
        develop(at)
        return
      }
      void say(`${one.facts[at]} ${ONE_MORE}`, true)
      wait()
      return
    }
    s.misses++
    s.wrong++
    if (!s.firstTime) s.clean = false
    const stuck = s.misses >= 2
    setWrong(at)
    sfx.wrong()
    sleep(NAP_MS)
    later(() => setWrong((was) => (was === at ? null : was)), 700)
    void say(stuck ? `${notThatOneSay(one, at)} ${one.hint}` : notThatOneSay(one, at), true)
    if (stuck) setGlow(true)
    wait(stuck ? 1 : 0)
  }

  const replay = () => {
    const s = now.current
    if (s.done || s.busy) return
    unlockAudio()
    void say(sight().say).then(() => {
      if (!s.busy && !s.done) wake()
    })
    wait()
  }

  const showMe = () => {
    const s = now.current
    if (s.done || s.busy) return
    unlockAudio()
    if (!s.firstTime) s.clean = false
    wake()
    setGlow(true)
    void say(sight().hint, true)
    wait(1)
  }

  const current = round[index]
  const helping = (glow || guiding) && !asleep
  const next = current.right.filter((at) => !found.includes(at))

  return (
    <div className="screen safari">
      <TopBar
        onHome={home}
        prompt={current.text}
        caption={caption}
        onReplay={replay}
        talking={talking}
        onShowMe={showMe}
        marks={marks}
        current={Math.min(index, PHOTOS - 1)}
      />
      <main className="safari-body" style={{ '--stop': index + (driving ? 1 : 0) } as CSSProperties}>
        <Hills />
        <div className="safari-view">
          {current.riddle && !shown && (
            <p className={`signpost ${driving ? 'passing' : ''}`} key={`sign-${index}`}>
              {current.riddle.map((line) => (
                <span key={line}>{line}</span>
              ))}
            </p>
          )}
          {!shown && (
            <div className="spots-box">
              <div
                key={index}
                className={`spots of-${current.animals.length} ${asleep ? 'asleep' : ''} ${driving ? 'passing' : ''}`}
              >
                {current.animals.map((id, at) => {
                  const lit = helping && next.includes(at)
                  return (
                    <button
                      key={id}
                      className={`spot ${wrong === at ? 'shake' : ''} ${lit ? 'lit' : ''} ${found.includes(at) ? 'snapped' : ''}`}
                      style={{ '--nth': at } as CSSProperties}
                      onClick={() => tap(at)}
                      disabled={found.includes(at) || photo !== 'none' || driving}
                      aria-label={emojiName(id)}
                    >
                      <span className="spot-animal">
                        <Animal id={id} />
                      </span>
                      {current.ponds[at] ? <Pond /> : <Bush />}
                      {found.includes(at) && <span className="viewfinder" />}
                      {guiding && lit && at === next[0] && <Hand className="spot-hand" />}
                    </button>
                  )
                })}
              </div>
            </div>
          )}
          {photo !== 'none' && (
            <div className={`photo-table ${photo}`}>
              <Photo of={current.right.map((at) => current.animals[at])} />
            </div>
          )}
          {shown && (
            <div className="photo-wall">
              {album.map((of, i) => (
                <Photo key={i} of={of} />
              ))}
            </div>
          )}
        </div>
        <div className="safari-road">
          <Jeep driving={driving} mood={photo === 'up' || shown ? 'cheer' : 'happy'} />
          {current.picture && !driving && !shown && (
            <span className="jeep-sign" key={index}>
              <img src={emojiUrl(current.picture)} alt="" draggable={false} />
            </span>
          )}
          <ol className="album" aria-label="Your photos">
            {Array.from({ length: PHOTOS }, (_, i) => (
              <li key={i} className={album[i] ? 'full' : ''}>
                {album[i]?.map((id) => (
                  <Animal key={id} id={id} named />
                ))}
              </li>
            ))}
          </ol>
        </div>
        {flash > 0 && <div key={flash} className="flash" />}
      </main>
    </div>
  )
}
