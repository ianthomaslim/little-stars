import { afterAll, describe, expect, it, vi } from 'vitest'

const kept = new Map<string, string>()
let full = false
vi.stubGlobal('localStorage', {
  getItem: (key: string) => kept.get(key) ?? null,
  setItem: (key: string, value: string) => {
    if (full) throw new Error('no room')
    kept.set(key, value)
  },
  removeItem: (key: string) => kept.delete(key),
})
const KEY = 'little-stars/v1'

const open = async () => {
  vi.resetModules()
  return await import('./store')
}

describe('two open copies of the app', () => {
  afterAll(() => {
    vi.unstubAllGlobals()
  })

  it('do not write over what was won in the other one', async () => {
    const one = await open()
    const two = await open()
    one.finishRound('numbers', { asked: 5, firstTry: 5, stars: 5, outcome: 'same' })
    expect(two.getState().stars).toBe(0)
    two.catchUp()
    expect(two.getState().stars).toBe(5)
    two.finishRound('pop', { asked: 5, firstTry: 5, stars: 3, outcome: 'same' })
    one.catchUp()
    expect(one.getState()).toEqual(two.getState())
    expect(one.getState().stars).toBe(8)
    expect(one.getState().stickers).toHaveLength(2)
  })

  it('keep what they have when there is nothing newer, or nothing that can be read', async () => {
    const one = await open()
    const before = one.getState()
    one.catchUp()
    expect(one.getState()).toBe(before)
    kept.set(KEY, '{ broken')
    one.catchUp()
    expect(one.getState()).toBe(before)
    kept.delete(KEY)
    one.catchUp()
    expect(one.getState()).toBe(before)
  })

  it('do not lose what the device would not store', async () => {
    const one = await open()
    one.setName('Mia')
    full = true
    one.setName('Zoe')
    one.catchUp()
    expect(one.getState().profile.name).toBe('Zoe')
    full = false
  })
})
