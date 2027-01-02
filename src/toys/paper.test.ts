import { describe, expect, it } from 'vitest'
import {
  areaOf,
  BIT_IDS,
  changed,
  cutOut,
  FOLD,
  fresh,
  GROWN,
  isClosed,
  hitAt,
  isInside,
  keptOf,
  loopOf,
  MOST_PICTURES,
  MOST_PIECES,
  onTop,
  pathOf,
  PAPERS,
  pictureOf,
  pieceOf,
  PUNCHED,
  PUNCHES,
  rootsOf,
  shapeOf,
  SIZE,
  stuckTo,
  without,
  type Dot,
  type Piece,
  type Picture,
} from './paper'

/** A finger that is not quite steady goes along straight lines from corner to corner, and back to the first one. */
const along = (corners: readonly Dot[], shake = 9): Dot[] => {
  const out: Dot[] = []
  for (let i = 0; i < corners.length; i++) {
    const [a, b] = corners[i]
    const [c, d] = corners[(i + 1) % corners.length]
    for (let n = 0; n < 24; n++) {
      const wobble = Math.sin(n * 1.7 + i) * shake
      out.push([a + ((c - a) * n) / 24 + wobble, b + ((d - b) * n) / 24 - wobble])
    }
  }
  return out
}
const ring = (rx: number, ry: number, shake = 8): Dot[] =>
  Array.from({ length: 70 }, (_, i) => {
    const t = (i / 70) * 2 * Math.PI
    const r = 1 + (Math.sin(i * 1.3) * shake) / rx
    return [500 + rx * r * Math.cos(t), 500 + ry * r * Math.sin(t)]
  })
const cut = (line: readonly Dot[], folded = false): readonly Dot[] => {
  const out = cutOut(line, folded)
  if (typeof out === 'string') throw new Error(out)
  return out
}

describe('cutting paper', () => {
  it('follows the finger with far fewer dots, and hardly loses anything', () => {
    for (const line of [
      ring(300, 300),
      ring(320, 180),
      along([
        [200, 200],
        [800, 260],
        [500, 800],
      ]),
    ]) {
      const out = cut(line)
      expect(out.length).toBeLessThan(50)
      expect(Math.abs(areaOf(out) - areaOf(line)) / areaOf(line)).toBeLessThan(0.05)
    }
  })

  it('is round where her hand went round, and keeps its corners', () => {
    const bends = (d: string) => d.split('Q').length - 1
    expect(bends(pathOf(cut(ring(300, 300, 0))))).toBe(cut(ring(300, 300, 0)).length)
    for (const id of ['square', 'triangle', 'star'] as const) expect(bends(pathOf(PUNCHED[id])), id).toBe(0)
    expect(pathOf([])).toBe('')
  })

  it('stays on the paper, and has a word for what is too small', () => {
    for (const [x, y] of cut(ring(700, 700))) {
      expect(x).toBeGreaterThanOrEqual(60)
      expect(x).toBeLessThanOrEqual(SIZE - 60)
      expect(y).toBeGreaterThanOrEqual(60)
    }
    expect(cutOut(ring(30, 30), false)).toBe('small')
    expect(cutOut([[500, 500]], false)).toBe('small')
    // Once across the paper is not around anything.
    expect(
      cutOut(
        [
          [200, 500],
          [500, 502],
          [800, 500],
        ],
        false,
      ),
    ).toBe('small')
  })

  it('is closed near the place where it began, and not before she has been around', () => {
    const line = ring(300, 300, 0)
    expect(isClosed(line.slice(0, 5), false)).toBe(false)
    expect(isClosed(line.slice(0, 40), false)).toBe(false)
    expect(isClosed(line, false)).toBe(true)
  })

  it('lets a piece fall out where the scissors cross their own cut', () => {
    const line: Dot[] = [[120, 120], ...ring(300, 300, 0).map(([x, y]): Dot => [x, y])]
    const open = line.slice(0, 50)
    expect(loopOf(open, false)).toBeNull()
    const all: Dot[] = [
      [200, 200],
      [500, 210],
      [800, 220],
      [790, 500],
      [780, 780],
      [500, 770],
      [400, 600],
      [390, 300],
      [395, 100],
    ]
    for (let n = 2; n < all.length; n++) expect(loopOf(all.slice(0, n), false), String(n)).toBeNull()
    const loop = loopOf(all, false)!
    expect(loop.length).toBe(8)
    // The tail before the crossing is no part of it.
    expect(Math.min(...loop.map(([x]) => x))).toBeGreaterThan(380)
    // A little curl goes on being a line.
    expect(
      loopOf(
        [
          [200, 200],
          [300, 200],
          [400, 205],
          [440, 230],
          [410, 260],
          [380, 240],
          [385, 150],
        ],
        false,
      ),
    ).toBeNull()
  })

  it('opens folded paper: both sides are the same', () => {
    const half: Dot[] = [
      [505, 400],
      [560, 300],
      [700, 260],
      [800, 400],
      [700, 600],
      [498, 800],
    ]
    const out = cut(half, true)
    for (const [x, y] of out) expect(out.some(([a, b]) => a === SIZE - x && b === y)).toBe(true)
    expect(Math.min(...out.map(([x]) => x))).toBe(SIZE - Math.max(...out.map(([x]) => x)))
    expect(isClosed(half, true)).toBe(true)
    // In the middle of the folded paper there would be two holes, and no piece.
    expect(
      cutOut(
        [
          [700, 400],
          [800, 500],
          [700, 600],
        ],
        true,
      ),
    ).toBe('fold')
    expect(
      cutOut(
        [
          [FOLD, 400],
          [FOLD + 4, 420],
        ],
        true,
      ),
    ).toBe('small')
  })
})

