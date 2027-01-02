import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { EMOJI_IDS } from '../data/emoji'
import { GreetingArt } from '../print/GreetingArt'
import { stepFreq } from '../lib/sfx'
import { Cover, Letter } from './CardArt'
import { LAYERS, layLetter, rowsOf, wideOf } from './cardlines'
import { PopLayer } from './CardPops'
import {
  added,
  BEGINS,
  cardOf,
  HIGH,
  keptCards,
  keptOf,
  KINDS,
  MOST_CARDS,
  MOST_IN_NAME,
  MOST_THINGS,
  movedTo,
  newCard,
  PAPER_IDS,
  pathOf,
  PEOPLE,
  PICTURES,
  pictureAt,
  resized,
  roomAt,
  signed,
  simpler,
  SIZES,
  tuneOf,
  WIDE,
  withWish,
  WISHES,
  type Card,
  type Thing,
} from './cards'
import { CARD_CLIPS, CARD_ENGLISH, DEAR, HUGS, linesOf, TITLES, WISH_LINES } from './cardwords'
import { TONGUES } from './tongues'

const everyCard = (): Card[] =>
  KINDS.flatMap((kind, k) =>
    TONGUES.flatMap((tongue) =>
      [
        [0, 1],
        [2, 3],
      ].map((wishes, i) => ({
        ...newCard(kind, PEOPLE[(k * 2 + i) % PEOPLE.length], tongue),
        paper: PAPER_IDS[k % PAPER_IDS.length],
        wishes,
      })),
    ),
  )

describe('a card', () => {
  it('has twelve different pictures for every kind, and begins with one of them', () => {
    for (const kind of KINDS) {
      expect(new Set(PICTURES[kind]).size, kind).toBe(12)
      for (const is of [...PICTURES[kind], BEGINS[kind].picture]) expect(EMOJI_IDS, `${kind} ${is}`).toContain(is)
    }
  })

  it('says something else with every wish, and never calls a grown-up "kamu"', () => {
    for (const kind of KINDS) {
      expect(WISH_LINES[kind]).toHaveLength(WISHES)
      for (const tongue of TONGUES) expect(new Set(WISH_LINES[kind].map((one) => one[tongue])).size).toBe(WISHES)
      for (const { id } of [TITLES[kind], ...WISH_LINES[kind]]) expect(id).not.toMatch(/\bk(amu|au)\b|\w+mu\b/i)
    }
  })

  it('has every sentence once in the list to be recorded', () => {
    expect(new Set(CARD_CLIPS.map(({ clip }) => clip)).size).toBe(CARD_CLIPS.length)
    for (const card of everyCard()) for (const { en } of linesOf(card)) expect(CARD_ENGLISH).toContain(en)
    for (const { zh, sound } of [
      ...Object.values(TITLES),
      ...Object.values(WISH_LINES).flat(),
      ...Object.values(DEAR),
      HUGS,
    ])
      expect(sound.match(/[1-5]/g), zh).toHaveLength(zh.match(/[\u4e00-\u9fff]/g)!.length)
  })

  it('is as it was when it comes back from the storage', () => {
    const card: Card = {
      ...newCard('love', 'grandma', 'id'),
      things: [
        { k: 'pic', is: 'heart', x: 50, y: 60, s: 30 },
        { k: 'line', c: 'blue', w: 4.5, p: [1, 2, 3, 4] },
      ],
      wishes: [2, 0],
      name: [[10, 10, 20, 20]],
    }
    expect(cardOf(JSON.parse(JSON.stringify(card)))).toEqual(card)
    expect(cardOf(JSON.parse(JSON.stringify(keptOf(card))))).toEqual(card)
    expect(keptCards({ tongue: 'id', cards: [card, null, 7, { kind: 'love' }] })).toEqual({
      tongue: 'id',
      cards: [card],
    })
  })

  it('makes no trouble out of what makes no sense', () => {
    for (const raw of [null, undefined, 3, 'x', [], {}, { cards: 5 }, { cards: [{ kind: 'war', who: 'mama' }] }])
      expect(keptCards(raw).cards).toEqual([])
    const odd = cardOf({
      kind: 'well',
      who: 'papa',
      tongue: 'fr',
      paper: 'gold',
      wishes: [9, 1, 1, 'a', 2, 3],
      things: [
        { k: 'pic', is: 'gun', x: 1, y: 1, s: 20 },
        { k: 'line', c: 'red', w: 99, p: [1, 2, 3] },
        { k: 'pic', is: 'heart', x: 9999, y: -5, s: 900 },
      ],
      name: [[1], [NaN, 2], [1, 2]],
    })!
    expect(odd).toMatchObject({ tongue: 'en', paper: BEGINS.well.paper, wishes: [1, 2], name: [[1, 2]] })
    expect(odd.things).toEqual([{ k: 'pic', is: 'heart', x: WIDE, y: 0, s: SIZES[2] }])
    expect(keptCards({ cards: Array.from({ length: 30 }, () => newCard('hello', 'friend', 'en')) }).cards).toHaveLength(
      MOST_CARDS,
    )
  })

  it('always fits into the storage, however much she scribbles', () => {
    let card = newCard('birthday', 'mama', 'en')
    const line: Thing = {
      k: 'line',
      c: 'purple',
      w: 4.5,
      p: Array.from({ length: 200 }, (_, i) => 10.1 + (i % 7) * 10.1).map((n) => Math.round(n * 10) / 10),
    }
    for (let i = 0; i < 40; i++) card = added(card, line) ?? card
    for (let i = 0; i < 500; i++) card = added(card, { ...line, p: [12.3, 45.6, 78.9, 101.2] }) ?? card
    expect(card.things.length).toBe(MOST_THINGS)
    expect(added(card, line)).toBeNull()
    for (let i = 0; i < 900; i++) card = signed(card, [10.1, 11.2, 12.3, 13.4]) ?? card
    expect(card.name.flat().length).toBe(MOST_IN_NAME)
    // More than this is not kept by `keepToy`.
    expect(JSON.stringify(Array.from({ length: MOST_CARDS }, () => keptOf(card))).length).toBeLessThan(245_000)
    expect(cardOf(JSON.parse(JSON.stringify(keptOf(card))))).toEqual(card)
  })
})

