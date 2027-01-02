import { describe, expect, it } from 'vitest'
import { Traffic } from './traffic'

const run = (traffic: Traffic, seconds: number, each: () => void = () => {}) => {
  for (let t = 0; t < seconds; t += 1 / 60) {
    traffic.step(1 / 60)
    each()
  }
}

describe('the cars on the road', () => {
  it.each([
    [24, 15],
    [8, 9],
  ])('drive from one side to the other and are gone (%d long)', (long, half) => {
    const traffic = new Traffic(long, half)
    traffic.add('car', 'near')
    traffic.add('bus', 'far')
    expect(traffic.free).toBe(false)
    run(traffic, 6)
    expect(traffic.cars).toEqual([])
    expect(traffic.free).toBe(true)
  })

  it.each([
    [24, 15],
    [8, 9],
  ])('stop at the line and never on the crossing, and go on afterwards (%d long)', (long, half) => {
    const traffic = new Traffic(long, half)
    traffic.held = { near: true, far: true }
    traffic.add('car', 'near')
    traffic.add('bus', 'far')
    run(traffic, 2)
    if (traffic.roomy('near')) traffic.add('taxi', 'near')
    run(traffic, 5, () => {
      for (const { x } of traffic.cars) expect(Math.abs(x - 50)).toBeGreaterThanOrEqual(half + long / 2)
    })
    expect(traffic.cars.every(({ v }) => v < 2)).toBe(true)
    expect(traffic.free).toBe(true)
    // They stand one behind the other, and not in each other.
    const near = traffic.cars.filter(({ lane }) => lane === 'near').map(({ x }) => x)
    if (near.length > 1) expect(Math.abs(near[0] - near[1])).toBeGreaterThan(long)
    traffic.held = { near: false, far: false }
    run(traffic, 7)
    expect(traffic.cars).toEqual([])
  })

  it('one that is already on the crossing drives on when the others are held', () => {
    const traffic = new Traffic(24, 15)
    traffic.add('car', 'near', 52)
    traffic.held = { near: true, far: true }
    expect(traffic.free).toBe(false)
    run(traffic, 3)
    expect(traffic.cars).toEqual([])
    expect(traffic.free).toBe(true)
  })

  it('keep their distance', () => {
    const traffic = new Traffic(24, 15)
    traffic.held.near = true
    for (let n = 0; n < 3; n++) {
      if (traffic.roomy('near')) traffic.add('car', 'near')
      run(traffic, 1.6, () => {
        const row = traffic.cars.map(({ x }) => x).sort((a, b) => a - b)
        row.slice(1).forEach((x, i) => expect(x - row[i]).toBeGreaterThan(23))
      })
    }
  })
})
