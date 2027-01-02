/** The grown-ups' area: settings, progress, and what could do with more practice. */
import { useEffect, useState, type ReactNode } from 'react'
import { Icon } from '../components/Icon'
import { KeepCopy } from '../components/KeepCopy'
import { ParentGate } from '../components/ParentGate'
import { KataText } from '../components/Suku'
import { KATA_SETS, SUKU_SETS, written } from '../data/bahasa'
import { CHARACTER_SETS, CHARACTERS, WORD_SETS } from '../data/chinese'
import { emojiName } from '../data/emoji'
import { birthdayKey, MONTHS } from '../data/festive'
import { ALWAYS_THERE, GAMES, MAX_LEVEL, STAGES, STAGE_NAMES, type GameId } from '../data/games'
import { TIPS } from '../data/tips'
import { SOUND_SETS, soundClip, wordClip } from '../data/sounds'
import { STICKERS } from '../data/stickers'
import { sukuTwice } from '../games/angklung'
import { said as wordLine, saidTwice } from '../games/chinese'
import { spelledOut } from '../games/sate'
import { setAside } from '../lib/backup'
import { areas, going, lately } from '../lib/glance'
import { deviceKind, inSafari, install, isInstalled, useCanInstall } from '../lib/install'
import { nextUp } from '../lib/journey'
import { needsPractice } from '../lib/practice'
import { goHome, goInstead } from '../lib/router'
import { speak, speechSupported, useVoiceNames } from '../lib/speech'
import {
  PLAYER_NAME,
  copyDue,
  getState,
  playerName,
  resetProgress,
  roundsPlayed,
  setBirthday,
  setLevel,
  setName,
  setSetting,
  useStore,
  useUnsaved,
  type VoiceLang,
} from '../lib/store'
import { useClips } from '../lib/talk'
import { useKept, type Kept } from '../lib/update'
import { PrintPages } from '../print/PrintPages'

const ACCENTS: { id: VoiceLang; label: string }[] = [
  { id: 'en-GB', label: 'British' },
  { id: 'en-US', label: 'American' },
  { id: 'en-AU', label: 'Australian' },
  { id: 'en-IN', label: 'Indian' },
]

const BREAKS = [0, 10, 15, 20, 30]

/** Whether she can play where there is no internet. */
const KEPT_SAYS: Record<Kept, string | null> = {
  unknown: null,
  fetching: `Still storing everything on this device (about ${__APP_MB__} MB), so that it works without the internet. Best on Wi-Fi. Leave the app open until this line changes: a few minutes with a good connection.`,
  all: 'Everything is stored on this device: every game works without the internet, with its voice.',
  failed: `Not everything could be stored on this device, so the app needs the internet for now. It tries again each time it is opened. Is there about ${__APP_MB__} MB of room left?`,
}

/** Day and month. It is only stored once both are there and make a day; the year is not asked for. */
function Birthday() {
  const [[month, day], setParts] = useState(() => {
    const [month = 0, day = 0] = getState().profile.birthday.split('-').map(Number)
    return [month, day]
  })
  const choose = (month: number, day: number) => {
    setParts([month, day])
    setBirthday(birthdayKey(month, day))
  }
  return (
    <div className="field birthday">
      <span>Birthday</span>
      <select value={day} onChange={(e) => choose(month, Number(e.target.value))} aria-label="Birthday: day">
        <option value={0}>Day</option>
        {Array.from({ length: 31 }, (_, i) => (
          <option key={i} value={i + 1}>
            {i + 1}
          </option>
        ))}
      </select>
      <select value={month} onChange={(e) => choose(Number(e.target.value), day)} aria-label="Birthday: month">
        <option value={0}>Month</option>
        {MONTHS.map((name, i) => (
          <option key={name} value={i + 1}>
            {name}
          </option>
        ))}
      </select>
    </div>
  )
}

const named = (ids: readonly GameId[]) => ids.map((id) => GAMES[id].title).join(', ')

