import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest'
import { awayOrBack, breakDue, openSession, startSession } from './session'
import { setSetting } from './store'

const minutes = (n: number) => vi.advanceTimersByTime(n * 60_000)

const kept = new Map<string, string>()

describe('the break timer', () => {
  beforeAll(() =>
    vi.stubGlobal('localStorage', {
      getItem: (key: string) => kept.get(key) ?? null,
      setItem: (key: string, text: string) => void kept.set(key, text),
    }),
  )
  afterAll(() => vi.unstubAllGlobals())
  beforeEach(() => {
    vi.useFakeTimers()
    setSetting('breakMins', 15)
    startSession()
  })
  afterEach(() => {
    vi.useRealTimers()
    setSetting('breakMins', 0)
  })

  it('goes off once she has played that long, and never when it is switched off', () => {
    minutes(14)
    expect(breakDue()).toBe(false)
    minutes(1)
    expect(breakDue()).toBe(true)
    setSetting('breakMins', 0)
    expect(breakDue()).toBe(false)
  })

  it('does not count the time the app was out of sight', () => {
    minutes(10)
    awayOrBack(true)
    minutes(8)
    awayOrBack(false)
    minutes(4)
    expect(breakDue()).toBe(false)
    minutes(1)
    expect(breakDue()).toBe(true)
  })

  it('goes on when the app is closed and opened again, and starts afresh some time later', () => {
    minutes(14)
    awayOrBack(true)
    minutes(2)
    awayOrBack(false)
    openSession()
    expect(breakDue()).toBe(false)
    minutes(1)
    expect(breakDue()).toBe(true)
    awayOrBack(true)
    minutes(12)
    awayOrBack(false)
    openSession()
    expect(breakDue()).toBe(false)
    minutes(14)
    expect(breakDue()).toBe(false)
  })

  it('does not trust a damaged note, or one from the future', () => {
    for (const text of ['not json', 'null', '{"played":99999999}', `{"played":99999999,"at":${Date.now() + 60_000}}`]) {
      kept.set('little-stars/sitting', text)
      openSession()
      expect(breakDue()).toBe(false)
    }
  })

  it('starts afresh after a long time away', () => {
    minutes(14)
    awayOrBack(true)
    minutes(60)
    awayOrBack(false)
    minutes(14)
    expect(breakDue()).toBe(false)
    minutes(1)
    expect(breakDue()).toBe(true)
  })
})
