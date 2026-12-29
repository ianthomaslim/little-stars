/** Sticker scenes and the stories told about them: true to the scene, good to hear, and safe to load. */
import { describe, expect, it } from 'vitest'
import { GROUPS, cast, homeOf, roleOf, type Role } from '../data/cast'
import { emojiName, type EmojiId } from '../data/emoji'
import { PLACES, PLACE_IDS, prizeSaid, stickersToOpen } from '../data/places'
import { STICKERS } from '../data/stickers'
import { sample, seededRng } from '../lib/random'
import { MOST, SIZES, firstSize, readScenes, spotFor, wornBy, type Placed } from '../lib/scene'
import { hasClip } from '../lib/clips'
import { namesOf } from './names'
import { NOW_YOU, PICK_ONE, YOUR_TURN, makeTale, whatNext, type Page } from './tale'

const SEEDS = Array.from({ length: 120 }, (_, i) => i + 1)
const ROLES: Role[] = ['who', 'food', 'ride', 'play', 'wear', 'find', 'sky', 'plant', 'big']
const textOf = (pages: Page[]) => pages.map((page) => page.text).join(' ')
const actors = (pages: Page[]) =>
  pages.flatMap((page) => page.acts.flatMap((act) => ('other' in act ? [act.id, act.other] : [act.id])))

describe('the cast', () => {
  it('gives every sticker one part to play', () => {
    const all = ROLES.flatMap((role) => cast(role))
    expect([...all].sort()).toEqual([...STICKERS].sort())
  })

  it('puts every sticker in one group of the tray', () => {
    const roles = GROUPS.flatMap((group) => group.roles)
    expect([...roles].sort()).toEqual([...ROLES].sort())
  })
})

describe('stories', () => {
  const each = (check: (pages: Page[], there: EmojiId[]) => void) => {
    for (const place of PLACE_IDS)
      for (const seed of SEEDS) {
        const rng = seededRng(seed)
        const there = sample(rng, STICKERS, seed % 14)
        check(makeTale(place, there, rng).pages, there)
      }
  }

  it('are only about stickers that are in the scene', () => {
    const naming = STICKERS.map((id) => new RegExp(`\\bthe ${emojiName(id)}\\b`))
    each((pages, there) => {
      for (const id of actors(pages)) expect(there).toContain(id)
      // Take their names out, the longest first ("spider web" before "spider"): no other sticker may be left.
      const names = there.map(emojiName).sort((a, b) => b.length - a.length)
      const rest = names.reduce(
        (text, name) => text.replaceAll(name, '_'),
        textOf(pages).replace('Twinkle the star', '_').replace('at the castle', '_'),
      )
      expect(naming.filter((name) => name.test(rest))).toEqual([])
    })
  })

  it('always have the newest sticker in them', () => {
    each((pages, there) => {
      if (there.length > 0) expect(actors(pages), textOf(pages)).toContain(there.at(-1))
    })
  })

  it('are short, whole sentences with nothing left to fill in', () => {
    each((pages) => {
      expect(pages.length).toBeGreaterThanOrEqual(3)
      expect(pages.length).toBeLessThanOrEqual(9)
      for (const { text } of pages) {
        expect(text).not.toMatch(/[{}|]|undefined|null| {2}|\ba [aeio]|\ban [^aeiou]/)
        // A capital to begin with, and after every full stop.
        expect(text, text).toMatch(/^[“]?[A-Z]/)
        expect(text, text).not.toMatch(/[.!?] “?[a-z]/)
        expect(text, text).toMatch(/[.!?]”?$/)
        expect(text.length, text).toBeLessThanOrEqual(110)
      }
    })
  })

  it('leave the ending to her', () => {
    each((pages) => expect(YOUR_TURN).toContain(pages.at(-1)!.text))
  })

  it('name the thing they are about, for every sticker, alone or with a friend', () => {
    for (const id of STICKERS)
      for (const others of [[], ['cow'], ['cow', 'pig']] as EmojiId[][]) {
        if (others.includes(id)) continue
        const { pages } = makeTale('farm', [...others, id], seededRng(others.length))
        expect(textOf(pages).toLowerCase(), id).toContain(emojiName(id))
        expect(actors(pages), id).toContain(id)
      }
  })

  it('are about Twinkle when nobody is there', () => {
    const told = textOf(makeTale('beach', ['cake', 'ball'], seededRng(3)).pages)
    expect(told).toContain('Twinkle the star')
    expect(told).toContain('cake')
    expect(told).toContain('ball')
  })

  it('differ from one telling to the next', () => {
    const there: EmojiId[] = ['cow', 'pig', 'cake', 'ball', 'car', 'sun', 'tree', 'hat']
    expect(new Set(SEEDS.map((seed) => textOf(makeTale('farm', there, seededRng(seed)).pages))).size).toBeGreaterThan(
      80,
    )
  })
})

