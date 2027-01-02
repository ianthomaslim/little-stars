/** The three Chinese games: their words, what they ask, and that every recording and character they need is there. */
import { describe, expect, it } from 'vitest'
import {
  CHARACTERS,
  CHARACTER_SETS,
  COMPOUNDS,
  DOING,
  FIRST_CHARACTERS,
  FIRST_WORDS,
  PAIRS,
  UNFIT,
  PLACED,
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
import { SEATS, TOGETHER_CLIPS, busAsk, busLevel, makeBusRound, partsOf } from './bus'
import { characterKey, clearOf, setAt, wordKey } from './chinese'
import { MARKET_CLIPS, MARKET_SENTENCES } from './market'
import { roundWithNew } from './newthings'
import { COMPOUND_LEVEL, DANCERS, EVERY_ONE, PAIR_LEVEL, makeDragonRound } from './dragon'
import {
  EVERY_ONE as LANTERN_EVERY_ONE,
  FORTY,
  LANTERN_TARGETS,
  LIGHTS_EACH,
  STAR_PICTURES,
  makeLanternRound,
  nextLantern,
} from './lanterns'
import { readyToGoUp } from './ready'
import { FESTIVE_CLIPS } from '../data/festive'
import { COPYCAT_CLIPS } from '../toys/copycatwords'
import { DANCE_CLIPS } from '../toys/dancewords'
import { DRESSUP_CLIPS } from '../toys/dresswords'
import { WEATHER_CLIPS } from '../toys/weatherwords'
import { PET_CLIPS } from '../toys/petwords'
import { CARD_CLIPS } from '../toys/cardwords'
import { GARDEN_CLIPS } from '../toys/gardenwords'
import { DOCTOR_CLIPS } from '../toys/doctorwords'
import { SONG_CLIPS } from '../toys/songs'
import { TRAIN_CLIPS } from '../toys/trainwords'
import { TONE_CLIPS } from '../data/tones'
import { TV_CLIPS } from '../data/tv'

const SEEDS = Array.from({ length: 60 }, (_, i) => i + 1)
const levelsOf = (game: 'bus' | 'lanterns' | 'dragon') => GAMES[game].levels.map((_, i) => i + 1)
const allNew: Weigh = () => NEW_WEIGHT
const everything = [...WORDS, ...CHARACTERS, ...PAIRS, ...COMPOUNDS, ...PLACED, ...DOING]

describe('two words together', () => {
  it('never make a third one that is not for children: no yellow book, no green hat', () => {
    expect(['黄书', '黄色的书', '黄色电影', '绿帽子', '绿色的帽子'].every((text) => UNFIT.test(text))).toBe(true)
    expect(['黄花', '黄色的雨伞', '绿车', '红色的帽子', '黄鱼'].some((text) => UNFIT.test(text))).toBe(false)
    const buses = SEEDS.flatMap((seed) => levelsOf('bus').flatMap((level) => makeBusRound(level, seededRng(seed))))
    const said = [
      ...everything.map(({ hanzi }) => hanzi),
      ...buses.flatMap(({ rider, choices }) => [rider, ...choices].map(({ hanzi }) => hanzi)),
      ...MARKET_SENTENCES.map(({ hanzi }) => hanzi),
    ]
    expect(said.length).toBeGreaterThan(500)
    expect(said.filter((text) => UNFIT.test(text))).toEqual([])
    // Nor is there a recording of it left that something else could play.
    const clips = clipNames().filter((name) => /huang2(se4)?(de5)?(shu1|pian4|hua4(?!r)|tu2|dian4)/.test(name))
    expect(clips).toEqual([])
    expect(clipNames().filter((name) => /lv4(se4)?(de5)?mao4/.test(name))).toEqual([])
  })
})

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

  it('writes the tone of the character, not the one it takes on before another', () => {
    const shown = (hanzi: string) => everything.find((word) => word.hanzi === hanzi)?.pinyin
    expect(shown('雨伞')).toBe('yǔsǎn')
    expect(shown('水果')).toBe('shuǐguǒ')
    // Every two third tones in a row are said 2-3, and written 3-3.
    for (const word of everything)
      expect(/3[a-z]+3/.test(word.id) && word.hanzi !== '老虎', `${word.hanzi} ${word.id}`).toBe(false)
  })

  it('leaves no number and no v in anything shown', () => {
    for (const word of everything) expect(word.pinyin).toMatch(/^[a-zāáǎàēéěèīíǐìōóǒòūúǔùüǖǘǚǜ ]+$/)
  })
})