describe('the name of a shape', () => {
  it('knows what she cut, also with an unsteady hand', () => {
    expect(shapeOf(cut(ring(300, 300)))).toBe('circle')
    expect(shapeOf(cut(ring(120, 126)))).toBe('circle')
    expect(shapeOf(cut(ring(340, 190)))).toBe('oval')
    expect(
      shapeOf(
        cut(
          along([
            [200, 750],
            [800, 760],
            [480, 220],
          ]),
        ),
      ),
    ).toBe('triangle')
    expect(
      shapeOf(
        cut(
          along([
            [250, 250],
            [750, 260],
            [740, 750],
            [245, 740],
          ]),
        ),
      ),
    ).toBe('square')
    expect(
      shapeOf(
        cut(
          along([
            [150, 350],
            [850, 360],
            [845, 650],
            [155, 640],
          ]),
        ),
      ),
    ).toBe('rectangle')
    // Standing on a corner it is still a square.
    expect(
      shapeOf(
        cut(
          along([
            [500, 180],
            [820, 500],
            [500, 820],
            [180, 500],
          ]),
        ),
      ),
    ).toBe('square')
  })

  it('makes nothing up', () => {
    for (const id of ['heart', 'star', 'flower'] as const) expect(shapeOf(PUNCHED[id]), id).toBeNull()
    expect(
      shapeOf(
        cut(
          along([
            [200, 200],
            [800, 200],
            [800, 400],
            [400, 400],
            [400, 800],
            [200, 800],
          ]),
        ),
      ),
    ).toBeNull()
  })

  it('has ready shapes that are what they say', () => {
    for (const id of ['circle', 'square', 'triangle'] as const) expect(shapeOf(PUNCHED[id])).toBe(id)
    for (const id of PUNCHES)
      for (const [x, y] of PUNCHED[id]) expect(Math.min(x, y, SIZE - x, SIZE - y), id).toBeGreaterThan(60)
  })
})

const square = (x: number, y: number, more: Partial<Piece> = {}): Piece =>
  ({
    ...pieceOf(
      [
        [300, 300],
        [700, 300],
        [700, 700],
        [300, 700],
      ],
      'red',
      1,
    ),
    x,
    y,
    ...more,
  }) as Piece
const eye = (x: number, y: number): Piece => ({ k: 'bit', is: 'eye', x, y, turn: 0, grow: 1 })

