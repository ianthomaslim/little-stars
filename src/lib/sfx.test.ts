import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { heard } from './sfx'

/** A sound system whose clock can stop without a word. */
function sound(stopsAt = Infinity) {
  const from = performance.now()
  const calls: string[] = []
  const c = {
    state: 'running',
    get currentTime() {
      return Math.min(stopsAt, (performance.now() - from) / 1000)
    },
    suspend: () => Promise.resolve(void calls.push('suspend')),
    resume: () => Promise.resolve(void calls.push('resume')),
  }
  return { c: c as unknown as AudioContext, calls }
}

/** How long `heard` waits, in seconds. */
async function waited(c: AudioContext, end: number, current = () => true): Promise<number> {
  const from = performance.now()
  let over = -1
  void heard(c, end, current).then(() => (over = performance.now() - from))
  await vi.advanceTimersByTimeAsync(20_000)
  return over / 1000
}

describe('waiting for what is being said', () => {
  beforeEach(() => {
    vi.useFakeTimers()
  })
  afterEach(() => {
    vi.useRealTimers()
  })

  it('ends with the sound', async () => {
    const { c, calls } = sound()
    expect(await waited(c, 3)).toBeCloseTo(3, 1)
    expect(calls).toEqual([])
  })

  it('ends as soon as it is cut short', async () => {
    const { c } = sound()
    const from = performance.now()
    expect(await waited(c, 8, () => performance.now() - from < 1000)).toBeCloseTo(1, 0)
  })

  it('does not wait for ever when the sound system has stopped, and starts it afresh', async () => {
    const { c, calls } = sound(1)
    const time = await waited(c, 5)
    expect(time).toBeGreaterThan(2)
    expect(time).toBeLessThan(3)
    expect(calls).toEqual(['suspend', 'resume'])
  })
})