describe('the words and characters', () => {
  it('has one meaning and one recording for each', () => {
    for (const list of [WORDS, CHARACTERS, PAIRS, COMPOUNDS, PLACED, DOING]) {
      expect(new Set(list.map((w) => w.hanzi)).size).toBe(list.length)
      // 十 and 石 are said the same way, and so are 木 and 目. No others are.
      const ids = list.map((w) => w.id)
      expect(ids.filter((id, i) => ids.indexOf(id) !== i)).toEqual(list === CHARACTERS ? ['mu4', 'shi2'] : [])
      expect(new Set(list.map((w) => JSON.stringify(w.look))).size).toBe(list.length)
    }
  })

  it('shows a picture that exists', () => {
    for (const { look, hanzi } of everything) {
      if (look.emoji) expect(EMOJI_IDS, hanzi).toContain(look.emoji)
      else
        expect(
          look.count ?? look.size ?? look.arrow ?? look.tint ?? look.row ?? look.much ?? look.view,
          hanzi,
        ).toBeTruthy()
      if (look.with) expect(EMOJI_IDS, hanzi).toContain(look.with)
    }
  })

  it('has as many syllables as characters', () => {
    for (const word of everything) expect(word.id.match(/[1-5]/g), word.hanzi).toHaveLength(word.hanzi.length)
  })

  it('teaches sixty-five characters, five at a time', () => {
    expect(CHARACTERS).toHaveLength(65)
    expect(FIRST_CHARACTERS).toHaveLength(40)
    for (const set of CHARACTER_SETS) expect(set.words).toHaveLength(5)
  })

  it('names the characters of each level as the level says', () => {
    for (const [game, second] of [
      ['lanterns', FORTY + 1],
      ['dragon', PAIR_LEVEL + 1],
    ] as const) {
      const named = levelsOf(game).map((level) => setAt(level, second))
      expect(named.filter((set) => set !== null)).toEqual(CHARACTER_SETS.map((_, i) => i))
      named.forEach((set, i) => {
        const text = GAMES[game].levels[i]
        if (set !== null) expect(text.startsWith(CHARACTER_SETS[set].words.map((w) => w.hanzi).join(' '))).toBe(true)
        else expect(text).toMatch(/^(All|Any|Two|Words)/)
      })
    }
  })

  it('keeps the levels she has played as they were', () => {
    expect(busLevel(7).pool.map((r) => r.hanzi)).toEqual(FIRST_WORDS.map((w) => w.hanzi))
    const first = FIRST_CHARACTERS.map((c) => c.hanzi)
    const asked = (words: { hanzi: string }[]) => new Set(words.map((w) => w.hanzi))
    const lit = asked(
      SEEDS.flatMap((s) => makeLanternRound(9, seededRng(s)).flatMap((t) => [t.character, ...t.others])),
    )
    const danced = asked(SEEDS.flatMap((s) => makeDragonRound(9, seededRng(s)).flatMap((t) => t.choices)))
    for (const all of [lit, danced]) {
      expect([...all].filter((hanzi) => !first.includes(hanzi))).toEqual([])
      expect(all.size).toBeGreaterThan(35)
    }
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
      [
        ...['一三', '一二', '七九', '七十', '九十', '二三', '人大', '六八', '日月', '水火', '牛羊', '马鸟', '上下'],
        ...['耳牙', '左右', '多少', '吃喝'],
      ].sort(),
    )
  })
})

