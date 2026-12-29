import { beforeEach, describe, expect, it, vi } from 'vitest'

/** What was started, and how to let it end. */
const playing: { text: string; end: () => void }[] = []
vi.mock('./recorded', () => ({
  playRecorded: (text: string) => new Promise<boolean>((resolve) => playing.push({ text, end: () => resolve(true) })),
  recordedOn: () => true,
  stopRecorded: () => {},
}))

const { speak } = await import('./speech')
const { setSetting } = await import('./store')

describe('knowing whether she heard it', () => {
  beforeEach(() => {
    playing.length = 0
    setSetting('voice', true)
  })

  it('says yes when the sentence was heard to its end', async () => {
    const heard = speak('Yum! 2 mangoes.')
    playing[0].end()
    expect(await heard).toBe(true)
  })

  it('says no when something else was said in its place', async () => {
    const first = speak('How many are left?')
    const second = speak('Count them.')
    playing[0].end()
    playing[1].end()
    expect(await first).toBe(false)
    expect(await second).toBe(true)
  })

  it('says yes at once with the voice switched off, so that the game goes on', async () => {
    setSetting('voice', false)
    expect(await speak('How many are left?')).toBe(true)
    expect(playing).toHaveLength(0)
  })
})