describe('the end of a story', () => {
  it('goes on with the sticker she picks, whichever it is', () => {
    for (const id of STICKERS)
      for (const others of [[], ['cake'], ['cow'], ['cow', 'pig', 'cake', 'sun', 'dog']] as EmojiId[][]) {
        if (others.includes(id)) continue
        const tale = makeTale('farm', others, seededRng(others.length + id.length), true)
        expect(PICK_ONE).toContain(tale.pages.at(-1)!.text)
        const [page, end] = tale.after(id)
        expect(page.text.toLowerCase(), id).toContain(emojiName(id))
        expect(page.text).toMatch(/^[“]?[A-Z]/)
        expect(page.text).not.toMatch(/[{}|]|undefined|null| {2}|[.!?] “?[a-z]/)
        expect(actors([page]), id).toContain(id)
        expect(end.text).toMatch(new RegExp(`^The end! .+ ${NOW_YOU}$`))
        for (const actor of actors([page, end])) expect([...others, id]).toContain(actor)
      }
  })

  it('offers three stickers of different kinds that are not in the scene', () => {
    const won: EmojiId[] = ['cow', 'pig', 'dog', 'cat', 'cake', 'apple', 'car', 'hat']
    for (const seed of SEEDS) {
      const some = whatNext(won, ['cow', 'cake'], seededRng(seed))
      expect(some).toHaveLength(3)
      expect(new Set(some.map(roleOf)).size).toBe(3)
      expect(some.some((id) => id === 'cow' || id === 'cake')).toBe(false)
    }
  })

  it('offers what there is, and nothing when that is no choice', () => {
    expect(whatNext(['cow', 'pig', 'dog'], ['cow'], seededRng(1)).sort()).toEqual(['dog', 'pig'])
    expect(whatNext(['cow', 'pig'], ['cow'], seededRng(1))).toEqual([])
    expect(whatNext(['cow'], ['cow'], seededRng(1))).toEqual([])
  })
})