/** Where she is, in one look. */
function Glance() {
  const games = useStore((s) => s.games)
  const [now] = useState(Date.now)
  const week = lately(games, now)
  const { well, slow } = going(games)
  const [helpWith] = slow.length > 0 ? slow : week.filter((id) => !ALWAYS_THERE.includes(id))
  return (
    <section className="panel">
      <h2>At a glance</h2>
      <ul className="glance">
        {areas(games).map(({ name, games: there, met, done }) => (
          <li key={name}>
            <span>{name}</span>
            <i className="glance-bar" aria-hidden="true">
              <i style={{ width: `${(done * 100).toFixed(1)}%` }} />
            </i>
            <small>
              {met} of {there} {there === 1 ? 'game' : 'games'}
            </small>
          </li>
        ))}
      </ul>
      <p className="hint">The bar shows how many of all the levels have been reached, up to the end of Primary 1.</p>
      {week.length > 0 && (
        <p>
          <b>In the last 7 days:</b> {named(week.slice(0, 8))}
          {week.length > 8 && ` and ${week.length - 8} more`}.
        </p>
      )}
      {well.length > 0 && (
        <p>
          <b>Goes well:</b> {named(well)}.
        </p>
      )}
      {slow.length > 0 && (
        <p>
          <b>Needs more time:</b> {named(slow)}.
        </p>
      )}
      {helpWith && (
        <p>
          <b>You can help with {GAMES[helpWith].title}:</b>{' '}
          {TIPS[helpWith][Math.min(games[helpWith].level, MAX_LEVEL[helpWith]) - 1]}
        </p>
      )}
    </section>
  )
}

/** Out of sight for this long, and the sum is asked for again. Choosing a file, or a message, is quicker than that. */
const LOCKS_AGAIN_MS = 5 * 60_000

/** A part of the page that is long, and only now and then of use: it opens with a tap. */
function Fold({ title, children }: { title: string; children: ReactNode }) {
  return (
    <details className="panel fold">
      <summary>
        <h2>{title}</h2>
        <Icon name="next" />
      </summary>
      {children}
    </details>
  )
}