describe('pictures and lines on a card', () => {
  it('put themselves beside each other, and not on top', () => {
    let things: Thing[] = [...newCard('birthday', 'mama', 'en').things]
    for (let i = 0; i < 6; i++) {
      const at = roomAt(things)
      for (const one of things) if (one.k === 'pic') expect(Math.hypot(one.x - at.x, one.y - at.y)).toBeGreaterThan(15)
      things = [...things, { k: 'pic', is: 'star', ...at, s: 18 }]
    }
  })

  it('can be taken, pushed, made bigger and pulled off', () => {
    const things: Thing[] = [
      { k: 'pic', is: 'heart', x: 50, y: 60, s: 30 },
      { k: 'pic', is: 'star', x: 54, y: 60, s: 18 },
      { k: 'line', c: 'red', w: 2, p: [50, 60, 60, 60] },
    ]
    expect(pictureAt(things, 53, 60)).toBe(1)
    expect(pictureAt(things, 38, 60)).toBe(0)
    expect(pictureAt(things, 5, 5)).toBe(-1)
    const moved = movedTo(things, 0, 20, 100)
    expect(moved.at(-1)).toEqual({ k: 'pic', is: 'heart', x: 20, y: 100, s: 30 })
    expect(movedTo(things, 0, 99, 100).at(-1)).toMatchObject({ x: 96 })
    expect(movedTo(things, 0, 130, 100)).toHaveLength(2)
    const sizes = SIZES.map(
      (_, i) => Array.from({ length: i + 1 }).reduce<Thing[]>((all) => resized(all, 0), things)[0],
    )
    expect(sizes.map((one) => (one.k === 'pic' ? one.s : 0))).toEqual([46, 18, 30])
  })

  it('keeps the shape of a line with far fewer points', () => {
    const wave = Array.from({ length: 200 }, (_, i) => [i * 0.5, 50 + 10 * Math.sin(i / 12)]).flat()
    const less = simpler(wave)
    expect(less.length).toBeLessThan(wave.length / 4)
    expect(less.slice(0, 2)).toEqual([0, 50])
    expect(simpler([1, 2])).toEqual([1, 2])
    expect(simpler([5, 5, 5, 5, 5, 5, 5, 5])).toHaveLength(4)
    for (const p of [[1, 2], [1, 2, 3, 4], less]) expect(pathOf(p)).not.toMatch(/NaN|undefined/)
  })

  it('has one wish or two in it, and the third takes the place of the second', () => {
    expect(withWish([], 2)).toEqual([2])
    expect(withWish([2], 0)).toEqual([2, 0])
    expect(withWish([2, 0], 3)).toEqual([2, 3])
    expect(withWish([2, 3], 2)).toEqual([3])
  })
})

