/**
 * Money on the counter: she lays it down piece by piece, takes some back when it is too much, and rings the bell.
 * The amount is counted aloud as it grows. When it is not right, Bu Bebek counts all of it once more, note by note.
 */
import { useRef, useState } from 'react'
import { countSay, isCoin, MONEY, SAYS, type Money } from '../../data/warung'
import { countable, nextMove, payCheck, TELLS, worth, type Move } from '../../games/warung'
import { sfx, unlockAudio } from '../../lib/sfx'
import { noises } from './noises'
import type { Spot } from './spot'
import type { ShopTalk } from './useShop'

/** The right amount has been lying there for so long, and nobody has rung. */
const RING_MS = 5500
/** Two taps as quick as this are one: small fingers bounce. */
const BOUNCE_MS = 260
/** An amount that is not said aloud, when all of it is counted again: so long it stands there. */
const SILENT_COUNT_MS = 420

export type PayProps = {
  due: number
  purse: readonly Money[]
  /** One note and no more: it is looked at as soon as it lies there, and another one takes its place. */
  single?: boolean
  /** Counted on from here: the price, when she gives change. */
  from?: number
  onPaid: () => void
}

export function usePay(shop: ShopTalk, { due, purse, single = false, from = 0, onPaid }: PayProps) {
  /** Which pieces lie on the counter, in the order in which they came there. */
  const [placed, setPlaced] = useState<number[]>([])
  /** Where the piece that moved last came from. */
  const [flight, setFlight] = useState<{ piece: number; from: Spot } | null>(null)
  /** So many of them have been counted again. */
  const [counted, setCounted] = useState<number | null>(null)
  /** Done together: what to do next. */
  const [move, setMove] = useState<Move | null>(null)
  /** The beads have come, and they stay. */
  const [beads, setBeads] = useState(from > 0)
  const [nudge, setNudge] = useState(false)
  const now = useRef({ placed: [] as number[], changes: 0, at: 0, paid: false })

  const sumOf = (pieces: readonly number[]) => worth(pieces.map((i) => purse[i]))

  /** The hand goes to what comes next, and these are the words for it. */
  const point = (): string => {
    // With one note there is nothing to take back: the right one takes the place of the other.
    const next = single
      ? { put: purse.findIndex((one) => MONEY[one] === due) }
      : nextMove(purse, now.current.placed, due)
    setMove(next)
    return next === 'ring' ? TELLS.ring : 'take' in next ? TELLS.takeBack : TELLS.note
  }

  const look = async (ok: boolean, sum: number) => {
    const { says, tells } = payCheck(due, sum)
    if (ok) {
      now.current.paid = true
      setMove(null)
      setNudge(false)
      onPaid()
      return
    }
    await shop.wrong([says], tells, async () => {
      setBeads(true)
      if (!single && !(await shop.tell([SAYS.hitung]))) return
      for (let n = from > 0 ? 0 : 1; n <= now.current.placed.length; n++) {
        setCounted(n)
        noises.tick(n)
        const amount = from + sumOf(now.current.placed.slice(0, n))
        const through = countable(amount)
          ? await shop.tell([countSay(amount)])
          : await new Promise<boolean>((resolve) => shop.job.later(() => resolve(true), SILENT_COUNT_MS))
        if (!through) break
      }
      setCounted(null)
    })
  }

  const change = (next: number[], piece: number, spot: Spot) => {
    const s = now.current
    const { job } = shop
    const mine = ++s.changes
    s.placed = next
    s.at = Date.now()
    setPlaced(next)
    setFlight({ piece, from: spot })
    setNudge(false)
    noises.money(isCoin(purse[piece]))
    const sum = sumOf(next)
    if (single) {
      if (next.length > 0) void look(sum === due, sum)
      return
    }
    job.wait()
    if (job.now.current.coaching) {
      const words = point()
      // First it is counted, and then comes what to do now.
      void countAloud(sum).then((through) => {
        if (through && mine === s.changes) void shop.twinkle(words)
      })
      return
    }
    if (!shop.awake()) return
    void countAloud(sum)
    if (sum === due)
      job.later(() => {
        if (mine !== s.changes || !shop.free() || job.now.current.coaching) return
        setNudge(true)
        void shop.tell([SAYS.bel])
      }, RING_MS)
  }
  const countAloud = (sum: number): Promise<boolean> =>
    sum > 0 && countable(from + sum) ? shop.tell([countSay(from + sum)]) : Promise.resolve(true)

  /** Answers a touch that leads nowhere just now. */
  const no = () => void sfx.tap()

  const put = (piece: number, spot: Spot) => {
    const s = now.current
    if (!shop.free() || s.paid || s.placed.includes(piece) || Date.now() - s.at < BOUNCE_MS) return no()
    if (single && !shop.awake()) return no()
    if (shop.job.now.current.coaching && !(move && move !== 'ring' && 'put' in move && same(move.put, piece)))
      return no()
    change(single ? [piece] : [...s.placed, piece], piece, spot)
  }
  const take = (piece: number, spot: Spot) => {
    const s = now.current
    if (!shop.free() || s.paid || !s.placed.includes(piece)) return no()
    if (shop.job.now.current.coaching && !(move && move !== 'ring' && 'take' in move && same(move.take, piece)))
      return no()
    change(
      s.placed.filter((i) => i !== piece),
      piece,
      spot,
    )
  }
  /** Two notes of the same kind are no difference. */
  const same = (a: number, b: number) => purse[a] === purse[b]

  const ring = () => {
    const s = now.current
    unlockAudio()
    noises.bell()
    if (!shop.ready() || s.paid) return
    if (shop.job.now.current.coaching && move !== 'ring') return
    s.changes++
    setNudge(false)
    if (s.placed.length === 0) {
      shop.job.wait()
      void shop.twinkle(TELLS.empty)
      return
    }
    const sum = sumOf(s.placed)
    void look(sum === due, sum)
  }

  /** Done together, from what lies there already. */
  const coach = async (opening: string) => {
    now.current.changes++
    const mine = now.current.changes
    setCounted(null)
    setBeads(true)
    setNudge(false)
    const words = point()
    if ((await shop.twinkle(opening)) && mine === now.current.changes) void shop.twinkle(words)
  }

  return {
    placed,
    flight,
    counted,
    move: shop.job.coaching ? move : null,
    beads,
    nudge,
    single,
    due,
    from,
    purse,
    sum: sumOf(placed),
    value: (piece: number) => MONEY[purse[piece]],
    put,
    take,
    ring,
    coach,
  }
}
export type Pay = ReturnType<typeof usePay>