export function Parents() {
  const [unlocked, setUnlocked] = useState(false)
  const [confirmReset, setConfirmReset] = useState(false)
  /** What she has made is to go as well. */
  const [madeToo, setMadeToo] = useState(false)
  const [noRoom, setNoRoom] = useState(false)
  const [printing, setPrinting] = useState(false)
  /** Counts the times the progress was cleared: what was put aside is then shown afresh. */
  const [cleared, setCleared] = useState(0)
  // Decided once, so that the panel does not jump away as soon as a copy is saved.
  const [copyFirst] = useState(() => copyDue(getState()))
  const name = useStore((s) => s.profile.name)
  const said = useStore(playerName)
  const settings = useStore((s) => s.settings)
  const games = useStore((s) => s.games)
  const items = useStore((s) => s.items)
  const stars = useStore((s) => s.stars)
  const stickers = useStore((s) => s.stickers)
  const voices = useVoiceNames(settings.lang)
  const canInstall = useCanInstall()
  const kept = KEPT_SAYS[useKept()]
  const unsaved = useUnsaved()
  const { tell } = useClips()

  // A tablet that was put down here is not left open for her.
  useEffect(() => {
    let left = 0
    const look = () => {
      if (document.visibilityState === 'hidden') left = Date.now()
      else if (left > 0 && Date.now() - left > LOCKS_AGAIN_MS) setUnlocked(false)
    }
    document.addEventListener('visibilitychange', look)
    return () => document.removeEventListener('visibilitychange', look)
  }, [])

  if (!unlocked) {
    return (
      <div className="screen">
        <ParentGate onPass={() => setUnlocked(true)} onCancel={goHome} />
      </div>
    )
  }

  if (printing) return <PrintPages onClose={() => setPrinting(false)} />

  const practice = needsPractice(items)
  const played = roundsPlayed(getState())
  const testVoice = () => void speak(`Hello ${said}! Can you find the letter B?`)
  const next = nextUp(getState())
  const device = deviceKind()

  return (
    <div className="screen parents">
      <header className="parents-header">
        <button className="round-btn" onClick={goHome} aria-label="Back to the games">
          <Icon name="back" />
        </button>
        <h1>For grown-ups</h1>
      </header>
      <main className="parents-body">
        {unsaved && (
          <section className="panel">
            <h2>Not saved</h2>
            <p className="hint warn">
              This device would not store the latest progress, so it is gone once the app is closed. Usually there is no
              room left, or the browser is in private mode. Make some room, or save a copy now.
            </p>
          </section>
        )}
        {copyFirst && <KeepCopy key={cleared} />}
        <Glance />
        <section className="panel">
          <h2>Your child</h2>
          <label className="field">
            <span>First name</span>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder={PLAYER_NAME}
              maxLength={20}
              autoComplete="off"
              autoCapitalize="words"
              spellCheck={false}
            />
          </label>
          <p className="hint">
            Used in greetings, and in Trace &amp; Write so they can practise writing their own name. Leave it empty for{' '}
            {PLAYER_NAME}; a name typed here stays on this device, and in any copy you save.
          </p>
          <Birthday key={cleared} />
          <p className="hint">
            On that day there are balloons and a cake to bake. It stays on this device too, without the year.
          </p>
        </section>

        <section className="panel">
          <h2>Pages to print</h2>
          <p className="hint">
            For a real pencil, crayons and scissors: letters and numbers to write, a name, Chinese characters, maths,
            mazes, pictures to colour and a paper doll. They follow what your child is learning in the games.
          </p>
          <button className="text-btn" onClick={() => setPrinting(true)}>
            Choose pages
          </button>
        </section>

        <section className="panel">
          <h2>Sound</h2>
          <label className="switch">
            <input type="checkbox" checked={settings.voice} onChange={(e) => setSetting('voice', e.target.checked)} />
            <span>Talking voice</span>
          </label>
          <label className="field">
            <span>Who talks</span>
            <select
              value={settings.recorded ? 'recorded' : 'device'}
              onChange={(e) => {
                setSetting('recorded', e.target.value === 'recorded')
                testVoice()
              }}
              disabled={!settings.voice}
            >
              <option value="recorded">Twinkle, recorded</option>
              <option value="device">This device's own voice</option>
            </select>
          </label>
          {!settings.recorded && speechSupported() && (
            <>
              <label className="field">
                <span>Accent</span>
                <select
                  value={settings.lang}
                  onChange={(e) => setSetting('lang', e.target.value as VoiceLang)}
                  disabled={!settings.voice}
                >
                  {ACCENTS.map((a) => (
                    <option key={a.id} value={a.id}>
                      {a.label}
                    </option>
                  ))}
                </select>
              </label>
              {voices.length > 1 && (
                <label className="field">
                  <span>Voice</span>
                  <select
                    value={voices.includes(settings.voiceName) ? settings.voiceName : ''}
                    onChange={(e) => {
                      setSetting('voiceName', e.target.value)
                      testVoice()
                    }}
                    disabled={!settings.voice}
                  >
                    <option value="">Automatic</option>
                    {voices.map((voice) => (
                      <option key={voice} value={voice}>
                        {voice}
                      </option>
                    ))}
                  </select>
                </label>
              )}
            </>
          )}
          {!settings.recorded && !speechSupported() && (
            <p className="hint warn">This browser has no voice of its own, so questions are shown instead of spoken.</p>
          )}
          <button className="text-btn" disabled={!settings.voice} onClick={testVoice}>
            Test the voice
          </button>
          <p className="hint">
            {settings.recorded
              ? 'Twinkle’s voice was recorded for this app, and is stored on this device with it. In greetings it can say only one name: any other is shown, not spoken.'
              : 'These are the voices stored on this phone or tablet; one that would need the internet is never used. They can say any name, but many of them sound like a machine. The letter sounds, further down, are always recorded: a device says "ess" where a child needs to hear "sss".'}
          </p>
          <p className="hint">
            If you hear nothing, check the volume, then switch the talking voice off: listening questions will show the
            answer to match instead.
          </p>
          <label className="switch">
            <input type="checkbox" checked={settings.sfx} onChange={(e) => setSetting('sfx', e.target.checked)} />
            <span>Sound effects</span>
          </label>
        </section>

        <section className="panel">
          <h2>Play time</h2>
          <label className="field">
            <span>Suggest a break after</span>
            <select value={settings.breakMins} onChange={(e) => setSetting('breakMins', Number(e.target.value))}>
              {BREAKS.map((m) => (
                <option key={m} value={m}>
                  {m === 0 ? 'Never' : `${m} minutes`}
                </option>
              ))}
            </select>
          </label>
          <p className="hint">
            When the time is up, the round in play finishes and then a "time for a break" screen appears. A grown-up can
            unlock it to carry on.
          </p>
        </section>

        <section className="panel">
          <h2>Install on this device</h2>
          {isInstalled() ? (
            <p className="hint">Little Stars is installed: you opened it from the home screen.</p>
          ) : (
            <>
              {canInstall && (
                <button className="text-btn" onClick={() => void install()}>
                  Install Little Stars
                </button>
              )}
              {device === 'ios' ? (
                <p className="hint">
                  {inSafari()
                    ? 'On an iPhone or iPad no question pops up. Tap the Share button (the square with an arrow), then "Add to Home Screen".'
                    : 'On an iPhone or iPad this only works in Safari. Open this page in Safari, tap the Share button (the square with an arrow), then "Add to Home Screen".'}
                </p>
              ) : device === 'android' ? (
                <p className="hint">
                  {canInstall ? 'Or open' : 'Open'} the browser menu (the three dots) and choose "Add to Home screen" or
                  "Install app". If it is not there, open this page in Chrome.
                </p>
              ) : (
                <p className="hint">
                  {canInstall ? 'Or use' : 'In Chrome or Edge, use'} the install button at the end of the address bar,
                  or the browser menu, then "Install".
                </p>
              )}
              {device === 'ios' && (
                <p className="hint">
                  Best done before the first round: Safari can clear away the progress of a page that has not been
                  opened for a week, and the app on the home screen starts with a progress of its own. To take along
                  what was won in Safari, save a copy here and bring it back there.
                </p>
              )}
              <p className="hint">Once installed it opens full screen and works without the internet.</p>
            </>
          )}
          {kept && <p className="hint">{kept}</p>}
        </section>

        {!copyFirst && <KeepCopy key={cleared} />}

        <section className="panel">
          <h2>What comes next</h2>
          <p className="hint">
            Your child does not choose a game: the app does. The home screen shows the one that comes next, with Paint
            &amp; Draw and the sticker book always beside it, and after every round there are two buttons, home and keep
            going. New games come one at a time, the kindergarten ones first. In between, games they know come back:
            soon after the first time, then less often, and sooner when one went badly. Letter sounds, reading,
            handwriting, number bonds and sums come back most often. A round that did not go well is played again a
            little easier, and if it is still too hard something else comes first.
          </p>
          <p className="hint">
            Want to play a particular game together? Tap the play button beside it in the list below. After it, the app
            carries on by itself.
          </p>
          <label className="switch">
            <input
              type="checkbox"
              checked={settings.allOpen}
              onChange={(e) => setSetting('allOpen', e.target.checked)}
            />
            <span>Open every place for the stickers now</span>
          </label>
        </section>

        <section className="panel">
          <h2>Progress</h2>
          <p className="summary">
            {played} {played === 1 ? 'round' : 'rounds'} played · {stars} {stars === 1 ? 'star' : 'stars'} ·{' '}
            {stickers.length} of {STICKERS.length} stickers
          </p>
          <p className="hint">
            Levels move up by themselves after a round with nearly everything right first time, and ease back after a
            hard round or one that wins no sticker. Every round of questions opens with one easier question as a
            warm-up. If a game is too easy or too hard, set its level here with + and −.
          </p>
          {STAGES.map((ids, stage) => (
            <details key={stage} className="progress-page">
              <summary>
                <h3>{STAGE_NAMES[stage]}</h3>
                <small>
                  {ids.filter((id) => games[id].rounds > 0).length} of {ids.length} games played
                </small>
                <Icon name="next" />
              </summary>
              <ul className="progress">
                {ids.map((id) => {
                  const info = GAMES[id]
                  const g = games[id]
                  const max = MAX_LEVEL[id]
                  const accuracy = g.asked > 0 ? Math.round((g.firstTry / g.asked) * 100) : null
                  const waiting = id === next ? 'Next' : ALWAYS_THERE.includes(id) ? 'Not played yet' : 'Comes later'
                  return (
                    <li key={id} style={{ ['--game' as string]: info.color }}>
                      <div className="progress-head">
                        <strong>{info.title}</strong>
                        <button
                          className="progress-play"
                          onClick={() => goInstead(`/play/${id}`)}
                          aria-label={`Play ${info.title} now`}
                        >
                          <Icon name="play" filled />
                        </button>
                        {max > 1 && (
                          <span className="stepper">
                            <button
                              onClick={() => setLevel(id, g.level - 1)}
                              disabled={g.level <= 1}
                              aria-label={`${info.title}: easier`}
                            >
                              <Icon name="minus" />
                            </button>
                            <span>
                              Level {g.level} of {max}
                            </span>
                            <button
                              onClick={() => setLevel(id, g.level + 1)}
                              disabled={g.level >= max}
                              aria-label={`${info.title}: harder`}
                            >
                              <Icon name="plus" />
                            </button>
                          </span>
                        )}
                      </div>
                      <p className="progress-now">{info.levels[Math.min(g.level, max) - 1]}</p>
                      <p className="progress-tip">
                        <b>Tip:</b> {TIPS[id][Math.min(g.level, max) - 1]}
                      </p>
                      <p className="hint">{info.skill}</p>
                      {info.primary && <p className="hint primary-link">In Primary 1: {info.primary}</p>}
                      <p className="progress-stats">
                        {g.rounds === 0
                          ? waiting
                          : `${g.rounds} ${g.rounds === 1 ? 'round' : 'rounds'}${accuracy !== null && id !== 'tracing' && id !== 'paint' && id !== 'puzzle' ? ` · ${accuracy}% right first time` : ''}`}
                      </p>
                    </li>
                  )
                })}
              </ul>
            </details>
          ))}
        </section>

        <Fold title="Letter sounds">
          <p className="hint">
            Reading starts with the sound a letter makes, not its name: "mmm" rather than "em". Tap one to hear it, and
            the word that goes with it. Sound Fishing brings them in this order, a few at a time.
          </p>
          {SOUND_SETS.map((set, i) => (
            <div key={i} className="sound-set">
              {set.map(({ letters, sound, picture }) => (
                <button
                  key={letters}
                  disabled={!settings.voice}
                  onClick={() => void tell([soundClip(sound), 350, soundClip(sound), 350, wordClip(picture)])}
                >
                  <b>{letters}</b>
                  <small>{emojiName(picture)}</small>
                </button>
              ))}
            </div>
          ))}
          <ul className="tips">
            <li>
              <strong>Keep it short and clean.</strong> Say "t", not "tuh", and "mmm", not "muh". "c, a, t" runs
              together into "cat"; "cuh, a, tuh" does not.
            </li>
            <li>
              <strong>Play it anywhere.</strong> "I spy something that starts with sss." Or talk like the robot: "Put on
              your h… a… t."
            </li>
          </ul>
        </Fold>

        <Fold title="Chinese words">
          <p className="hint">
            The words of the Panda Bus, and the {CHARACTERS.length} characters of Lantern Night and Dragon Dance. Tap
            one to hear it, and say it together. The voice is a computer's: if you speak Mandarin, yours is the better
            one to copy.
          </p>
          {[...WORD_SETS, ...CHARACTER_SETS.map((set) => ({ ...set, title: `Characters: ${set.title}` }))].map(
            (set) => (
              <details key={set.title} className="zh-set">
                <summary>{set.title}</summary>
                <div className="sound-set">
                  {set.words.map((word) => (
                    <button
                      key={word.id}
                      disabled={!settings.voice}
                      onClick={() => void tell(saidTwice(wordLine(word)))}
                    >
                      <b className="kai">{word.hanzi}</b>
                      <span className="kai">{word.pinyin}</span>
                      <small>{word.means}</small>
                    </button>
                  ))}
                </div>
              </details>
            ),
          )}
        </Fold>

        <Fold title="Membaca: reading Bahasa Indonesia">
          <p className="hint">
            The syllables of Angklung and the words of Fruit Satay and Treasure Map, in the order they come. Tap one to
            hear it. Schools here teach reading this way: first <em>ba, bi, bu</em>, then <em>ba-ju</em>, then the whole
            word. The voice is a computer's, so say it together too.
          </p>
          {SUKU_SETS.map((set) => (
            <details key={set.title} className="zh-set">
              <summary>Syllables: {set.title}</summary>
              <div className="sound-set">
                {set.suku.map((suku) => (
                  <button key={suku} disabled={!settings.voice} onClick={() => void tell(sukuTwice(suku))}>
                    <b>{written(suku)}</b>
                  </button>
                ))}
              </div>
            </details>
          ))}
          {KATA_SETS.map((set) => (
            <details key={set.title} className="zh-set">
              <summary>Words: {set.title}</summary>
              <div className="sound-set wide">
                {set.words.map((word) => (
                  <button key={word.id} disabled={!settings.voice} onClick={() => void tell(spelledOut(word))}>
                    <KataText word={word} />
                    <small>{word.suku.map(written).join('-')}</small>
                  </button>
                ))}
              </div>
            </details>
          ))}
          <ul className="tips">
            <li>
              <strong>Two sounds of e.</strong> The e of <em>sepeda</em> and the e of <em>bebek</em> look the same. She
              says both every day already; just read the word as you say it.
            </li>
            <li>
              <strong>Play it anywhere.</strong> Read signs together, one syllable at a time: <em>ma-suk</em>,{' '}
              <em>ke-lu-ar</em>, <em>ko-pi</em>.
            </li>
          </ul>
        </Fold>

        <section className="panel">
          <h2>Worth practising together</h2>
          {practice.length === 0 ? (
            <p className="hint">
              Nothing stands out yet. What is often missed, in any of the games, will be listed here: a letter, a
              number, a sum, a word, a kind of time.
            </p>
          ) : (
            <>
              <ul className="chips">
                {practice.map((p) => (
                  <li key={p.key}>
                    {p.label}
                    <small>
                      missed {p.missed} of {p.seen}
                    </small>
                  </li>
                ))}
              </ul>
              <p className="hint">
                The games bring these back by themselves, with easier things in between, until they have been right a
                few times running. Then they leave this list.
              </p>
            </>
          )}
        </section>

        <Fold title="How the games help">
          <ul className="tips">
            <li>
              <strong>Shown first.</strong> The first time a new kind of question comes up, the game does one together
              with your child: it counts aloud, then a hand points to the answer to tap.
            </li>
            <li>
              <strong>A hint, then the way.</strong> A wrong tap is followed by how to work it out. After a second one,
              the game shows the way. Nothing is ever marked with a cross, and the round always carries on.
            </li>
            <li>
              <strong>More of what is hard.</strong> Something missed in one game comes up more often in every game that
              uses it, up to about half of a round, until it is steady. A hard round still opens with something easier.
            </li>
            <li>
              <strong>If they stop.</strong> After a few seconds the question is said again, then the hint, then the way
              is shown.
            </li>
            <li>
              <strong>The yellow hand button</strong> shows how to do the question on screen, at any time. The speaker
              says it again.
            </li>
            <li>
              <strong>Things can be touched.</strong> Tapping the pictures or counters counts them aloud, one by one.
            </li>
            <li>
              <strong>Words for you.</strong> Hints also appear in the bubble at the top, so you can read along or help.
            </li>
          </ul>
        </Fold>

        <Fold title="Maths the Singapore way">
          <p className="hint">
            Primary schools in Singapore teach each idea in three steps: with real things, then with pictures, then with
            numbers and signs. The maths games follow the same path, using what your child will meet in Primary 1.
          </p>
          <ul className="tips">
            <li>
              <strong>Ten frames.</strong> Counters sit in a box of ten (two rows of five), so 7 is seen as "five and
              two", and "three more make ten".
            </li>
            <li>
              <strong>Number bonds.</strong> A whole and its two parts: 5 is 2 and 3. Knowing these by heart is what
              makes sums quick later.
            </li>
            <li>
              <strong>Number sentences.</strong> 4 + 3 = 7 comes only after adding and taking away with pictures.
            </li>
            <li>
              <strong>Ten and some more.</strong> 14 is one ten and four. This is how numbers to 100 are built.
            </li>
            <li>
              <strong>Use real things too.</strong> Count stairs, share out grapes, ask "how many more to make ten?"
              with ten bottle caps. The games work best alongside this.
            </li>
          </ul>
        </Fold>

        <Fold title="Tips">
          <ul className="tips">
            <li>
              <strong>Keep them in the app.</strong> On Android, switch on "App pinning" in Settings › Security, then
              pin Little Stars from the recent-apps screen. On iPad or iPhone, use Guided Access.
            </li>
            <li>
              <strong>Play alongside.</strong> Ten minutes together, talking about the answers, does more than half an
              hour alone.
            </li>
          </ul>
        </Fold>

        <section className="panel">
          <h2>Start again</h2>
          {confirmReset ? (
            <div className="confirm">
              <p>
                Clear all levels, stars, stickers and sticker scenes? The name and settings are kept. If it was a
                mistake, "Keep a copy" can change it back.
              </p>
              <label className="switch">
                <input type="checkbox" checked={madeToo} onChange={(e) => setMadeToo(e.target.checked)} />
                <span>
                  Also throw away what your child has made: paintings, everything in the toy box, the travel passport
                  and the films. This cannot be changed back.
                </span>
              </label>
              {noRoom && (
                <p className="hint warn">
                  There is no room on this device to put the progress aside, so nothing was cleared. Save a copy first,
                  or make some room.
                </p>
              )}
              <button
                className="text-btn danger"
                onClick={() => {
                  const aside = setAside(Date.now())
                  setNoRoom(!aside)
                  if (!aside) return
                  resetProgress(madeToo)
                  setMadeToo(false)
                  setCleared((n) => n + 1)
                  setConfirmReset(false)
                }}
              >
                {madeToo ? 'Yes, clear everything' : 'Yes, clear progress'}
              </button>
              <button className="text-btn" onClick={() => setConfirmReset(false)}>
                Cancel
              </button>
            </div>
          ) : (
            <button className="text-btn" onClick={() => setConfirmReset(true)}>
              Clear progress…
            </button>
          )}
        </section>

        <footer className="about">
          <p>
            Little Stars {__APP_VERSION__}. No adverts, no accounts, no tracking: everything stays on this device,
            unless you save a copy or a picture yourself. All it ever fetches is a new version of itself. Only the
            Copycats, Sing Along and My Theatre use the microphone, while its red button is on. What the Copycats hear
            is never stored, and a song she has sung is forgotten when she leaves it. My Theatre keeps the last six
            films, with the voice, on this device. The wall keeps the last twelve paintings: save the ones you love.
          </p>
          <p>
            Pictures: Fluent Emoji by Microsoft (
            <a href="licenses/fluent-emoji-MIT.txt" target="_blank" rel="noreferrer">
              MIT licence
            </a>
            ). Fonts: Andika by SIL International, cut down and renamed (
            <a href="licenses/andika-OFL.txt" target="_blank" rel="noreferrer">
              Open Font License
            </a>
            ) and Fredoka (
            <a href="licenses/fredoka-OFL.txt" target="_blank" rel="noreferrer">
              Open Font License
            </a>
            ). The recorded voices were made by a computer: Twinkle&apos;s voice, the letter sounds and the Chinese
            words with Kokoro-82M (Apache 2.0), and Bahasa Indonesia with Supertonic 3 by Supertone (OpenRAIL-M). They
            are played with opus-decoder by Ethan Halsall and Opus by Xiph.Org and others (
            <a href="licenses/opus.txt" target="_blank" rel="noreferrer">
              MIT and BSD licences
            </a>
            ). Chinese font: LXGW WenKai (
            <a href="licenses/lxgw-wenkai-OFL.txt" target="_blank" rel="noreferrer">
              Open Font License
            </a>
            ). The strokes in Magic Brush come from the font AR PL KaitiM by Arphic Technology and from Make Me a Hanzi
            (
            <a href="licenses/arphic-PL.txt" target="_blank" rel="noreferrer">
              Arphic Public License
            </a>
            ). The coasts of the globe: Natural Earth, public domain. Built with React by Meta and others and Workbox by
            Google (
            <a href="licenses/react-workbox-MIT.txt" target="_blank" rel="noreferrer">
              MIT licence
            </a>
            ).
          </p>
        </footer>
      </main>
    </div>
  )
}
