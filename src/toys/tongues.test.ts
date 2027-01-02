import { describe, expect, it } from 'vitest'
import { pinyinFor, said } from './tongues'

/** Characters that are said in the third tone when they stand alone, as the toys use them. */
const THIRD = '小你好给雨蕾脚我很有两也手老起想洗请跑走美水火鸟狗马伞早冷'

type Spoken = { zh?: unknown; text?: unknown; sound?: unknown }
/** Everything in the word lists of the toys that is written in Chinese beside how it sounds. */
function spoken(value: unknown, seen = new Set<unknown>()): [text: string, sound: string][] {
  if (!value || typeof value !== 'object' || seen.has(value)) return []
  seen.add(value)
  const { zh, text = zh, sound } = value as Spoken
  const own: [string, string][] = typeof text === 'string' && typeof sound === 'string' ? [[text, sound]] : []
  return [...own, ...Object.values(value).flatMap((one) => spoken(one, seen))]
}

describe('how Mandarin is written for a grown-up', () => {
  it('keeps the third tone in writing where it is said as a second', () => {
    expect(pinyinFor(said('A puppy!', 'Anak anjing!', '小狗！', 'xiao3/2gou3'))).toBe('xiǎo gǒu'.replace(' ', ''))
    const lists = import.meta.glob(['./*.ts', '!./*.test.ts'], { eager: true })
    const all = Object.values(lists).flatMap((list) => spoken({ ...(list as object) }))
    expect(all.length).toBeGreaterThan(60)
    const wrong = all.flatMap(([text, sound]) => {
      const signs = text.match(/\p{Script=Han}/gu) ?? []
      const written = sound.replace(/\/\d/g, '').match(/[a-z]+\d/g) ?? []
      if (signs.length !== written.length) return [`${text} ${sound}: not one sound for each sign`]
      return signs.flatMap((sign, i) => (THIRD.includes(sign) && !/[35]$/.test(written[i]) ? [`${text} ${sound}`] : []))
    })
    expect(wrong).toEqual([])
  })
})
