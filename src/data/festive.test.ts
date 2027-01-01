import { describe, expect, it } from 'vitest'
import { birthdayKey, dayKey, FESTIVE, FESTIVE_CLIPS, festiveOn, readBirthday, yearOf } from './festive'
import { isToy } from './toys'

const on = (text: string, birthday?: string) => festiveOn(new Date(text), birthday)?.id ?? null

describe('special days', () => {
  it('begins the new year on the evening before, and ends it after the second of January', () => {
    expect(on('2026-12-31T16:59')).toBeNull()
    expect(on('2026-12-31T17:00')).toBe('newyear')
    expect(on('2027-01-01T00:00')).toBe('newyear')
    expect(on('2027-01-02T23:59')).toBe('newyear')
    expect(on('2027-01-03T00:00')).toBeNull()
  })

  it('greets as people here do, each with a recording of its own', () => {
    expect(new Set(FESTIVE_CLIPS.map(({ clip }) => clip)).size).toBe(FESTIVE.length)
    for (const { tongue, text, clip } of FESTIVE_CLIPS) {
      expect(text).toMatch(tongue === 'zh' ? /^[\u4e00-\u9fff]+！$/ : /^Selamat [A-Za-z ]+!$/)
      expect(clip.startsWith(tongue === 'zh' ? 'z-' : 'd-')).toBe(true)
    }
  })

  it('writes the year that begins', () => {
    expect(yearOf(new Date('2026-12-31T20:00'))).toBe(2027)
    expect(yearOf(new Date('2027-01-01T08:00'))).toBe(2027)
  })

  it('knows the days that move with the moon', () => {
    expect(on('2027-02-06T10:00')).toBe('imlek')
    expect(on('2027-03-10T10:00')).toBe('lebaran')
    expect(on('2028-01-26T10:00')).toBe('imlek')
    expect(on('2028-02-27T10:00')).toBe('lebaran')
    expect(on('2030-02-03T10:00')).toBe('imlek')
    expect(on('2030-02-05T10:00')).toBe('lebaran')
  })

  it('is an ordinary day on all the others', () => {
    let special = 0
    for (let day = new Date('2027-01-01T12:00'); day.getFullYear() === 2027; day.setDate(day.getDate() + 1))
      if (festiveOn(day)) special++
    expect(special).toBe(2 + 4 + 4 + 1 + 1 + 1 + 3 + 0)
  })

  it('keeps her birthday before anything else, also one on the 29th of February', () => {
    expect(on('2027-08-17T10:00', '08-17')).toBe('birthday')
    expect(on('2027-08-17T10:00', '08-18')).toBe('merdeka')
    expect(on('2028-02-29T10:00', '02-29')).toBe('birthday')
    expect(on('2027-02-28T10:00', '02-29')).toBe('birthday')
    expect(on('2028-02-28T10:00', '02-29')).not.toBe('birthday')
    expect(on('2027-05-05T10:00', '')).toBeNull()
  })

  it('takes only real days for a birthday', () => {
    expect(birthdayKey(3, 9)).toBe('03-09')
    expect(birthdayKey(2, 29)).toBe('02-29')
    for (const [month, day] of [
      [0, 9],
      [3, 0],
      [2, 30],
      [4, 31],
      [13, 1],
    ])
      expect(birthdayKey(month, day)).toBe('')
    expect(readBirthday('12-31')).toBe('12-31')
    for (const raw of ['31-12', '3-9', '', 'birthday', '02-30', 39, null, undefined, {}])
      expect(readBirthday(raw)).toBe('')
  })

  it('has a toy to celebrate with for each', () => {
    for (const { toy } of FESTIVE) expect(isToy(toy)).toBe(true)
    expect(dayKey(new Date('2027-03-09T10:00'))).toBe('03-09')
  })
})