describe('the letter', () => {
  it('breaks its rows between words, and keeps every word', () => {
    expect(rowsOf('Happy birthday!', 'en', 20)).toEqual(['Happy birthday!'])
    expect(rowsOf('Happy Chinese New Year!', 'en', 8)).toEqual(['Happy Chinese', 'New Year!'])
    for (const { en, id, zh } of Object.values(WISH_LINES).flat()) {
      for (const wide of [6, 9, 14]) {
        expect(rowsOf(en, 'en', wide).join(' ')).toBe(en)
        expect(rowsOf(id, 'id', wide).join(' ')).toBe(id)
        const rows = rowsOf(zh, 'zh', wide)
        expect(rows.join('')).toBe(zh)
        for (const row of rows) expect(row).not.toMatch(/^[，。！？：]/)
      }
    }
  })

  it('fits into its room, for every card in every language', () => {
    for (const card of everyCard())
      for (const high of [46, 56, 110]) {
        const lines = linesOf(card).map((line, i, all) => ({
          text: line[card.tongue],
          title: i === 1,
          last: i === all.length - 1,
        }))
        const { rows, low } = layLetter(lines, card.tongue, { wide: 82, left: 9, top: 7, high })
        const where = `${card.kind} ${card.tongue} ${high}`
        expect(low - 7, where).toBeLessThanOrEqual(high + 0.01)
        for (const { text, size } of rows) {
          expect(wideOf(text, card.tongue) * size, `${where} ${text}`).toBeLessThanOrEqual(82.2)
          // Never so small that it cannot be read.
          expect(size, `${where} ${text}`).toBeGreaterThan(4.5)
        }
      }
  })
})

describe('how it looks', () => {
  it('can be drawn: the front, the letter, what stands up in it, and the sheet to fold', () => {
    for (const card of everyCard()) {
      const all = [
        renderToStaticMarkup(
          <svg>
            <Cover card={card} />
            <Letter card={card} name="Mia" high={84} lit={2} picture />
          </svg>,
        ),
        ...LAYERS.map((_, n) => renderToStaticMarkup(<PopLayer kind={card.kind} n={n as 0 | 1 | 2} />)),
        renderToStaticMarkup(<GreetingArt card={card} name="Mia" />),
      ]
      for (const drawn of all) expect(drawn, card.kind).not.toMatch(/NaN|undefined|href=""/)
      expect(all[0]).toContain('Mia')
    }
  })

  it('stands on the ground, one layer in front of the other, and is shut inside the card', () => {
    LAYERS.forEach(({ high, out }, n) => {
      expect(out + high).toBeLessThan(HIGH)
      if (n > 0) expect(out).toBeGreaterThan(LAYERS[n - 1].out)
      if (n > 0) expect(high).toBeLessThan(LAYERS[n - 1].high)
    })
  })

  it('plays a tune of a few seconds', () => {
    for (const kind of KINDS) {
      const { notes, ms } = tuneOf(kind)
      expect(ms, kind).toBeGreaterThan(3000)
      expect(ms, kind).toBeLessThan(13_000)
      for (const { step } of notes) expect(stepFreq(step)).toBeLessThan(1200)
    }
  })
})
