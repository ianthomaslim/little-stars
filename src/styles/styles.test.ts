import { describe, expect, it } from 'vitest'

const files = import.meta.glob<string>('./*.css', { query: '?raw', import: 'default', eager: true })

/** Every selector of a style file, one by one. */
const selectors = (css: string): string[] =>
  [...css.replace(/\/\*.*?\*\//gs, '').matchAll(/([^{};]+)\{/g)].flatMap(([, list]) =>
    list.split(',').map((one) => one.trim()),
  )

/** The class that is styled all by itself, wherever it turns up: ".bag-item", or ".bag-item:active". */
const alone = (selector: string): string | undefined => /^\.([\w-]+)(::?[\w-]+(\([^)]*\))?)*$/.exec(selector)?.[1]

/**
 * Meant for both: the start dressed up for a festival, a row of buttons that two toys have, and the pictures of the
 * books, which the moles hold up as well.
 */
const SHARED = ['start-sky', 'fw-row', 'tale-art']

describe('the styles of the games', () => {
  it('stay with their own game: all of them are loaded together', () => {
    expect(files['./app.css'].length).toBeGreaterThan(10_000)
    const clashes: string[] = []
    for (const [file, css] of Object.entries(files)) {
      // What many screens share is in app.css, so there it is meant that way.
      if (file === './app.css') continue
      const own = new Set(
        selectors(css)
          .flatMap((one) => alone(one) ?? [])
          .filter((name) => !SHARED.includes(name)),
      )
      for (const [other, its] of Object.entries(files)) {
        if (other === file) continue
        const used = new Set(
          [
            ...selectors(its)
              .join(' ')
              .matchAll(/\.([a-z][\w-]*)/g),
          ].map(([, name]) => name),
        )
        clashes.push(
          ...[...own].filter((name) => used.has(name)).map((name) => `.${name} of ${file} is also in ${other}`),
        )
      }
    }
    expect(clashes).toEqual([])
  })
})
