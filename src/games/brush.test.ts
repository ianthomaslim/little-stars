import { describe, expect, it } from 'vitest'
import { BRUSH_SETS, LIVES, WORD_LIVES } from '../data/brush'
import { BY_HANZI, COMPOUNDS, PAIRS, zhClip } from '../data/chinese'
import { emojiUrl } from '../data/emoji'
import { STROKES } from '../data/strokes'
import { NEW_WEIGHT, type Weigh } from '../lib/adapt'
import { hasClip } from '../lib/clips'
import { seededRng } from '../lib/random'
import { dist, type Pt } from '../tracing/geometry'
import { OLD_SHAPES } from '../tracing/oldshapes'
import {
  BRUSH_LEVELS,
  DOT,
  everythingSaid,
  follow,
  IN_A_ROUND,
  makeBrushRound,
  pointAt,
  putDown,
  REACH,
  spotsFor,
  strayed,
  strokesOf,
  wordsAt,
  type Help,
  type Stroke,
} from './brush'

const LEVELS = Array.from({ length: BRUSH_LEVELS }, (_, i) => i + 1)
const SEEDS = Array.from({ length: 40 }, (_, i) => i + 1)
const all = [...BRUSH_SETS.join('')]

describe('the characters', () => {
  it('each belong to one level, have strokes, a recording, and something to become', () => {
    expect(new Set(all).size).toBe(all.length)
    expect(Object.keys(LIVES).sort()).toEqual([...all].sort())
    expect(Object.keys(STROKES).sort()).toEqual([...all].sort())
    for (const hanzi of all) {
      expect(hasClip(zhClip(BY_HANZI[hanzi].id)), hanzi).toBe(true)
      expect(emojiUrl(LIVES[hanzi].picture), hanzi).toBeTruthy()
    }
  })

  it('make words that have a recording too', () => {
    const words = [...PAIRS, ...COMPOUNDS].filter(({ hanzi }) => hanzi in WORD_LIVES)
    expect(words).toHaveLength(Object.keys(WORD_LIVES).length)
    for (const word of words) {
      expect(hasClip(zhClip(word.id)), word.hanzi).toBe(true)
      for (const one of word.hanzi) expect(STROKES[one], word.hanzi).toBeDefined()
    }
  })

  it('never have fewer strokes than those of the level before', () => {
    const mean = BRUSH_SETS.map((set) => [...set].reduce((sum, one) => sum + STROKES[one].length, 0) / set.length)
    for (let i = 1; i < mean.length; i++) expect(mean[i]).toBeGreaterThanOrEqual(mean[i - 1])
  })

  it('had as many lines long ago as they have strokes now', () => {
    for (const [hanzi, lines] of Object.entries(OLD_SHAPES)) {
      expect(lines, hanzi).toHaveLength(STROKES[hanzi].length)
      for (const { x, y } of lines.flat()) {
        expect(Math.min(x, y)).toBeGreaterThanOrEqual(0)
        expect(Math.max(x, y)).toBeLessThanOrEqual(100)
      }
    }
  })
})

describe('a round', () => {
  it.each(LEVELS)('at level %i has five different things to write', (level) => {
    for (const seed of SEEDS) {
      const round = makeBrushRound(level, seededRng(seed))
      expect(round).toHaveLength(IN_A_ROUND)
      expect(new Set(round.map(({ key }) => key)).size).toBe(IN_A_ROUND)
      for (const { word, hanzi, life, help } of round) {
        expect(wordsAt(level)).toContain(word)
        expect(hanzi.join('')).toBe(word.hanzi)
        expect(life).toBeDefined()
        expect(help).toBe(level === 8 ? 'less' : level === 9 ? 'memory' : 'full')
      }
    }
  })

  it('begins with the one that has the fewest strokes', () => {
    for (const seed of SEEDS) expect(makeBrushRound(1, seededRng(seed))[0].word.hanzi).toBe('一')
  })

  it('shows all of a big level in two rounds', () => {
    const seen = new Set<string>()
    const weigh: Weigh = (key) => (seen.has(key) ? 1 : NEW_WEIGHT)
    for (const seed of [1, 2]) for (const { key } of makeBrushRound(6, seededRng(seed), weigh)) seen.add(key)
    expect(seen.size).toBe(10)
  })

  it('goes back for what is shaky, and not ahead', () => {
    const shaky: Weigh = (key) => (key === 'brush:月' ? 4 : 1)
    for (const seed of SEEDS) {
      const has = (level: number) => makeBrushRound(level, seededRng(seed), shaky).some(({ key }) => key === 'brush:月')
      expect(has(5)).toBe(true)
      expect(has(2)).toBe(false)
    }
  })

  it('turns pictures into writing where there is an old drawing', () => {
    for (const seed of SEEDS) {
      const round = makeBrushRound(3, seededRng(seed))
      expect(round.every(({ turning }) => turning)).toBe(true)
      expect(round.map(({ say }) => say).filter((say) => say.includes('turns into'))).toHaveLength(1)
    }
  })

  it('says short sentences, and not too many of them', () => {
    const said = new Set(LEVELS.flatMap(everythingSaid))
    for (const level of LEVELS)
      for (const seed of SEEDS)
        for (const { say, life } of makeBrushRound(level, seededRng(seed))) {
          expect(said).toContain(say)
          expect(said).toContain(life.say)
        }
    for (const one of said) {
      expect(one).toMatch(/^[A-Z].*[.!?]$/)
      expect(one.split(' ').length, one).toBeLessThanOrEqual(12)
    }
    expect(said.size).toBeLessThanOrEqual(120)
  })
})

