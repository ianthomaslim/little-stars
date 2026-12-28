/** The three Chinese games: their words, what they ask, and that every recording and character they need is there. */
import { describe, expect, it } from 'vitest'
import {
  CHARACTERS,
  CHARACTER_SETS,
  PAIRS,
  WORDS,
  WORD_SETS,
  ZH_PHRASES,
  lookAlike,
  pinyinOf,
  zhClip,
} from '../data/chinese'
import { EMOJI_IDS } from '../data/emoji'
import { GAMES } from '../data/games'
import { NEW_WEIGHT, type Weigh } from '../lib/adapt'
import { clipNames, hasClip } from '../lib/clips'
import { itemLabel } from '../lib/practice'
import { seededRng } from '../lib/random'
import { GLYPHS, HANZI_IDS } from '../tracing/glyphs'
import { SEATS, TOGETHER_CLIPS, busAsk, busLevel, makeBusRound } from './bus'
import { characterKey, wordKey } from './chinese'
import { roundWithNew } from './newthings'
import { DANCERS, makeDragonRound } from './dragon'
import { LANTERN_TARGETS, LIGHTS_EACH, STAR_PICTURES, makeLanternRound, nextLantern } from './lanterns'
import { readyToGoUp } from './ready'

const SEEDS = Array.from({ length: 60 }, (_, i) => i + 1)
const levelsOf = (game: 'bus' | 'lanterns' | 'dragon') => GAMES[game].levels.map((_, i) => i + 1)
const allNew: Weigh = () => NEW_WEIGHT
const everything = [...WORDS, ...CHARACTERS, ...PAIRS]

describe('pinyin', () => {
  it('puts the tone mark where it belongs', () => {
    const right = {
      mao1: 'māo',
      gou3: 'gǒu',
      niu2: 'niú',
      shui3: 'shuǐ',
      liu4: 'liù',
      huo3: 'huǒ',
      hua1: 'huā',
      xue2: 'xué',
      yue4: 'yuè',
      lv4se4: 'lǜsè',
      xiong2mao1: 'xióngmāo',
      ma1ma5: 'māma',
      xiao3: 'xiǎo',
      jiu3: 'jiǔ',
    }
    for (const [id, written] of Object.entries(right)) expect(pinyinOf(id)).toBe(written)
  })

  it('leaves no number and no v in anything shown', () => {
    for (const word of everything) expect(word.pinyin).toMatch(/^[a-zāáǎàēéěèīíǐìōóǒòūúǔùüǖǘǚǜ ]+$/)
  })
})

describe('the words and characters', () => {
  it('has one meaning and one recording for each', () => {
    for (const list of [WORDS, CHARACTERS, PAIRS]) {
      expect(new Set(list.map((w) => w.hanzi)).size).toBe(list.length)
      expect(new Set(list.map((w) => w.id)).size).toBe(list.length)
      expect(new Set(list.map((w) => JSON.stringify(w.look))).size).toBe(list.length)
    }
  })

  it('shows a picture that exists', () => {
    for (const { look, hanzi } of everything) {
      if (look.emoji) expect(EMOJI_IDS, hanzi).toContain(look.emoji)
      else expect(look.count ?? look.size ?? look.arrow ?? look.tint, hanzi).toBeTruthy()
    }
  })

  it('has as many syllables as characters', () => {
    for (const word of everything) expect(word.id.match(/[1-5]/g), word.hanzi).toHaveLength(word.hanzi.length)
  })

  it('teaches forty characters, five at a time', () => {
    expect(CHARACTERS).toHaveLength(40)
    for (const set of CHARACTER_SETS) expect(set.words).toHaveLength(5)
  })

  it('names the characters of each level as the level says', () => {
    for (const game of ['lanterns', 'dragon'] as const)
      CHARACTER_SETS.forEach((set, i) => {
        expect(GAMES[game].levels[i].startsWith(set.words.map((w) => w.hanzi).join(' '))).toBe(true)
      })
  })

  it('keeps characters that look alike out of the same set, apart from the ones that belong together', () => {
    const together = CHARACTER_SETS.flatMap(({ words }) =>
      words.flatMap((a, i) =>
        words
          .slice(i + 1)
          .filter((b) => lookAlike(a.hanzi, b.hanzi))
          .map((b) => a.hanzi + b.hanzi),
      ),
    )
    expect(together.sort()).toEqual(
      ['一三', '一二', '七九', '七十', '九十', '二三', '人大', '六八', '日月', '水火', '牛羊', '马鸟', '上下'].sort(),
    )
  })
})

