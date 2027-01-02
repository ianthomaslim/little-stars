/** The page shows the title screen by itself while the script is being read: it must be the same screen. */
import { readFileSync } from 'node:fs'
import { renderToStaticMarkup } from 'react-dom/server'
import { expect, it } from 'vitest'
import { STAR } from './components/starPath'
import { Start } from './screens/Start'

it('the page looks like the title screen before the app is there', () => {
  const page = readFileSync('index.html', 'utf8')
  const app = renderToStaticMarkup(<Start onStart={() => undefined} />)
  const count = (text: string, what: RegExp) => text.match(what)?.length ?? 0
  for (const part of ['<h1 class="start-title">Little Stars</h1>', STAR, 'start-mascot', 'start-sky']) {
    expect(page, part).toContain(part)
    expect(app, part).toContain(part)
  }
  expect(count(page, /<i>/g)).toBe(count(app, /<i>/g))
  // Nothing in it can be tapped yet.
  expect(page).not.toContain('<button')
})
