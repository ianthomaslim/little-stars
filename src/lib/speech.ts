/**
 * The talking voice. Almost everything is said by the recorded voice (see
 * recorded.ts). What was not recorded, or all of it when a grown-up prefers
 * that, is said by the speech built into the phone or tablet (the Web Speech
 * API). Both work offline.
 *
 * Nothing in the games waits on speech to move forward: `speak` always
 * settles, even on a device with no voice at all.
 */
import { useMemo, useSyncExternalStore } from 'react'
import { loadRecorded, playRecorded, recordedOn, stopRecorded } from './recorded'
import { getState, type VoiceLang } from './store'
import { audio, inSight } from './sfx'
import { pickVoice, voiceNames } from './voices'

let voices: SpeechSynthesisVoice[] = []
let token = 0
let speaking: SpeechSynthesisUtterance | null = null
/** How many times in a row speech was asked for and never began. */
let unheard = 0
/** False once a voice that is fetched over the internet has failed to speak: the device's stored voices are used from then on. */
let fetchedVoicesWork = true

/** How long to give the device's voice to begin before carrying on without it. */
const START_WAIT_MS = 2500
const QUIET_WAIT_MS = 300

function synth(): SpeechSynthesis | null {
  return typeof window !== 'undefined' && 'speechSynthesis' in window ? window.speechSynthesis : null
}

const voiceListeners = new Set<() => void>()

function refreshVoices(): void {
  const found = synth()?.getVoices() ?? []
  const same = found.length === voices.length && found.every((v, i) => v.voiceURI === voices[i].voiceURI)
  if (same) return
  voices = found
  voiceListeners.forEach((listener) => listener())
}

function subscribeVoices(listener: () => void): () => void {
  voiceListeners.add(listener)
  return () => voiceListeners.delete(listener)
}

/** The names of the device's voices for an accent, the most natural first. They arrive late on some devices. */
export function useVoiceNames(lang: VoiceLang): string[] {
  const all = useSyncExternalStore(subscribeVoices, () => voices)
  return useMemo(() => voiceNames(all, lang), [all, lang])
}

/** Voices load late on Android, so keep the list fresh. */
export function initSpeech(): void {
  loadRecorded()
  const s = synth()
  if (!s) return
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden') s.cancel()
  })
  refreshVoices()
  s.addEventListener?.('voiceschanged', refreshVoices)
}

export function speechSupported(): boolean {
  return synth() !== null
}

/** True when prompts will be spoken: the voice is switched on, and there is a recorded one or the device can talk. */
export function voiceOn(): boolean {
  return getState().settings.voice && (speechSupported() || (recordedOn() && audio() !== null))
}

/** The voice to use, or null to let the device speak with the one set up in its own settings. */
function chooseVoice(lang: VoiceLang): SpeechSynthesisVoice | null {
  if (voices.length === 0) refreshVoices()
  const online = fetchedVoicesWork && (typeof navigator === 'undefined' || navigator.onLine !== false)
  return pickVoice(voices, lang, getState().settings.voiceName, online)
}

export type SpeakOptions = {
  /** Slower than the default, for single words worth hearing clearly. */
  slow?: boolean
  /** For words that are not in English. */
  lang?: 'id-ID' | 'zh-CN'
}

/**
 * Says the text, replacing anything already being said. The promise resolves
 * when the speech ends, is replaced, or cannot be spoken: false if something
 * else has been said in its place.
 */
export function speak(text: string, options: SpeakOptions = {}): Promise<boolean> {
  const mine = ++token
  if (!getState().settings.voice || !text.trim()) return Promise.resolve(true)
  return tell(text, options, mine).then(() => mine === token)
}

function tell(text: string, options: SpeakOptions, mine: number): Promise<void> {
  if (!recordedOn()) {
    if (document.visibilityState !== 'hidden') return speakByDevice(text, options, mine)
    // The app has been left for the moment.
    return inSight().then(() => {
      if (mine === token) return speakByDevice(text, options, mine)
    })
  }
  hush()
  return playRecorded(text, () => mine === token).then((said) => {
    if (!said && mine === token) return speakByDevice(text, options, mine)
  })
}

/** The voice built into the phone or tablet. */
function speakByDevice(text: string, options: SpeakOptions, mine: number): Promise<void> {
  const s = synth()
  if (!s) return Promise.resolve()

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
    const guard = setTimeout(done, Math.min(30000, 1600 + text.length * 95))
    // A device with no voice installed never starts talking: move on sooner,
    // and sooner still once we have seen it happen twice in a row.
    const startGuard = setTimeout(
      () => {
        if (started || settled) return
        unheard++
        // A phone can say it is online and still not reach the internet.
        if (utterance?.voice && !utterance.voice.localService) fetchedVoicesWork = false
        done()
      },
      unheard >= 2 ? QUIET_WAIT_MS : START_WAIT_MS,
    )

    const start = () => {
      if (mine !== token) return done()
      try {
        const lang = options.lang ?? getState().settings.lang
        const u = new SpeechSynthesisUtterance(text)
        const voice = options.lang ? null : chooseVoice(getState().settings.lang)
        if (voice) u.voice = voice
        u.lang = voice?.lang.replace('_', '-') ?? lang
        // A voice sounds most like a person at its own pitch: raising or lowering it is what makes it sound like a
        // machine. It is only slowed a little, so that a young child can follow.
        u.rate = options.slow ? 0.8 : 0.95
        u.pitch = 1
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

/** Silence, from both voices. */
function hush(): void {
  stopRecorded()
  speaking = null
  try {
    synth()?.cancel()
  } catch {
    // Nothing was playing.
  }
}

export function stopSpeaking(): void {
  token++
  hush()
}
