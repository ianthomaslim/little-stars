import { describe, expect, it, vi } from 'vitest'

vi.mock('virtual:pwa-register', () => ({ registerSW: vi.fn() }))
const { mayReload } = await import('./update')

describe('taking in a new version', () => {
  it('never interrupts a game, not even while the app is out of sight', () => {
    expect(mayReload('playing', false)).toBe(false)
    expect(mayReload('playing', true)).toBe(false)
  })

  it('waits on the home screen until nobody is looking', () => {
    expect(mayReload('between', false)).toBe(false)
    expect(mayReload('between', true)).toBe(true)
  })

  it('happens at once on the start screen', () => {
    expect(mayReload('start', false)).toBe(true)
  })
})
