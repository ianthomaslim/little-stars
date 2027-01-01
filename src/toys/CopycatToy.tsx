/**
 * Copycats. Somebody listens, and says back whatever she says: the parrot a little higher, the bear very low, the bat
 * backwards. Whoever is tapped next says the same again in a voice of their own. On the cards are things that are fun
 * to say, in three languages. Without a microphone they say back what Twinkle reads from the cards.
 *
 * What she says is forgotten with the next thing she says. Nothing of it is stored, and nothing is sent.
 */
import { useCallback, useEffect, useRef, useState } from 'react'
import { TopBar } from '../components/TopBar'
import { emojiUrl } from '../data/emoji'
import { bufferOf } from '../lib/clips'
import { useAlive, useLater, useMount } from '../lib/hooks'
import { audio, sfx, unlockAudio } from '../lib/sfx'
import { stopSpeaking } from '../lib/speech'
import { useClips, useSay } from '../lib/talk'
import {
  cleanCopycat,
  COPYCATS,
  inVoice,
  MOUTH_MS,
  mouthOf,
  onlyWords,
  VOICES,
  type Copycat,
  type Kept,
} from './copycat'
import { CopycatArt } from './CopycatArt'
import {
  BAHASA_CARDS,
  COPYCAT_NAMES,
  COPYCAT_SAYS,
  ENGLISH_CARDS,
  MANDARIN_CARDS,
  saidOn,
  type Card,
} from './copycatwords'
import { keepToy, loadToy } from './keep'
import { canListen, Microphone } from './microphone'
import { clipOf, GREETINGS, lineOf, nextTongue, pinyinFor, TONGUE_NAMES, type Tongue } from './tongues'
import type { ToyProps } from './types'
import '../styles/copycat.css'

const CARDS: Record<Tongue, readonly Card[]> = { en: ENGLISH_CARDS, id: BAHASA_CARDS, zh: MANDARIN_CARDS }
/** When nobody has said anything for so long, the microphone goes off. */
const NAP_MS = 45_000
/** Between what they say and listening again: the last of it must not be heard as her. */
const REST_MS = 320
/** How loud she is, as the ring around the microphone shows it. */
const RING = 7

/**
 * off: the microphone is off. asking: the device asks a grown-up. open: waiting for her. hears: she is talking.
 * saying: they say it back. reading: Twinkle reads a card. deaf: there is no microphone to be had.
 */
type Mode = 'off' | 'asking' | 'open' | 'hears' | 'saying' | 'reading' | 'deaf'

