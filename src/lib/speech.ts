/**
 * The talking voice. It uses the speech built into the phone or tablet (the
 * Web Speech API), so it works offline and needs no audio files.
 *
 * Nothing in the games waits on speech to move forward: `speak` always
 * settles, even on a device with no voice at all.
 */
import { getState, type VoiceLang } from './store'

let voices: SpeechSynthesisVoice[] = []
let token = 0
let speaking: SpeechSynthesisUtterance | null = null
/** How many times in a row speech was asked for and never began. */
let unheard = 0

/** How long to give the device's voice to begin before carrying on without it. */
const START_WAIT_MS = 2500
const QUIET_WAIT_MS = 300

function synth(): SpeechSynthesis | null {
  return typeof window !== 'undefined' && 'speechSynthesis' in window ? window.speechSynthesis : null
}

function refreshVoices(): void {
  voices = synth()?.getVoices() ?? []
}

/** Voices load late on Android, so keep the list fresh. */
export function initSpeech(): void {
  const s = synth()
  if (!s) return
  refreshVoices()
  s.addEventListener?.('voiceschanged', refreshVoices)
}

export function speechSupported(): boolean {
  return synth() !== null
}

/** True when prompts will be spoken: the device can talk and the voice is switched on. */
export function voiceOn(): boolean {
  return speechSupported() && getState().settings.voice
}

function chooseVoice(lang: VoiceLang): SpeechSynthesisVoice | null {
  if (voices.length === 0) refreshVoices()
  // Android reports "en_GB" where everything else says "en-GB".
  const tag = (v: SpeechSynthesisVoice) => v.lang.replace('_', '-').toLowerCase()
  const want = lang.toLowerCase()
  const exact = voices.filter((v) => tag(v) === want)
  const english = voices.filter((v) => tag(v).startsWith('en'))
  const pool = exact.length > 0 ? exact : english
  // Prefer a voice stored on the device, so it still works with no signal.
  return pool.find((v) => v.localService) ?? pool[0] ?? null
}

export type SpeakOptions = {
  /** Slower than the default, for single words worth hearing clearly. */
  slow?: boolean
}

/**
 * Says the text, replacing anything already being said. The promise resolves
 * when the speech ends, is replaced, or cannot be spoken.
 */
export function speak(text: string, options: SpeakOptions = {}): Promise<void> {
  const s = synth()
  const mine = ++token
  if (!s || !getState().settings.voice || !text.trim()) return Promise.resolve()

  return new Promise<void>((resolve) => {
    let settled = false
    let started = false
    let utterance: SpeechSynthesisUtterance | null = null
    const done = () => {
      if (settled) return
      settled = true
      clearTimeout(guard)
      clearTimeout(startGuard)
      if (speaking === utterance) speaking = null
      resolve()
    }
    // Some browsers never fire "end": do not hang.
    const guard = setTimeout(done, Math.min(9000, 1600 + text.length * 95))
    // A device with no voice installed never starts talking: move on sooner,
    // and sooner still once we have seen it happen twice in a row.
    const startGuard = setTimeout(
      () => {
        if (started || settled) return
        unheard++
        done()
      },
      unheard >= 2 ? QUIET_WAIT_MS : START_WAIT_MS,
    )

    const start = () => {
      if (mine !== token) return done()
      try {
        const lang = getState().settings.lang
        const u = new SpeechSynthesisUtterance(text)
        const voice = chooseVoice(lang)
        if (voice) u.voice = voice
        u.lang = voice?.lang.replace('_', '-') ?? lang
        u.rate = options.slow ? 0.75 : 0.92
        u.pitch = 1.08
        u.onstart = () => {
          started = true
          unheard = 0
        }
        u.onend = done
        u.onerror = done
        // Held on to so the browser does not discard it (and its events) mid-sentence.
        utterance = u
        speaking = u
        s.speak(u)
      } catch {
        done()
      }
    }

    try {
      if (s.speaking || s.pending) {
        s.cancel()
        // Chrome on Android drops speech queued in the same tick as a cancel.
        setTimeout(start, 70)
      } else {
        start()
      }
    } catch {
      done()
    }
  })
}

export function stopSpeaking(): void {
  token++
  speaking = null
  try {
    synth()?.cancel()
  } catch {
    // Nothing was playing.
  }
}
