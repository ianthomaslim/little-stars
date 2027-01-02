/** The grown-ups' area: pages to print, for a real pencil. Each is shown as it will come out of the printer. */
import { useEffect, useMemo, useState } from 'react'
import { createPortal } from 'react-dom'
import { Icon } from '../components/Icon'
import { seededRng } from '../lib/random'
import { getState, itemWeight, playerName } from '../lib/store'
import { SHEET_NAMES } from './says'
import { SheetArt } from './SheetArt'
import {
  choicesFor,
  makeSheet,
  pagesForToday,
  papersOf,
  SHEET_KINDS,
  type Child,
  type Sheet,
  type SheetKind,
} from './sheets'
import { asName } from './writing'
import { keptCards } from '../toys/cards'
import { loadToy } from '../toys/keep'
import '../styles/print.css'

/** These are always the same, or there is a list to choose from: nothing to shuffle. */
const FIXED: readonly SheetKind[] = ['name', 'doll', 'book', 'greeting']

const aSeed = () => Math.floor(Math.random() * 2 ** 31)

function theChild(): Child {
  const { games, tracing } = getState()
  return {
    name: asName(playerName(getState())),
    weigh: itemWeight,
    traced: tracing.traced,
    levels: { dots: games.dots.level, maze: games.maze.level, sums: games.sums.level },
    greetings: keptCards(loadToy('cards')).cards,
  }
}

/** All the pictures on a page, so that the printer does not get it before they are there. */
async function picturesIn(paper: HTMLElement): Promise<void> {
  const from = [...paper.querySelectorAll('image, img')].map((el) => el.getAttribute('href') ?? el.getAttribute('src'))
  const load = async (src: string | null) => {
    if (!src) return
    const picture = new Image()
    picture.src = src
    await picture.decode().catch(() => undefined)
  }
  await Promise.all([...new Set(from)].map(load))
  await document.fonts?.ready
}

type Setting = { choice: string | undefined; seed: number }

export function PrintPages({ onClose }: { onClose: () => void }) {
  const [child] = useState(theChild)
  const [kinds] = useState<readonly SheetKind[]>(() =>
    SHEET_KINDS.filter((kind) =>
      kind === 'name' ? child.name !== '' : kind !== 'greeting' || child.greetings.length > 0,
    ),
  )
  const [settings, setSettings] = useState(
    () =>
      Object.fromEntries(
        SHEET_KINDS.map((kind) => [kind, { choice: choicesFor(kind, child)[0]?.id, seed: aSeed() }]),
      ) as Record<SheetKind, Setting>,
  )
  const today = () => pagesForToday(Math.random).filter((kind) => kinds.includes(kind))
  const [chosen, setChosen] = useState<readonly SheetKind[]>(today)
  /** What goes to the printer. A new list each time, so that the same pages can be printed twice. */
  const [paper, setPaper] = useState<readonly Sheet[] | null>(null)

  const sheets = useMemo(
    () =>
      Object.fromEntries(
        kinds.map((kind) => [kind, makeSheet(kind, settings[kind].choice, seededRng(settings[kind].seed), child)]),
      ) as Record<SheetKind, Sheet>,
    [kinds, settings, child],
  )

  useEffect(() => {
    if (!paper) return
    let gone = false
    document.documentElement.classList.add('prints')
    void picturesIn(document.querySelector<HTMLElement>('.print-paper')!).then(() => {
      if (!gone) window.print()
    })
    return () => {
      gone = true
      document.documentElement.classList.remove('prints')
    }
  }, [paper])

  const change = (kind: SheetKind, to: Partial<Setting>) => {
    setSettings((all) => ({ ...all, [kind]: { ...all[kind], ...to } }))
    setChosen((list) => (list.includes(kind) ? list : [...list, kind]))
  }
  const toggle = (kind: SheetKind) =>
    setChosen((list) => (list.includes(kind) ? list.filter((other) => other !== kind) : [...list, kind]))
  const inOrder = kinds.filter((kind) => chosen.includes(kind))
  const papers = inOrder.flatMap((kind) => papersOf(sheets[kind]))
  const many = papers.length

  return (
    <div className="screen parents">
      <header className="parents-header">
        <button className="round-btn" onClick={onClose} aria-label="Back to the grown-ups' area">
          <Icon name="back" />
        </button>
        <h1>Pages to print</h1>
      </header>
      <main className="parents-body">
        <section className="panel">
          <p className="hint">
            Tap the pages you want. They are made for A4, and the printer window can also save them as a PDF. At first
            there are a few that go well together. If no window opens, try it in the browser instead of the installed
            app.
          </p>
          <div className="print-picks">
            <button
              className="text-btn"
              onClick={() => {
                setSettings(
                  (all) =>
                    Object.fromEntries(SHEET_KINDS.map((kind) => [kind, { ...all[kind], seed: aSeed() }])) as Record<
                      SheetKind,
                      Setting
                    >,
                )
                setChosen(today())
              }}
            >
              Pick some for me
            </button>
            <button className="text-btn" onClick={() => setChosen([])} disabled={many === 0}>
              None
            </button>
          </div>
        </section>
        <ul className="print-pages">
          {kinds.map((kind) => {
            const { name, about } = SHEET_NAMES[kind]
            const on = chosen.includes(kind)
            return (
              <li key={kind} className={on ? 'on' : ''}>
                <button className="print-look" aria-pressed={on} aria-label={name} onClick={() => toggle(kind)}>
                  <SheetArt sheet={sheets[kind]} />
                  <span className="print-tick">{on && <Icon name="check" />}</span>
                </button>
                <strong>{name}</strong>
                <small>{about}</small>
                <div className="print-set">
                  {choicesFor(kind, child).length > 1 && (
                    <select
                      value={settings[kind].choice}
                      onChange={(e) => change(kind, { choice: e.target.value })}
                      aria-label={`${name}: which`}
                    >
                      {choicesFor(kind, child).map(({ id, label }) => (
                        <option key={id} value={id}>
                          {label}
                        </option>
                      ))}
                    </select>
                  )}
                  {!FIXED.includes(kind) && (
                    <button
                      className="print-other"
                      onClick={() => change(kind, { seed: aSeed() })}
                      aria-label={`${name}: another one`}
                    >
                      <Icon name="replay" />
                    </button>
                  )}
                </div>
              </li>
            )
          })}
        </ul>
      </main>
      <footer className="print-foot">
        <button className="text-btn strong" disabled={many === 0} onClick={() => setPaper(papers)}>
          <Icon name="print" />
          {many === 0 ? 'No page chosen' : many === 1 ? 'Print 1 page' : `Print ${many} pages`}
        </button>
      </footer>
      {paper &&
        createPortal(
          <div className="print-paper" aria-hidden="true">
            {paper.map((sheet, i) => (
              <SheetArt key={i} sheet={sheet} />
            ))}
          </div>,
          document.body,
        )}
    </div>
  )
}