describe('recordings', () => {
  const wanted = new Set([
    ...everything.map((word) => zhClip(word.id)),
    ...TOGETHER_CLIPS,
    ...Object.values(ZH_PHRASES).map(([id]) => zhClip(id)),
  ])

  it('has one for every word, character and phrase', () => {
    expect([...wanted].filter((name) => !hasClip(name))).toEqual([])
  })

  it('has none that is never played', () => {
    expect(clipNames().filter((name) => name.startsWith('z-') && !wanted.has(name))).toEqual([])
  })
})

describe('the Chinese font', () => {
  it('has every character the app shows', () => {
    const files = import.meta.glob<string>(['../**/*.ts', '../**/*.tsx', '!../**/*.test.ts'], {
      eager: true,
      query: '?raw',
      import: 'default',
    })
    const list = import.meta.glob<string>('../../scripts/chinese-font.txt', {
      eager: true,
      query: '?raw',
      import: 'default',
    })
    const has = Object.values(list)[0]
    const shown = new Set(
      Object.values(files)
        .join('')
        .match(/[\u3000-\u303f\u4e00-\u9fff\uff00-\uffef]/g),
    )
    expect(shown.size).toBeGreaterThan(80)
    // If this fails, run scripts/chinese-font.mjs again.
    expect([...shown].filter((character) => !has.includes(character))).toEqual([])
  })
})

describe('bringing in new words', () => {
  const pool = [...'abcdefgh']

  it('shows a few at a time, and asks for each of them again in the same round', () => {
    for (const seed of SEEDS) {
      const turns = roundWithNew(seededRng(seed), pool, () => NEW_WEIGHT, 6)
      expect(new Set(turns.map((t) => t.item)).size).toBe(3)
      for (const item of new Set(turns.map((t) => t.item))) {
        const mine = turns.filter((t) => t.item === item)
        expect(mine.map((t) => t.meet)).toEqual([true, false])
      }
    }
  })

  it('mixes them with words she knows, beginning with one of those', () => {
    const weigh = (item: string) => ('abc'.includes(item) ? 1 : NEW_WEIGHT)
    for (const count of [5, 6] as const)
      for (const seed of SEEDS) {
        const turns = roundWithNew(seededRng(seed), pool, weigh, count)
        expect(turns).toHaveLength(count)
        expect('abc').toContain(turns[0].item)
        expect(turns.filter((t) => t.meet)).toHaveLength(2)
        for (let i = 1; i < count; i++) expect(turns[i].item).not.toBe(turns[i - 1].item)
      }
  })

  it('brings back what she finds hard while there are new words', () => {
    const weigh = (item: string) => (item === 'a' ? 5 : 'bc'.includes(item) ? 1 : NEW_WEIGHT)
    for (const seed of SEEDS) {
      const items = roundWithNew(seededRng(seed), pool, weigh, 6).map((t) => t.item)
      expect(items).toContain('a')
      expect(items[0]).not.toBe('a')
    }
  })
})

describe('Panda Bus', () => {
  it('always has the right one waiting, once, among others that look different', () => {
    for (const level of levelsOf('bus'))
      for (const weigh of [undefined, allNew])
        for (const seed of SEEDS) {
          const round = makeBusRound(level, seededRng(seed), weigh)
          expect(round).toHaveLength(SEATS)
          for (const { rider, choices } of round) {
            expect(choices.filter((c) => c === rider)).toHaveLength(1)
            expect(choices).toHaveLength(busLevel(level).choices)
            expect(new Set(choices.map((c) => c.id)).size).toBe(choices.length)
            expect(new Set(choices.map((c) => JSON.stringify(c.look))).size).toBe(choices.length)
          }
        }
  })

  it('needs both words heard when two are said together', () => {
    for (const seed of SEEDS)
      for (const { rider, choices } of makeBusRound(8, seededRng(seed))) {
        const parts = (look: typeof rider.look) => [look.count ?? look.tint, look.emoji ?? look.thing]
        const [first, second] = parts(rider.look)
        expect(choices.filter((c) => parts(c.look)[0] === first)).toHaveLength(2)
        expect(choices.filter((c) => parts(c.look)[1] === second)).toHaveLength(2)
      }
  })

  it('says the word last, whichever way it is asked', () => {
    for (const { rider } of makeBusRound(1, seededRng(1)))
      for (const turn of [0, 1]) expect(busAsk(rider, turn).at(-1)).toBe(zhClip(rider.id))
  })

  it('stays on a level until most of its words have been met', () => {
    const seen = (words: readonly { hanzi: string }[]) =>
      Object.fromEntries(words.map((w) => [`zh:${w.hanzi}`, { seen: 1, missed: 0 }]))
    expect(readyToGoUp('bus', 1, seen(WORD_SETS[0].words.slice(0, 3)))).toBe(false)
    expect(readyToGoUp('bus', 1, seen(WORD_SETS[0].words.slice(0, 4)))).toBe(true)
  })
})

