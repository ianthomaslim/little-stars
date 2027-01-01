import { describe, expect, it } from 'vitest'
import { said } from './rounds'

describe('what is said', () => {
  const texts = [...said(6).keys()]

  it('is good English when there is only one', () => {
    const wrong = texts.filter((text) => /(^|[.!?,] |: )1 (are|were|have|places|blocks|counters|more are)\b/.test(text))
    expect(wrong).toEqual([])
  })

  it('has no holes in it', () => {
    expect(texts.filter((text) => /undefined|null|NaN|\[object|\$\{| {2}|(?<!\.)\.\.(?!\.)/.test(text))).toEqual([])
  })

  it('has a or an in the right places', () => {
    const sounds = /\ba (?=[aeio])(?!one\b|once\b)|\ban (?![aeiou8]|hour|[A-Z]\b|1[18]\b)/i
    // "A" at the start can be the name of the letter: "A is for apple" has no space problem, "A and E" has.
    expect(texts.filter((text) => sounds.test(text) && !/\bA (is|and|or|E|in)\b|letter A/.test(text))).toEqual([])
  })
})
