/** Three in a Row, and Four in a Row, where the pieces fall. */
import { useRef, useState, type CSSProperties } from 'react'
import { TopBar } from '../components/TopBar'
import { useMount } from '../lib/hooks'
import { sfx, unlockAudio } from '../lib/sfx'
import { useSay } from '../lib/talk'
import { emptyGrid, FOUR, landing, places, put, rowIn, THREE, twinkleAt, type Cells, type Grid } from './rows'
import { Over, PieceArt, Seats, TogetherStart } from './TogetherParts'
import type { Party, Seat } from './together'
import type { ToyProps } from './types'
import { useTable, wait } from './useTable'
import { ROWS_SAYS, rowSays, TOGETHER_SAYS, turnSays } from './words'
import '../styles/together.css'

const PARTIES = ['twinkle', 'two'] as const
const THINK_MS = 700
const FALL_MS = 420

/** A few pieces to show what it is about. */
const SHOWN: Record<'three' | 'four', Cells> = {
  three: [0, null, 1, null, 0, 1, null, null, 0],
  four: [
    ...Array<null>(21).fill(null),
    ...[null, null, null, 0, null, null, null],
    ...[null, null, 0, 1, 1, null, null],
  ]
    .concat([null, 0, 1, 1, 0, null, null])
    .map((one) => one as 0 | 1 | null),
}

type FieldProps = {
  grid: Grid
  cells: Cells
  seats: readonly Seat[]
  row?: readonly number[] | null
  onTap?: (cell: number) => void
}

/** The cells: on the one board each is a button, on the other each column. */
function Field({ grid, cells, seats, row = null, onTap }: FieldProps) {
  const { cols, rows, falls } = grid
  return (
    <div
      className={`rows-stage ${falls ? 'is-falling' : ''}`}
      style={{ '--cols': cols, '--rows': rows } as CSSProperties}
    >
      <div className="rows-field">
        {cells.map((who, i) => (
          <span key={i} className={`rows-cell ${row?.includes(i) ? 'is-row' : ''}`}>
            {who !== null && (
              <span className="rows-fall" style={{ '--from': Math.floor(i / cols) + 1 } as CSSProperties}>
                <PieceArt seat={seats[who]} />
              </span>
            )}
          </span>
        ))}
        {onTap && (
          <div className="rows-taps">
            {Array.from({ length: falls ? cols : cols * rows }, (_, i) => (
              <button
                key={i}
                aria-label={falls ? `Column ${i + 1}` : `Square ${i + 1}`}
                disabled={landing(grid, cells, i) === null}
                onClick={() => onTap(i)}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

export function RowsToy({ onBack }: ToyProps) {
  const { table, choose, seats, sit, leave, begin } = useTable('rows')
  const { say, talking, caption } = useSay()
  const grid = table.big ? FOUR : THREE
  const [cells, setCells] = useState<Cells>(() => emptyGrid(grid))
  const [turn, setTurn] = useState<0 | 1>(0)
  const [busy, setBusy] = useState(false)
  const [end, setEnd] = useState<{ row: number[] | null } | null>(null)
  const going = useRef<() => boolean>(() => false)
  const party = useRef<Party>('twinkle')
  const first = useRef<0 | 1>(0)
  useMount(() => void say(TOGETHER_SAYS.who))
  const how = table.big ? ROWS_SAYS.four : ROWS_SAYS.three

  const start = (chosen: Party) => {
    party.current = chosen
    const all = sit(chosen)
    going.current = begin()
    const mine = going.current
    const empty = emptyGrid(grid)
    setCells(empty)
    setEnd(null)
    setTurn(first.current)
    const twinkle = all[first.current] === 'twinkle'
    setBusy(twinkle)
    void say(how).then((through) => {
      if (!mine()) return
      if (twinkle) void twinkles(all, empty, mine)
      else if (through && first.current) void say(turnSays(all[1], all))
    })
  }

  const place = async (all: Seat[], before: Cells, who: 0 | 1, at: number, mine: () => boolean) => {
    const after = put(before, at, who)
    setBusy(true)
    setCells(after)
    if (grid.falls) {
      sfx.drop()
      await wait(FALL_MS)
      if (!mine()) return
    }
    sfx.knock()
    const row = rowIn(grid, after)
    if (row || places(grid, after).length === 0) {
      setEnd({ row })
      // Whoever did not begin this time begins the next one.
      first.current = first.current ? 0 : 1
      await wait(500)
      if (!mine()) return
      if (row) sfx.win()
      void say(row ? rowSays(all[who], grid.need) : ROWS_SAYS.full, true)
      return
    }
    const next = who ? 0 : 1
    setTurn(next)
    if (all[next] === 'twinkle') return void twinkles(all, after, mine)
    setBusy(false)
    // With Twinkle she knows when it is her turn; two at a tablet are told.
    if (!all.includes('twinkle')) void say(turnSays(all[next], all))
  }

  const twinkles = async (all: Seat[], before: Cells, mine: () => boolean) => {
    await wait(THINK_MS)
    if (mine()) void place(all, before, 1, twinkleAt(grid, before, 1, Math.random), mine)
  }

  const tap = (cell: number) => {
    const at = landing(grid, cells, cell)
    if (!seats || busy || end || at === null) return
    unlockAudio()
    void place(seats, cells, turn, at, going.current)
  }
  const back = () => {
    if (!seats) return onBack()
    unlockAudio()
    sfx.tap()
    leave()
    void say(TOGETHER_SAYS.who)
  }
  const prompt = seats ? how : TOGETHER_SAYS.who
  const shown = [table.mine, 'twinkle'] as const
  return (
    <div className="screen mates">
      <TopBar
        back
        onHome={back}
        prompt={prompt}
        caption={caption}
        talking={talking}
        onReplay={() => void say(prompt)}
      />
      {!seats ? (
        <TogetherStart
          table={table}
          parties={PARTIES}
          names={['Three in a row', 'Four in a row']}
          boards={[
            <Field key="three" grid={THREE} cells={SHOWN.three} seats={shown} />,
            <Field key="four" grid={FOUR} cells={SHOWN.four} seats={shown} />,
          ]}
          onTable={choose}
          onBegin={start}
        />
      ) : (
        <main className="mate-main">
          <Field grid={grid} cells={cells} seats={seats} row={end?.row} onTap={busy || end ? undefined : tap} />
          <div className="mate-side">
            <Seats seats={seats} turn={end ? null : turn} />
            {end && <Over winner={end.row ? seats[turn] : null} onAgain={() => start(party.current)} />}
          </div>
        </main>
      )}
    </div>
  )
}