describe('scenes', () => {
  it('open one after another, and none without a sticker', () => {
    const opens = PLACE_IDS.map((id) => PLACES[id].opens)
    expect(opens).toEqual([...opens].sort((a, b) => a - b))
    expect(PLACE_IDS.filter((id) => stickersToOpen(id, 0) === 0)).toEqual([])
    expect(PLACE_IDS.filter((id) => stickersToOpen(id, 0, true) === 0)).toEqual([])
    expect(stickersToOpen('farm', 1)).toBe(0)
    expect(stickersToOpen('beach', 3)).toBe(2)
    expect(PLACE_IDS.filter((id) => stickersToOpen(id, 1, true) > 0)).toEqual([])
    expect(opens.at(-1)).toBeLessThan(STICKERS.length)
  })

  it('put a tapped sticker where it belongs, away from the others', () => {
    for (const place of PLACE_IDS) {
      const there: Placed[] = []
      for (const [i, id] of STICKERS.slice(0, MOST).entries()) {
        const spot = spotFor(place, id, there, seededRng(i + 1))
        const { air, ground, water } = PLACES[place]
        const band = { air, ground, water: water ?? ground }[homeOf(id)]
        expect(spot.y).toBeGreaterThanOrEqual(band[0] - 0.001)
        expect(spot.y).toBeLessThanOrEqual(band[1] + 0.001)
        expect(spot.x).toBeGreaterThan(0.1)
        expect(spot.x).toBeLessThan(0.9)
        if (i > 0 && i < 6)
          expect(Math.min(...there.map((o) => Math.hypot(o.x - spot.x, o.y - spot.y)))).toBeGreaterThan(0.05)
        there.push({ id, ...spot, size: firstSize(id), flip: false })
      }
    }
  })

  it('know which clothes someone has on', () => {
    const at = (id: EmojiId, x: number, y: number, size = 2): Placed => ({ id, x, y, size, flip: false })
    const there = [at('scarf', 0.5, 0.7, 1), at('cow', 0.5, 0.7, 3), at('hat', 0.5, 0.62, 1), at('pig', 0.8, 0.7)]
    // The scarf lies under the cow, not on it.
    expect(wornBy('cow', there, 360, 520)).toEqual(['hat'])
    expect(wornBy('pig', there, 360, 520)).toEqual([])
    // Only clothes, and only on somebody.
    expect(wornBy('cow', [...there, at('cake', 0.5, 0.7, 1)], 360, 520)).toEqual(['hat'])
    expect(wornBy('car', [at('car', 0.5, 0.5), at('hat', 0.5, 0.5, 1)], 360, 520)).toEqual([])
    // Close by on a tall screen is far away on a wide one.
    const beside = [at('cow', 0.5, 0.7), at('hat', 0.62, 0.7, 1)]
    expect(wornBy('cow', beside, 300, 520)).toEqual(['hat'])
    expect(wornBy('cow', beside, 900, 300)).toEqual([])
  })

  it('load as they were saved', () => {
    const farm: Placed[] = [
      { id: 'cow', x: 0.5, y: 0.7, size: 3, flip: true },
      { id: 'hat', x: 0.52, y: 0.6, size: 0, flip: false },
    ]
    expect(readScenes({ farm }, ['hat', 'cow'])).toEqual({ farm })
    expect(readScenes(JSON.parse(JSON.stringify({ farm })), ['hat', 'cow'])).toEqual({ farm })
  })

  it('leave out whatever does not belong', () => {
    const good = { id: 'cow', x: 0.5, y: 0.7, size: 2, flip: false }
    expect(readScenes(undefined, ['cow'])).toEqual({})
    expect(readScenes('farm', ['cow'])).toEqual({})
    expect(readScenes({ farm: 'cow', beach: null, garden: [good] }, ['cow'])).toEqual({})
    const messy = [
      null,
      7,
      good,
      good,
      { ...good, id: 'pig' },
      { ...good, id: 'hat', x: 4 },
      { ...good, id: 'cat', y: null },
    ]
    expect(readScenes({ farm: messy }, ['cow', 'hat', 'cat'])).toEqual({ farm: [good] })
    const odd = { id: 'cow', x: 1, y: 0, size: 99, flip: 'yes' }
    expect(readScenes({ farm: [odd] }, ['cow'])).toEqual({
      farm: [{ id: 'cow', x: 0.97, y: 0.03, size: firstSize('cow'), flip: false }],
    })
    const many = STICKERS.map((id) => ({ ...good, id }))
    expect(readScenes({ farm: many }, STICKERS).farm).toHaveLength(MOST)
  })

  it('start every sticker at a size there is', () => {
    for (const id of STICKERS) expect(SIZES[firstSize(id)]).toBeGreaterThan(0)
    expect(firstSize('elephant')).toBeGreaterThan(firstSize('ant'))
    expect(roleOf('cow')).toBe('who')
  })
})

describe('a prize still to be won', () => {
  it('is said with the number in a sentence of its own', () => {
    expect(prizeSaid('farm', 4)).toBe('The farm opens next. 4 more stickers to go!')
    expect(prizeSaid('farm', 1)).toBe('The farm opens next. One more sticker to go!')
    expect(prizeSaid('book', 12)).toBe('Your sticker book is filling up. 12 more stickers to go!')
    expect(prizeSaid('gold', 1)).toBe('Your stickers are turning to gold. One more golden sticker to go!')
    expect(prizeSaid('gold', 180)).toBe('Your stickers are turning to gold. There are lots more to win!')
  })
})

describe('the names of a sticker', () => {
  it('begin with English, and have a recording for the rest', () => {
    for (const id of STICKERS) {
      const [english, ...others] = namesOf(id)
      expect(english).toMatchObject({ lang: 'en', text: emojiName(id) })
      expect(english.say).toMatch(/^[a-z][\w -]+\./)
      for (const name of others) expect(hasClip(name.clip!), `${id} ${name.text}`).toBe(true)
      expect(new Set(others.map((name) => name.lang)).size).toBe(others.length)
    }
    expect(STICKERS.filter((id) => namesOf(id).length === 3).length).toBeGreaterThan(20)
  })

  it('are the right ones', () => {
    expect(namesOf('cow').map((name) => name.text)).toEqual(['cow', 'sapi', '牛'])
    expect(namesOf('cow')[0].say).toBe('a cow. Moo!')
    expect(namesOf('sunflower').map((name) => name.text)).toEqual(['flower', 'bunga', '花'])
    expect(namesOf('tulip').map((name) => name.text)).toEqual(['tulip'])
    expect(namesOf('grapes')[0].say).toBe('grapes.')
  })
})
