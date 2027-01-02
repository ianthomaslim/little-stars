import { beforeEach, describe, expect, it } from 'vitest'
import { addWrongTry, forgetWrongTries, waitLeft } from './gate'

describe("the grown-ups' gate", () => {
  beforeEach(forgetWrongTries)

  it('lets a grown-up be wrong twice, and then has to be left alone for a while', () => {
    addWrongTry(1000)
    addWrongTry(2000)
    expect(waitLeft(2000)).toBe(0)
    addWrongTry(3000)
    expect(waitLeft(3000)).toBe(20_000)
    expect(waitLeft(23_000)).toBe(0)
  })

  it('makes each wait longer, but never too long, and forgets after the right answer', () => {
    const waits = Array.from({ length: 24 }, () => (addWrongTry(0), waitLeft(0)))
    expect([waits[2], waits[5], waits[8], waits[23]]).toEqual([20_000, 40_000, 80_000, 300_000])
    forgetWrongTries()
    expect(waitLeft(0)).toBe(0)
  })
})
