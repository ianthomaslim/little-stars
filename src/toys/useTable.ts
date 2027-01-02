/**
 * A game at a board, from "who is playing?" to the end and once more: who sits there, and a way to let things happen
 * one after the other that stops when she goes away or begins again.
 */
import { useCallback, useRef, useState } from 'react'
import { useAlive } from '../lib/hooks'
import type { ToyId } from '../data/toys'
import { keepToy, loadToy } from './keep'
import { seatsFor, tableOf, type Party, type Seat, type Table } from './together'

export function useTable(toy: ToyId) {
  const [table, setTable] = useState(() => tableOf(loadToy(toy)))
  const [seats, setSeats] = useState<Seat[] | null>(null)
  const game = useRef(0)
  const alive = useAlive()
  const choose = (next: Table) => {
    setTable(next)
    keepToy(toy, next)
  }
  const sit = (party: Party) => {
    const next = seatsFor(party, table.mine)
    setSeats(next)
    return next
  }
  const leave = () => {
    game.current++
    setSeats(null)
  }
  /** What is still going on belongs to an older game as soon as the next one begins. */
  const begin = useCallback(() => {
    const mine = ++game.current
    return () => alive() && game.current === mine
  }, [alive])
  return { table, choose, seats, sit, leave, begin }
}

export const wait = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms))