describe('Lantern Night', () => {
  it('never sends up another lantern that is right as well', () => {
    for (const level of levelsOf('lanterns'))
      for (const weigh of [undefined, allNew])
        for (const seed of SEEDS) {
          const round = makeLanternRound(level, seededRng(seed), weigh)
          expect(round).toHaveLength(LANTERN_TARGETS)
          for (const { character, others } of round) {
            expect(others.length).toBeGreaterThanOrEqual(3)
            expect(others).not.toContain(character)
            // Nor one that differs by its tone alone.
            const letters = others.map((o) => o.id.replace(/\d/g, ''))
            expect(letters).not.toContain(character.id.replace(/\d/g, ''))
          }
        }
  })

  it('lets no more than three others by before the right one', () => {
    const [target] = makeLanternRound(3, seededRng(4))
    for (const seed of SEEDS) {
      expect(nextLantern(target, 3, seededRng(seed))).toBe(target.character)
      expect([target.character, ...target.others]).toContain(nextLantern(target, 0, seededRng(seed)))
    }
  })

  it('has a star in every picture for each lantern of a round', () => {
    for (const { stars } of STAR_PICTURES) {
      expect(stars).toHaveLength(LANTERN_TARGETS * LIGHTS_EACH)
      for (const [x, y] of stars) {
        expect(x).toBeGreaterThanOrEqual(4)
        expect(x).toBeLessThanOrEqual(96)
        expect(y).toBeGreaterThanOrEqual(4)
        expect(y).toBeLessThanOrEqual(56)
      }
    }
  })

  it('puts characters that look alike side by side at the last level', () => {
    const last = levelsOf('lanterns').length
    const close = SEEDS.flatMap((seed) => makeLanternRound(last, seededRng(seed))).filter(({ character, others }) =>
      others.some((o) => lookAlike(o.hanzi, character.hanzi)),
    )
    expect(close.length).toBeGreaterThan(60)
  })
})

describe('Dragon Dance', () => {
  it('has the right picture once, among different ones', () => {
    for (const level of levelsOf('dragon'))
      for (const weigh of [undefined, allNew])
        for (const seed of SEEDS) {
          const round = makeDragonRound(level, seededRng(seed), weigh)
          expect(round).toHaveLength(DANCERS)
          for (const { word, choices } of round) {
            expect(choices.filter((c) => c === word)).toHaveLength(1)
            expect(new Set(choices.map((c) => JSON.stringify(c.look))).size).toBe(choices.length)
            expect(choices.length).toBe(level === 1 ? 3 : 4)
          }
        }
  })

  it('needs both characters read when there are two', () => {
    for (const seed of SEEDS)
      for (const { word, choices } of makeDragonRound(10, seededRng(seed))) {
        expect(choices.filter((c) => c.hanzi[0] === word.hanzi[0])).toHaveLength(2)
        expect(choices.filter((c) => c.hanzi[1] === word.hanzi[1])).toHaveLength(2)
      }
  })
})

describe('for the grown-ups', () => {
  it('names everything the games keep track of', () => {
    for (const word of WORDS)
      expect(itemLabel(wordKey(word))).toBe(`Chinese word: ${word.hanzi} ${word.pinyin} · ${word.means}`)
    for (const c of CHARACTERS) expect(itemLabel(characterKey(c))).toContain(c.pinyin)
    for (const key of ['zhtwo:count', 'zhtwo:colour', 'zitwo:size', 'zitwo:colour'])
      expect(itemLabel(key)).not.toBe(key)
  })
})

describe('writing characters', () => {
  it('draws the strokes each character has', () => {
    const strokes = {
      一: 1,
      二: 2,
      三: 3,
      十: 2,
      人: 2,
      大: 3,
      小: 3,
      口: 3,
      日: 4,
      山: 3,
      木: 4,
      上: 3,
      下: 3,
      月: 4,
      水: 4,
      火: 4,
    }
    expect(Object.fromEntries(HANZI_IDS.map((id) => [id, GLYPHS[id].strokes.length]))).toEqual(strokes)
  })

  it('only writes characters that the reading games teach', () => {
    for (const id of HANZI_IDS) expect(CHARACTERS.map((c) => c.hanzi)).toContain(id)
  })
})
