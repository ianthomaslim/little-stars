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
    const usedIn = Object.fromEntries(
      Object.entries(files).map(([file, css]) => [
        file,
        new Set(
          [
            ...selectors(css)
              .join(' ')
              .matchAll(/\.([a-z][\w-]*)/g),
          ].map(([, name]) => name),
        ),
      ]),
    )
    for (const [file, css] of Object.entries(files)) {
      // What many screens share is in app.css, so there it is meant that way.
      if (file === './app.css') continue
      const own = new Set(
        selectors(css)
          .flatMap((one) => alone(one) ?? [])
          .filter((name) => !SHARED.includes(name)),
      )
      for (const other of Object.keys(files)) {
        if (other === file) continue
        const used = usedIn[other]
        clashes.push(
          ...[...own].filter((name) => used.has(name)).map((name) => `.${name} of ${file} is also in ${other}`),
        )
      }
    }
    expect(clashes).toEqual([])
  })

  it('are not named after a thing: the house to hide in is not the toy house', () => {
    const screens = import.meta.glob<string>('../**/*.tsx', { query: '?raw', import: 'default', eager: true })
    const bare = Object.entries(screens).flatMap(([file, code]) =>
      [...code.matchAll(/className=\{`([^`]*)`/g)].flatMap(([, names]) =>
        [...names.matchAll(/(?:^|\s)(\$\{[\w.]*\bid\})/g)].map(([, name]) => `${file}: ${name}`),
      ),
    )
    expect(Object.keys(screens).length).toBeGreaterThan(100)
    expect(bare).toEqual([])
  })
})
