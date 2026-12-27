import { describe, expect, it } from 'vitest'
import { pickVoice, quality, voiceNames, voicesFor, type VoiceInfo } from './voices'

const voice = (name: string, lang: string, localService = true): VoiceInfo => ({ name, lang, localService })

/** What an iPad offers for British English once a better voice has been downloaded. */
const IPAD = [
  voice('Arthur', 'en-GB'),
  voice('Daniel', 'en-GB'),
  voice('Eddy (English (UK))', 'en-GB'),
  voice('Flo (English (UK))', 'en-GB'),
  voice('Grandma (English (UK))', 'en-GB'),
  voice('Kate (Enhanced)', 'en-GB'),
  voice('Samantha', 'en-US'),
  voice('Zarvox', 'en-US'),
]

/** Chrome on a computer: the system's voices, and Chrome's own, which need the internet. */
const LAPTOP = [
  voice('Microsoft Hazel - English (Great Britain)', 'en-GB'),
  voice('Google UK English Female', 'en-GB', false),
  voice('Google US English', 'en-US', false),
]

/** An Android tablet: every voice carries the same name. */
const TABLET = [voice('English United Kingdom', 'en_GB'), voice('English United Kingdom', 'en_GB')]

describe('choosing a voice', () => {
  it('knows the natural voices from the machine-like ones by name', () => {
    expect(quality(voice('Kate (Enhanced)', 'en-GB'))).toBeGreaterThan(0)
    expect(quality(voice('Serena (Premium)', 'en-GB'))).toBeGreaterThan(0)
    expect(quality(voice('Microsoft Sonia Online (Natural) - English (United Kingdom)', 'en-GB'))).toBeGreaterThan(0)
    expect(quality(voice('Daniel', 'en-GB'))).toBe(0)
    expect(quality(voice('Eddy (English (UK))', 'en-GB'))).toBeLessThan(0)
    expect(quality(voice('Zarvox', 'en-US'))).toBeLessThan(0)
    expect(quality(voice('eSpeak English', 'en-GB'))).toBeLessThan(0)
  })

  it('puts the most natural voice for the accent first and the machine-like ones last', () => {
    const names = voicesFor(IPAD, 'en-GB').map((v) => v.name)
    expect(names[0]).toBe('Kate (Enhanced)')
    expect(names.slice(1, 3)).toEqual(['Arthur', 'Daniel'])
    expect(names.slice(3)).toEqual(['Eddy (English (UK))', 'Flo (English (UK))', 'Grandma (English (UK))'])
    expect(names).not.toContain('Samantha')
  })

  it('speaks with a downloaded natural voice without being told to', () => {
    expect(pickVoice(IPAD, 'en-GB', '')?.name).toBe('Kate (Enhanced)')
  })

  it('uses the voice a grown-up chose, and goes back to its own choice if that voice is gone', () => {
    expect(pickVoice(IPAD, 'en-GB', 'Arthur')?.name).toBe('Arthur')
    expect(pickVoice(IPAD, 'en-GB', 'Moira')?.name).toBe('Kate (Enhanced)')
    // A voice chosen for one accent is not used for another.
    expect(pickVoice(IPAD, 'en-US', 'Arthur')).toBeNull()
  })

  it('leaves the choice to the device when nothing marks one voice as better', () => {
    expect(pickVoice(TABLET, 'en-GB', '')).toBeNull()
    expect(pickVoice(IPAD.slice(0, 5), 'en-GB', '')).toBeNull()
    expect(pickVoice([], 'en-GB', '')).toBeNull()
  })

  it('never picks a joke voice just because it comes first in the list', () => {
    const american = [voice('Albert', 'en-US'), voice('Samantha', 'en-US'), voice('Zarvox', 'en-US')]
    // The device's own choice for the accent, not the first name in the alphabet.
    expect(pickVoice(american, 'en-US', '')).toBeNull()
    expect(voicesFor(american, 'en-US')[0].name).toBe('Samantha')
    // Borrowed for an accent the device does not have, the ordinary voice is the one used.
    expect(pickVoice(american, 'en-GB', '')?.name).toBe('Samantha')
  })

  it("uses Chrome's smoother voice with a connection and a stored voice without one", () => {
    expect(pickVoice(LAPTOP, 'en-GB', '')?.name).toBe('Google UK English Female')
    expect(pickVoice(LAPTOP, 'en-GB', '', false)?.name).toBe('Microsoft Hazel - English (Great Britain)')
    // Chosen by hand, but it cannot speak offline.
    expect(pickVoice(LAPTOP, 'en-GB', 'Google UK English Female', false)?.name).toBe(
      'Microsoft Hazel - English (Great Britain)',
    )
  })

  it('borrows another English voice when the device has none for the accent', () => {
    expect(pickVoice(IPAD, 'en-AU', '')?.name).toBe('Kate (Enhanced)')
    expect(pickVoice([voice('Daniel', 'en-GB')], 'en-IN', '')?.name).toBe('Daniel')
    expect(pickVoice([voice('Amelie', 'fr-FR')], 'en-GB', '')).toBeNull()
  })

  it('offers each name once, so a list of look-alikes is not offered at all', () => {
    expect(voiceNames(TABLET, 'en-GB')).toEqual(['English United Kingdom'])
    expect(voiceNames(IPAD, 'en-GB')).toHaveLength(6)
  })
})
