import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { GAME_IDS, GAMES, type GameId } from '../data/games'
import { PLACES } from './places'
import { World } from './World'

const painted = Object.keys(PLACES) as GameId[]
const draw = (game: GameId) => renderToStaticMarkup(createElement(World, { game }))

describe('the places the games are played in', () => {
  it('belong to games that there are', () => {
    for (const game of painted) expect(GAME_IDS, game).toContain(game)
  })

  it.each(painted)('%s is painted without a mistake in it', (game) => {
    const html = draw(game)
    expect(html).toContain('world-ground')
    expect(html).not.toMatch(/undefined|NaN|null/)
    // Nobody hears about it, and nobody can touch it.
    expect(html).toContain('aria-hidden="true"')
    expect(html).not.toMatch(/<button|tabindex|onclick/i)
    // Something in it is glad when an answer is right.
    expect(html, GAMES[game].title).toMatch(/class="w-(hop|roll|sway|ring|turn|loop|float|rock|glow|puff)/)
  })

  it('are left out where a game brings its own', () => {
    for (const game of ['seesaw', 'peekaboo', 'safari', 'hide', 'market', 'paint'] as const) expect(draw(game)).toBe('')
  })
})
