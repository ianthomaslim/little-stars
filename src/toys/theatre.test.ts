import { describe, expect, it } from 'vitest'
import { emojiUrl } from '../data/emoji'
import { packed, PER_SECOND, thinner, unpacked } from './tape'
import {
  ACTS,
  cleanFilm,
  firstOf,
  freeSpot,
  hasBody,
  isShow,
  LONGEST,
  MOST,
  nextAct,
  PUPPETS,
  Showing,
  STAGES,
  STARTERS,
  Take,
  THINGS,
  within,
  type Act,
  type Puppet,
} from './theatre'

const puppet = (id: number, what: Partial<Puppet> = {}): Puppet => ({
  id,
  who: 'rabbit',
  x: 100,
  y: 260,
  flip: false,
  act: 'stand',
  ...what,
})

describe('the stage', () => {
  it('has puppets with a body, and things, each with a picture and only once', () => {
    const all = [...PUPPETS, ...THINGS]
    expect(new Set(all).size).toBe(all.length)
    for (const who of all) expect(emojiUrl(who), who).toMatch(/svg/)
    expect(PUPPETS.every(hasBody)).toBe(true)
    expect(THINGS.some((who) => hasBody(who))).toBe(false)
  })

  it('goes through everything a puppet can do, and comes back to the first', () => {
    const seen: Act[] = ['stand']
    while (seen.length < 20) {
      const next = nextAct(seen.at(-1)!)
      if (next === 'stand') break
      seen.push(next)
    }
    expect(seen).toEqual(ACTS.filter((act) => act !== 'walk'))
    expect(nextAct('walk')).toBe('wave')
  })

  it('keeps everybody on it', () => {
    expect(within(-50, 900)).toEqual([12, 294])
    expect(within(900, -50)).toEqual([388, 70])
  })

  it('finds room for each one that comes', () => {
    const there: Puppet[] = []
    while (there.length < MOST) {
      const [x, y] = freeSpot(there)
      expect(within(x, y)).toEqual([x, y])
      for (const one of there) expect(Math.hypot(one.x - x, one.y - y)).toBeGreaterThan(28)
      there.push(puppet(there.length, { x, y }))
    }
  })

  it('begins each story in a place of its own, with everybody in sight and apart', () => {
    expect(new Set(STARTERS.map(({ place }) => place)).size).toBe(STAGES.length)
    for (const { say, cast, place } of STARTERS) {
      expect(say, place).toMatch(/(What happens next\?|You tell the story\.)$/)
      expect(cast.length).toBeLessThanOrEqual(3)
      for (const [who, x, y] of cast) {
        expect(within(x, y), `${place} ${who}`).toEqual([x, y])
        for (const [other, x2] of cast)
          if (other !== who) expect(Math.abs(x - x2), `${place} ${who} ${other}`).toBeGreaterThan(40)
      }
    }
  })
})

