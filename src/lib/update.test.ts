import { describe, expect, it } from 'vitest'
import { keptNow, mayReload } from './update'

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

describe('what is on the device', () => {
  const worker = {} as ServiceWorker

  it('is everything once a version has been stored whole, also while a newer one is on its way', () => {
    expect(keptNow({ installing: worker })).toBe('fetching')
    expect(keptNow({ active: worker })).toBe('all')
    expect(keptNow({ active: worker, installing: worker })).toBe('all')
    expect(keptNow({ waiting: worker })).toBe('all')
  })

  it('is not everything when storing it did not work', () => {
    expect(keptNow({})).toBe('failed')
  })
})
