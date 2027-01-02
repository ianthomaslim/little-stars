/**
 * Choosing which of the device's voices to speak with. A phone or tablet often
 * carries several for one accent, some far more natural than others, and the
 * list says nothing about which is which: the names are the only clue.
 */

/** The parts of a device voice that the choice depends on. */
export type VoiceInfo = { name: string; lang: string; localService: boolean }

/** Android reports "en_GB" where everything else says "en-GB". */
export function langTag(voice: { lang: string }): string {
  return voice.lang.replace('_', '-').toLowerCase()
}

/** How the better voices are labelled: Apple's downloads, Microsoft's and Google's newer ones. */
const NATURAL = /\b(natural|neural|premium|enhanced|siri|wavenet)\b/i
/** Google's voices, where a device has them stored. */
const GOOGLE = /^google\b/i
/** Old machine-like voices that come with Apple devices and Linux, and the joke voices. */
const ROUGH =
  /\b(espeak|compact|eloquence|eddy|flo|grandma|grandpa|reed|rocko|sandy|shelley|albert|bad news|bahh|bells|boing|bubbles|cellos|wobble|fred|good news|jester|junior|kathy|organ|superstar|ralph|trinoids|whisper|zarvox)\b/i

/** Above zero for a voice known to sound natural, below for one known to sound like a machine. */
export function quality(voice: VoiceInfo): number {
  if (ROUGH.test(voice.name)) return -2
  if (NATURAL.test(voice.name)) return 2
  if (GOOGLE.test(voice.name)) return 1
  return 0
}

function forAccent<V extends VoiceInfo>(voices: readonly V[], lang: string): V[] {
  const want = lang.toLowerCase()
  const stored = voices.filter((v) => v.localService)
  const exact = stored.filter((v) => langTag(v) === want)
  return exact.length > 0 ? exact : stored.filter((v) => langTag(v).startsWith('en'))
}

/**
 * The voices for an accent, the most natural first. A device with none for
 * that accent offers its other English voices instead. Voices that are made
 * on a computer somewhere else (`localService` false) are never used: the
 * sentence, perhaps with the child's name in it, would leave the device.
 */
export function voicesFor<V extends VoiceInfo>(voices: readonly V[], lang: string): V[] {
  return forAccent(voices, lang)
    .map((voice, order) => ({ voice, order }))
    .sort((a, b) => quality(b.voice) - quality(a.voice) || a.order - b.order)
    .map((entry) => entry.voice)
}

/** The names to offer a grown-up for an accent: each once, the most natural first. */
export function voiceNames(voices: readonly VoiceInfo[], lang: string): string[] {
  return [...new Set(voicesFor(voices, lang).map((v) => v.name))]
}

/**
 * The voice to speak with; null to leave the choice to the device, and
 * 'none' when everything it has for this language is made somewhere else.
 *
 * A voice the grown-up chose wins. Otherwise a voice known to be natural is
 * picked. When nothing marks one voice as better, the device decides: it then
 * uses the voice set up in its own settings, which is the one a grown-up can
 * change there.
 */
export function pickVoice<V extends VoiceInfo>(voices: readonly V[], lang: string, chosen: string): V | 'none' | null {
  // Not told yet, or never: the device speaks with what it has.
  if (voices.length === 0) return null
  const list = voicesFor(voices, lang)
  const wanted = chosen ? list.find((v) => v.name === chosen) : undefined
  if (wanted) return wanted
  const best = list.at(0)
  if (!best) return 'none'
  if (quality(best) > 0) return best
  // Only a device that keeps every voice for this accent itself can be trusted to pick one that is stored.
  const alike = voices.every((v) => v.localService || langTag(v) !== lang.toLowerCase())
  return langTag(best) === lang.toLowerCase() && alike ? null : best
}

/** The same for a word in another language, which has no setting: the first stored voice, or 'none'. */
export function foreignVoice<V extends VoiceInfo>(voices: readonly V[], lang: string): V | 'none' | null {
  if (voices.length === 0) return null
  const want = lang.toLowerCase().slice(0, 2)
  return voices.find((v) => v.localService && langTag(v).startsWith(want)) ?? 'none'
}