describe('a film', () => {
  const filmed = () => {
    const take = new Take(7, 'wood')
    const shots: Puppet[][] = []
    for (let frame = 0; frame < 60; frame++) {
      const now = [puppet(0, { x: 100 + Math.min(frame, 30) * 2, act: frame > 0 && frame < 30 ? 'walk' : 'stand' })]
      if (frame >= 10 && frame < 40) now.push(puppet(1, { who: 'crown', x: 300, flip: true }))
      if (frame === 20) take.noise('magic')
      take.see(now, frame < 15 ? 0 : 1, frame / 60)
      shots.push(now)
    }
    return { film: take.film, shots }
  }

  it('shows again what happened, moment by moment', () => {
    const { film, shots } = filmed()
    const showing = new Showing(film)
    const heard: number[] = []
    shots.forEach((shot, frame) => {
      const { noises, over, loud } = showing.to(frame)
      expect(showing.puppets, `${frame}`).toEqual(shot)
      expect(showing.talker).toBe(frame < 15 ? 0 : 1)
      expect(Math.abs(loud - frame / 60)).toBeLessThan(0.06)
      if (noises.length > 0) heard.push(frame)
      expect(over).toBe(false)
    })
    expect(heard).toEqual([20])
    expect(showing.to(60).over).toBe(true)
  })

  it('leaves nothing out when a slow device skips some of it', () => {
    const { film, shots } = filmed()
    const showing = new Showing(film)
    expect(showing.to(35).noises).toEqual(['magic'])
    expect(showing.puppets).toEqual(shots[35])
  })

  it('writes down only what changes', () => {
    const { film } = filmed()
    expect(film.moves.length).toBeLessThan(40)
    expect(film.cast).toEqual([
      { id: 0, who: 'rabbit' },
      { id: 1, who: 'crown' },
    ])
  })

  it('has a poster with who was there first', () => {
    const { film, shots } = filmed()
    expect(firstOf(film)).toEqual(shots[0])
  })

  it('is one only when something happened', () => {
    const still = (loud: number, frames: number) => {
      const take = new Take(1, 'wood')
      for (let frame = 0; frame < frames; frame++) take.see([puppet(0)], 0, loud)
      return take.film
    }
    expect(isShow(still(0, 100))).toBe(false)
    expect(isShow(still(0.5, 100))).toBe(true)
    expect(isShow(still(0.5, 5))).toBe(false)
    expect(isShow(filmed().film)).toBe(true)
  })

  it('comes off the shelf as it was put there, and a damaged one not at all', () => {
    const { film } = filmed()
    film.voice = new Uint8Array([1, 2, 3])
    expect(cleanFilm(structuredClone(film))).toEqual(film)
    for (const broken of [
      null,
      {},
      { ...film, frames: LONGEST * 2 },
      { ...film, place: 'nowhere' },
      { ...film, moves: 'none' },
      { ...film, cast: [] },
    ]) {
      expect(cleanFilm(broken)).toBeNull()
    }
    expect(cleanFilm({ ...film, voice: 'hello' })?.voice).toBeNull()
    const painted = 'data:image/jpeg;base64,AAAA'
    expect(cleanFilm({ ...film, scene: painted })?.scene).toBe(painted)
    expect(cleanFilm({ ...film, scene: 'https://example.com/a.jpg' })).toEqual(film)
    const odd = cleanFilm({ ...film, moves: [...film.moves, [3, 99, 1, 1, 0, 0], ['x']], noises: [[1, 'bang']] })
    expect(odd?.moves).toEqual(film.moves)
    expect(odd?.noises).toEqual([])
  })
})

describe('the tape', () => {
  const tone = (perSecond: number, seconds: number, loud: number) =>
    Float32Array.from({ length: perSecond * seconds }, (_, i) => Math.sin((i / perSecond) * 2 * Math.PI * 300) * loud)

  it('makes fewer samples of it, and keeps the sound', () => {
    const whole = tone(48_000, 1, 0.5)
    const pieces = Array.from({ length: Math.ceil(whole.length / 2048) }, (_, i) =>
      whole.slice(i * 2048, (i + 1) * 2048),
    )
    const thin = thinner(pieces, 48_000, PER_SECOND)
    expect(thin.length).toBe(PER_SECOND)
    const same = tone(PER_SECOND, 1, 0.5)
    // Each is the middle of three: a third of a step later.
    const far = thin.reduce((most, x, i) => Math.max(most, Math.abs(x - same[i])), 0)
    expect(far).toBeLessThan(0.05)
  })

  it('leaves it alone when the device has fewer samples already', () => {
    const slow = tone(8_000, 1, 0.5)
    expect(thinner([slow], 8_000, PER_SECOND).length).toBe(8_000)
  })

  it('packs each sample into a byte, and makes a quiet voice louder', () => {
    const soft = tone(PER_SECOND, 1, 0.1)
    const back = unpacked(packed(soft))
    expect(back.length).toBe(soft.length)
    const peak = back.reduce((most, x) => Math.max(most, Math.abs(x)), 0)
    expect(peak).toBeGreaterThan(0.5)
    expect(peak).toBeLessThanOrEqual(1)
    const gain = peak / 0.1
    back.forEach((x, i) => expect(Math.abs(x - soft[i] * gain)).toBeLessThan(0.05))
  })

  it('does not blow up silence', () => {
    const quiet = unpacked(packed(new Float32Array(100)))
    expect(quiet.every((x) => Math.abs(x) < 0.001)).toBe(true)
  })
})
