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
/** Chrome's own voices on a computer: smoother than most built-in ones. */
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
  const exact = voices.filter((v) => langTag(v) === want)
  return exact.length > 0 ? exact : voices.filter((v) => langTag(v).startsWith('en'))
}

/**
 * The voices for an accent, the most natural first. A device with none for
 * that accent offers its other English voices instead. Without a connection,
 * voices that are fetched over the internet are left out: they would say nothing.
 */
export function voicesFor<V extends VoiceInfo>(voices: readonly V[], lang: string, online = true): V[] {
  const pool = forAccent(voices, lang)
  const stored = pool.filter((v) => v.localService)
  const usable = online || stored.length === 0 ? pool : stored
  return usable
    .map((voice, order) => ({ voice, order }))
    .sort(
      (a, b) =>
        quality(b.voice) - quality(a.voice) ||
        Number(b.voice.localService) - Number(a.voice.localService) ||
        a.order - b.order,
    )
    .map((entry) => entry.voice)
}

/** The names to offer a grown-up for an accent: each once, the most natural first. */
export function voiceNames(voices: readonly VoiceInfo[], lang: string): string[] {
  return [...new Set(voicesFor(voices, lang).map((v) => v.name))]
}

/**
 * The voice to speak with, or null to leave the choice to the device.
 *
 * A voice the grown-up chose wins. Otherwise a voice known to be natural is
 * picked. When nothing marks one voice as better, the device decides: it then
 * uses the voice set up in its own settings, which is the one a grown-up can
 * change there.
 */
export function pickVoice<V extends VoiceInfo>(
  voices: readonly V[],
  lang: string,
  chosen: string,
  online = true,
): V | null {
  const list = voicesFor(voices, lang, online)
  const wanted = chosen ? list.find((v) => v.name === chosen) : undefined
  if (wanted) return wanted
  const best = list.at(0)
  if (!best) return null
  if (quality(best) > 0) return best
  const pool = forAccent(voices, lang)
  // Only a device that keeps every voice for this accent the same way can be trusted to pick a working one itself.
  const alike = pool.every((v) => v.localService === pool[0].localService)
  return langTag(best) === lang.toLowerCase() && alike ? null : best
}