// ------------------------------------------------------------ her finger

/** A finger that goes along the middle of a stroke, `off` beside it, in steps of `step`. */
function along(stroke: Stroke, off: number, step: number, from = 0, to = stroke.length): Pt[] {
  const path: Pt[] = []
  for (let d = from; d < to + step; d += step) {
    const here = pointAt(stroke, d)
    const wobble = (d / 9) * Math.PI
    path.push({ x: here.x + Math.sin(wobble) * off, y: here.y + Math.cos(wobble) * off })
  }
  return path
}

const write = (stroke: Stroke, path: readonly Pt[], help: Help = 'full', reached = 0): number => {
  const press = putDown(reached, path[0])
  return path.reduce((now, finger) => follow(stroke, now, press, finger, REACH[help]), reached)
}

const strokes = all.flatMap((hanzi) =>
  strokesOf(hanzi).map((stroke, i): [string, Stroke] => [`${hanzi}${i + 1}`, stroke]),
)

describe('writing a stroke', () => {
  it('works for a small finger that wobbles, slow or fast', () => {
    for (const [name, stroke] of strokes)
      for (const [off, step] of [
        [0, 2],
        [8, 1],
        [8, 5],
        [5, 14],
      ])
        expect(write(stroke, along(stroke, off, step)), name).toBe(stroke.length)
  })

  it('is more generous from memory', () => {
    const line = strokesOf('一')[0]
    const beside = along(line, 0, 3).map(({ x, y }) => ({ x, y: y + 20 }))
    expect(write(line, beside)).toBeLessThan(line.length)
    expect(write(line, beside, 'memory')).toBe(line.length)
  })

  it('does not work backwards', () => {
    for (const [name, stroke] of strokes) {
      // Where the two ends lie close together, a line from the one may well be meant for the other.
      const [start, end] = [stroke.points[0], stroke.points[stroke.points.length - 1]]
      if (stroke.length <= 26 || dist(start, end) < 30) continue
      expect(write(stroke, along(stroke, 2, 3).reverse()), name).toBeLessThan(stroke.length / 2)
    }
  })

  it('does not work by tapping: only a dot is written with a tap', () => {
    for (const [name, stroke] of strokes) {
      const middle = pointAt(stroke, stroke.length / 2)
      const reached = [stroke.points[0], middle, stroke.points[stroke.points.length - 1]].map((place) =>
        write(stroke, [place]),
      )
      if (stroke.length <= DOT) expect(reached[0], name).toBe(stroke.length)
      else expect(Math.max(...reached), name).toBeLessThan(stroke.length)
    }
  })

  it('does not work with a hundred taps either, wherever the ink has got to', () => {
    for (const [name, stroke] of strokes) {
      if (stroke.length <= DOT) continue
      let reached = 0
      for (let i = 0; i < 100; i++) reached = write(stroke, [pointAt(stroke, reached + (i % 9))], 'memory', reached)
      expect(reached, name).toBeLessThan(stroke.length / 2)
    }
  })

  it('goes on from where the ink ended when the finger was lifted', () => {
    const [, stroke] = strokes.find(([name]) => name === '九2')!
    const half = write(stroke, along(stroke, 3, 3, 0, stroke.length / 2))
    expect(half).toBeGreaterThan(stroke.length * 0.4)
    expect(half).toBeLessThan(stroke.length * 0.6)
    expect(write(stroke, along(stroke, 3, 3, half), 'full', half)).toBe(stroke.length)
    // Putting it down somewhere else writes nothing.
    expect(write(stroke, along(stroke, 0, 3, stroke.length - 12), 'full', half)).toBe(half)
  })

  it('keeps the ink under the finger', () => {
    const line = strokesOf('一')[0]
    const reached = write(line, along(line, 0, 2, 0, 40))
    expect(dist(pointAt(line, reached), pointAt(line, 40))).toBeLessThan(4)
  })
})

describe('a line that is no stroke', () => {
  const at = (hanzi: string, next: number, finger: Pt) => strayed(strokesOf(hanzi), next, finger, REACH.less)

  it('may begin at the wrong end, or be a stroke that comes later', () => {
    const [across, down] = strokesOf('十')
    expect(at('十', 0, across.points[across.points.length - 1])).toBe('end')
    expect(at('十', 0, down.points[0])).toBe('later')
    expect(at('十', 1, { x: 8, y: 92 })).toBe('away')
  })
})

describe('the painting', () => {
  it('has a place for each thing, and none on top of another', () => {
    for (const level of LEVELS) {
      for (const seed of SEEDS) {
        const things = makeBrushRound(level, seededRng(seed)).map(({ life }) => life)
        const spots = spotsFor(things)
        spots.forEach((spot, i) => {
          expect(spot.x - spot.share / 2).toBeGreaterThanOrEqual(-1)
          expect(spot.x + spot.share / 2).toBeLessThanOrEqual(101)
          spots.slice(i + 1).forEach((other, j) => {
            if (things[i].band !== things[i + 1 + j].band) return
            expect(Math.abs(spot.x - other.x)).toBeGreaterThanOrEqual((spot.share + other.share) / 2 - 0.01)
          })
        })
      }
    }
  })
})
