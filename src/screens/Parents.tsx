/** The grown-ups' area: settings, progress, and what could do with more practice. */
import { useState } from 'react'
import { Icon } from '../components/Icon'
import { ParentGate } from '../components/ParentGate'
import { GAMES, GAME_IDS, MAX_LEVEL } from '../data/games'
import { STICKERS } from '../data/stickers'
import { needsPractice } from '../lib/practice'
import { goHome } from '../lib/router'
import { speak, speechSupported, useVoiceNames } from '../lib/speech'
import {
  PLAYER_NAME,
  playerName,
  resetProgress,
  setLevel,
  setName,
  setSetting,
  useStore,
  type VoiceLang,
} from '../lib/store'

const ACCENTS: { id: VoiceLang; label: string }[] = [
  { id: 'en-GB', label: 'British' },
  { id: 'en-US', label: 'American' },
  { id: 'en-AU', label: 'Australian' },
  { id: 'en-IN', label: 'Indian' },
]

const BREAKS = [0, 10, 15, 20, 30]

export function Parents() {
  const [unlocked, setUnlocked] = useState(false)
  const [confirmReset, setConfirmReset] = useState(false)
  const name = useStore((s) => s.profile.name)
  const said = useStore(playerName)
  const settings = useStore((s) => s.settings)
  const games = useStore((s) => s.games)
  const items = useStore((s) => s.items)
  const stars = useStore((s) => s.stars)
  const stickers = useStore((s) => s.stickers)
  const voices = useVoiceNames(settings.lang)

  if (!unlocked) {
    return (
      <div className="screen">
        <ParentGate onPass={() => setUnlocked(true)} onCancel={goHome} />
      </div>
    )
  }

  const practice = needsPractice(items)
  const played = GAME_IDS.reduce((sum, id) => sum + games[id].rounds, 0)
  const testVoice = () => void speak(`Hello ${said}! Can you find the letter B?`)

  return (
    <div className="screen parents">
      <header className="parents-header">
        <button className="round-btn" onClick={goHome} aria-label="Back to the games">
          <Icon name="back" />
        </button>
        <h1>For grown-ups</h1>
      </header>
      <main className="parents-body">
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
            {PLAYER_NAME}; a name typed here stays on this device.
          </p>
        </section>

        <section className="panel">
          <h2>Sound</h2>
          <label className="switch">
            <input type="checkbox" checked={settings.voice} onChange={(e) => setSetting('voice', e.target.checked)} />
            <span>Talking voice</span>
          </label>
          {!speechSupported() && (
            <p className="hint warn">This browser has no built-in voice, so questions are shown instead of spoken.</p>
          )}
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
          <button className="text-btn" disabled={!settings.voice} onClick={testVoice}>
            Test the voice
          </button>
          <p className="hint">
            The voice is one built into this phone or tablet{voices.length > 1 ? ': pick the one you like best' : ''}.
          </p>
          <p className="hint">
            Does it sound like a machine? Then the device needs a better voice. On an iPad or iPhone, open Settings ›
            Accessibility, find Voices under the spoken content settings, and download an Enhanced or Premium English
            voice. On Android, search Settings for "Text-to-speech", choose Google as the engine and install its English
            voice. Then come back and test it here.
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
          <h2>Progress</h2>
          <p className="summary">
            {played} {played === 1 ? 'round' : 'rounds'} played · {stars} {stars === 1 ? 'star' : 'stars'} ·{' '}
            {stickers.length} of {STICKERS.length} stickers
          </p>
          <p className="hint">
            Levels move up by themselves after a round with nearly everything right first time, and ease back after a
            hard round. Every round of questions opens with one easier question as a warm-up. If a game is too easy or
            too hard, set its level here with + and −.
          </p>
          <ul className="progress">
            {GAME_IDS.map((id) => {
              const info = GAMES[id]
              const g = games[id]
              const max = MAX_LEVEL[id]
              const accuracy = g.asked > 0 ? Math.round((g.firstTry / g.asked) * 100) : null
              return (
                <li key={id} style={{ ['--game' as string]: info.color }}>
                  <div className="progress-head">
                    <strong>{info.title}</strong>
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
                  <p className="hint">{info.skill}</p>
                  {info.primary && <p className="hint primary-link">In Primary 1: {info.primary}</p>}
                  <p className="progress-stats">
                    {g.rounds === 0
                      ? 'Not played yet'
                      : `${g.rounds} ${g.rounds === 1 ? 'round' : 'rounds'}${accuracy !== null && id !== 'tracing' && id !== 'paint' && id !== 'puzzle' ? ` · ${accuracy}% right first time` : ''}`}
                  </p>
                </li>
              )
            })}
          </ul>
        </section>

        <section className="panel">
          <h2>Worth practising together</h2>
          {practice.length === 0 ? (
            <p className="hint">
              Nothing stands out yet. Letters, numbers, number bonds, colours and shapes that are often missed will be
              listed here.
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
              <p className="hint">The games already bring these back more often.</p>
            </>
          )}
        </section>

        <section className="panel">
          <h2>How the games help</h2>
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
        </section>

        <section className="panel">
          <h2>Maths the Singapore way</h2>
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
        </section>

        <section className="panel">
          <h2>Tips</h2>
          <ul className="tips">
            <li>
              <strong>Install it.</strong> In Chrome, open the menu and choose "Add to Home screen" (on iPhone or iPad:
              Share, then "Add to Home Screen"). It then opens full screen and works without the internet.
            </li>
            <li>
              <strong>Keep them in the app.</strong> On Android, switch on "App pinning" in Settings › Security, then
              pin Little Stars from the recent-apps screen. On iPad or iPhone, use Guided Access.
            </li>
            <li>
              <strong>Play alongside.</strong> Ten minutes together, talking about the answers, does more than half an
              hour alone.
            </li>
          </ul>
        </section>

        <section className="panel">
          <h2>Start again</h2>
          {confirmReset ? (
            <div className="confirm">
              <p>Clear all levels, stars and stickers? The name and settings are kept.</p>
              <button
                className="text-btn danger"
                onClick={() => {
                  resetProgress()
                  setConfirmReset(false)
                }}
              >
                Yes, clear progress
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
          <p>Little Stars {__APP_VERSION__}. No adverts, no accounts, no tracking: everything stays on this device.</p>
          <p>
            Pictures: Fluent Emoji by Microsoft (
            <a href="licenses/fluent-emoji-MIT.txt" target="_blank" rel="noreferrer">
              MIT licence
            </a>
            ). Fonts: Andika by SIL International (
            <a href="licenses/andika-OFL.txt" target="_blank" rel="noreferrer">
              Open Font License
            </a>
            ) and Fredoka (
            <a href="licenses/fredoka-OFL.txt" target="_blank" rel="noreferrer">
              Open Font License
            </a>
            ).
          </p>
        </footer>
      </main>
    </div>
  )
}
