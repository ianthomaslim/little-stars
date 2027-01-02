import { readdirSync, readFileSync } from 'node:fs'
import { expect, it, vi } from 'vitest'
import { holdOn } from './hold'

it('goes on when the finger is gone already, or when there is nothing to hold', () => {
  const setPointerCapture = vi.fn(() => {
    throw new DOMException('The object can not be found here.', 'NotFoundError')
  })
  expect(() => holdOn({ setPointerCapture } as unknown as Element, 3)).not.toThrow()
  expect(setPointerCapture).toHaveBeenCalledWith(3)
  expect(() => holdOn(null, 3)).not.toThrow()
  expect(() => holdOn({} as Element, 3)).not.toThrow()
})

it('is how every game and every toy takes hold of a finger', () => {
  const files = readdirSync('src', { recursive: true, encoding: 'utf8' }).filter(
    (file) => /\.tsx?$/.test(file) && !/lib.hold/.test(file),
  )
  expect(files.length).toBeGreaterThan(300)
  expect(files.filter((file) => readFileSync(`src/${file}`, 'utf8').includes('setPointerCapture'))).toEqual([])
})
