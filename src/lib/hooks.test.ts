import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { whenIdle } from './hooks'

describe('help that comes when nothing happens', () => {
  let page: EventTarget & { visibilityState: string }
  const show = (state: 'visible' | 'hidden') => {
    page.visibilityState = state
    page.dispatchEvent(new Event('visibilitychange'))
  }
  beforeEach(() => {
    vi.useFakeTimers()
    page = Object.assign(new EventTarget(), { visibilityState: 'visible' })
    vi.stubGlobal('document', page)
  })
  afterEach(() => {
    vi.useRealTimers()
    vi.unstubAllGlobals()
  })

  it('comes once, after the wait', () => {
    const help = vi.fn()
    whenIdle(help, 9000)
    vi.advanceTimersByTime(8999)
    expect(help).not.toHaveBeenCalled()
    vi.advanceTimersByTime(60_000)
    expect(help).toHaveBeenCalledTimes(1)
  })

  it('does not come while the app is out of sight, and waits afresh when it is back', () => {
    const help = vi.fn()
    whenIdle(help, 9000)
    vi.advanceTimersByTime(8000)
    show('hidden')
    vi.advanceTimersByTime(600_000)
    expect(help).not.toHaveBeenCalled()
    show('visible')
    vi.advanceTimersByTime(8000)
    expect(help).not.toHaveBeenCalled()
    vi.advanceTimersByTime(1000)
    expect(help).toHaveBeenCalledTimes(1)
  })

  it('stays away once it is called off, also when she comes back later', () => {
    const help = vi.fn()
    const stop = whenIdle(help, 9000)
    show('hidden')
    stop()
    show('visible')
    vi.advanceTimersByTime(60_000)
    expect(help).not.toHaveBeenCalled()
  })
})