describe('recordings', () => {
  const wanted = new Set([
    ...everything.map((word) => zhClip(word.id)),
    ...TOGETHER_CLIPS,
    ...MARKET_CLIPS,
    ...[
      ...DOCTOR_CLIPS,
      ...DANCE_CLIPS,
      ...DRESSUP_CLIPS,
      ...WEATHER_CLIPS,
      ...PET_CLIPS,
      ...CARD_CLIPS,
      ...GARDEN_CLIPS,
      ...FESTIVE_CLIPS,
      ...COPYCAT_CLIPS,
      ...TRAIN_CLIPS,
      ...TONE_CLIPS,
      ...TV_CLIPS,
      ...SONG_CLIPS,
    ]
      .filter(({ tongue }) => tongue === 'zh')
      .map(({ clip }) => clip),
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
      for (const level of [8, 14, 15])
        for (const { rider, choices, meet } of makeBusRound(level, seededRng(seed), allNew)) {
          const [first, second] = partsOf(rider.look)
          expect(choices.filter((c) => partsOf(c.look)[0] === first)).toHaveLength(2)
          expect(choices.filter((c) => partsOf(c.look)[1] === second)).toHaveLength(2)
          expect(meet).toBe(false)
        }
  })

  it('says short sentences of words she has met on the bus', () => {
    const known = WORDS.map((word) => word.hanzi)
    for (const { hanzi } of PLACED) {
      const [who, where] = hanzi.split('在')
      expect(known, hanzi).toContain(who)
      expect(known, hanzi).toContain(where)
    }
    // What is new in the others is only what one does with it.
    for (const { hanzi } of DOING) {
      const [who, what] = hanzi.split(/[吃喝看]/)
      expect(known, hanzi).toContain(who)
      expect(known, hanzi).toContain(what)
    }
  })

  it('asks for every word and every sentence at some level', () => {
    const asked = new Set(levelsOf('bus').flatMap((level) => busLevel(level).pool.map((r) => r.hanzi)))
    for (const { hanzi } of [...WORDS, ...PLACED, ...DOING]) expect(asked).toContain(hanzi)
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

  it('puts characters that look alike side by side when all are known', () => {
    for (const level of [FORTY, LANTERN_EVERY_ONE]) {
      const close = SEEDS.flatMap((seed) => makeLanternRound(level, seededRng(seed))).filter(({ character, others }) =>
        others.some((o) => lookAlike(o.hanzi, character.hanzi)),
      )
      expect(close.length).toBeGreaterThan(60)
    }
  })

  it('ends with words of two characters, beside others that share one of them', () => {
    const last = levelsOf('lanterns').length
    expect(last).toBe(LANTERN_EVERY_ONE + 1)
    for (const seed of SEEDS)
      for (const { character, others } of makeLanternRound(last, seededRng(seed), allNew)) {
        expect(character.hanzi).toHaveLength(2)
        const sharing = COMPOUNDS.filter(
          (c) => c !== character && [...character.hanzi].some((h) => c.hanzi.includes(h)),
        )
        if (sharing.length > 0) expect(others.some((o) => sharing.includes(o as (typeof COMPOUNDS)[number]))).toBe(true)
      }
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
      for (const { word, choices } of makeDragonRound(PAIR_LEVEL, seededRng(seed))) {
        expect(choices.filter((c) => c.hanzi[0] === word.hanzi[0])).toHaveLength(2)
        expect(choices.filter((c) => c.hanzi[1] === word.hanzi[1])).toHaveLength(2)
      }
  })

  it('has nothing beside it that is said the same, or that is right as well', () => {
    const together = (choices: { hanzi: string }[], group: string) =>
      choices.filter((c) => c.hanzi.length === 1 && group.includes(c.hanzi)).map((c) => c.hanzi)
    for (const level of levelsOf('dragon').filter((l) => l !== PAIR_LEVEL && l !== COMPOUND_LEVEL))
      for (const seed of SEEDS)
        for (const { word, choices } of makeDragonRound(level, seededRng(seed))) {
          for (const c of choices) expect(clearOf(word, c), `${word.hanzi} ${c.hanzi}`).toBe(true)
          if ('人爸妈吃喝走'.includes(word.hanzi)) expect(together(choices, '人爸妈吃喝走')).toEqual([word.hanzi])
          if ('目看'.includes(word.hanzi)) expect(together(choices, '目看')).toEqual([word.hanzi])
        }
  })

  it('puts beside a word of two the pictures of its halves, or of a word that shares one', () => {
    expect(levelsOf('dragon').at(-1)).toBe(COMPOUND_LEVEL)
    expect(COMPOUND_LEVEL).toBe(EVERY_ONE + 1)
    const known = CHARACTERS.map((c) => c.hanzi)
    for (const { hanzi, beside } of COMPOUNDS) {
      for (const half of hanzi) expect(known, hanzi).toContain(half)
      expect(beside, hanzi).toHaveLength(3)
      for (const other of beside) expect([...known, ...COMPOUNDS.map((c) => c.hanzi)], hanzi).toContain(other)
      // Not where the half by itself is right as well: 果 is fruit too.
      for (const half of hanzi)
        if (!['水果 果', '雨伞 伞', '下雨 雨', '喝水 喝'].includes(`${hanzi} ${half}`))
          expect(
            beside.some((o) => o.includes(half)),
            `${hanzi} ${half}`,
          ).toBe(true)
    }
    for (const seed of SEEDS)
      for (const { word, choices, meet } of makeDragonRound(COMPOUND_LEVEL, seededRng(seed), () => 1)) {
        expect(word.hanzi).toHaveLength(2)
        expect(choices).toHaveLength(4)
        expect(meet).toBe(false)
      }
  })
})

describe('for the grown-ups', () => {
  it('names everything the games keep track of', () => {
    for (const word of WORDS)
      expect(itemLabel(wordKey(word))).toBe(`Chinese word: ${word.hanzi} ${word.pinyin} · ${word.means}`)
    for (const c of CHARACTERS) expect(itemLabel(characterKey(c))).toContain(c.pinyin)
    for (const c of COMPOUNDS)
      expect(itemLabel(characterKey(c))).toBe(`Reading in Chinese: ${c.hanzi} ${c.pinyin} · ${c.means}`)
    for (const key of ['zhtwo:count', 'zhtwo:colour', 'zhtwo:place', 'zhtwo:doing', 'zitwo:size', 'zitwo:colour'])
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