export function CopycatToy({ onBack }: ToyProps) {
  const [kept, setKept] = useState<Kept>(() => cleanCopycat(loadToy('copycat')))
  const [mode, setMode] = useState<Mode>('off')
  const [asleep, setAsleep] = useState(false)
  const [card, setCard] = useState<Card | null>(null)
  const { say, caption, talking } = useSay()
  const clips = useClips()
  const later = useLater()
  const alive = useAlive()
  const { who, tongue } = kept
  const friend = useRef<HTMLButtonElement>(null)
  const ring = useRef<HTMLButtonElement>(null)
  const s = useRef({
    who,
    mic: null as Microphone | null,
    /** What was said last, for the others to say again. */
    words: null as { samples: Float32Array; perSecond: number } | null,
    playing: null as AudioBufferSourceNode | null,
    /** What goes on now: whatever began before it has no more say. */
    run: 0,
    nap: undefined as ReturnType<typeof setTimeout> | undefined,
    onEnd: (_samples: Float32Array, _perSecond: number): void => {},
  })

  const keep = (next: Kept) => {
    s.current.who = next.who
    setKept(next)
    keepToy('copycat', next)
  }

  /** Nobody talks any more. */
  const hush = () => {
    const now = s.current
    now.run++
    try {
      now.playing?.stop()
    } catch {
      // It was over already.
    }
    now.playing = null
    friend.current?.style.setProperty('--mouth', '0')
    stopSpeaking()
  }

  const micOff = () => {
    clearTimeout(s.current.nap)
    s.current.mic?.stop()
    s.current.mic = null
    ring.current?.style.setProperty('--level', '0')
  }

  /** Waits for her, if the microphone is on. */
  const open = () => {
    const { mic } = s.current
    if (!mic) return setMode((was) => (was === 'deaf' ? was : 'off'))
    setMode('open')
    mic.listen(true)
    clearTimeout(s.current.nap)
    s.current.nap = setTimeout(() => {
      micOff()
      setAsleep(true)
      setMode('off')
      void say(COPYCAT_SAYS.nap)
    }, NAP_MS)
  }

  /** Says the last words in the voice of whoever is there, and then listens again. */
  const sayBack = () => {
    const ctx = audio()
    const { words } = s.current
    hush()
    const { run } = s.current
    if (!ctx || !words || words.samples.length === 0) return open()
    clearTimeout(s.current.nap)
    s.current.mic?.listen(false)
    setMode('saying')
    const out = inVoice(words.samples, words.perSecond, VOICES[s.current.who])
    const mouth = mouthOf(out, words.perSecond)
    const buffer = ctx.createBuffer(1, out.length, words.perSecond)
    buffer.getChannelData(0).set(out)
    const source = ctx.createBufferSource()
    source.buffer = buffer
    source.connect(ctx.destination)
    const begins = ctx.currentTime + 0.05
    source.start(begins)
    s.current.playing = source
    const move = () => {
      if (run !== s.current.run || !alive()) return
      const at = Math.floor(((ctx.currentTime - begins) * 1000) / MOUTH_MS)
      friend.current?.style.setProperty('--mouth', (mouth[Math.max(0, at)] ?? 0).toFixed(2))
      if (at < mouth.length) requestAnimationFrame(move)
    }
    requestAnimationFrame(move)
    later(
      () => {
        if (run !== s.current.run) return
        friend.current?.style.setProperty('--mouth', '0')
        open()
      },
      buffer.duration * 1000 + REST_MS,
    )
  }

  useEffect(() => {
    s.current.onEnd = (samples, perSecond) => {
      const words = onlyWords(samples, perSecond)
      if (words.length === 0) return open()
      s.current.words = { samples: words, perSecond }
      sayBack()
    }
  })

  const switchOn = async () => {
    unlockAudio()
    hush()
    setCard(null)
    setAsleep(false)
    if (s.current.mic) {
      sfx.tap()
      micOff()
      return setMode('off')
    }
    sfx.pop()
    setMode('asking')
    const mic = new Microphone({
      onLevel: (level) => ring.current?.style.setProperty('--level', Math.min(1, level * RING).toFixed(2)),
      onBegin: () => {
        clearTimeout(s.current.nap)
        setMode('hears')
      },
      onEnd: (samples, perSecond) => s.current.onEnd(samples, perSecond),
    })
    s.current.mic = mic
    const on = await mic.start()
    if (!alive() || s.current.mic !== mic) return mic.stop()
    if (on) return open()
    s.current.mic = null
    setMode('deaf')
    void say(COPYCAT_SAYS.deaf)
  }

  /** Twinkle reads it. Then it is her turn, or that of the animal when there is no microphone. */
  const read = async (one: Card) => {
    unlockAudio()
    hush()
    const { run } = s.current
    clearTimeout(s.current.nap)
    s.current.mic?.listen(false)
    setAsleep(false)
    setCard(one)
    setMode((was) => (was === 'deaf' ? was : 'reading'))
    const words = saidOn(one)
    await (tongue === 'en' ? say(one.text) : clips.tell(lineOf(words, tongue), null))
    if (!alive() || run !== s.current.run) return
    if (s.current.mic) return open()
    const heard = await bufferOf(tongue === 'en' ? one.text : clipOf(words, tongue))
    if (!alive() || run !== s.current.run) return
    if (!heard) return open()
    s.current.words = { samples: onlyWords(heard.getChannelData(0), heard.sampleRate), perSecond: heard.sampleRate }
    sayBack()
  }

  const choose = (next: Copycat) => {
    unlockAudio()
    sfx.pop()
    setAsleep(false)
    const same = next === who
    if (!same) keep({ ...kept, who: next })
    // What was said is said again, by whoever is there now.
    if (s.current.words) return later(sayBack, same ? 0 : 260)
    if (!same && mode !== 'hears') {
      s.current.mic?.listen(false)
      const { run } = s.current
      void say(COPYCAT_NAMES[next]).then(() => {
        if (alive() && run === s.current.run) open()
      })
    }
  }

  const leaving = useCallback(() => {
    const now = s.current
    now.run++
    clearTimeout(now.nap)
    now.mic?.stop()
    now.mic = null
    try {
      now.playing?.stop()
    } catch {
      // It was over already.
    }
  }, [])
  useEffect(() => leaving, [leaving])
  // Out of sight, the microphone is off.
  useEffect(() => {
    const look = () => {
      if (document.visibilityState !== 'hidden' || !s.current.mic) return
      leaving()
      setMode('off')
    }
    document.addEventListener('visibilitychange', look)
    return () => document.removeEventListener('visibilitychange', look)
  }, [leaving])

  useMount(() => {
    void say(COPYCAT_SAYS.how)
  })

  const on = mode === 'open' || mode === 'hears' || mode === 'saying' || mode === 'reading'
  const words = card && saidOn(card)
  return (
    <div className="screen copy-screen">
      <TopBar
        back
        onHome={onBack}
        prompt={COPYCAT_SAYS.how}
        caption={caption}
        talking={talking}
        onReplay={() => {
          unlockAudio()
          if (mode === 'off' || mode === 'deaf') void say(COPYCAT_SAYS.how, true)
          else sayBack()
        }}
      >
        <button
          className="copy-tongue"
          onClick={() => {
            unlockAudio()
            sfx.flip()
            setCard(null)
            keep({ ...kept, tongue: nextTongue(tongue) })
          }}
          aria-label={`The cards are in ${TONGUE_NAMES[tongue]}. Another language`}
        >
          <span lang={tongue}>{GREETINGS[tongue]}</span>
        </button>
      </TopBar>
      <div className="copy-place">
        <main className={`copy-stage ${who}`}>
          <i className="copy-hill far" />
          <i className="copy-hill" />
          {card && words && (
            <p key={card.text} className="copy-words" lang={tongue}>
              {card.text}
              {tongue === 'zh' && <small>{pinyinFor(words)}</small>}
            </p>
          )}
          {(mode === 'asking' || mode === 'deaf') && !card && (
            <p className="copy-note">
              <b>For a grown-up.</b>{' '}
              {mode === 'asking'
                ? 'The Copycats need the microphone: please allow it.'
                : canListen()
                  ? 'The microphone may not be used. Allow it for this page in the settings of the browser, then tap again. The cards work without it.'
                  : 'This device has no microphone that the app can use. The cards work without it.'}{' '}
              What is said stays on the device. It is never stored or sent.
            </p>
          )}
          <button
            key={who}
            ref={friend}
            className={`copy-friend ${mode} ${asleep ? 'asleep' : ''}`}
            onClick={() => (s.current.words ? choose(who) : sfx.giggle())}
            aria-label={`The ${who}: say it again`}
          >
            <CopycatArt who={who} />
          </button>
          <button
            ref={ring}
            className={`copy-mic ${mode} ${on ? 'on' : ''}`}
            onClick={() => void switchOn()}
            aria-label={on ? 'Switch the microphone off' : 'Switch the microphone on'}
            aria-pressed={on}
          >
            <i />
            <svg viewBox="0 0 48 48" aria-hidden="true">
              <rect x={17} y={6} width={14} height={24} rx={7} fill="currentColor" />
              <path
                d="M10 22a14 14 0 0 0 28 0M24 36v6M17 42h14"
                fill="none"
                stroke="currentColor"
                strokeWidth={4}
                strokeLinecap="round"
              />
            </svg>
          </button>
        </main>
        <div className="copy-side">
          <div className="copy-friends">
            {COPYCATS.map((one) => (
              <button
                key={one}
                className={one === who ? 'on' : ''}
                onClick={() => choose(one)}
                aria-label={`The ${one}`}
                aria-pressed={one === who}
              >
                <CopycatArt who={one} />
              </button>
            ))}
          </div>
          <div className="copy-cards">
            {CARDS[tongue].map((one) => (
              <button
                key={one.text}
                className={one === card ? 'on' : ''}
                onClick={() => void read(one)}
                aria-label={one.text}
                lang={tongue}
              >
                <img src={emojiUrl(one.picture)} alt="" draggable={false} />
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
