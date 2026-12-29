import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { awayOrBack, breakDue, startSession } from './session'
import { setSetting } from './store'

const minutes = (n: number) => vi.advanceTimersByTime(n * 60_000)

describe('the break timer', () => {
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
