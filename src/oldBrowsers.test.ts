import { expect, it } from 'vitest'

/**
 * One regular expression with a "look behind" in it, and an iPad from before
 * the spring of 2023 cannot read the app at all: it shows an empty page.
 */
it('has nothing in it that an older iPad cannot read', () => {
  const files = import.meta.glob<string>(['./**/*.ts', './**/*.tsx', '!./**/*.test.ts'], {
    query: '?raw',
    import: 'default',
    eager: true,
  })
  expect(Object.keys(files).length).toBeGreaterThan(100)
  const wrong = Object.keys(files).filter((name) => /\(\?<[=!]/.test(files[name]))
  expect(wrong).toEqual([])
})