describe('the pile', () => {
  it('takes along what is stuck on a piece, and what is stuck on that', () => {
    const pieces = [square(300, 300), square(450, 300), eye(600, 300), eye(900, 900), eye(300, 200)]
    expect(stuckTo(pieces, 0)).toEqual([0, 1, 2, 4])
    expect(stuckTo(pieces, 1)).toEqual([1, 2, 4])
    expect(stuckTo(pieces, 3)).toEqual([3])
    // What lies under it stays where it is.
    expect(stuckTo([eye(300, 300), square(300, 300)], 1)).toEqual([1])
  })

  it('looks at a turned or small piece as it lies there', () => {
    const turned = square(500, 500, { turn: 45, grow: 0.5 })
    expect(stuckTo([turned, eye(500, 625)], 0)).toEqual([0, 1])
    expect(stuckTo([turned, eye(585, 585)], 0)).toEqual([0])
    expect(
      isInside(
        [
          [0, 0],
          [10, 0],
          [10, 10],
          [0, 10],
        ],
        [5, 5],
      ),
    ).toBe(true)
    expect(
      isInside(
        [
          [0, 0],
          [10, 0],
          [10, 10],
          [0, 10],
        ],
        [15, 5],
      ),
    ).toBe(false)
  })

  it('moves, turns and grows all of it around the first', () => {
    const pieces = [square(500, 500), eye(600, 500), eye(10, 10)]
    const held = stuckTo(pieces, 0)
    const quarter = changed(pieces, held, { turn: 90 })
    expect(quarter[1]).toMatchObject({ x: 500, y: 600, turn: 90 })
    expect(quarter[2]).toBe(pieces[2])
    expect(changed(pieces, held, { grow: 2 })[1]).toMatchObject({ x: 700, y: 500, grow: 2 })
    expect(changed(pieces, held, { dx: -50, dy: 20 })[0]).toMatchObject({ x: 450, y: 520 })
  })

  it('never loses a piece over the edge, and never makes it too big or too small', () => {
    const pieces = [square(500, 500), eye(600, 500)]
    const gone = changed(pieces, [0, 1], { dx: 5000, dy: -5000 })
    expect(gone[0]).toMatchObject({ x: SIZE, y: 0 })
    expect(gone[1].x - gone[0].x).toBe(100)
    let big = pieces
    for (let i = 0; i < 20; i++) big = changed(big, [0, 1], { grow: 1.3 })
    expect(big[0].grow).toBeCloseTo(GROWN[1], 2)
    for (let i = 0; i < 40; i++) big = changed(big, [0, 1], { grow: 0.7 })
    expect(big[0].grow).toBeCloseTo(GROWN[0], 2)
  })

  it('gets hold of what lies on top, and of what is only near', () => {
    const reach = () => 50
    const pieces = [square(300, 300), eye(300, 300), square(800, 800)]
    expect(hitAt(pieces, [310, 310], reach)).toBe(1)
    expect(hitAt(pieces, [450, 300], reach)).toBe(0)
    expect(hitAt(pieces, [800, 560], reach)).toBe(-1)
    expect(hitAt(pieces, [545, 600], reach)).toBe(2)
    expect(hitAt([], [500, 500], reach)).toBe(-1)
  })

  it('knows who goes with whom', () => {
    expect(rootsOf([square(300, 300), eye(320, 300), square(800, 800), square(450, 300), eye(600, 300)])).toEqual([
      0, 0, 2, 0, 0,
    ])
  })

  it('comes to the top together, and goes together', () => {
    const pieces = [square(200, 200), eye(200, 200), square(700, 700)]
    expect(onTop(pieces, [0, 1])).toEqual([pieces[2], pieces[0], pieces[1]])
    expect(without(pieces, [0, 1])).toEqual([pieces[2]])
  })
})

describe('what is kept', () => {
  it('comes back as it was, and eight full pictures fit', () => {
    const pieces = Array.from({ length: MOST_PIECES }, (_, i): Piece =>
      i % 4
        ? { ...pieceOf(cut(ring(300, 260 + i)), PAPERS[i % PAPERS.length]), x: 30 * i, turn: i * 7 }
        : { k: 'bit', is: BIT_IDS[i % BIT_IDS.length], x: i, y: 2 * i, turn: 15, grow: 0.8 },
    )
    const picture: Picture = { back: 'sea', pieces }
    expect(pictureOf(JSON.parse(JSON.stringify(keptOf(picture))))).toEqual(picture)
    expect(JSON.stringify(Array.from({ length: MOST_PICTURES }, () => keptOf(picture))).length).toBeLessThan(200_000)
  })

  it('leaves out what makes no sense', () => {
    expect(pictureOf(null)).toBeNull()
    expect(pictureOf({ b: 'moon', p: [] })).toBeNull()
    expect(
      pictureOf({ b: 'sky', p: [['+eye', 1, 2, 0, 1], ['+cow', 1, 2, 0, 1], ['red', 1, 2, 0, 1, 5], ['red', 'x'], 7] })
        ?.pieces,
    ).toEqual([eye(1, 2)])
    expect(pictureOf(JSON.parse(JSON.stringify(keptOf(fresh()))))).toEqual(fresh())
  })
})
