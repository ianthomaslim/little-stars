/** The wall of finished paintings: the newest first, never too many, and never in the way of her progress. */
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest'
import { resetProgress } from '../lib/store'
import { MAX_CHARS, ROOM, clearWall, hangUp, loadWall, whatFits } from './wall'

const picture = (n: number, size = 100) => ({ src: `data:image/jpeg;base64,${String(n).padStart(size, 'A')}`, at: n })

/** A device's small storage, which can be made to run full. */
const kept = new Map<string, string>()
let fullAt = Infinity
const storage = {
  getItem: (key: string) => kept.get(key) ?? null,
  setItem: (key: string, text: string) => {
    if (text.length > fullAt) throw new DOMException('full', 'QuotaExceededError')
    kept.set(key, text)
  },
  removeItem: (key: string) => void kept.delete(key),
}

describe('the wall of paintings', () => {
  beforeAll(() => vi.stubGlobal('localStorage', storage))
  afterAll(() => vi.unstubAllGlobals())
  beforeEach(() => {
    fullAt = Infinity
    clearWall()
  })

  it('is empty to begin with, and shows the newest first', () => {
    expect(loadWall()).toEqual([])
    hangUp(picture(1))
    hangUp(picture(2))
    expect(loadWall().map((one) => one.at)).toEqual([2, 1])
  })

  it('takes the oldest down when it is full', () => {
    for (let n = 1; n <= ROOM + 3; n++) hangUp(picture(n))
    expect(loadWall()).toHaveLength(ROOM)
    expect(loadWall().at(-1)!.at).toBe(4)
  })

  it('never takes more of the storage than its share', () => {
    const big = Array.from({ length: ROOM }, (_, i) => picture(i, MAX_CHARS / 4))
    const kept = whatFits(big)
    expect(kept).toHaveLength(3)
    expect(JSON.stringify(kept).length).toBeLessThanOrEqual(MAX_CHARS)
    expect(whatFits([picture(1, MAX_CHARS + 1)])).toEqual([])
  })

  it('makes room when the device is full, and gives up quietly when there is none', () => {
    hangUp(picture(1))
    hangUp(picture(2))
    fullAt = JSON.stringify([picture(1), picture(2)]).length
    hangUp(picture(3))
    expect(loadWall().map((one) => one.at)).toEqual([3, 2])
    fullAt = 10
    expect(() => hangUp(picture(4))).not.toThrow()
  })

  it('leaves out what is damaged', () => {
    localStorage.setItem('little-stars/wall', '{"a":1}')
    expect(loadWall()).toEqual([])
    localStorage.setItem('little-stars/wall', 'not json')
    expect(loadWall()).toEqual([])
    localStorage.setItem(
      'little-stars/wall',
      JSON.stringify([null, 3, { src: 'javascript:alert(1)', at: 1 }, { src: picture(1).src }, picture(5)]),
    )
    expect(loadWall()).toEqual([picture(5)])
  })

  it('is empty again after starting afresh', () => {
    hangUp(picture(1))
    resetProgress()
    expect(loadWall()).not.toEqual([])
    resetProgress(true)
    expect(loadWall()).toEqual([])
  })
})
